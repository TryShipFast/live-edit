<?php

namespace ShipFast\LiveEdit\Support;

use DOMDocument;
use DOMElement;
use DOMText;
use DOMXPath;

/**
 * Markdown, as a post is written (the owner, 12 Dec 2026: "Does the blog post support markdown ... I mean both editor
 * and the live view"). The browser's reading of it is resources/js/markdown.js; this is the same, rule for rule, so a
 * draft pasted in the editor and Markdown that reaches a post without the editor (a value saved as words, a post
 * written before the editor read Markdown) are drawn alike on the live site.
 *
 * Words are escaped first; only these rules make markup. What a post may hold is decided after, by ProseHtml::clean.
 */
final class ProseMarkdown
{
    private const FENCE = '/^ {0,3}```\s*([\w+#.-]*)\s*(.*?)\s*$/u';

    private const FENCE_END = '/^ {0,3}```\s*$/u';

    private const HEADING = '/^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/u';

    private const RULE = '/^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/u';

    private const QUOTE = '/^ {0,3}>\s?(.*)$/u';

    private const BULLET = '/^\s{0,3}[-*+]\s+(.*)$/u';

    private const NUMBER = '/^\s{0,3}\d{1,9}[.)]\s+(.*)$/u';

    private const PICTURE = '/^\s*!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"[^"]*")?\s*\)\s*$/u';

    private static function escape(string $text): string
    {
        return str_replace(['&', '<', '>', '"'], ['&amp;', '&lt;', '&gt;', '&quot;'], $text);
    }

    /** A heading's level in a post: # and ## are its headings, ### and #### its subheadings (as the editor's shortcuts). */
    private static function headingTag(int $hashes): string
    {
        return $hashes <= 2 ? 'h2' : ($hashes <= 4 ? 'h3' : 'h4');
    }

    /** The rel words a link may carry (a sponsored or affiliate link says so to search engines). */
    public const RELS = ['sponsored', 'nofollow', 'ugc', 'noopener', 'noreferrer', 'external', 'me'];

    /** HTML's own marks in a line, as a post keeps them (b is strong, i is em). */
    private const TAGS = ['strong' => 'strong', 'b' => 'strong', 'em' => 'em', 'i' => 'em', 'code' => 'code', 'del' => 'del', 's' => 's', 'u' => 'u', 'mark' => 'mark', 'sub' => 'sub', 'sup' => 'sup'];

    private static function decoded(string $value): string
    {
        return str_replace(['&quot;', '&#39;', '&#039;', '&lt;', '&gt;', '&amp;'], ['"', "'", "'", '<', '>', '&'], $value);
    }

    /**
     * A link written in HTML, as a post keeps it: its address, the rel words it may carry, and a new tab; null for a
     * link to nowhere safe. Which addresses a post may link to is ProseHtml's to say.
     *
     * @return array{href: string, rel: string, target: string}|null
     */
    public static function anchorOf(string $attributes): ?array
    {
        $found = [];
        preg_match_all('/([\w-]+)\s*=\s*("([^"]*)"|\'([^\']*)\'|([^\s"\'>]+))/u', $attributes, $matches, PREG_SET_ORDER);
        foreach ($matches as $m) {
            $name = strtolower($m[1]);
            if (! array_key_exists($name, $found)) {
                $found[$name] = trim(self::decoded(($m[3] ?? '') !== '' ? $m[3] : ((($m[4] ?? '') !== '') ? $m[4] : ($m[5] ?? ''))));
            }
        }
        $href = $found['href'] ?? '';
        if ($href === '' || preg_match('/^(javascript|data|vbscript):/i', (string) preg_replace('/[\s\x00-\x1f]/', '', $href)) === 1) {
            return null;
        }

        return ['href' => $href, 'rel' => self::rel($found['rel'] ?? ''), 'target' => strtolower($found['target'] ?? '') === '_blank' ? '_blank' : ''];
    }

    /** The rel words a post keeps, once each, in the order given. */
    public static function rel(string $rel): string
    {
        return implode(' ', array_values(array_unique(array_filter(preg_split('/\s+/', strtolower($rel)) ?: [], fn (string $one) => in_array($one, self::RELS, true)))));
    }

