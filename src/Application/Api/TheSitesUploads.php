<?php

namespace ShipFast\LiveEdit\Application\Api;

use Illuminate\Support\Facades\Storage;
use League\Flysystem\FileAttributes;
use ShipFast\LiveEdit\Domain\Content\ImageStore;
use ShipFast\LiveEdit\Domain\Content\SiteStore;
use ShipFast\LiveEdit\Domain\Site\Meter;
use ShipFast\LiveEdit\Domain\Site\Site;
use ShipFast\LiveEdit\Models\Draft;
use ShipFast\LiveEdit\Models\SiteSetting;
use ShipFast\LiveEdit\Models\SiteStyle;

/**
 * The pictures and videos a website has uploaded, to use again (owner, 1 Jan 2027: "there's no gallery, so you can upload a
 * picture several times, we should have a gallery where existing images can be fetched and this is subject to max disk
 * size per plan").
 *
 * Every picture a site uploads is already kept in its own folder (SiteStore::mediaDirectory) and counted against its
 * plan's storage (Meter, `limits.bytes_stored`). What was missing was a way back to them: the photo window offered
 * only a new upload, so the same photo went up again for each place it was used, each copy counted. Here they are
 * listed, newest first, the way WordPress's Media Library, Wix's Media Manager and Shopify's Files list a store's
 * files, with the storage used and the plan's limit; and one no page uses can be deleted, giving its space back.
 *
 * "Used" is read from what the site keeps: its published words, its drafts and its styles (a section's background is
 * a style). A file's name is random (ImageStore), so finding its name in those is finding its use. A picture kept only
 * in an older version is not counted as used: restoring that version shows the place empty, as WordPress does once a
 * file is deleted from its library.
 */
class TheSitesUploads
{
    /** What is listed: pictures, the ones the photo window can put on a page, and videos (a product's video). */
    private const PICTURES = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg'];

    private const VIDEOS = ['mp4', 'webm'];

    /** The newest this many, which is more than a page of a small business's photos. */
    private const MOST = 300;

    public function __construct(private readonly ImageStore $images) {}

    /**
     * @return array{uploads: list<array{path: string, url: string, bytes: int, at: ?int, used: bool, kind: string}>, storage: array{used: int, limit: ?int, upgrade: ?string}}
     */
    public function of(Site $site): array
    {
        $used = $this->usedIn($site);
        $uploads = [];

        foreach ($this->files($site) as $file) {
            $path = $file->path();
            $uploads[] = [
                'path' => $path,
                'url' => $this->images->url($path),
                'bytes' => (int) ($file->fileSize() ?? 0),
                'at' => $file->lastModified(),
                'used' => str_contains($used, basename($path)),
                'kind' => $this->kindOf($path),
            ];
        }

        usort($uploads, fn (array $a, array $b) => ($b['at'] ?? 0) <=> ($a['at'] ?? 0));

        return ['uploads' => array_slice($uploads, 0, self::MOST), 'storage' => $this->storage($site)];
    }

    /**
     * One upload deleted, when nothing on the website uses it; its space given back.
     *
     * @return array{deleted: bool, message?: string, storage: array{used: int, limit: ?int, upgrade: ?string}}
     */
    public function forget(Site $site, string $path): array
    {
        $directory = (new SiteStore($site))->mediaDirectory();
        $path = ltrim($path, '/');

        // only a file directly in this site's own folder: never another site's, never a path climbing out of it
        if (dirname($path) !== $directory || str_contains($path, '..') || $this->kindOf($path) === null) {
            return ['deleted' => false, 'message' => 'That file is not one of this website\'s uploads.', 'storage' => $this->storage($site)];
        }

        if (str_contains($this->usedIn($site), basename($path))) {
            return ['deleted' => false, 'message' => 'This is on your website. Replace it there first, then delete it.', 'storage' => $this->storage($site)];
        }

        $disk = Storage::disk(config('live-edit.disk', 'public'));
        if (! $disk->exists($path)) {
            return ['deleted' => false, 'message' => 'That file has already gone.', 'storage' => $this->storage($site)];
        }

        // what the file really takes, read before it goes: the same bytes the meter counted when it was stored
        $bytes = (int) ($this->images->size($path) ?? 0);
        $disk->delete($path);
        Meter::release($site, $bytes);

        return ['deleted' => true, 'storage' => $this->storage($site)];
    }

    /**
     * The storage used and the limit the host set (Meter, `limits.bytes_stored`), and where more is got: the host's own
     * page, as a full upload's refusal names it (Meter::sayWhenFull), so "Get more storage" is offered before an upload
     * is refused, not only after (owner, 1 Jan 2027: "market upgrading for more storage").
     *
     * @return array{used: int, limit: ?int, upgrade: ?string}
     */
    public function storage(Site $site): array
    {
        $limit = $site->limits['bytes_stored'] ?? null;

        return [
            'used' => Meter::stored($site),
            'limit' => $limit === null ? null : (int) $limit,
            'upgrade' => $limit === null ? null : Meter::full($site)->upgrade,
        ];
    }

    /** @return list<FileAttributes> */
    private function files(Site $site): array
    {
        $directory = (new SiteStore($site))->mediaDirectory();

        return rescue(fn () => collect(Storage::disk(config('live-edit.disk', 'public'))->listContents($directory, false))
            ->filter(fn ($item) => $item instanceof FileAttributes && $this->kindOf($item->path()) !== null)
            ->values()
            ->all(), [], false);
    }

    /** 'picture', 'video', or null for a file the gallery does not show. */
    private function kindOf(string $path): ?string
    {
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));

        return in_array($extension, self::PICTURES, true) ? 'picture' : (in_array($extension, self::VIDEOS, true) ? 'video' : null);
    }

    /** Everything the site keeps that could name a picture, as one text to look in. */
    private function usedIn(Site $site): string
    {
        $published = SiteSetting::query()->where('site_id', $site->id)->pluck('value')->implode("\n");
        $drafts = Draft::query()->where('site_id', $site->id)->get(['payload'])->map(fn (Draft $d) => json_encode($d->payload))->implode("\n");
        $styles = SiteStyle::query()->where('site_id', $site->id)->get(['props'])->map(fn (SiteStyle $s) => json_encode($s->props))->implode("\n");

        // as saved: a JSON record writes "/" as "\/"
        return str_replace('\\/', '/', $published."\n".$drafts."\n".$styles);
    }
}
