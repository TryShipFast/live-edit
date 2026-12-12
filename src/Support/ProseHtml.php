<?php

namespace ShipFast\LiveEdit\Support;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMXPath;

/**
 * A post's words, written as one (data-edit-prose: the body of an article, its paragraphs, headings, lists, quotes,
 * pictures and code, like Medium's). The owner, 11 Dec 2026: "the blog post should feature intelligent editors like
 * Medium and also have a code highlighter"; "it's difficult to write blogs on my personal website".
 *
 * Saved as plain blocks (`clean`): nothing but the tags a post is written in, links only to web, mail and the site's own
 * pages, pictures only from web or the site, a code block as its words with its language and file name. Drawn into the
 * design's body (`drawnInto`): code in the design's own code block (its bar, its Copy button) and coloured
 * (CodeColours), and a part of the design that is not words (The Blogger's "Shop the look") kept where the owner left it.
 */
final class ProseHtml
{
    /** A long post fits: about 60,000 words of markup. */
    public const MOST_BYTES = 400000;

    private const BLOCKS = ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'hr', 'figure', 'pre', 'div'];

    private const INLINE = ['a', 'strong', 'b', 'em', 'i', 'u', 's', 'code', 'br', 'mark', 'sub', 'sup', 'del'];

    /** A post's words: a key the design's body is saved under ("tpl:<id>.prose"), in any language ("fr:…"). */
    public static function isAKey(string $key): bool
    {
        return str_ends_with((string) preg_replace('/@[^@]*$/', '', $key), '.prose');
    }

    /** What is stored for a key: a post's words cleaned, anything else as it came. */
    public static function savedAs(string $key, string $value): string
    {
        return self::isAKey($key) ? self::clean($value) : $value;
    }

    /**
     * The saved form: only what a post is written in. Markdown is read as it says (ProseMarkdown): a value of words
     * with no markup is read as Markdown whole, and Markdown left in a post the editor wrote is made what it says.
     */
    public static function clean(string $html): string
    {
        $html = trim($html);
        if ($html === '') {
            return '';
        }
        if (ProseMarkdown::isWords($html)) {
            $html = ProseMarkdown::html($html);
        }
        $once = self::cleanOnce($html);
        $read = ProseMarkdown::inPost($once);

        return $read === $once ? $once : self::cleanOnce($read);
    }

    private static function cleanOnce(string $html): string
    {
        // the editor's caret place-holder after a mark typed in Markdown (a zero-width space) is never saved
        $html = trim(str_replace("\u{200B}", '', $html));
        if ($html === '') {
            return '';
        }

        $source = self::parse($html);
        $out = new DOMDocument('1.0', 'UTF-8');
        $root = $out->createElement('div');
        $out->appendChild($root);
        $pending = null;

        foreach (iterator_to_array($source->documentElement->childNodes) as $node) {
            $block = self::block($node, $out);
            if ($block === null) {
                // words outside a block (typed straight into the body) go into a paragraph of their own
                $inline = self::inline($node, $out);
                $isABreak = $inline instanceof DOMElement && $inline->tagName === 'br';
                if ($inline !== null && (trim($inline->textContent) !== '' || ($isABreak && $pending !== null))) {
                    $pending ??= $root->appendChild($out->createElement('p'));
                    $pending->appendChild($inline);
                }

                continue;
            }
            $pending = null;
            self::appendFlat($root, $block);
        }

        $saved = '';
        foreach ($root->childNodes as $child) {
            $saved .= $out->saveHTML($child);
        }

        return $saved;
    }

    /**
     * The saved words drawn into the body (`$prose`, the element marked data-edit-prose), in place of the design's.
     * A code block takes the design's own (the first figure[data-code] or pre in the body, else in the page) as its
     * pattern, its words coloured. A part the editor kept (data-prose-island) is the design's own, as it stands.
     */
    public static function drawnInto(DOMElement $prose, string $saved): void
    {
        $doc = $prose->ownerDocument;
        $xpath = new DOMXPath($doc);
        $islands = [];
        foreach (iterator_to_array($xpath->query('.//*[@data-prose-island]', $prose)) as $island) {
            if ($island instanceof DOMElement && ! isset($islands[$island->getAttribute('data-prose-island')])) {
                $islands[$island->getAttribute('data-prose-island')] = $island;
            }
        }
        // the design's code block: the post's own, else the one the template names for its posts (a post with no code
        // of its own, bin/templates/posts.py), else any on the page
        $pattern = $xpath->query('.//figure[@data-code] | .//pre', $prose)->item(0)
            ?? $xpath->query('//template[@data-prose-code]/*[1]')->item(0)
            ?? $xpath->query('//body//figure[@data-code][not(ancestor::template)] | //body//pre[not(ancestor::*[@data-edit-prose])][not(ancestor::template)]')->item(0);
        if ($pattern instanceof DOMElement && $pattern->tagName === 'pre' && $pattern->parentNode instanceof DOMElement && $pattern->parentNode->hasAttribute('data-code')) {
            $pattern = $pattern->parentNode;
        }
        $pattern = $pattern instanceof DOMElement ? $pattern->cloneNode(true) : null;

        while ($prose->firstChild) {
            $prose->removeChild($prose->firstChild);
        }

        $clean = self::clean($saved);
        if ($clean === '') {
            return;
        }
        $fragment = self::parse($clean);
        $coloured = false;
        foreach (iterator_to_array($fragment->documentElement->childNodes) as $node) {
            if (! $node instanceof DOMElement) {
                continue;
            }
            if ($node->tagName === 'div' && $node->hasAttribute('data-prose-island')) {
                $kept = $islands[$node->getAttribute('data-prose-island')] ?? null;
                if ($kept !== null) {
                    $prose->appendChild($kept);
                }

                continue;
            }
            if ($node->tagName === 'pre') {
                $prose->appendChild(self::codeBlock($doc, $pattern, $node->textContent, $node->getAttribute('data-lang'), $node->getAttribute('data-file')));
                $coloured = $coloured || $pattern === null;

                continue;
            }
            $imported = $doc->importNode($node, true);
            if ($imported instanceof DOMElement) {
                foreach (iterator_to_array($imported->getElementsByTagName('img')) as $img) {
                    $img->setAttribute('loading', 'lazy');
                    $img->setAttribute('decoding', 'async');
                }
                foreach (iterator_to_array($imported->getElementsByTagName('a')) as $a) {
                    if (preg_match('#^https?://#i', $a->getAttribute('href')) === 1) {
                        // noopener added to what the link says of itself (rel="sponsored" stays)
                        $a->setAttribute('rel', ProseMarkdown::rel($a->getAttribute('rel').' noopener'));
                    }
                }
            }
            $prose->appendChild($imported);
        }

        self::likeItsKind($prose);

        // a design with no code of its own: colours that suit a light or dark page, said once
        if ($coloured && $xpath->query('//style[@data-prose-code]')->length === 0) {
            $style = $doc->createElement('style');
            $style->setAttribute('data-prose-code', '');
            // mixed with the page's own words, so they read on a light design and on a dark one alike
            $style->appendChild($doc->createTextNode('.prose-code{overflow:auto;padding:1em 1.2em;border-radius:8px;background:rgba(127,127,127,.12);font-size:.9em;line-height:1.55}'
                .'.prose-code .t-c{opacity:.65;font-style:italic}.prose-code .t-k{color:color-mix(in oklab,currentColor 40%,#c026d3)}'
                .'.prose-code .t-s{color:color-mix(in oklab,currentColor 40%,#16a34a)}.prose-code .t-n{color:color-mix(in oklab,currentColor 40%,#d97706)}'
                .'.prose-code .t-f{color:color-mix(in oklab,currentColor 40%,#2563eb)}'));
            $prose->insertBefore($style, $prose->firstChild);
        }
    }

    /**
     * A block the owner added takes the class its kind has in the post: a heading in Corvel is drawn at its size by
     * class="h3", a list in The Developer by class="prose__ul", and one written without them read as body text. Only
     * where the post's blocks of that kind agree on one class, so a lead paragraph's is never given to another.
     */
    private static function likeItsKind(DOMElement $prose): void
    {
        foreach (['h2', 'h3', 'h4', 'ul', 'ol', 'blockquote'] as $tag) {
            $classed = [];
            $plain = [];
            foreach ($prose->childNodes as $node) {
                if ($node instanceof DOMElement && $node->tagName === $tag && ! $node->hasAttribute('data-prose-island')) {
                    $class = trim($node->getAttribute('class'));
                    if ($class === '') {
                        $plain[] = $node;
                    } else {
                        $classed[$class] = true;
                    }
                }
            }
            if (count($classed) === 1 && $plain !== []) {
                foreach ($plain as $node) {
                    $node->setAttribute('class', (string) array_key_first($classed));
                }
            }
        }
    }

    /** A code block: the design's, with its file name and language, or a plain one. */
    private static function codeBlock(DOMDocument $doc, ?DOMElement $pattern, string $code, string $language, string $file): DOMElement
    {
        $language = CodeColours::language($language);
        $file = trim($file);
        $marked = CodeColours::marked(rtrim($code, "\n"), $language);

        if ($pattern === null) {
            $pre = $doc->createElement('pre');
            $pre->setAttribute('class', 'prose-code');
            $pre->setAttribute('data-lang', $language);
            if ($file !== '') {
                $pre->setAttribute('data-file', $file);
                $pre->setAttribute('aria-label', $file.', code');
            }
            $pre->setAttribute('tabindex', '0');
            $inner = $doc->createElement('code');
            $inner->setAttribute('class', 'lang-'.$language);
            self::fill($doc, $inner, $marked);
            $pre->appendChild($inner);

            return $pre;
        }

        // a copy each time (the pattern is always this page's): importNode hands back the very node when it is already
        // the document's, and every code block of a post was the one element moved to the last (the pilot walk, 11 Dec 2026)
        $block = $pattern->cloneNode(true);
        // the design's pattern is a sample: its keys and editor marks go, its classes and Copy button stay
        foreach ([$block, ...iterator_to_array((new DOMXPath($doc))->query('.//*', $block))] as $node) {
            if ($node instanceof DOMElement) {
                foreach (iterator_to_array($node->attributes) as $attribute) {
                    $name = strtolower($attribute->name);
                    if (str_starts_with($name, 'data-edit') || in_array($name, ['data-field', 'data-kit-reached', 'data-style', 'data-style-props'], true)) {
                        $node->removeAttribute($attribute->name);
                    }
                }
            }
        }
        $xpath = new DOMXPath($doc);
        $inner = $xpath->query('descendant-or-self::code', $block)->item(0);
        if (! $inner instanceof DOMElement) {
            $inner = $doc->createElement('code');
            ($xpath->query('descendant-or-self::pre', $block)->item(0) ?? $block)->appendChild($inner);
        }
        $classes = array_filter(preg_split('/\s+/', $inner->getAttribute('class')) ?: [], fn (string $one) => $one !== '' && ! preg_match('/^(lang|language)-/', $one));
        $inner->setAttribute('class', trim(implode(' ', [...$classes, 'lang-'.$language])));
        self::fill($doc, $inner, $marked);

        $named = $xpath->query('.//*[contains(concat(" ", normalize-space(@class), " "), " code__file ")] | .//*[@data-code-file]', $block)->item(0);
        if ($named instanceof DOMElement) {
            $named->textContent = $file !== '' ? $file : CodeColours::LANGUAGES[$language];
        }
        $said = $file !== '' ? $file : CodeColours::LANGUAGES[$language];
        foreach (iterator_to_array($xpath->query('descendant-or-self::*[@aria-label]', $block)) as $labelled) {
            if ($labelled instanceof DOMElement) {
                $label = $labelled->getAttribute('aria-label');
                $labelled->setAttribute('aria-label', str_starts_with($label, 'Copy') ? 'Copy '.$said : $said.', code');
            }
        }
        $block->setAttribute('data-lang', $language);
        $file !== '' ? $block->setAttribute('data-file', $file) : $block->removeAttribute('data-file');

        return $block;
    }

    private static function fill(DOMDocument $doc, DOMElement $into, string $marked): void
    {
        while ($into->firstChild) {
            $into->removeChild($into->firstChild);
        }
        $parsed = self::parse('<pre>'.$marked.'</pre>');
        $pre = $parsed->getElementsByTagName('pre')->item(0);
        foreach (iterator_to_array($pre?->childNodes ?? []) as $child) {
            $into->appendChild($doc->importNode($child, true));
        }
    }

    private static function block(DOMNode $node, DOMDocument $out): ?DOMElement
    {
        if (! $node instanceof DOMElement) {
            return null;
        }
        $tag = strtolower($node->tagName);
        // what a pasted page or another editor writes for these: a heading is a heading, a section's words are words
        $tag = match ($tag) {
            'h1' => 'h2', 'h5', 'h6' => 'h4', 'section', 'article', 'main' => 'div-words',
            default => $tag,
        };

        if ($tag === 'div-words' || ($tag === 'div' && ! $node->hasAttribute('data-prose-island'))) {
            // a wrapper's own blocks, or its words as a paragraph
            $holder = $out->createElement('div');
            $paragraph = null;
            foreach (iterator_to_array($node->childNodes) as $child) {
                $inner = self::block($child, $out);
                if ($inner !== null) {
                    $paragraph = null;
                    self::appendFlat($holder, $inner);
                } elseif (($inline = self::inline($child, $out)) !== null && trim($inline->textContent) !== '') {
                    $paragraph ??= $holder->appendChild($out->createElement('p'));
                    $paragraph->appendChild($inline);
                }
            }

            return $holder->childNodes->length === 1 ? $holder->firstChild : self::unwrapped($holder, $out);
        }
        if (! in_array($tag, self::BLOCKS, true)) {
            return null;
        }

        return match ($tag) {
            'hr' => $out->createElement('hr'),
            'div' => self::island($node, $out),
            'pre' => self::code($node, $out),
            'figure' => self::figure($node, $out),
            'ul', 'ol' => self::listOf($node, $tag, $out),
            default => self::wordsIn($node, $tag, $out),
        };
    }

    private static function unwrapped(DOMElement $holder, DOMDocument $out): ?DOMElement
    {
        // several blocks from one wrapper are written one after another by the caller's loop: kept as a run
        if ($holder->childNodes->length === 0) {
            return null;
        }
        $run = $out->createElement('div');
        $run->setAttribute('data-prose-run', '');
        foreach (iterator_to_array($holder->childNodes) as $child) {
            $run->appendChild($child);
        }

        return $run;
    }

    /** A run of blocks from one wrapper is its blocks, one after another, never a wrapper in the post. */
    private static function appendFlat(DOMElement $into, DOMElement $block): void
    {
        if ($block->tagName === 'div' && $block->hasAttribute('data-prose-run')) {
            foreach (iterator_to_array($block->childNodes) as $child) {
                $into->appendChild($child);
            }

            return;
        }
        $into->appendChild($block);
    }

    private static function island(DOMElement $node, DOMDocument $out): ?DOMElement
    {
        $id = (string) preg_replace('/[^a-z0-9-]/', '', strtolower($node->getAttribute('data-prose-island')));
        if ($id === '') {
            return null;
        }
        $kept = $out->createElement('div');
        $kept->setAttribute('data-prose-island', $id);

        return $kept;
    }

    private static function code(DOMElement $node, DOMDocument $out): DOMElement
    {
        $code = $node->getElementsByTagName('code')->item(0);
        $language = $node->getAttribute('data-lang');
        if ($language === '' && $code instanceof DOMElement && preg_match('/(?:^|\s)(?:lang|language)-([\w+#-]+)/', $code->getAttribute('class'), $named) === 1) {
            $language = $named[1];
        }
        $pre = $out->createElement('pre');
        $pre->setAttribute('data-lang', CodeColours::language($language));
        $file = trim(mb_substr((string) preg_replace('/[\x00-\x1F<>"]/u', '', $node->getAttribute('data-file')), 0, 120));
        if ($file !== '') {
            $pre->setAttribute('data-file', $file);
        }
        $inner = $out->createElement('code');
        $inner->appendChild($out->createTextNode(self::textOf($code ?? $node)));
        $pre->appendChild($inner);

        return $pre;
    }

    /** A code block's words as typed: a line break (a <br> or a <div> per line from a browser) is a new line. */
    private static function textOf(DOMNode $node): string
    {
        $text = '';
        foreach ($node->childNodes as $child) {
            if ($child->nodeType === XML_TEXT_NODE || $child->nodeType === XML_CDATA_SECTION_NODE) {
                $text .= $child->nodeValue;
            } elseif ($child instanceof DOMElement) {
                $tag = strtolower($child->tagName);
                if ($tag === 'br') {
                    $text .= "\n";
                } elseif (in_array($tag, ['div', 'p'], true)) {
                    $text .= ($text !== '' && ! str_ends_with($text, "\n") ? "\n" : '').self::textOf($child)."\n";
                } else {
                    $text .= self::textOf($child);
                }
            }
        }

        return $text;
    }

    private static function figure(DOMElement $node, DOMDocument $out): ?DOMElement
    {
        // the design's code block, as the page drew it
        if ($node->hasAttribute('data-code') || $node->getElementsByTagName('pre')->length > 0) {
            $pre = $node->getElementsByTagName('pre')->item(0);
            if (! $pre instanceof DOMElement) {
                return null;
            }
            $copy = $pre->cloneNode(true);
            if ($copy instanceof DOMElement) {
                $copy->setAttribute('data-lang', $node->getAttribute('data-lang'));
                $file = $node->getAttribute('data-file');
                if ($file === '') {
                    foreach ((new DOMXPath($node->ownerDocument))->query('.//*[contains(concat(" ", normalize-space(@class), " "), " code__file ")] | .//*[@data-code-file]', $node) as $named) {
                        $file = trim($named->textContent);
                        break;
                    }
                }
                $copy->setAttribute('data-file', $file);
            }

            return $copy instanceof DOMElement ? self::code($copy, $out) : null;
        }
        $img = $node->getElementsByTagName('img')->item(0);
        $picture = $img instanceof DOMElement ? self::picture($img, $out) : null;
        if ($picture === null) {
            return null;
        }
        $figure = self::classed($node, $out->createElement('figure'));
        $figure->appendChild($picture);
        $caption = $node->getElementsByTagName('figcaption')->item(0);
        if ($caption instanceof DOMElement && trim($caption->textContent) !== '') {
            $said = self::wordsIn($caption, 'figcaption', $out);
            if ($said !== null) {
                $figure->appendChild($said);
            }
        }

        return $figure;
    }

    private static function picture(DOMElement $img, DOMDocument $out): ?DOMElement
    {
        $src = trim($img->getAttribute('src'));
        if ($src === '' || ! self::isAnAddress($src, pictures: true)) {
            return null;
        }
        $picture = $out->createElement('img');
        $picture->setAttribute('src', $src);
        $picture->setAttribute('alt', trim(mb_substr($img->getAttribute('alt'), 0, 300)));

        return $picture;
    }

    private static function listOf(DOMElement $node, string $tag, DOMDocument $out): ?DOMElement
    {
        $list = self::classed($node, $out->createElement($tag));
        foreach ($node->childNodes as $child) {
            if ($child instanceof DOMElement && strtolower($child->tagName) === 'li') {
                $item = self::wordsIn($child, 'li', $out, nested: true);
                if ($item !== null) {
                    $list->appendChild($item);
                }
            }
        }

        return $list->childNodes->length > 0 ? $list : null;
    }

    /** The design's own class on a block (a lead paragraph), its names only; never the editor's (le-…). */
    private static function classed(DOMElement $from, DOMElement $to): DOMElement
    {
        $names = array_filter(preg_split('/\s+/', (string) preg_replace('/[^A-Za-z0-9_ -]/', '', $from->getAttribute('class'))) ?: [],
            fn (string $name) => $name !== '' && ! str_starts_with($name, 'le-'));
        if ($names !== []) {
            $to->setAttribute('class', implode(' ', array_slice(array_values($names), 0, 6)));
        }

        return $to;
    }

    private static function wordsIn(DOMElement $node, string $tag, DOMDocument $out, bool $nested = false): ?DOMElement
    {
        $block = self::classed($node, $out->createElement($tag));
        foreach ($node->childNodes as $child) {
            if ($nested && $child instanceof DOMElement && in_array(strtolower($child->tagName), ['ul', 'ol'], true)) {
                $inner = self::listOf($child, strtolower($child->tagName), $out);
                if ($inner !== null) {
                    $block->appendChild($inner);
                }

                continue;
            }
            if ($tag === 'blockquote' && $child instanceof DOMElement && strtolower($child->tagName) === 'p') {
                $paragraph = self::wordsIn($child, 'p', $out);
                if ($paragraph !== null) {
                    $block->appendChild($paragraph);
                }

                continue;
            }
            $inline = self::inline($child, $out);
            if ($inline !== null) {
                $block->appendChild($inline);
            }
        }
        // a heading or paragraph with no words is nothing; an empty line the owner left between paragraphs goes
        if (trim($block->textContent) === '' && $block->getElementsByTagName('img')->length === 0) {
            return null;
        }

        return $block;
    }

    private static function inline(DOMNode $node, DOMDocument $out): ?DOMNode
    {
        if ($node->nodeType === XML_TEXT_NODE) {
            // a browser writes a space it means to keep as a no-break one ("the <b>boring</b>&nbsp;tool"); a no-break
            // space on its own is a plain one, and one beside another space is kept
            return $out->createTextNode((string) preg_replace('/(?<![ \x{00A0}])\x{00A0}(?![ \x{00A0}])/u', ' ', (string) $node->nodeValue));
        }
        if (! $node instanceof DOMElement) {
            return null;
        }
        $tag = strtolower($node->tagName);
        $tag = match ($tag) { 'b' => 'strong', 'i' => 'em', 'strike' => 's', 'span', 'font', 'label', 'small', 'big', 'abbr', 'cite', 'q', 'time' => '', default => $tag };

        if ($tag === '' || ! in_array($tag, self::INLINE, true)) {
            // its words, without the element (a span a pasted page styled, a template's own marks)
            if (in_array($tag, ['script', 'style', 'template', 'svg', 'button', 'input', 'select', 'textarea', 'iframe', 'object', 'noscript'], true)) {
                return null;
            }
            $words = $out->createDocumentFragment();
            foreach ($node->childNodes as $child) {
                $inner = self::inline($child, $out);
                if ($inner !== null) {
                    $words->appendChild($inner);
                }
            }

            return $words->hasChildNodes() ? $words : null;
        }
        if ($tag === 'br') {
            return $out->createElement('br');
        }

        $element = $out->createElement($tag);
        if ($tag === 'a') {
            $href = trim($node->getAttribute('href'));
            if ($href === '' || ! self::isAnAddress($href)) {
                // a link to nowhere safe is its words
                $element = $out->createDocumentFragment();
            } else {
                $element->setAttribute('href', $href);
                // a link keeps the rel words it may carry (sponsored, nofollow) and a new tab
                $rel = ProseMarkdown::rel($node->getAttribute('rel'));
                if ($rel !== '') {
                    $element->setAttribute('rel', $rel);
                }
                if (strtolower(trim($node->getAttribute('target'))) === '_blank') {
                    $element->setAttribute('target', '_blank');
                }
            }
        }
        foreach ($node->childNodes as $child) {
            $inner = self::inline($child, $out);
            if ($inner !== null) {
                $element->appendChild($inner);
            }
        }

        return $element;
    }

    /** Web, mail, the page's own anchors and the site's own pages; for a picture, web and the site's own files. */
    private static function isAnAddress(string $address, bool $pictures = false): bool
    {
        if (preg_match('/[\x00-\x1F\s]/', $address) === 1 && preg_match('#^https?://#i', $address) !== 1) {
            return false;
        }
        if (preg_match('#^https?://#i', $address) === 1) {
            return true;
        }
        if (preg_match('#^[a-z][a-z0-9+.-]*:#i', $address) === 1) {
            return ! $pictures && preg_match('#^(mailto|tel):#i', $address) === 1;
        }

        return $pictures ? ! str_starts_with($address, '#') : true;
    }

    private static function parse(string $html): DOMDocument
    {
        $doc = new DOMDocument('1.0', 'UTF-8');
        libxml_use_internal_errors(true);
        $doc->loadHTML('<?xml encoding="UTF-8"><div>'.$html.'</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NOWARNING | LIBXML_NOERROR);
        libxml_clear_errors();
        foreach (iterator_to_array($doc->childNodes) as $child) {
            if ($child->nodeType === XML_PI_NODE) {
                $doc->removeChild($child);
            }
        }

        return $doc;
    }
}
