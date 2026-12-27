<?php

namespace ShipFast\LiveEdit\Domain\Content;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use ShipFast\LiveEdit\Support\ImageFitter;
use ShipFast\LiveEdit\Support\SvgSanitiser;

/**
 * Putting an uploaded picture somewhere, safely and at the right size.
 *
 * Worth being precise about one thing, because it decides the order of
 * everything here: an image is fitted while it is still a local temporary
 * file, never after it has been stored.
 *
 * The fitter needs a real file on disk. When the disk was local, a stored
 * path was one, so fitting afterwards worked. On S3 the same call returns a
 * key rather than a path, the fitter finds no file, and returns false — so
 * the picture is stored at whatever size it arrived, the section it sits in
 * stretches, and nothing anywhere reports a problem. The design a client paid
 * for is quietly spoiled by moving a bucket.
 *
 * An upload is always a local temp file, whatever the destination, so that is
 * where the work happens.
 */
class ImageStore
{
    /** What a browser may send, and what the fitter can actually read. */
    public const ALLOWED = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg'];

    /** Stored as it comes, then shrunk by the usual pass below. */
    private const MAX_INPUT_PIXELS = 13_000_000;

    /**
     * Shrunk first, with room to do it, the way WordPress raises its memory for image work: a camera's 6000x4000
     * photograph, or an Openverse original chosen in Free photos (owner, 2 Nov 2026), is made the size a page needs
     * instead of being turned away. Beyond this a tiny compressed file could still expand into a bitmap of hundreds of
     * megabytes, so it is refused as before.
     */
    private const MAX_SHRINKABLE_PIXELS = 24_000_000;

    /** What GD needs for a picture of MAX_SHRINKABLE_PIXELS (4 bytes a pixel) and its smaller copy, with headroom. */
    private const IMAGE_MEMORY = '256M';

    /**
     * @return string the stored path or key — never a URL
     *
     * @throws ValidationException
     */
    public function store(UploadedFile $file, ?int $fitWidth = null, ?int $fitHeight = null, ?string $directory = null, bool $fitExact = false, ?array $crop = null, bool $logo = false): string
    {
        $extension = strtolower($file->getClientOriginalExtension() ?: $file->guessExtension() ?: '');

        if (! in_array($extension, self::ALLOWED, true)) {
            throw ValidationException::withMessages([
                'file' => 'That file type is not accepted. Use a JPG, PNG, GIF, WebP, AVIF or SVG.',
            ]);
        }

        $maxKilobytes = (int) config('live-edit.max_upload_kb', 8192);

        if ($file->getSize() > $maxKilobytes * 1024) {
            throw ValidationException::withMessages([
                'file' => 'That image is too large. The limit is '.round($maxKilobytes / 1024, 1).'MB.',
            ]);
        }

        // A site's own folder when one is given, so one customer's pictures
        // are never mixed with another's — and so removing a site can remove
        // its files.
        $directory ??= $this->directory();

        if ($extension === 'svg') {
            return $this->storeSvg($file, $directory);
        }

        $dimensions = @getimagesize($file->getRealPath());
        // Some PHP/GD builds can store AVIF but cannot inspect or decode it;
        // keep the existing pass-through behavior on those hosts.
        if ($dimensions === false && $extension !== 'avif') {
            throw ValidationException::withMessages(['file' => 'That image could not be read. Choose a valid image and try again.']);
        }
        $pixels = $dimensions === false ? 0 : (int) $dimensions[0] * (int) $dimensions[1];

        if ($pixels > self::MAX_SHRINKABLE_PIXELS) {
            throw ValidationException::withMessages([
                'file' => 'That image has too many pixels to process safely. Resize it to 24 megapixels or less and try again.',
            ]);
        }

        if ($pixels > self::MAX_INPUT_PIXELS) {
            self::withRoomForImages(fn () => ImageFitter::shrink($file->getRealPath(), (int) config('live-edit.max_image_edge', 2400)));
            clearstatcache(true, $file->getRealPath());
            $dimensions = @getimagesize($file->getRealPath());

            if ($dimensions === false || (int) $dimensions[0] * (int) $dimensions[1] > self::MAX_INPUT_PIXELS) {
                throw ValidationException::withMessages([
                    'file' => 'That image is too large to make smaller here. Resize it to 24 megapixels or less and try again.',
                ]);
            }
        }

        // Before storing, while there is still a real file to work on.
        if ($fitWidth !== null && $fitHeight !== null && $fitWidth > 0 && $fitHeight > 0) {
            ImageFitter::fit($file->getRealPath(), $fitWidth, $fitHeight, $fitExact, $crop);
        }

        // Every picture, fitted or not, upright and no heavier than a page needs (a phone's 5MB photograph was
        // stored and served whole wherever no box was measured: a logo, a background, a product's photo).
        ImageFitter::shrink($file->getRealPath(), (int) config('live-edit.max_image_edge', 2400));
        clearstatcache(true, $file->getRealPath());

        // A logo: the size a logo is shown, as WebP where that is lighter.
        if ($logo) {
            $kept = ImageFitter::forLogo($file->getRealPath());
            if ($kept !== $file->getRealPath()) {
                $file = new UploadedFile($kept, pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME).'.webp', 'image/webp', null, true);
            }
        }

