import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { closedMark, inlineMarkdown, looksLikeMarkdown, markdownHtml } from '../../resources/js/markdown.js';
import { pastedHtml, richPaste } from '../../resources/js/prose-editor.js';

/*
 * A post reads Markdown (the owner, 12 Dec 2026: "Does the blog post support markdown ... I mean both editor and the
 * live view"): a draft pasted in the editor, marks typed in a line, and Markdown that reaches a post without the editor
 * are made what they say, by the editor and by the server alike.
 */
const DRAFT = [
    '# How to generate your API documentation',
    '',
    'Postman makes it **quick** and *tidy*. Read [the guide](https://learning.postman.com/docs) or run `npm i -g newman`.',
    'This line is the same paragraph.  ',
    'And this one after a break.',
    '',
    '## Steps',
    '',
    '1. Make a collection',
    '2. Add examples',
    '   with their responses',
    '',
    '- one',
    '* two',
    '',
    '> Write it once,',
    '> publish it everywhere.',
    '',
    '```js app.js',
    'const ok = 1 < 2 && "yes";',
    '',
    'console.log(ok);',
    '```',
    '',
    '---',
    '',
    '![A chart of requests](https://example.com/chart.png "Requests")',
    '',
    '#### A small heading ###',
    '',
    'Plain *args, 5 * 3 * 2, snake_case_name, a_b and ~~gone~~ __strong__ _soft_.',
].join('\n');

const server = (texts) => JSON.parse(execFileSync('php', ['tools/markdown-html.php'], { input: JSON.stringify(texts), encoding: 'utf8' }));

