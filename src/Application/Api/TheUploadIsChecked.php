<?php

namespace ShipFast\LiveEdit\Application\Api;

use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use ShipFast\LiveEdit\Contracts\ChecksAnUpload;
use ShipFast\LiveEdit\Domain\Site\Site;

/**
 * An uploaded picture put to the host's check (ChecksAnUpload) before it is stored: refused as the size limit is, on the
 * `file` field, so the editor says it where the picture was chosen. An SVG is drawing code, not a photo, and is kept.
 */
final class TheUploadIsChecked
{
    /** @throws ValidationException when the host refuses it */
    public static function orRefused(?UploadedFile $file, ?Site $site = null): void
    {
        if ($file === null || ! app()->bound(ChecksAnUpload::class)) {
            return;
        }
        $mime = strtolower((string) ($file->getMimeType() ?: $file->getClientMimeType()));
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
            return;
        }

        $refused = app(ChecksAnUpload::class)->refuses((string) $file->getRealPath(), $mime, $site);
        if (is_string($refused) && trim($refused) !== '') {
            throw ValidationException::withMessages(['file' => $refused]);
        }
    }
}
