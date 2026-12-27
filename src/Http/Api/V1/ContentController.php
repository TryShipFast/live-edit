<?php

namespace ShipFast\LiveEdit\Http\Api\V1;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use ShipFast\LiveEdit\Application\Api\ApplyEdit;
use ShipFast\LiveEdit\Application\Api\ApplyStyle;
use ShipFast\LiveEdit\Domain\Content\EditPolicy;
use ShipFast\LiveEdit\Application\Api\AssistWithText;
use ShipFast\LiveEdit\Application\Api\ExportMarkup;
use ShipFast\LiveEdit\Application\Api\FindPhotos;
use ShipFast\LiveEdit\Application\Api\CleanAPhoto;
use ShipFast\LiveEdit\Application\Api\ImagineAPicture;
use ShipFast\LiveEdit\Application\Api\ListAttributions;
use ShipFast\LiveEdit\Application\Api\ListChanges;
use ShipFast\LiveEdit\Application\Api\PrepareMarkup;
use ShipFast\LiveEdit\Application\Api\PublishSite;
use ShipFast\LiveEdit\Application\Api\ReadPublishedContent;
use ShipFast\LiveEdit\Application\Api\TagMarkup;
use ShipFast\LiveEdit\Domain\Content\LockedRegions;
use ShipFast\LiveEdit\Domain\Content\PageAllowance;
use ShipFast\LiveEdit\Domain\Content\SiteSnapshot;
use ShipFast\LiveEdit\Domain\Content\SiteStore;
use ShipFast\LiveEdit\Domain\Content\Translations;
use ShipFast\LiveEdit\Domain\Credits\Credits;
use ShipFast\LiveEdit\Domain\Site\Ability;
use ShipFast\LiveEdit\Domain\Site\Meter;
use ShipFast\LiveEdit\Domain\Site\OverLimit;
use ShipFast\LiveEdit\Domain\Team\LockRefused;
use ShipFast\LiveEdit\Domain\Team\Person;
use ShipFast\LiveEdit\Domain\Team\SectionLocks;
use ShipFast\LiveEdit\Domain\Team\TeamWrite;
use ShipFast\LiveEdit\Http\Api\ApiContext;
use ShipFast\LiveEdit\Models\Draft;
use ShipFast\LiveEdit\Models\ImageGeneration;
use ShipFast\LiveEdit\Models\Version;

/**
 * The content endpoints. Thin on purpose: everything worth testing is below.
 */
class ContentController
{
    public function show(Request $request, ReadPublishedContent $read): JsonResponse
    {
        $site = ApiContext::site($request);
        $locale = $this->locale($request);

        // The editor sees their own unpublished work; a publishable key, which
        // is in the page for everyone, does not.
        $editing = ApiContext::token($request)->can(Ability::Write);

        $payload = $read($site, $locale, $editing);

        if ($editing) {
            // What pressing Publish will put live: this person's own changes.
            $payload['pending'] = $this->yours($request, $payload['pending'] ?? 0);

            // Never cached, by anything. This is one person's unfinished work,
            // and a cache that kept it would serve a half-typed sentence to
            // the next visitor.
            return response()->json($payload)->withHeaders([
                'Cache-Control' => 'no-store, private',
                'X-Live-Edit-Version' => (string) ($payload['version'] ?? 0),
            ]);
        }

        $etag = $read->etag($site, $payload);

        // The cheapest response is the one with no body. A client that already
        // has this version gets told so in a few hundred bytes.
        if ($this->alreadyHas($request, $etag)) {
            return response()->json(null, 304)->withHeaders($this->cacheHeaders($etag, $payload['version']));
        }

        return response()->json($payload)->withHeaders($this->cacheHeaders($etag, $payload['version']));
    }