        // Stored with the headers a CDN needs, at the moment it is written.
        // An object in a bucket is served by the CDN without passing through
        // this application again, so anything not said here cannot be said
        // later — a picture without a cache header is re-fetched by every
        // visitor for the life of the site.
        $path = Storage::disk($this->disk())->putFile($directory, $file, $this->objectOptions($file->getMimeType()));

        /*
         * A disk configured with 'throw' => false, which is Laravel's default
         * and both of the disks a fresh application ships with, does not raise
         * on a failed write. It returns false.
         *
         * Unchecked, that false travelled on as a path: a URL was built from
         * it, the value was saved, and the editor reported success over a
         * picture that had never been stored. Silence is the worst of the
         * three possible outcomes here - worse than an error, because the
         * client believes their photograph is on their website.
         */
        if ($path === false || $path === '') {
            throw new RuntimeException(
                'The disk "'.$this->disk().'" refused the upload and gave no reason. '
                .'Disks are configured with throw => false by default, so nothing was raised; '
                .'run live-edit:check-media on this host.'
            );
        }

        return $path;
    }

    /** The bytes a stored file takes, or null when the disk cannot say. */
    public function size(string $path): ?int
    {
        return rescue(fn () => (int) Storage::disk($this->disk())->size($path), null, false);
    }

    /**
     * The address a page should use for a stored image.
     *
     * A CDN in front of the bucket is the whole point of putting images there:
     * the file is served from an edge near the visitor rather than from one
     * region, and never from this application. Setting media_url points at the
     * distribution; without it the disk answers for itself, which is right for
     * a local install.
     */
    public function url(string $path): string
    {
        $base = rtrim((string) config('live-edit.media_url', ''), '/');

        return $base !== '' ? $base.'/'.ltrim($path, '/') : Storage::disk($this->disk())->url($path);
    }

    /**
     * The stored path behind one of our own addresses, or null for any other address.
     *
     * A photo is read back (to remove its background, CleanAPhoto) only from where this store keeps them: never
     * fetched from an address somebody typed, which could point anywhere the server can reach.
     */
    public function pathOf(string $url, string $under): ?string
    {
        $base = rtrim((string) config('live-edit.media_url', ''), '/');
        $base = $base !== '' ? $base.'/' : rtrim(Storage::disk($this->disk())->url(''), '/').'/';
        $url = (string) strtok($url, '?#');

        if ($base === '/' || ! str_starts_with($url, $base)) {
            return null;
        }

        $path = rawurldecode(substr($url, strlen($base)));
        $under = trim($under, '/').'/';

        return str_starts_with($path, $under) && ! str_contains($path, '..') && Storage::disk($this->disk())->exists($path) ? $path : null;
    }

    /** A stored file's bytes, or null when it cannot be read. */
    public function read(string $path): ?string
    {
        return rescue(fn () => Storage::disk($this->disk())->get($path), null, false);
    }

    /** A stored file taken away (a photo kept only while its background was removed). */
    public function forget(string $path): void
    {
        rescue(fn () => Storage::disk($this->disk())->delete($path), null, false);
    }

    /**
     * Keep bytes we already hold, rather than a file somebody uploaded.
     *
     * A generated picture arrives as bytes in an HTTP response, with no file
     * on any disk to wrap in an UploadedFile. It still has to be stored, for
     * the same reason an upload does: what goes into a page must be an address
     * the page can fetch, and the alternative is carrying the whole picture
     * around as a data: URI, which is how an image nobody can save happens.
     *
     * @param  string  $extension  Without the dot.
     */
    public function put(string $bytes, string $mime, string $extension, ?string $directory = null): string
    {
        $directory = trim($directory ?: (string) config('live-edit.media_directory', 'live-edit'), '/');
        $path = $directory.'/'.bin2hex(random_bytes(16)).'.'.ltrim($extension, '.');

        Storage::disk($this->disk())->put($path, $bytes, $this->objectOptions($mime));

        return $path;
    }

    /**
     * What is stored alongside the bytes.
     *
     * The name is random, so a given URL is that picture forever — replacing
     * an image writes a new object rather than overwriting one. That is what
     * makes a year-long immutable cache safe, and it is what stops every
     * visitor paying for the same image twice.
     *
     * @return array<string, string>
     */
    private function objectOptions(?string $mime = null): array
    {
        $options = ['CacheControl' => 'public, max-age=31536000, immutable'];

        return $mime !== null && $mime !== '' ? $options + ['ContentType' => $mime] : $options;
    }

    /**
     * An SVG is a document, not a picture: it can carry script, fetch remote
     * resources and run handlers. It is rebuilt from an allow-list before it
     * is stored, so what lands in the bucket is already safe — a file served
     * straight from a CDN is never passed through anything again.
     */
    private function storeSvg(UploadedFile $file, string $directory): string
    {
        $clean = SvgSanitiser::clean((string) file_get_contents($file->getRealPath()));

        if (trim($clean) === '') {
            throw ValidationException::withMessages(['file' => 'That SVG could not be read.']);
        }

        $path = $directory.'/'.bin2hex(random_bytes(16)).'.svg';

        // The type is stored explicitly: a bucket guessing this wrong serves
        // an SVG as something a browser will not render, or worse, will.
        Storage::disk($this->disk())->put($path, $clean, $this->objectOptions('image/svg+xml'));

        return $path;
    }

    private function disk(): string
    {
        return config('live-edit.disk', 'public');
    }

    private function directory(): string
    {
        return trim((string) config('live-edit.directory', 'live-edit'), '/');
    }

    /** Runs image work with at least IMAGE_MEMORY, then puts the limit back (an unlimited one is left alone). */
    private static function withRoomForImages(callable $work): mixed
    {
        $was = (string) ini_get('memory_limit');
        $bytes = static function (string $limit): int {
            $limit = trim($limit);
            $n = (int) $limit;

            return match (strtolower(substr($limit, -1))) {
                'g' => $n * 1024 ** 3,
                'm' => $n * 1024 ** 2,
                'k' => $n * 1024,
                default => $n,
            };
        };
        $raise = $was !== '-1' && $bytes($was) < $bytes(self::IMAGE_MEMORY);

        if ($raise) {
            @ini_set('memory_limit', self::IMAGE_MEMORY);
        }

        try {
            return $work();
        } finally {
            if ($raise) {
                @ini_set('memory_limit', $was);
            }
        }
    }
}