    /** @param  array{href: string, rel: string, target: string}  $anchor */
    private static function anchorHtml(array $anchor): string
    {
        return '<a href="'.self::escape($anchor['href']).'"'.($anchor['rel'] !== '' ? ' rel="'.$anchor['rel'].'"' : '').($anchor['target'] !== '' ? ' target="'.$anchor['target'].'"' : '').'>';
    }

    /**
     * Markdown in a line of words, the words escaped: `code`, [links](…), **bold**, *italic*, ~~struck~~; and HTML's
     * own marks written as words (<a href="…" rel="sponsored">, <strong>, <br>), as a post keeps them.
     */
    public static function inline(string $text): string
    {
        $kept = [];
        $keep = function (string $html) use (&$kept): string {
            $kept[] = $html;

            return "\0".(count($kept) - 1)."\0";
        };
        $raw = (string) preg_replace_callback('/`([^`\n]+)`/u', fn (array $m) => $keep('<code>'.self::escape($m[1]).'</code>'), $text);
        $raw = (string) preg_replace_callback('/<a\s+([^>]*)>([\s\S]*?)<\/a\s*>/iu', function (array $m) use ($keep): string {
            $anchor = self::anchorOf($m[1]);

            return $anchor !== null ? $keep(self::anchorHtml($anchor).self::inline($m[2]).'</a>') : $m[0];
        }, $raw);
        $raw = (string) preg_replace_callback('/<(strong|b|em|i|code|del|s|u|mark|sub|sup)>([\s\S]*?)<\/\1\s*>/iu', function (array $m) use ($keep): string {
            $tag = self::TAGS[strtolower($m[1])];

            return $keep("<{$tag}>".(strtolower($m[1]) === 'code' ? self::escape($m[2]) : self::inline($m[2]))."</{$tag}>");
        }, $raw);
        $raw = (string) preg_replace_callback('/<br\s*\/?>/iu', fn () => $keep('<br>'), $raw);
        $out = self::escape($raw);
        $out = (string) preg_replace_callback('/!\[([^\]]*)\]\(\s*([^)\s]+?)(?:\s+&quot;[^&]*&quot;)?\s*\)/u', fn (array $m) => $m[1], $out);
        $out = (string) preg_replace_callback('/\[([^\]\n]+)\]\(\s*([^)\s]+?)(?:\s+&quot;[^&]*&quot;)?\s*\)/u', fn (array $m) => $keep('<a href="'.$m[2].'">'.$m[1].'</a>'), $out);
        $out = (string) preg_replace('/\*\*(?=\S)([^\n]+?)(?<=\S)\*\*/u', '<strong>$1</strong>', $out);
        $out = (string) preg_replace('/(?<![\w])__(?=\S)([^\n]+?)(?<=\S)__(?![\w])/u', '<strong>$1</strong>', $out);
        $out = (string) preg_replace('/(?<![\w*])\*(?=[^\s*])([^\n*]+?)(?<=[^\s*])\*(?![\w*])/u', '<em>$1</em>', $out);
        $out = (string) preg_replace('/(?<![\w])_(?=[^\s_])([^\n_]+?)(?<=[^\s_])_(?![\w])/u', '<em>$1</em>', $out);
        $out = (string) preg_replace('/~~(?=\S)([^\n]+?)(?<=\S)~~/u', '<del>$1</del>', $out);

        return (string) preg_replace_callback('/\0(\d+)\0/', fn (array $m) => $kept[(int) $m[1]], $out);
    }

    private static function startsABlock(string $line): bool
    {
        foreach ([self::FENCE, self::HEADING, self::RULE, self::QUOTE, self::BULLET, self::NUMBER, self::PICTURE] as $rule) {
            if (preg_match($rule, $line) === 1) {
                return true;
            }
        }

        return false;
    }

