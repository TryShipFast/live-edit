<?php

namespace ShipFast\LiveEdit\Application\Api;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use ShipFast\LiveEdit\Domain\Content\ImageStore;
use ShipFast\LiveEdit\Domain\Content\SiteStore;
use ShipFast\LiveEdit\Domain\Site\Site;
use ShipFast\LiveEdit\Jobs\GeneratePicture;
use ShipFast\LiveEdit\Models\AiCost;
use ShipFast\LiveEdit\Models\ImageGeneration;

/**
 * A product photo put on a plain white background: Remove background, as Shopify, Canva and Wix call it.
 *
 * Most shop owners photograph what they sell on a table, a bed or a floor, and a shop of those looks like a market
 * stall beside one whose photos sit on white (STORE-THEMES 6c, the AI tools). The same key, credits, queue and
 * refunds as making a picture (ImagineAPicture), and the same row: a generation with the stored photo it starts from
 * (`source`). One picture comes back, and nothing is changed until the owner keeps it (Save product).
 *
 * The photo is read from this site's own storage, never fetched from an address: a photo the browser could read is
 * sent as a file, and an address is accepted only where it is one of this store's own (ImageStore::pathOf).
 */
class CleanAPhoto extends ImagineAPicture
{
    /** Where a photo sent as a file is kept while its background is removed, under the site's media folder. */
    public const WORKING = 'cleaning';

    /** What the model is asked: the product untouched, on white. */
    public const ASK = 'Remove the background. Keep the product exactly as it is: the same shape, colours, pattern, '
        .'stitching, labels, printed words and proportions; change nothing on it and add nothing to it. Place it, '
        .'centred and whole, on a plain pure white (#ffffff) studio background with a soft, natural shadow under it. '
        .'No props, no hands, no text, no watermark.';

    public function available(): bool
    {
        return (bool) config('live-edit.ai.enabled')
            && filled(config('live-edit.ai.api_key'))
            && filled($this->endpoint());
    }

    private function endpoint(): string
    {
        return (string) config('live-edit.ai.image_edit_endpoint', 'https://api.openai.com/v1/images/edits');
    }

    /**
     * The stored photo a request starts from: a file the browser sent, kept for the while, or one of the site's own
     * addresses. Null when it is neither.
     *
     * @return array{0: string, 1: bool}|null  the path, and whether it is ours to take away afterwards
     */
    public function sourceOf(Site $site, ?UploadedFile $file, ?string $photo): ?array
    {
        $store = app(ImageStore::class);
        $directory = (new SiteStore($site))->mediaDirectory();

        if ($file !== null) {
            $mime = (string) $file->getMimeType();
            $bytes = (string) file_get_contents($file->getRealPath());

            if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true) || $bytes === '') {
                return null;
            }

            $extension = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'][$mime];