    public function version(Request $request, ReadPublishedContent $read): JsonResponse
    {
        $site = ApiContext::site($request);
        $editing = ApiContext::token($request)->can(Ability::Write);
        $payload = $read($site, $this->locale($request), $editing);

        $seconds = (int) config('live-edit.api.cache.pointer_seconds', 30);

        return response()->json([
            'version' => $payload['version'],
            'locale' => $payload['locale'],
            // So an editor can be offered a way to release held work rather
            // than being left to wonder where it went.
            'pending' => $editing ? $this->yours($request, $payload['pending'] ?? 0) : ($payload['pending'] ?? 0),
            // What a consumer should key a cache on. A version alone is not
            // enough: a site with publishing off changes its words without
            // moving one.
            'fingerprint' => $read->fingerprint($payload),
        ])->withHeaders([
            // The pointer is the one thing that moves, so it is the one thing
            // that must not be cached for long.
            'Cache-Control' => "public, max-age={$seconds}, s-maxage={$seconds}",
            'X-Live-Edit-Version' => (string) ($payload['version'] ?? 0),
        ]);
    }

    public function style(Request $request, ApplyStyle $apply): JsonResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:120'],
            'props' => ['present', 'array'],
            'props.*' => ['nullable', 'string', 'max:2000'],
        ]);

        try {
            $result = $apply(
                ApiContext::site($request),
                ApiContext::token($request),
                $validated['key'],
                $validated['props'],
                TeamWrite::fromRequest($request, ApiContext::token($request)),
            );
        } catch (LockRefused $refused) {
            return response()->json($refused->toArray(), 409);
        } catch (ValidationException $e) {
            return response()->json([
                'error' => [
                    'type' => 'invalid_request_error',
                    'message' => collect($e->errors())->flatten()->first(),
                    'errors' => $e->errors(),
                ],
            ], 422);
        } catch (OverLimit $e) {
            return self::overLimit($e);
        }

        return response()->json($result)->withHeaders(['Cache-Control' => 'no-store']);
    }

    public function update(Request $request, ApplyEdit $apply): JsonResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:200'],
            // How long is the policy's to say (EditPolicy::longestValue), asked with the key below.
            'value' => ['nullable', 'string', 'max:'.app(EditPolicy::class)->longestValue((string) $request->input('key'))],
            'locale' => ['nullable', 'string', 'max:10'],
        ]);

        try {
            $result = $apply(
                ApiContext::site($request),
                ApiContext::token($request),
                $validated['key'],
                $validated['value'] ?? '',
                $validated['locale'] ?? null,
                TeamWrite::fromRequest($request, ApiContext::token($request)),
            );
        } catch (LockRefused $refused) {
            // Somebody else is working on this part of the site. Plain words,
            // and who, so the editor can say "Ada is editing this section".
            return response()->json($refused->toArray(), 409);
        } catch (ValidationException $e) {
            return response()->json([
                'error' => [
                    'type' => 'invalid_request_error',
                    'message' => collect($e->errors())->flatten()->first(),
                    'errors' => $e->errors(),
                ],
            ], 422);
        } catch (OverLimit $e) {
            return self::overLimit($e);
        }

        return response()->json($result);
    }

    /**
     * Which translations have fallen behind the words they translate.
     *
     * The answer the editor needs to say "you changed the English, six
     * translations may need looking at" - and the answer nothing could give
     * before, which is why editing English on a site with six languages left
     * six pages quietly saying the old thing.
     *
     * Nothing is overwritten and nothing is offered to be. A change of English
     * is often a change of meaning, and machine-translating over somebody's
     * reviewed French without asking is a worse failure than leaving it stale
     * and saying so.
     */
    public function translations(Request $request): JsonResponse
    {
        $site = ApiContext::site($request);
        $status = Translations::statusFor($site);

        return response()->json([
            'default_locale' => $site->writtenIn(),
            'locales' => Translations::declaredLocales($site),
            // What each language is called, so a menu can read "French"
            // rather than "FR". The site already names them in its config;
            // sending codes and making the browser guess would produce a
            // different menu on every device.
            'names' => $site->languages(),
            // Per locale, how many of its translations no longer match their
            // source. The shape a banner and a summary table both read from.
            'needing_review' => Translations::needingReview($site),
            'stale' => array_values(array_filter($status, fn ($row) => ! $row['current'])),
            'counts' => [
                'translated' => count($status),
                'stale' => count(array_filter($status, fn ($row) => ! $row['current'])),
            ],
        ])->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    public function publish(Request $request, PublishSite $publish): JsonResponse
    {
        try {
            return response()->json($publish(ApiContext::site($request), Person::fromToken(ApiContext::token($request))));
        } catch (OverLimit $e) {
            return self::overLimit($e);
        }
    }

    /**
     * Nothing is wrong with the request; the account needs attention. 402 says
     * that, and says it differently from "you may not" and "try again later",
     * both of which send a caller looking for a bug that is not there.
     */
    public static function overLimit(OverLimit $e): JsonResponse
    {
        return response()->json([
            'error' => array_filter([
                'type' => 'over_limit',
                'message' => $e->getMessage(),
                // A full storage, and where more is got: the editor says it where they are looking, with Get more storage.
                'storage' => $e->storage ?: null,
                'upgrade' => $e->upgrade,
            ], fn ($value) => $value !== null),
        ], 402);
    }

    /**
     * Where this site's published files can be fetched, and which versions
     * exist.
     *
     * A consumer that is not this application — a CDN, a build, another
     * framework — needs addresses rather than a database.
     */
    /**
     * Everybody whose photograph is on the published site.
     *
     * What a credits page is rendered from. Cached for a while because it
     * changes only when somebody publishes a new picture, and a credits page
     * is read far more often than it changes.
     */
    public function attributions(Request $request, ListAttributions $list): JsonResponse
    {
        return response()->json($list(ApiContext::site($request)))
            ->withHeaders(['Cache-Control' => 'public, max-age=300']);
    }

    public function versions(Request $request, ReadPublishedContent $read): JsonResponse
    {
        $site = ApiContext::site($request);
        $store = new SiteStore($site);
        $snapshot = new SiteSnapshot($store);

        $validated = $request->validate(['page' => ['sometimes', 'integer', 'min:1']]);
        $perPage = 20;
        $query = Version::query()->where('site_id', $site->id);
        $total = (clone $query)->count();
        $lastPage = max(1, (int) ceil($total / $perPage));
        $page = min((int) ($validated['page'] ?? 1), $lastPage);

        return response()->json([
            'current' => $store->version(),
            'pointer' => $snapshot->url(),
            'pagination' => [
                'page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'last_page' => $lastPage,
            ],
            'versions' => $query
                ->orderByDesc('number')
                ->offset(($page - 1) * $perPage)
                ->limit($perPage)
                ->get()
                ->map(fn (Version $v) => [
                    'number' => $v->number,
                    'changes' => $v->changes,
                    'restored_from' => $v->restored_from,
                    'undoes' => $v->undoes,
                    'published_at' => $v->created_at?->toIso8601String(),
                    // Who pressed Publish, and what each change was and who
                    // made it, for History ("Ada changed the headline in Hero").
                    'published_by' => $v->published_by,
                    'published_by_id' => $v->published_by_id,
                    'lines' => collect((array) $v->summary)->map(fn (array $entry) => [
                        'key' => $entry['key'] ?? null,
                        'kind' => $entry['kind'] ?? 'setting',
                        'unit' => $entry['unit'] ?? null,
                        'label' => $entry['label'] ?? null,
                        'author' => $entry['author'] ?? null,
                        'author_name' => $entry['author_name'] ?? null,
                        'what' => $entry['what'] ?? null,
                        'undid' => (bool) ($entry['undid'] ?? false),
                        'list' => ListChanges::describeList($entry['after'] ?? null, $entry['before'] ?? null),
                        // The words before and after, for "Price: “₦25,000” → “₦28,000”" (a list or a style says
                        // what happened instead).
                        'before' => ($entry['kind'] ?? 'setting') === 'setting' ? self::wordsOf($entry['before'] ?? null) : null,
                        'after' => ($entry['kind'] ?? 'setting') === 'setting' ? self::wordsOf($entry['after'] ?? null) : null,
                    ])->values()->all(),
                    'url' => $snapshot->url($v->number),
                ])->all(),
        ]);
    }

    /** A saved value as the words a reader sees, shortened; null for what is not words (a list, nothing at all). */
    private static function wordsOf(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }
        $words = trim((string) preg_replace('/\s+/u', ' ', strip_tags($value)));
        // a list, or a picture's address: said as what happened, not as its raw value
        if ($words !== '' && ($words[0] === '[' || $words[0] === '{' || preg_match('~^\S+\.(jpe?g|png|webp|gif|svg|avif)(\?\S*)?$~i', $words))) {
            return null;
        }

        return mb_strlen($words) > 200 ? mb_substr($words, 0, 199).'…' : $words;
    }

    /**
     * Put an earlier version back.
     *
     * A secret key, like publishing: this decides what the public sees.
     */
    public function restore(Request $request, ReadPublishedContent $read): JsonResponse
    {
        $validated = $request->validate(['version' => ['required', 'integer', 'min:1']]);

        $site = ApiContext::site($request);
        $person = Person::fresh(ApiContext::token($request));

        // Putting the whole site back takes back everybody's published work,
        // so it is for an admin or the owner, and only through the API: History
        // offers "Undo these changes" on one version instead.
        if (! $person->mayManage()) {
            return response()->json(['error' => [
                'type' => 'forbidden',
                'message' => 'Only an admin can put the whole website back to an earlier version.',
            ]], 403);
        }

        // Whose published work going back undoes, said before it is gone.
        $undoes = Version::query()->where('site_id', $site->id)->where('number', '>', (int) $validated['version'])
            ->whereNotNull('published_by')->distinct()->pluck('published_by')->values()->all();

        $changed = (new SiteStore($site))->restore((int) $validated['version'], $person);

        if ($changed === null) {
            return response()->json([
                'error' => ['type' => 'not_found', 'message' => 'There is no such version for this site.'],
            ], 404);
        }

        return response()->json(['restored_from' => (int) $validated['version'], 'changed' => $changed, 'undoes_work_of' => $undoes]);
    }

    /**
     * Take back what one version changed, and nothing else.
     *
     * A restore puts the whole site back as it was; this undoes one person's
     * publish and leaves everybody else's, which is what a team needs. Keys
     * somebody changed again later are left alone and listed, so nothing is
     * silently thrown away.
     */
    public function undo(Request $request, string $site, int $number): JsonResponse
    {
        $result = (new SiteStore(ApiContext::site($request)))->undoVersion($number, Person::fromToken(ApiContext::token($request)));

        if ($result === null) {
            return response()->json([
                'error' => ['type' => 'not_found', 'message' => 'There is no such version for this site.'],
            ], 404);
        }

        return response()->json($result)->withHeaders(['Cache-Control' => 'no-store']);
    }

    /**
     * Whether this caller may take a lock off, or only put one on.
     *
     * Reporting a lock is something a page does, and a page reports with the
     * publishable key, which is printed in that page for everybody. So the
     * markup arriving is only as trustworthy as a public key, and the person
     * the lock is against - the invited editor - is on the page holding it.
     * Left open, the feature came apart in two requests: report a copy of the
     * page with the locks taken out, then write to the nav it no longer
     * protects.
     *
     * Taking one off needs a key that can write AND has not been narrowed:
     * the developer, or a session they minted for themselves. That is the same
     * person who put the lock in the markup, which is the only place it is
     * ever declared.
     */
    private static function mayClearLocks(Request $request): bool
    {
        $token = ApiContext::token($request);

        return $token->can(Ability::Write) && $token->mayEditLocked();
    }

    /**
     * A page saying which of its own elements the developer kept.
     *
     * Tagging is what ordinarily records this, because the scan has the page
     * in hand and can see what sits behind a lock. An adapter that brings its
     * own markers never tags: the React codemod writes data-edit into the
     * source at build time, so the page is already prepared and asks nothing.
     * That left React the one adapter where data-live-lock did nothing at all
     * - no scan, no record, and so nothing for the write path to refuse.
     *
     * It needs no scanner. The markers and the lock attributes are both in the
     * markup already; this only reads which of the first sit inside the
     * second. Cheap enough that the page can report it without tagging, and
     * separate from tagging so a prepared page is not re-tagged as a side
     * effect of mentioning its locks.
     *
     * Unnarrowed by construction: the page says what IS locked, and who is
     * asking does not change the answer. Only the write path cares who.
     */
    public function locks(Request $request, LockedRegions $locks): JsonResponse
    {
        $validated = $request->validate([
            'html' => ['required', 'string', 'max:'.TagMarkup::MAX_BYTES],
            'page' => ['nullable', 'string', 'max:200'],
        ]);

        $site = ApiContext::site($request);
        $page = $validated['page'] ?? '';

        $locks->record($site, $page, $validated['html'], self::mayClearLocks($request));

        return response()->json([
            'recorded' => count($locks->keysFor($site, $page)),
        ]);
    }

    /**
     * Tell a page which of its own elements are editable.
     *
     * For a site nobody prepared: no build step, no command to run, nothing
     * written to their files. They paste one line and the page asks.
     */
    public function tag(Request $request, TagMarkup $tag): JsonResponse
    {
        $validated = $request->validate([
            'html' => ['required', 'string', 'max:'.TagMarkup::MAX_BYTES],
            'page' => ['nullable', 'string', 'max:200'],
        ]);

        $site = ApiContext::site($request);

        /*
         * Whose page this is being prepared for.
         *
         * A developer sees the whole site; somebody they invited sees what is
         * left after data-live-lock. Asked here rather than inside the scanner
         * because this is the only layer that knows who is holding the
         * session - and a page tagged for nobody in particular, which is every
         * visitor, is tagged in full exactly as before.
         */
        $result = $tag(
            $site,
            $validated['html'],
            $validated['page'] ?? '',
            ApiContext::token($request)->mayEditLocked(),
            self::mayClearLocks($request),
        );

        Meter::record($site, Meter::TAG);

        return response()->json($result)->withHeaders([
            // The answer depends on markup the caller sent, so only they can
            // usefully keep it — and they do, against a hash of that markup.
            'Cache-Control' => 'private, max-age=600',
            /*
             * Whether this answer was remembered or worked out, said out loud.
             *
             * Nothing in the browser reads this. It is here because the guard
             * that makes a broken cache safe also makes it invisible: a store
             * that throws, a table nobody migrated, and a per-instance driver
             * behind several app servers all look identical from outside —
             * and identical to a cache that is working perfectly.
             *
             * Deployed without it once and could not tell, from any number of
             * measurements, whether a page was slow because the cache was
             * missing or because the time was never in the cache's reach. One
             * header answers that from anywhere, with curl, forever.
             */
            'X-Live-Edit-Tag' => $tag->remembered ? 'remembered' : 'worked-out',
        ]);
    }

    /**
     * Rewriting one piece of copy, and what it cost.
     *
     * The balance comes back with every answer, including the refusals, so the
     * panel never has to ask separately and can never show a number that is
     * one action out of date.
     */
    public function assist(Request $request, AssistWithText $assist): JsonResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'string', 'in:rewrite,shorten'],
            'text' => ['required', 'string', 'max:5000'],
            'heading' => ['nullable', 'string', 'max:300'],
            'page' => ['nullable', 'string', 'max:200'],
            'role' => ['nullable', 'string', 'max:60'],
            // What the site IS, which is the context that was missing. Told
            // only the sentence and the heading above it, a model writes
            // something that fits the paragraph and not the business.
            'site' => ['nullable', 'string', 'max:120'],
            'about' => ['nullable', 'string', 'max:400'],
        ]);

        $result = $assist(
            ApiContext::site($request),
            $validated['action'],
            $validated['text'],
            array_filter([
                'heading' => $validated['heading'] ?? null,
                'page' => $validated['page'] ?? null,
                'role' => $validated['role'] ?? null,
                'site' => $validated['site'] ?? null,
                'about' => $validated['about'] ?? null,
            ]),
        );

        return response()->json($result)->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /**
     * Free photographs for somebody who does not have one.
     *
     * Costs no credits: these are not ours and not generated, and charging for
     * a search would make the cheapest good answer look like the expensive one.
     */
    public function photos(Request $request, FindPhotos $photos): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'max:120'],
        ]);

        return response()->json($photos->search($validated['q']))
            ->withHeaders(['Cache-Control' => 'private, max-age=300']);
    }

    /**
     * Saying which photograph was used, so its photographer is credited.
     *
     * Required by Unsplash's terms and the mechanism by which the people whose
     * work this is get counted. Answers immediately either way: a client who
     * has chosen a picture should not wait on our bookkeeping.
     */
    public function photoUsed(Request $request, FindPhotos $photos): JsonResponse
    {
        $validated = $request->validate([
            'download_location' => ['required', 'string', 'max:500'],
        ]);

        $photos->reportUse($validated['download_location']);

        return response()->json(['noted' => true])->withHeaders(['Cache-Control' => 'no-store']);
    }

    /** Making a picture when no photograph will do. Five credits. */
    public function imagine(Request $request, ImagineAPicture $imagine): JsonResponse
    {
        $validated = $request->validate([
            'prompt' => ['required', 'string', 'max:600'],
            'request_id' => ['required', 'uuid'],
        ]);

        $result = $imagine->enqueue(ApiContext::site($request), $validated['prompt'], 2, $validated['request_id']);

        return response()->json($result, isset($result['generation_id']) ? 202 : 200)
            ->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /**
     * A product photo put on plain white (Remove background). Five credits, queued as a picture is; its progress
     * and result are read as one (imagineStatus). The photo comes as a file the browser read, or as one of the
     * site's own stored addresses; nothing is fetched from anywhere else (CleanAPhoto).
     */
    public function cleanPhoto(Request $request, CleanAPhoto $clean): JsonResponse
    {
        $validated = $request->validate([
            'file' => ['nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:'.(int) config('live-edit.clean_photo_max_kb', 20480)],
            'photo' => ['nullable', 'string', 'max:2000'],
            'request_id' => ['required', 'uuid'],
        ]);
        $site = ApiContext::site($request);

        $existing = ImageGeneration::query()->useWritePdo()->where('site_id', $site->id)->where('uuid', $validated['request_id'])->exists();
        if ($existing) {
            $status = $clean->status($site, $validated['request_id']);

            return response()->json($status, in_array($status['status'] ?? '', ['queued', 'processing'], true) ? 202 : 200)
                ->withHeaders(['Cache-Control' => 'no-store, private']);
        }

        $source = $clean->sourceOf($site, $request->file('file'), $validated['photo'] ?? null);

        $result = $source === null
            ? ['images' => [], 'balance' => app(Credits::class)->balance($site), 'reason' => 'photo_unreadable']
            : $clean->enqueueClean($site, $source[0], $source[1], $validated['request_id']);

        return response()->json($result, isset($result['generation_id']) ? 202 : 200)
            ->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /** The progress and result of one generation, scoped to this site's key. */
    public function imagineStatus(Request $request, string $site, string $generation, ImagineAPicture $imagine): JsonResponse
    {
        $result = $imagine->status(ApiContext::site($request), $generation);

        if ($result === null) {
            return response()->json(['message' => 'Generation not found.'], 404)
                ->withHeaders(['Cache-Control' => 'no-store, private']);
        }

        return response()->json($result, in_array($result['status'], ['queued', 'processing'], true) ? 202 : 200)
            ->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /** What this site has left to spend. */
    public function credits(Request $request, Credits $credits): JsonResponse
    {
        return response()->json([
            'balance' => $credits->balance(ApiContext::site($request)),
            'costs' => Credits::COSTS,
            'available' => app(AssistWithText::class)->available(),
            // What the picker may offer. A tab that answers "not configured"
            // is worse than a tab that is not there.
            'photos' => app(FindPhotos::class)->available(),
            'imagine' => app(ImagineAPicture::class)->available(),
            // Remove background, on a product's photos
            'clean' => app(CleanAPhoto::class)->available(),
        ])->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /**
     * What somebody has changed and not yet published.
     *
     * The editor could say how many there were and nothing else, which is the
     * least useful half of the answer: "3 unpublished changes" invites exactly
     * one question, and had no way to answer it.
     */
    public function changes(Request $request, ListChanges $changes): JsonResponse
    {
        return response()->json($changes(ApiContext::site($request), Person::fromToken(ApiContext::token($request))))
            // One person's unfinished work. Nothing may hold it, anywhere.
            ->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /**
     * Put one change back.
     *
     * Deletes the draft rather than writing the old value over it, so what is
     * left is the published page exactly as it was. Writing the old value back
     * would leave a draft saying "make this the same as it already is", which
     * publishes as a change and appears in the list as one.
     */
    public function revert(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:200'],
            'kind' => ['nullable', 'string', 'in:setting,style'],
        ]);

        $site = ApiContext::site($request);
        $person = Person::fresh(ApiContext::token($request));

        $drafts = Draft::query()
            ->where('site_id', $site->id)
            ->where('subject', $validated['key'])
            ->when($validated['kind'] ?? null, fn ($query, $kind) => $query->where('kind', $kind))
            ->get();

        // Only your own changes; an admin (or the owner) may put back anybody's.
        $mine = (new SiteStore($site))->ownedBy($person, $drafts);

        if ($mine->count() < $drafts->count() && ! $person->mayManage()) {
            $other = $drafts->first(fn (Draft $d) => ! $mine->contains('id', $d->id));

            return response()->json(['error' => [
                'type' => 'section_locked',
                'message' => ($other?->author_name ?: 'A teammate').' made that change. Only they, or an admin, can put it back.',
            ]], 409);
        }

        $removed = $person->mayManage()
            ? Draft::query()->whereIn('id', $drafts->pluck('id'))->delete()
            : Draft::query()->whereIn('id', $mine->pluck('id'))->delete();

        if ($removed > 0) {
            (new SectionLocks($site))->moved();
        }

        return response()->json(['reverted' => $removed > 0])
            ->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /**
     * A page a server just rendered, handed back ready to be edited.
     *
     * For a host that cannot run the scanner itself. The WordPress plugin used
     * to carry a copy of the engine to do this locally, which meant the half
     * of the product that decides what is editable only moved when somebody
     * pressed update in wp-admin, while the editor runtime beside it updated
     * on every page view.
     *
     * One call rather than two: the host used to tag, then fetch content, then
     * apply it. Whether unpublished work is included follows the token, the
     * same way the content endpoint decides it.
     */
    public function prepare(Request $request, PrepareMarkup $prepare): JsonResponse
    {
        $validated = $request->validate([
            'html' => ['required', 'string', 'max:'.PrepareMarkup::MAX_BYTES],
            'page' => ['nullable', 'string', 'max:200'],
            // A host that keeps its customers' words in its own database sends
            // them with the page. Present and empty is a real answer — a site
            // nobody has written on yet — and absent means the words are ours
            // to look up.
            'content' => ['sometimes', 'array'],
            'content.*' => ['nullable', 'string'],
            // And its styling, for the same reason and by the same rule. Each
            // value is put through the style policy before anything is
            // rendered from it — see PrepareMarkup::safeStyles, which is where
            // that has to happen rather than here, because the same check must
            // cover every way styling can reach the renderer.
            'styles' => ['sometimes', 'array'],
            'styles.published' => ['sometimes', 'array'],
            'styles.draft' => ['sometimes', 'array'],
            'styles.*.*' => ['sometimes', 'array'],
            'styles.*.*.*' => ['nullable', 'string', 'max:2000'],
        ]);

        $site = ApiContext::site($request);
        $editing = ApiContext::token($request)->can(Ability::Write);

        /*
         * A plan can cover fewer pages than the site has.
         *
         * Over the allowance, the page is prepared as a VISITOR sees it:
         * published words, published styling, no editing. The website is
         * never the thing that is withheld, here or anywhere else in this
         * product, so somebody who has run out sees their own page working
         * and is told why the drawer is not on it.
         */
        $allowance = new PageAllowance((string) $site->id, (array) ($site->limits ?? []));
        $refusal = null;

        if ($editing && ! $allowance->permits($validated['page'] ?? '')) {
            $editing = false;
            $refusal = $allowance->refusal();

            /*
             * Where to go about it, said by the service rather than worked out
             * by each adapter.
             *
             * The WordPress plugin had been reconstructing this by stripping
             * "/api/live-edit/v1" off the address it calls. That happened to
             * be right, and would stop being right the first time the API
             * moved or a customer put it behind a path of their own. We know
             * our own address; nobody else should have to guess it.
             */
            $console = rtrim((string) config('live-edit.licence.host', ''), '/');

            if ($console !== '') {
                $refusal['url'] = $console.'/billing';
            }
        }

        $result = $prepare(
            $site,
            $validated['html'],
            $validated['page'] ?? '',
            $editing,
            $request->has('content') ? array_map(fn ($v) => (string) $v, $validated['content'] ?? []) : null,
            $request->has('styles') ? (array) ($validated['styles'] ?? []) : null
        );

        Meter::record($site, Meter::TAG);

        if ($refusal !== null) {
            // Alongside the page rather than instead of it. The caller has
            // something to render and something to say, and an error response
            // would have left it with neither.
            $result['limit'] = $refusal;
        }

        return response()->json($result)->withHeaders([
            // One person's unfinished work must never be held anywhere. A
            // visitor's copy depends on markup only the caller has, so only
            // the caller can usefully keep it — and the plugin does, against
            // the published version, so a publish drops every page at once.
            'Cache-Control' => $editing ? 'no-store, private' : 'private, max-age=600',
        ]);
    }

    /**
     * Their content, baked into their own markup.
     *
     * A secret key, because this is the owner's decision rather than an
     * editor's — and because what comes back is the whole of what they have
     * been paying us to keep.
     */
    public function export(Request $request, ExportMarkup $export): JsonResponse
    {
        $validated = $request->validate([
            'html' => ['required', 'string', 'max:'.ExportMarkup::MAX_BYTES],
            'page' => ['nullable', 'string', 'max:200'],
        ]);

        $result = $export(ApiContext::site($request), $validated['html'], $validated['page'] ?? '');

        return response()->json($result)->withHeaders(['Cache-Control' => 'no-store, private']);
    }

    /**
     * How many unpublished changes are this person's (team editing): the
     * Publish button's count. Everything, for the website itself, which is
     * the count it always was.
     */
    private function yours(Request $request, int $all): int
    {
        $person = Person::fromToken(ApiContext::token($request));

        if (! $person->isSomeone() || $all === 0) {
            return $all;
        }

        $site = ApiContext::site($request);

        return \ShipFast\LiveEdit\Domain\Content\ChangesAsMade::count(
            (new SiteStore($site))->ownedBy($person, Draft::query()->where('site_id', $site->id)->get())->pluck('subject')->all()
        );
    }

    private function locale(Request $request): ?string
    {
        $locale = $request->query('locale');

        return is_string($locale) && $locale !== '' ? mb_substr($locale, 0, 10) : null;
    }

    private function alreadyHas(Request $request, string $etag): bool
    {
        $presented = (string) $request->headers->get('If-None-Match', '');

        // A proxy may send several tags, and may have weakened them.
        foreach (explode(',', $presented) as $candidate) {
            if (ltrim(trim($candidate), 'W/') === $etag) {
                return true;
            }
        }

        return false;
    }

    /** @return array<string, string> */
    private function cacheHeaders(string $etag, ?int $version): array
    {
        $cache = config('live-edit.api.cache', []);
        $maxAge = (int) ($cache['pointer_seconds'] ?? 30);
        $swr = (int) ($cache['stale_while_revalidate'] ?? 86400);

        return [
            'ETag' => $etag,
            // Short max-age with a long stale window: a busy site serves from
            // its cache immediately and refreshes behind the scenes, so a
            // publish lands quickly without every visitor waiting on us.
            'Cache-Control' => "public, max-age={$maxAge}, s-maxage={$maxAge}, stale-while-revalidate={$swr}",
            'X-Live-Edit-Version' => (string) ($version ?? 0),
        ];
    }
}