    /** Markdown as a post's blocks. */
    public static function html(string $text): string
    {
        $lines = explode("\n", str_replace("\t", '    ', (string) preg_replace('/\r\n?/', "\n", $text)));
        $out = [];
        $at = 0;
        $count = count($lines);

        while ($at < $count) {
            $line = $lines[$at];
            if (trim($line) === '') {
                $at++;

                continue;
            }
            if (preg_match(self::FENCE, $line, $fence) === 1) {
                $code = [];
                $at++;
                while ($at < $count && preg_match(self::FENCE_END, $lines[$at]) !== 1) {
                    $code[] = $lines[$at++];
                }
                $at++;
                // the blank lines at a fence's edges are not the code's
                while ($code !== [] && trim($code[0]) === '') {
                    array_shift($code);
                }
                while ($code !== [] && trim($code[count($code) - 1]) === '') {
                    array_pop($code);
                }
                $file = $fence[2] !== '' ? ' data-file="'.self::escape($fence[2]).'"' : '';
                $out[] = '<pre data-lang="'.self::escape(strtolower($fence[1])).'"'.$file.'><code>'.self::escape(implode("\n", $code)).'</code></pre>';

                continue;
            }
            if (preg_match(self::HEADING, $line, $heading) === 1) {
                $tag = self::headingTag(strlen($heading[1]));
                $out[] = "<{$tag}>".self::inline($heading[2])."</{$tag}>";
                $at++;

                continue;
            }
            if (preg_match(self::RULE, $line) === 1) {
                $out[] = '<hr>';
                $at++;

                continue;
            }
            if (preg_match(self::PICTURE, $line, $picture) === 1) {
                $out[] = '<figure><img src="'.self::escape($picture[2]).'" alt="'.self::escape($picture[1]).'"></figure>';
                $at++;

                continue;
            }
            if (preg_match(self::QUOTE, $line) === 1) {
                $said = [];
                while ($at < $count && preg_match(self::QUOTE, $lines[$at], $one) === 1) {
                    $said[] = $one[1];
                    $at++;
                }
                $parts = array_values(array_filter(array_map('trim', preg_split('/\n\s*\n/', implode("\n", $said)) ?: []), fn (string $part) => $part !== ''));
                $out[] = '<blockquote>'.implode('', array_map(fn (string $part) => '<p>'.implode(' ', array_map([self::class, 'inline'], explode("\n", $part))).'</p>', $parts)).'</blockquote>';

                continue;
            }
            $list = preg_match(self::BULLET, $line) === 1 ? ['ul', self::BULLET] : (preg_match(self::NUMBER, $line) === 1 ? ['ol', self::NUMBER] : null);
            if ($list !== null) {
                [$tag, $rule] = $list;
                $items = [];
                while ($at < $count) {
                    if (preg_match($rule, $lines[$at], $one) === 1) {
                        $items[] = [$one[1]];
                        $at++;
                    } elseif ($items !== [] && trim($lines[$at]) !== '' && preg_match('/^\s{2,}\S/u', $lines[$at]) === 1 && ! self::startsABlock(trim($lines[$at]))) {
                        // a line under an item, indented, is more of its words
                        $items[count($items) - 1][] = trim($lines[$at]);
                        $at++;
                    } else {
                        break;
                    }
                }
                $out[] = "<{$tag}>".implode('', array_map(fn (array $words) => '<li>'.implode(' ', array_map([self::class, 'inline'], $words)).'</li>', $items))."</{$tag}>";

                continue;
            }
            $words = [];
            while ($at < $count && trim($lines[$at]) !== '' && ($words === [] || ! self::startsABlock($lines[$at]))) {
                $words[] = $lines[$at++];
            }
            // two spaces (or a backslash) at a line's end is a line break; otherwise the lines are one paragraph
            $last = count($words) - 1;
            $paragraph = '';
            foreach ($words as $n => $one) {
                $broken = preg_match('/(?: {2,}|\\\\)$/', $one) === 1;
                $paragraph .= self::inline(trim((string) preg_replace('/(?: {2,}|\\\\)$/', '', $one)));
                if ($n < $last) {
                    $paragraph .= $broken ? '<br>' : ' ';
                }
            }
            $out[] = '<p>'.$paragraph.'</p>';
        }

        return implode('', $out);
    }

    /** Is this a value of words with no markup at all (Markdown, or plain words, never a post the editor wrote)? */
    public static function isWords(string $value): bool
    {
        return preg_match('/<\/?[a-z][^>]*>|<!--/i', $value) !== 1;
    }

