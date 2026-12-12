#!/usr/bin/env php
<?php

/**
 * What the server makes of Markdown, for comparison with what the editor makes of it (tests/js/markdown.test.js):
 * a list of texts as JSON on stdin, their blocks out, in order.
 */

require __DIR__.'/../vendor/autoload.php';

use ShipFast\LiveEdit\Support\ProseMarkdown;

$texts = json_decode((string) file_get_contents('php://stdin'), true);

if (! is_array($texts)) {
    fwrite(STDERR, "Expected a JSON list of texts on stdin\n");
    exit(1);
}

echo json_encode(array_map(fn ($text) => ProseMarkdown::html((string) $text), $texts));