describe('a post reads Markdown', () => {
    it('makes a draft the post blocks it says', () => {
        expect(markdownHtml(DRAFT)).toBe(
            '<h2>How to generate your API documentation</h2>'
            + '<p>Postman makes it <strong>quick</strong> and <em>tidy</em>. Read <a href="https://learning.postman.com/docs">the guide</a> or run <code>npm i -g newman</code>. This line is the same paragraph.<br>And this one after a break.</p>'
            + '<h2>Steps</h2>'
            + '<ol><li>Make a collection</li><li>Add examples with their responses</li></ol>'
            + '<ul><li>one</li><li>two</li></ul>'
            + '<blockquote><p>Write it once, publish it everywhere.</p></blockquote>'
            + '<pre data-lang="js" data-file="app.js"><code>const ok = 1 &lt; 2 &amp;&amp; &quot;yes&quot;;\n\nconsole.log(ok);</code></pre>'
            + '<hr>'
            + '<figure><img src="https://example.com/chart.png" alt="A chart of requests"></figure>'
            + '<h3>A small heading</h3>'
            + '<p>Plain *args, 5 * 3 * 2, snake_case_name, a_b and <del>gone</del> <strong>strong</strong> <em>soft</em>.</p>',
        );
    });

    it('is read the same by the server, rule for rule', () => {
        const texts = [DRAFT, 'plain words\n\nin two paragraphs', '<script>alert(1)</script> **x**', '```\nno fence end', '> a\n>\n> b',
            '1) one\n2) two', 'a [link](javascript:alert(1)) and [ok](/about)', '***', '`a` and `b`', '**unclosed and *also*',
            '<a href="https://laravel.com/cloud/pricing" rel="sponsored">Growth plan and above</a>.',
            "See <a href='https://x.com?a=1&amp;b=2' target=_blank rel=\"sponsored nofollow evil\">this</a>, <b>bold</b><br>and <a href=\"javascript:alert(1)\">bad</a> `<a href=x>code</a>`",
            '- <a href="/pricing">Pricing</a> with <em>care</em>'];
        expect(server(texts)).toEqual(texts.map(markdownHtml));
    });

    it('escapes words, so Markdown never carries markup of its own', () => {
        expect(markdownHtml('<img src=x onerror=alert(1)> **ok**')).toBe('<p>&lt;img src=x onerror=alert(1)&gt; <strong>ok</strong></p>');
        expect(inlineMarkdown('a & b')).toBe('a &amp; b');
    });

    it('tells a Markdown draft from plain words', () => {
        expect(looksLikeMarkdown(DRAFT)).toBe(true);
        expect(looksLikeMarkdown('## Steps')).toBe(true);
        expect(looksLikeMarkdown('Just a sentence, with 5 * 3 in it.\n\nAnd another.')).toBe(false);
        expect(looksLikeMarkdown('- a single dash line')).toBe(false);
        expect(looksLikeMarkdown('- one\n- two')).toBe(true);
        expect(looksLikeMarkdown('see [this](https://example.com)')).toBe(true);
    });

    it('takes a draft pasted as Markdown, not a page pasted with its own shape', () => {
        expect(richPaste('<h2>Title</h2><p><strong>x</strong></p>')).toBe(true);
        expect(richPaste('<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid"><span>x</span></b>')).toBe(false);
        // a code editor's copy: coloured lines, no shape of its own
        expect(richPaste('<div style="color:#ccc"><div><span style="color:#569cd6">##</span><span> Steps</span></div></div>')).toBe(false);
        expect(pastedHtml(markdownHtml('## Steps\n\n- one\n- two\n\nA **bold** [link](https://example.com).')))
            .toBe('<h2>Steps</h2><ul><li>one</li><li>two</li></ul><p>A <strong>bold</strong> <a href="https://example.com">link</a>.</p>');
    });

    it('takes a link written in HTML as a link, with the rel it carries', () => {
        expect(markdownHtml('<a href="https://laravel.com/cloud/pricing" rel="sponsored">Growth plan and above</a>.'))
            .toBe('<p><a href="https://laravel.com/cloud/pricing" rel="sponsored">Growth plan and above</a>.</p>');
        expect(looksLikeMarkdown('<a href="https://laravel.com/cloud/pricing" rel="sponsored">Growth plan and above</a>.')).toBe(true);
        expect(inlineMarkdown('<a href="javascript:alert(1)">bad</a>')).toBe('&lt;a href=&quot;javascript:alert(1)&quot;&gt;bad&lt;/a&gt;');
        expect(inlineMarkdown('`<a href="/x">kept as code</a>`')).toBe('<code>&lt;a href=&quot;/x&quot;&gt;kept as code&lt;/a&gt;</code>');
        expect(pastedHtml('<p>Try <a href="https://x.com" rel="sponsored evil" target="_blank" onclick="x()">x</a></p>'))
            .toBe('<p>Try <a href="https://x.com" rel="sponsored" target="_blank">x</a></p>');
        expect(closedMark('the <a href="https://laravel.com/cloud/pricing" rel="sponsored">Growth plan</a>'))
            .toEqual({ tag: 'a', words: 'Growth plan', href: 'https://laravel.com/cloud/pricing', rel: 'sponsored', length: 75 });
        expect(closedMark('so <strong>this</strong>')).toEqual({ tag: 'strong', words: 'this', href: null, length: 21 });
    });

    it('closes a mark typed in a line', () => {
        expect(closedMark('Make it **quick**')).toEqual({ tag: 'strong', words: 'quick', href: null, length: 9 });
        expect(closedMark('Make it **quick*')).toBe(null);
        expect(closedMark('so *tidy*')).toEqual({ tag: 'em', words: 'tidy', href: null, length: 6 });
        expect(closedMark('run `npm i`')).toEqual({ tag: 'code', words: 'npm i', href: null, length: 7 });
        expect(closedMark('read [the guide](https://example.com/docs)')).toEqual({ tag: 'a', words: 'the guide', href: 'https://example.com/docs', length: 37 });
        expect(closedMark('call f(x)')).toBe(null);
        expect(closedMark('a [bad](javascript:alert(1))')).toBe(null);
        expect(closedMark('snake_case_')).toBe(null);
        expect(closedMark('5 * 3 *')).toBe(null);
        expect(closedMark('~~old~~')).toEqual({ tag: 'del', words: 'old', href: null, length: 7 });
    });
});