            return [$store->put($bytes, $mime, $extension, $directory.'/'.self::WORKING), true];
        }

        $path = $photo !== null ? $store->pathOf($photo, $directory) : null;

        return $path !== null ? [$path, false] : null;
    }

    /**
     * Queued, paid for now and given back when nothing usable comes, as a picture is (ImagineAPicture::enqueue).
     *
     * @return array<string, mixed>
     */
    public function enqueueClean(Site $site, string $path, bool $ours, ?string $requestId = null): array
    {
        $balance = $this->credits->balance($site);
        $refuse = function (string $reason, array $more = []) use ($site, $path, $ours): array {
            if ($ours) {
                app(ImageStore::class)->forget($path);
            }

            return ['images' => [], 'balance' => $this->credits->balance($site), 'reason' => $reason, ...$more];
        };

        if (! $this->available()) {
            return $refuse('not_configured');
        }

        if (config('queue.default') === 'sync') {
            return $refuse('queue_unavailable');
        }

        if (($full = $this->storageFull($site)) !== null) {
            return $refuse('storage_full', $full);
        }

        $balance = $this->credits->spend($site, 'clean_photo', ['photo' => mb_substr($path, -80)]);

        if ($balance === null) {
            return $refuse('not_enough_credits');
        }

        try {
            $generation = DB::transaction(function () use ($site, $path, $ours, $balance, $requestId): ImageGeneration {
                $generation = ImageGeneration::query()->create([
                    'uuid' => $requestId ?? (string) Str::uuid(),
                    'site_id' => $site->id,
                    'prompt' => 'Remove background',
                    // a working copy is marked so it is taken away once done (letGo); the site's own photo never is
                    'source' => ($ours ? '~' : '').$path,
                    'status' => 'queued',
                    'balance' => $balance,
                ]);

                GeneratePicture::dispatch($generation->id)->afterCommit();

                return $generation;
            });
        } catch (\Throwable) {
            $this->credits->refund($site, 'clean_photo', ['photo' => mb_substr($path, -80)]);

            return $refuse('queue_unavailable');
        }

        return ['generation_id' => $generation->uuid, 'status' => 'queued', 'balance' => $balance];
    }

    /** The stored path a generation starts from, without its working-copy mark. */
    public static function pathIn(ImageGeneration $generation): ?string
    {
        return $generation->source ? ltrim((string) $generation->source, '~') : null;
    }

    /** A working copy taken away once its generation is done, delivered or not. */
    public static function letGo(ImageGeneration $generation): void
    {
        if (str_starts_with((string) $generation->source, '~')) {
            app(ImageStore::class)->forget(self::pathIn($generation));
        }
    }

    /**
     * The photo on white, stored, as an address: one, or none (whyNothing() says why).
     *
     * @return array<int, string>
     */
    public function clean(Site $site, ImageGeneration $generation): array
    {
        $this->costFor = (int) $site->id;
        $this->whyNothing = 'no_suggestion';
        $path = self::pathIn($generation);
        $bytes = $path ? app(ImageStore::class)->read($path) : null;

        if ($bytes === null || $bytes === '') {
            $this->whyNothing = 'photo_unreadable';

            return [];
        }

        $mime = (new \finfo(FILEINFO_MIME_TYPE))->buffer($bytes) ?: 'image/png';
        // the edit takes gpt-image-1 (or a later one); dall-e cannot keep a product as it is
        $model = (string) config('live-edit.ai.image_model');
        $model = $model === '' || str_starts_with($model, 'dall-e') ? 'gpt-image-1' : $model;

        try {
            $response = Http::withToken(config('live-edit.ai.api_key'))
                ->connectTimeout((int) config('live-edit.ai.image_connect_timeout', 10))
                ->timeout(max(30, (int) config('live-edit.ai.image_job_timeout', 150)))
                ->attach('image', $bytes, 'photo.'.(explode('/', $mime)[1] ?? 'png'), ['Content-Type' => $mime])
                ->post($this->endpoint(), [
                    'model' => $model,
                    'prompt' => self::ASK,
                    'n' => 1,
                    // its own shape kept (square, tall or wide), the product as it is
                    'size' => 'auto',
                    'input_fidelity' => 'high',
                    'background' => 'opaque',
                ]);
        } catch (\Throwable $e) {
            $this->whyNothing = 'provider_unreachable';
            Log::warning('Live Edit could not reach the image provider to remove a background.', ['error' => $e->getMessage()]);

            return [];
        }

        if (! $response->successful()) {
            $this->whyNothing = 'provider_refused';
            Log::warning('The image provider refused to remove a background.', [
                'model' => $model,
                'status' => $response->status(),
                'error' => $response->json('error.message') ?? mb_substr($response->body(), 0, 300),
            ]);

            return [];
        }

        $usage = (array) ($response->json('usage') ?? []);
        AiCost::record($this->costFor, 'picture', $model, ['pictures' => 1, 'size' => 'auto', 'edit' => true] + $usage, AiCost::ofPictures($model, $usage, 1));

        $image = collect($response->json('data') ?? [])
            ->map(fn (array $one) => isset($one['b64_json']) ? 'data:image/png;base64,'.$one['b64_json'] : null)
            ->filter()
            ->first();

        return $image ? $this->keep($site, [$image]) : [];
    }
}