    /**
     * Markdown left in a post the editor wrote, made what it says: a paragraph that is a Markdown block (a heading,
     * a list, a quote, a fenced code block across paragraphs, a picture) becomes that block, and marks in a line
     * (**bold**, [links](…), `code`) become theirs. Words in code, links and the design's kept parts are left alone.
     */
    public static function inPost(string $html): string
    {
        if (! str_contains($html, '#') && ! str_contains($html, '*') && ! str_contains($html, '`') && ! str_contains($html, '](')
            && ! str_contains($html, '__') && ! str_contains($html, '~~') && ! str_contains($html, '&gt;') && ! str_contains($html, '&lt;') && ! preg_match('/<p>\s*(?:[-+]|\d{1,9}[.)])\s/', $html)) {
            return $html;
        }
        $doc = new DOMDocument('1.0', 'UTF-8');
        $previous = libxml_use_internal_errors(true);
        $doc->loadHTML('<?xml encoding="UTF-8"><div id="prose-markdown">'.$html.'</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);
        $root = $doc->getElementById('prose-markdown');
        if (! $root instanceof DOMElement) {
            return $html;
        }

        // blocks: a paragraph of words only (and line breaks) that opens a Markdown block
        $children = iterator_to_array($root->childNodes);
        for ($i = 0; $i < count($children); $i++) {
            $node = $children[$i];
            if (! self::isPlainParagraph($node)) {
                continue;
            }
            $text = self::paragraphText($node);
            if (! self::startsABlock(explode("\n", $text)[0])) {
                continue;
            }
            $taken = [$node];
            // a fence opened and not closed in this paragraph runs on through the paragraphs after it
            if (preg_match(self::FENCE, explode("\n", $text)[0]) === 1 && ! self::fenceCloses($text)) {
                for ($j = $i + 1; $j < count($children); $j++) {
                    if (! self::isPlainParagraph($children[$j])) {
                        continue;
                    }
                    $more = self::paragraphText($children[$j]);
                    $text .= "\n\n".$more;
                    $taken[] = $children[$j];
                    if (preg_match('/(^|\n) {0,3}```\s*$/u', $more) === 1) {
                        break;
                    }
                }
                $i = $j;
            }
            $made = self::html($text);
            $fragment = $doc->createDocumentFragment();
            if ($made !== '' && @$fragment->appendXML(self::asXml($made))) {
                $root->insertBefore($fragment, $taken[0]);
                foreach ($taken as $gone) {
                    $root->removeChild($gone);
                }
            }
        }

        // marks in a line, in any text not in code, a link or a kept part of the design
        $xpath = new DOMXPath($doc);
        foreach (iterator_to_array($xpath->query('.//text()[not(ancestor::pre or ancestor::code or ancestor::a or ancestor::*[@data-prose-island])]', $root)) as $text) {
            if (! $text instanceof DOMText || ! preg_match('/[*_`~\]<]/', $text->data)) {
                continue;
            }
            $made = self::inline($text->data);
            if ($made === self::escape($text->data)) {
                continue;
            }
            $fragment = $doc->createDocumentFragment();
            if (@$fragment->appendXML(self::asXml($made)) && $text->parentNode !== null) {
                $text->parentNode->replaceChild($fragment, $text);
            }
        }

        $out = '';
        foreach ($root->childNodes as $child) {
            $out .= $doc->saveHTML($child);
        }

        return $out;
    }

    private static function isPlainParagraph(mixed $node): bool
    {
        if (! $node instanceof DOMElement || $node->tagName !== 'p' || $node->attributes->length > 0) {
            return false;
        }
        foreach ($node->childNodes as $child) {
            if ($child instanceof DOMElement && $child->tagName !== 'br') {
                return false;
            }
        }

        return true;
    }

    private static function paragraphText(DOMElement $paragraph): string
    {
        $text = '';
        foreach ($paragraph->childNodes as $child) {
            $text .= $child instanceof DOMElement ? "\n" : $child->textContent;
        }

        return $text;
    }

    private static function fenceCloses(string $text): bool
    {
        $lines = explode("\n", $text);
        array_shift($lines);
        foreach ($lines as $line) {
            if (preg_match(self::FENCE_END, $line) === 1) {
                return true;
            }
        }

        return false;
    }

    /** Made markup as XML a fragment takes (<br>, <hr>, <img> closed; HTML's named characters as numbers). */
    private static function asXml(string $html): string
    {
        $html = (string) preg_replace('/<(br|hr|img)([^>]*?)\s*\/?>/i', '<$1$2/>', $html);

        return (string) preg_replace_callback('/&(?!amp;|lt;|gt;|quot;|#)(\w+);/', fn (array $m) => html_entity_decode($m[0], ENT_HTML5, 'UTF-8'), $html);
    }
}
