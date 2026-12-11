import { afterEach, describe, expect, it, vi } from 'vitest';
import { attachProse, blocksFor, codeText, languageOf, pastedHtml, pastedText, proseHtml, shortcutFor, fenceOf, isProseKey, postSaid } from '../../resources/js/prose-editor.js';

/*
 * A post's words, written on the page as one, like Medium (the owner, 11 Dec 2026: "it's difficult to write blogs on my
 * personal website, I bought the founder engineer"): what is saved, what a paste keeps, what typing at the start of a
 * line makes, and what "/" offers.
 */
const body = (html) => {
    const node = document.createElement('div');
    node.setAttribute('data-edit-prose', 'setting:tpl:post.prose');
    node.innerHTML = html;
    document.body.append(node);

    return node;
};

describe('a post written as one', () => {
    afterEach(() => { document.body.innerHTML = ''; });

    it('saves plain blocks, without the design\'s marks or the editor\'s own parts', () => {
        const post = body('<p data-edit="setting:tpl:a" class="lead">Hello <b>bold</b> <span class="x">plain</span> <a href="javascript:x()">bad</a> <a href="https://a.test">good</a></p>'
            + '<h1>Big</h1><div>a line the browser made</div><ul><li>one<ul><li>inner</li></ul></li></ul><hr>'
            + '<section class="stl" data-prose-island="1"><h2>Shop the look</h2></section>'
            + '<figure><img src="https://x.test/a.jpg" alt="A"><figcaption>Cap</figcaption></figure>'
            + '<div class="le-prose-codebar" data-le-chrome>chrome</div><p>   </p>');

        expect(proseHtml(post)).toBe('<p class="lead">Hello <strong>bold</strong> plain bad <a href="https://a.test">good</a></p>'
            + '<h2>Big</h2><p>a line the browser made</p><ul><li>one<ul><li>inner</li></ul></li></ul><hr>'
            + '<div data-prose-island="1"></div><figure><img src="https://x.test/a.jpg" alt="A"><figcaption>Cap</figcaption></figure>');
    });

    it('saves code as its words, with its language and file name, whatever the design drew it in', () => {
        const post = body('<figure class="code" data-code data-file="jobs.sql"><figcaption><span class="code__file">jobs.sql</span></figcaption>'
            + '<pre><code class="lang-sql"><span class="t-k">SELECT</span> 1;\n<span class="t-c">-- done</span></code></pre></figure>'
            + '<pre data-prose-code data-lang="js"><code>a &lt; b<br>next</code></pre>');

        expect(proseHtml(post)).toBe('<pre data-lang="sql" data-file="jobs.sql"><code>SELECT 1;\n-- done</code></pre>'
            + '<pre data-lang="js"><code>a &lt; b\nnext</code></pre>');
        expect(codeText(post.querySelector('pre[data-prose-code] code'))).toBe('a < b\nnext');
    });

    it('keeps from a paste only what a post is written in', () => {
        const docs = '<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1"><h1>Title</h1>'
            + '<p><span style="font-weight:700">Bold</span> and <span style="font-style:italic">italic</span></p>'
            + '<ul><li>one</li></ul><script>alert(1)</script></b>';

        expect(pastedHtml(docs)).toBe('<h2>Title</h2><p><strong>Bold</strong> and <em>italic</em></p><ul><li>one</li></ul>');
        expect(pastedText('First line\nsame paragraph\n\nSecond <b>')).toBe('<p>First line<br>same paragraph</p><p>Second &lt;b&gt;</p>');
    });

    it('makes a block from what is typed at the start of a line', () => {
        expect(shortcutFor('## ')).toBe('h2');
        expect(shortcutFor('# ')).toBe('h2');
        expect(shortcutFor('### ')).toBe('h3');
        expect(shortcutFor('> ')).toBe('blockquote');
        expect(shortcutFor('- ')).toBe('ul');
        expect(shortcutFor('1. ')).toBe('ol');
        // code waits for its language: "```" alone is still being typed
        expect(shortcutFor('```')).toBeNull();
        expect(shortcutFor('```bash')).toBeNull();
        expect(shortcutFor('``` ')).toBe('code');
        expect(shortcutFor('```bash ')).toBe('code');
        expect(fenceOf('```sql')).toBe('sql');
        expect(fenceOf('```')).toBe('');
        expect(fenceOf('a ```')).toBeNull();
        expect(shortcutFor('---')).toBe('hr');
        expect(shortcutFor('Hello ')).toBeNull();
        expect(languageOf('bash')).toBe('shell');
        expect(languageOf('lang-sql')).toBe('sql');
        expect(languageOf('klingon')).toBe('text');
    });

    it('finds the blocks "/" offers as the owner types', () => {
        expect(blocksFor('').length).toBe(8);
        expect(blocksFor('co').map((one) => one.id)).toEqual(['code']);
        expect(blocksFor('pic').map((one) => one.id)).toEqual(['image']);
        expect(blocksFor('list').map((one) => one.id)).toEqual(['ul', 'ol']);
        expect(blocksFor('zzz')).toEqual([]);
    });

    it('writes on the page, keeps the design\'s parts as they are, and saves when the owner pauses', async () => {
        vi.useFakeTimers();
        const post = body('<p data-edit="setting:tpl:a">Old words</p><section class="stl" data-prose-island="1"><h2 data-edit="setting:tpl:b">Shop the look</h2></section>'
            + '<figure class="code" data-code><pre><code class="lang-go" data-edit="setting:tpl:c"><span class="t-k">func</span> main()</code></pre></figure>');
        const save = vi.fn(async () => {});
        const handle = attachProse(post, { save, wait: 500, touch: false });

        expect(post.contentEditable).toBe('true');
        expect(post.querySelector('p').hasAttribute('data-edit')).toBe(false);
        expect(post.querySelector('[data-prose-island]').contentEditable).toBe('false');
        expect(post.querySelector('[data-prose-island] h2').getAttribute('data-edit')).toBe('setting:tpl:b');
        expect(post.querySelector('figure select').value).toBe('go');
        expect(post.querySelector('figure code').textContent).toBe('func main()');

        post.querySelector('p').textContent = 'New words';
        post.dispatchEvent(new Event('input', { bubbles: true }));
        expect(handle.dirty).toBe(true);
        await vi.advanceTimersByTimeAsync(600);

        expect(save).toHaveBeenCalledTimes(1);
        expect(save.mock.calls[0][0]).toBe('<p>New words</p><div data-prose-island="1"></div><pre data-lang="go"><code>func main()</code></pre>');
        expect(handle.dirty).toBe(false);
        handle.detach();
        vi.useRealTimers();
    });
});

describe('a post in a list of changes', () => {
    it('is said in words: how long, and how it starts, never its markup', async () => {
        const { changeSaid } = await import('../../resources/js/history.js');
        const html = '<p>When we started, I wanted <strong>Kubernetes</strong> &amp; more.</p><pre data-lang="sql"><code>SELECT 1;</code></pre><figure><img src="/a.jpg" alt=""></figure>';

        expect(isProseKey('tpl:0123456789ab.prose')).toBe(true);
        expect(isProseKey('tpl:0123456789ab.prose@n1')).toBe(true);
        expect(isProseKey('tpl:0123456789ab.text')).toBe(false);
        expect(postSaid(html).said).toBe('8 words, 1 code block, 1 picture: “When we started, I wanted Kubernetes & more.”');
        expect(postSaid('').said).toBe('0 words');
        expect(changeSaid({ key: 'tpl:0123456789ab.prose', what: 'the words of this post', after: html })).toBe('Your post: 8 words, 1 code block, 1 picture');
    });
});
