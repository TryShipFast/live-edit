<?php

namespace ShipFast\LiveEdit\Contracts;

use ShipFast\LiveEdit\Domain\Site\Site;

/**
 * A picture somebody uploads, looked at before it is kept (Go Live, 2 Jan 2027: "sex toys can be sold but not adult
 * contents uploaded"; a website of nude photos for sex for cash).
 *
 * A host that checks uploads binds this interface in its container; without a binding every picture is kept as before.
 * Only pictures a person uploads are asked about: free photos from a search (already filtered by the photo service)
 * and the template's own pictures never are. The answer is said to the person where they uploaded it, as the size
 * limit is, and the file is never written.
 */
interface ChecksAnUpload
{
    /**
     * Null to keep the picture, or why it is refused, in words said to the person who uploaded it.
     *
     * @param  string  $path  the uploaded file on this server, readable
     * @param  string  $mime  its type, as the upload says (image/jpeg, image/png, image/webp, image/gif)
     */
    public function refuses(string $path, string $mime, ?Site $site = null): ?string;
}
