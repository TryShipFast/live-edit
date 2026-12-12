/*
 * A post's words, written on the page as one, like Medium (the owner, 11 Dec 2026: "the blog post should feature
 * intelligent editors like Medium and also have a code highlighter"; "it's difficult to write blogs on my personal
 * website"). The body a template marks (data-edit-prose) becomes one place to write:
 *
 *   - Enter makes a new paragraph; a heading's Enter goes back to a paragraph.
 *   - A + beside an empty line, or "/" typed on one, offers a heading, a subheading, a list, a numbered list, a quote,
 *     code, a picture and a divider.
 *   - Selected words get a small bar: bold, italic, link, heading, subheading, quote, code. On a phone the bar stays
 *     above the keyboard while the post is being written.
 *   - Typing "## ", "### ", "> ", "- ", "1. ", "```" or "---" at the start of a line makes that block.
 *   - Pasted words keep their headings, lists, links, bold and italic, and nothing else.
 *   - Code is typed or pasted as it is, with its language and file name; it is coloured where it is drawn (CodeColours).
 *   - A part of the design that is not words (The Blogger's "Shop the look") stays where it is, edited as before.
 *
 * Saved a moment after the owner stops typing, as plain blocks (ProseHtml::clean on the server is the last word).
 */

import { anchorOf, closedMark, looksLikeMarkdown, markdownHtml } from './markdown.js';

export const PROSE = '[data-edit-prose]';

/** The languages a code block offers (CodeColours::LANGUAGES), in the words a person reads. */
export const LANGUAGES = [
    ['text', 'Plain text'], ['js', 'JavaScript'], ['ts', 'TypeScript'], ['php', 'PHP'], ['python', 'Python'], ['sql', 'SQL'],
    ['shell', 'Shell'], ['go', 'Go'], ['ruby', 'Ruby'], ['java', 'Java'], ['kotlin', 'Kotlin'], ['swift', 'Swift'],
    ['rust', 'Rust'], ['c', 'C'], ['cpp', 'C++'], ['csharp', 'C#'], ['dart', 'Dart'], ['html', 'HTML'], ['css', 'CSS'],
    ['json', 'JSON'], ['yaml', 'YAML'],
];

const ALIASES = {
    javascript: 'js', jsx: 'js', node: 'js', typescript: 'ts', tsx: 'ts', py: 'python', bash: 'shell', sh: 'shell',
    zsh: 'shell', console: 'shell', golang: 'go', rb: 'ruby', kt: 'kotlin', rs: 'rust', 'c++': 'cpp', cs: 'csharp',
    xml: 'html', scss: 'css', yml: 'yaml', plain: 'text', txt: 'text',
};

export const languageOf = (name) => {
    const bare = String(name ?? '').trim().toLowerCase().replace(/^(lang|language)-/, '');
    if (LANGUAGES.some(([id]) => id === bare)) return bare;

    return ALIASES[bare] ?? 'text';
};

/** What the + and / menus offer, with the words typed after "/" that find each. */
export const BLOCKS = [
    { id: 'h2', label: 'Heading', words: 'heading title h2' },
    { id: 'h3', label: 'Subheading', words: 'subheading h3 small heading' },
    { id: 'ul', label: 'Bulleted list', words: 'list bullet bulleted ul' },
    { id: 'ol', label: 'Numbered list', words: 'numbered list ordered ol 1' },
    { id: 'blockquote', label: 'Quote', words: 'quote blockquote' },
    { id: 'code', label: 'Code', words: 'code snippet pre block' },
    { id: 'image', label: 'Picture', words: 'image picture photo img' },
    { id: 'hr', label: 'Divider', words: 'divider line rule hr separator' },
];

/** The blocks "/" finds for the words typed after it. */
export const blocksFor = (typed) => {
    const words = String(typed ?? '').trim().toLowerCase();
    if (!words) return BLOCKS;

    return BLOCKS.filter((block) => block.label.toLowerCase().startsWith(words) || block.words.split(' ').some((word) => word.startsWith(words)));
};

/** Typed at the start of a line, what it becomes ("## " a heading). */
export const shortcutFor = (line) => {
    const said = String(line ?? '').replace(/ /g, ' ');
    if (/^#{1,2} $/.test(said)) return 'h2';
    if (/^#{3,4} $/.test(said)) return 'h3';
    if (/^> $/.test(said)) return 'blockquote';
    if (/^[-*] $/.test(said)) return 'ul';
    if (/^1[.)] $/.test(said)) return 'ol';
    // code waits for the language to be typed: "```python" then a space (or Enter, see fenceOf)
    if (/^```[\w+#-]* $/.test(said)) return 'code';
    if (/^(---|\*\*\*)$/.test(said)) return 'hr';

    return null;
};

/** A post's key: its body written as one (".prose", a row's copy "@n…" after it). */
export const isProseKey = (key) => /\.prose(?:@[\w-]+)*$/.test(String(key ?? ''));

/**
 * A post said in words for a list of changes: what a reader meets first and how long it is, never its markup
 * (the pilot walk on The Founder Engineer, 11 Dec 2026: the review before Publish read "Text <p>When we started…").
 */
export const postSaid = (html) => {
    const saved = String(html ?? '');
    const text = saved.replace(/<pre\b[\s\S]*?<\/pre>/gi, ' ').replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ').trim();
    const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
    const words = text ? text.split(' ').length : 0;
    const codes = (saved.match(/<pre\b/gi) ?? []).length;
    const pictures = (saved.match(/<img\b/gi) ?? []).length;
    const size = [count(words, 'word'), codes ? count(codes, 'code block') : '', pictures ? count(pictures, 'picture') : ''].filter(Boolean).join(', ');
    const most = 80;
    const start = text.length <= most ? text : `${text.slice(0, text.lastIndexOf(' ', most) > most * 0.6 ? text.lastIndexOf(' ', most) : most).trim()}…`;

    return { text, size, said: start ? `${size}: “${start}”` : size };
};

/** The language of a line that opens code with Enter ("```sql"), or null when the line is not a fence. */
export const fenceOf = (line) => {
    const found = String(line ?? '').replace(/ /g, ' ').trim().match(/^```([\w+#-]*)$/);

    return found ? found[1] : null;
};

const SIMPLE = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'BLOCKQUOTE', 'HR', 'DIV']);
const KEEP_INLINE = new Set(['A', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'CODE', 'BR', 'MARK', 'SUB', 'SUP', 'DEL']);
const DROP = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'IFRAME', 'OBJECT', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'NOSCRIPT', 'SVG', 'META', 'LINK']);

/** The design's own class on a block (a lead paragraph): its names only, never the editor's. */
const classOf = (node) => {
    const names = String(node?.getAttribute?.('class') ?? '').replace(/[^A-Za-z0-9_ -]/g, '').split(/\s+/)
        .filter((name) => name && !name.startsWith('le-')).slice(0, 6);

    return names.length ? ` class="${names.join(' ')}"` : '';
};

const escape = (text) => String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Is this a code block: the design's own (figure[data-code]), a <pre>, or one the editor made. */
export const isCode = (node) => node?.nodeType === 1 && (node.matches('figure[data-code], pre, [data-prose-code]')
    || (node.tagName === 'FIGURE' && Boolean(node.querySelector('pre'))));

/** A part of the design that is not words: kept as it is (data-prose-island). */
export const isIsland = (node) => node?.nodeType === 1 && (node.hasAttribute('data-prose-island')
    || (!SIMPLE.has(node.tagName) && !isCode(node) && !(node.tagName === 'FIGURE' && node.querySelector('img'))));

/** A code block's words as typed: a <br> or a line's <div> is a new line. */
export const codeText = (node) => {
    let text = '';
    for (const child of node?.childNodes ?? []) {
        if (child.nodeType === 3) text += child.nodeValue;
        else if (child.nodeType === 1) {
            if (child.hasAttribute?.('data-le-chrome')) continue;
            if (child.tagName === 'BR') text += '\n';
            else if (child.tagName === 'DIV' || child.tagName === 'P') text += `${text && !text.endsWith('\n') ? '\n' : ''}${codeText(child)}\n`;
            else text += codeText(child);
        }
    }

    return text;
};

/** The words of a block, without the editor's or the design's marks: only what a post is written in. */
export const inlineHtml = (node) => {
    let out = '';
    for (const child of node?.childNodes ?? []) {
        if (child.nodeType === 3) {
            out += escape(child.nodeValue);
            continue;
        }
        if (child.nodeType !== 1 || child.hasAttribute('data-le-chrome') || DROP.has(child.tagName)) continue;
        const tag = { B: 'strong', I: 'em', STRIKE: 's' }[child.tagName] ?? child.tagName.toLowerCase();
        if (!KEEP_INLINE.has(tag.toUpperCase())) {
            out += inlineHtml(child);
            continue;
        }
        if (tag === 'br') {
            out += '<br>';
            continue;
        }
        if (tag === 'a') {
            const href = child.getAttribute('href') ?? '';
            // a link keeps the rel words it may carry (sponsored, nofollow) and a new tab, as the server does
            const anchor = anchorOf(`href="${escape(href)}" rel="${escape(child.getAttribute('rel') ?? '')}" target="${escape(child.getAttribute('target') ?? '')}"`);
            out += !anchor ? inlineHtml(child)
                : `<a href="${escape(anchor.href)}"${anchor.rel ? ` rel="${anchor.rel}"` : ''}${anchor.target ? ` target="${anchor.target}"` : ''}>${inlineHtml(child)}</a>`;
            continue;
        }
        out += `<${tag}>${inlineHtml(child)}</${tag}>`;
    }

    return out;
};

const listHtml = (list) => `<${list.tagName.toLowerCase()}${classOf(list)}>${[...list.children].filter((one) => one.tagName === 'LI').map((item) => {
    const nested = [...item.children].filter((one) => one.tagName === 'UL' || one.tagName === 'OL');
    const words = item.cloneNode(true);
    words.querySelectorAll(':scope > ul, :scope > ol').forEach((one) => one.remove());

    return `<li${classOf(item)}>${inlineHtml(words)}${nested.map(listHtml).join('')}</li>`;
}).join('')}</${list.tagName.toLowerCase()}>`;

/** The body as it is saved: plain blocks, code as its words, a kept part of the design by its place. */
export const proseHtml = (body) => {
    const out = [];
    let loose = '';
    const flush = () => {
        if (loose.trim()) out.push(`<p>${loose.trim()}</p>`);
        loose = '';
    };
    for (const node of body?.childNodes ?? []) {
        if (node.nodeType === 3) {
            loose += escape(node.nodeValue);
            continue;
        }
        if (node.nodeType !== 1 || node.hasAttribute('data-le-chrome') || DROP.has(node.tagName)) continue;
        if (KEEP_INLINE.has(node.tagName) || node.tagName === 'SPAN') {
            loose += inlineHtml({ childNodes: [node] });
            continue;
        }
        flush();
        if (isCode(node)) {
            const code = node.querySelector('code') ?? node.querySelector('pre') ?? node;
            const language = languageOf(node.dataset.lang || code.className.match(/(?:^|\s)(?:lang|language)-([\w+#-]+)/)?.[1]);
            const file = (node.dataset.file ?? '').trim();
            out.push(`<pre data-lang="${language}"${file ? ` data-file="${escape(file)}"` : ''}><code>${escape(codeText(code).replace(/\n+$/, ''))}</code></pre>`);
        } else if (node.hasAttribute('data-prose-island')) {
            out.push(`<div data-prose-island="${escape(node.getAttribute('data-prose-island'))}"></div>`);
        } else if (node.tagName === 'HR') {
            out.push('<hr>');
        } else if (node.tagName === 'UL' || node.tagName === 'OL') {
            out.push(listHtml(node));
        } else if (node.tagName === 'FIGURE') {
            const img = node.querySelector('img');
            const src = img?.getAttribute('src') ?? '';
            if (img && src && !/^\s*(javascript|data):/i.test(src)) {
                const caption = node.querySelector('figcaption');
                out.push(`<figure${classOf(node)}><img src="${escape(src)}" alt="${escape(img.getAttribute('alt') ?? '')}">${caption && caption.textContent.trim() ? `<figcaption>${inlineHtml(caption)}</figcaption>` : ''}</figure>`);
            }
        } else if (node.tagName === 'BLOCKQUOTE') {
            const words = [...node.children].some((one) => one.tagName === 'P')
                ? [...node.children].filter((one) => one.tagName === 'P').map((one) => `<p>${inlineHtml(one)}</p>`).join('')
                : inlineHtml(node);
            if (node.textContent.trim()) out.push(`<blockquote${classOf(node)}>${words}</blockquote>`);
        } else if (/^H[1-6]$/.test(node.tagName)) {
            const level = { H1: 'h2', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h4', H6: 'h4' }[node.tagName];
            if (node.textContent.trim()) out.push(`<${level}${classOf(node)}>${inlineHtml(node)}</${level}>`);
        } else if (node.tagName === 'P' || node.tagName === 'DIV') {
            const words = inlineHtml(node);
            if (node.textContent.trim() || node.querySelector('img')) out.push(`<p${node.tagName === 'P' ? classOf(node) : ''}>${words}</p>`);
        } else if (isIsland(node)) {
            // a part of the design the server did not number: kept by its words, as the design wrote it
            if (node.textContent.trim()) out.push(`<p>${inlineHtml(node)}</p>`);
        }
    }
    flush();

    // the caret's place-holder after a mark typed in Markdown is never saved
    return out.join('').replace(/\u200b/g, '');
};

/** Pasted words, as a post is written: headings, paragraphs, lists, quotes, code, links, bold and italic. */
export const pastedHtml = (html, doc = document) => {
    const parsed = new (doc.defaultView ?? window).DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    const body = parsed.body;
    body.querySelectorAll([...DROP].join(',')).forEach((one) => one.remove());
    // Google Docs wraps everything in a <b style="font-weight:normal">; a bold that is not bold is its words
    body.querySelectorAll('b[style*="font-weight:normal"], b[style*="font-weight: normal"]').forEach((b) => b.replaceWith(...b.childNodes));
    // words styled bold or italic by a stylesheet-less paste (Docs, Word) are bold or italic
    body.querySelectorAll('span[style]').forEach((span) => {
        const style = span.getAttribute('style') ?? '';
        let wrapped = null;
        if (/font-weight:\s*(bold|[6-9]00)/i.test(style)) wrapped = parsed.createElement('strong');
        if (/font-style:\s*italic/i.test(style)) {
            const em = parsed.createElement('em');
            if (wrapped) wrapped.append(em); else wrapped = em;
        }
        if (wrapped) {
            (wrapped.firstElementChild ?? wrapped).append(...span.childNodes);
            span.replaceWith(wrapped);
        }
    });
    // a pasted <div> per line is a paragraph per line
    body.querySelectorAll('div').forEach((div) => {
        if (![...div.children].some((child) => SIMPLE.has(child.tagName) || child.tagName === 'PRE' || child.tagName === 'FIGURE')) {
            const p = parsed.createElement('p');
            p.append(...div.childNodes);
            div.replaceWith(p);
        } else div.replaceWith(...div.childNodes);
    });
    body.querySelectorAll('section, article, main, header, footer, aside').forEach((one) => one.replaceWith(...one.childNodes));

    return proseHtml(body);
};

/** The characters that close Markdown in a line (see closedMark). */
const MARK_ENDS = ['*', '_', '`', '~', ')', '>'];

/** Pasted markup that carries a post's own shape (headings, bold, lists, links), not a code editor's coloured lines. */
export const richPaste = (html) => /<(h[1-6]|strong|em|ul|ol|li|blockquote|a|img|table)\b|<b\b(?![^>]*font-weight:\s*normal)|<i\b/i.test(String(html ?? ''));

/** Plain words pasted: a paragraph a blank line apart, a line break within one. */
export const pastedText = (text) => String(text ?? '').replace(/\r\n?/g, '\n').split(/\n{2,}/)
    .map((part) => part.trim()).filter(Boolean)
    .map((part) => `<p>${escape(part).replace(/\n/g, '<br>')}</p>`).join('');

/**
 * The body, written on the page. `save(html)` keeps it; `pickImage()` resolves to a picture's address (or null);
 * `notify(words)` says something. Returns { detach, flush, dirty }.
 */
export function attachProse(body, { save, pickImage = null, notify = () => {}, doc = document, wait = 1200, touch = null } = {}) {
    const win = doc.defaultView ?? window;
    const onTouch = touch ?? Boolean(win.matchMedia?.('(pointer: coarse)').matches);
    let dirty = false;
    let saving = null;
    let timer = null;
    let last = null;

    // what the design marked for click-to-edit inside the body is now written here: its marks go (kept aside, so
    // a part of the design kept as it is still opens as before)
    const takeOver = (node) => {
        for (const one of [node, ...node.querySelectorAll('*')]) {
            for (const name of [...one.getAttributeNames()]) {
                // a part's style handle too: the page's own outline and "Paragraph" label were drawn over the words being written
                if (name === 'data-edit' || name.startsWith('data-edit-') || name === 'data-kit-reached' || name === 'data-field' || name === 'data-style' || name === 'data-style-props') {
                    one.setAttribute(`data-prose-was-${name}`, one.getAttribute(name));
                    one.removeAttribute(name);
                }
            }
        }
    };

    const codeBar = (block) => {
        if (block.querySelector(':scope > [data-le-chrome].le-prose-codebar')) return;
        // a block drawn from a post says its language, and its file only when it has one: the name shown in its bar is
        // then the language's ("SQL"), not a file. Only the design's own sample takes its file from the bar.
        const drawn = block.hasAttribute('data-lang');
        block.dataset.lang = languageOf(block.dataset.lang || block.querySelector('code')?.className.match(/(?:lang|language)-([\w+#-]+)/)?.[1]);
        if (!block.dataset.file && !drawn) {
            const named = block.querySelector('.code__file, [data-code-file]');
            if (named?.textContent.trim()) block.dataset.file = named.textContent.trim();
        }
        const bar = doc.createElement('div');
        bar.className = 'le-prose-codebar';
        bar.setAttribute('data-le-chrome', '');
        bar.contentEditable = 'false';
        const language = doc.createElement('select');
        language.setAttribute('aria-label', 'Language of this code');
        for (const [id, label] of LANGUAGES) {
            const option = doc.createElement('option');
            option.value = id;
            option.textContent = label;
            language.append(option);
        }
        language.value = block.dataset.lang;
        const sayLanguage = () => {
            // a block with no file name says its language in its bar, as the page will
            const named = block.querySelector('.code__file, [data-code-file]');
            if (named && !block.dataset.file) named.textContent = LANGUAGES.find(([id]) => id === block.dataset.lang)?.[1] || 'Code';
        };
        language.addEventListener('change', () => { block.dataset.lang = language.value; sayLanguage(); changed(); });
        const file = doc.createElement('input');
        file.type = 'text';
        file.placeholder = 'File name (optional)';
        file.setAttribute('aria-label', 'File name of this code');
        file.value = block.dataset.file ?? '';
        file.addEventListener('input', () => {
            block.dataset.file = file.value.trim();
            const named = block.querySelector('.code__file, [data-code-file]');
            if (named) named.textContent = file.value.trim() || LANGUAGES.find(([id]) => id === block.dataset.lang)?.[1] || 'Code';
            changed();
        });
        const remove = doc.createElement('button');
        remove.type = 'button';
        remove.textContent = 'Remove code';
        remove.addEventListener('click', () => {
            const paragraph = doc.createElement('p');
            paragraph.append(doc.createElement('br'));
            block.replaceWith(paragraph);
            placeCaret(paragraph);
            changed();
        });
        bar.append(language, file, remove);
        block.prepend(bar);
    };

    // code: its words typed as they are; its colours come back when it is drawn
    const codeBlock = (block) => {
        block.contentEditable = 'false';
        block.setAttribute('data-prose-code', '');
        const code = block.querySelector('code') ?? block.querySelector('pre') ?? block;
        // the colours the page was drawn with stay while the code is read; lines a browser made are written out plain
        if (!code.hasAttribute('data-prose-typed') && [...code.querySelectorAll('*')].some((inner) => inner.tagName !== 'SPAN')) {
            const words = codeText(code);
            code.textContent = words.replace(/\n+$/, '');
        }
        code.setAttribute('data-prose-typed', '');
        code.contentEditable = 'plaintext-only';
        if (code.contentEditable !== 'plaintext-only') code.contentEditable = 'true';
        code.spellcheck = false;
        codeBar(block);

        return code;
    };

    const prepare = () => {
        for (const node of [...body.children]) {
            if (node.hasAttribute('data-le-chrome') || node.tagName === 'STYLE') continue;
            if (isCode(node)) {
                takeOver(node);
                codeBlock(node);
            } else if (isIsland(node)) {
                node.contentEditable = 'false';
            } else {
                takeOver(node);
            }
        }
        if (!body.textContent.trim() && !body.querySelector('img, [data-prose-island], [data-prose-code]')) {
            body.replaceChildren(Object.assign(doc.createElement('p'), { innerHTML: '<br>' }));
        }
    };

    const blockOf = (node) => {
        let at = node?.nodeType === 1 ? node : node?.parentNode;
        while (at && at.parentNode !== body) at = at.parentNode;

        return at && at.parentNode === body ? at : null;
    };
    const caretBlock = () => {
        const selection = win.getSelection();

        return selection?.rangeCount ? blockOf(selection.getRangeAt(0).startContainer) : null;
    };
    const placeCaret = (node, atEnd = false) => {
        const range = doc.createRange();
        range.selectNodeContents(node);
        range.collapse(!atEnd);
        const selection = win.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        node.focus?.();
    };

    const changed = () => {
        dirty = true;
        win.clearTimeout(timer);
        timer = win.setTimeout(() => void flush(), wait);
        showPlus();
    };

    const flush = async () => {
        win.clearTimeout(timer);
        if (!dirty) return saving;
        const html = proseHtml(body);
        if (html === last) {
            dirty = false;

            return saving;
        }
        dirty = false;
        saving = Promise.resolve(save(html)).then(() => { last = html; }, (error) => {
            dirty = true;
            notify(error?.message || 'Your post could not be saved. Check your connection; it will try again as you type.');
        });

        return saving;
    };

    // ---- making blocks ----
    const make = (kind, from = caretBlock()) => {
        const anchor = from && from.parentNode === body ? from : null;
        const words = anchor && !isCode(anchor) && !isIsland(anchor) && anchor.tagName !== 'HR' ? anchor : null;
        const put = (node) => {
            if (words && !words.textContent.trim() && !words.querySelector('img')) words.replaceWith(node);
            else if (anchor) anchor.after(node);
            else body.append(node);
        };
        if (kind === 'code') {
            // the design's own code block where it has one (in the post, or named for its posts), as the page will draw it
            const sample = body.querySelector('figure[data-code]') ?? doc.querySelector('template[data-prose-code]')?.content?.firstElementChild ?? null;
            let pre;
            if (sample) {
                pre = sample.cloneNode(true);
                for (const one of [pre, ...pre.querySelectorAll('*')]) {
                    for (const name of [...one.getAttributeNames()]) {
                        if (name.startsWith('data-edit') || name.startsWith('data-prose') || name.startsWith('data-style') || ['data-field', 'data-kit-reached', 'data-lang', 'data-file', 'contenteditable'].includes(name)) one.removeAttribute(name);
                    }
                }
                pre.querySelector(':scope > [data-le-chrome]')?.remove();
                const inner = pre.querySelector('code') ?? pre.querySelector('pre') ?? pre;
                inner.textContent = '';
                inner.append(doc.createTextNode(''));
                inner.removeAttribute('data-prose-typed');
                const named = pre.querySelector('.code__file, [data-code-file]');
                if (named) named.textContent = 'Code';
            } else {
                pre = doc.createElement('pre');
                pre.className = 'prose-code';
                const code = doc.createElement('code');
                code.append(doc.createTextNode(''));
                pre.append(code);
            }
            pre.setAttribute('data-lang', 'text');
            put(pre);
            const typed = codeBlock(pre);
            ensureAfter(pre);
            placeCaret(typed);
        } else if (kind === 'hr') {
            const hr = doc.createElement('hr');
            put(hr);
            placeCaret(ensureAfter(hr));
        } else if (kind === 'image') {
            if (!pickImage) return notify('Pictures cannot be added here.');
            void Promise.resolve(pickImage()).then((src) => {
                if (!src) return;
                const figure = doc.createElement('figure');
                const img = doc.createElement('img');
                img.src = src;
                img.alt = '';
                const caption = doc.createElement('figcaption');
                caption.setAttribute('data-placeholder', 'Say what the picture shows (optional)');
                figure.append(img, caption);
                put(figure);
                ensureAfter(figure);
                placeCaret(caption);
                changed();
            }, (error) => notify(error?.message || 'The picture could not be added.'));

            return;
        } else if (kind === 'ul' || kind === 'ol') {
            const list = doc.createElement(kind);
            const item = doc.createElement('li');
            item.innerHTML = words?.innerHTML && words.textContent.trim() ? inlineHtml(words) : '<br>';
            list.append(item);
            if (words) words.replaceWith(list); else put(list);
            placeCaret(item, true);
        } else if (kind === 'blockquote') {
            // a quote's words are paragraphs in it, so Enter makes another line of the quote, and an empty one leaves it
            const quote = doc.createElement('blockquote');
            const line = doc.createElement('p');
            line.innerHTML = words && words.textContent.trim() ? inlineHtml(words) : '<br>';
            quote.append(line);
            if (words) words.replaceWith(quote); else put(quote);
            placeCaret(line, true);
        } else {
            const block = doc.createElement(kind);
            block.innerHTML = words && words.textContent.trim() ? inlineHtml(words) : '<br>';
            if (words) words.replaceWith(block); else put(block);
            placeCaret(block, true);
        }
        changed();
    };
    const ensureAfter = (node) => {
        let next = node.nextElementSibling;
        if (!next || isCode(next) || isIsland(next) || next.tagName === 'HR') {
            next = doc.createElement('p');
            next.innerHTML = '<br>';
            node.after(next);
        }

        return next;
    };

    // ---- the + and / menu ----
    const plus = doc.createElement('button');
    plus.type = 'button';
    plus.className = 'le-prose-plus';
    plus.setAttribute('data-le-chrome', '');
    plus.setAttribute('aria-label', 'Add a heading, list, quote, code, picture or divider');
    plus.textContent = '+';
    plus.hidden = true;
    const menu = doc.createElement('div');
    menu.className = 'le-prose-menu';
    menu.setAttribute('data-le-chrome', '');
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    let slashFrom = null;
    let menuChoices = [];
    let menuAt = 0;
    const drawMenu = (choices) => {
        menuChoices = choices;
        menuAt = Math.min(menuAt, Math.max(0, choices.length - 1));
        menu.replaceChildren(...choices.map((block, index) => {
            const item = doc.createElement('button');
            item.type = 'button';
            item.setAttribute('role', 'menuitem');
            item.dataset.block = block.id;
            item.textContent = block.label;
            item.classList.toggle('is-active', index === menuAt);
            item.addEventListener('mousedown', (event) => event.preventDefault());
            item.addEventListener('click', () => choose(block.id));
            return item;
        }));
        if (!choices.length) menu.append(Object.assign(doc.createElement('p'), { textContent: 'Nothing called that. Keep typing, or press Escape.' }));
        // on a phone it says what it is and closes from its own button: there is no Escape key (owner, 12 Dec 2026)
        if (onTouch) {
            const head = doc.createElement('div');
            head.className = 'le-prose-menu-head';
            const close = doc.createElement('button');
            close.type = 'button';
            close.className = 'le-prose-menu-close';
            close.setAttribute('aria-label', 'Close');
            close.textContent = '×';
            close.addEventListener('mousedown', (event) => event.preventDefault());
            close.addEventListener('click', () => closeMenu());
            head.append(Object.assign(doc.createElement('span'), { textContent: 'Add' }), close);
            menu.prepend(head);
        }
    };
    const openMenu = (near, choices = BLOCKS) => {
        menuAt = 0;
        drawMenu(choices);
        const box = near.getBoundingClientRect();
        menu.hidden = false;
        if (onTouch && !bar.hidden) {
            // on a phone it opens above the docked tools, across the screen, never down among the editor's own bars
            // (owner, 12 Dec 2026, Galaxy Z Fold 4: it opened under the Ask AI box and could not be closed)
            const view = win.visualViewport;
            const above = bar.getBoundingClientRect().top - 8;
            const room = Math.max(120, above - ((view?.offsetTop ?? 0) + 8));
            menu.classList.add('is-docked');
            menu.style.left = '';
            menu.style.maxHeight = `${room}px`;
            menu.style.top = `${Math.max((view?.offsetTop ?? 0) + 8, above - Math.min(menu.scrollHeight, room))}px`;
        } else {
            menu.classList.remove('is-docked');
            menu.style.maxHeight = '';
            menu.style.top = `${win.scrollY + box.bottom + 6}px`;
            menu.style.left = `${win.scrollX + Math.max(8, Math.min(box.left, win.innerWidth - 240))}px`;
        }
        doc.getElementById('live-edit-ui')?.classList.add('le-prose-open');
    };
    const closeMenu = () => {
        menu.hidden = true;
        slashFrom = null;
        if (bar.hidden) doc.getElementById('live-edit-ui')?.classList.remove('le-prose-open');
    };
    // a tap anywhere else closes it
    const onPointerDown = (event) => {
        if (menu.hidden || menu.contains(event.target) || plus.contains(event.target) || bar.contains(event.target)) return;
        closeMenu();
    };
    const choose = (id) => {
        const block = caretBlock() ?? lastEmpty;
        // the "/" and what was typed after it go, the block takes their line
        if (slashFrom && block && block.textContent.trim().startsWith('/')) block.innerHTML = '<br>';
        closeMenu();
        if (block) placeCaret(block, true);
        make(id, block);
    };
    plus.addEventListener('mousedown', (event) => event.preventDefault());
    plus.addEventListener('click', () => (menu.hidden ? openMenu(plus) : closeMenu()));
    let lastEmpty = null;
    const showPlus = () => {
        const block = caretBlock();
        const empty = block && (block.tagName === 'P' || block.tagName === 'DIV') && !block.textContent.trim() && !block.querySelector('img');
        lastEmpty = empty ? block : lastEmpty;
        if (!empty) {
            plus.hidden = true;

            return;
        }
        const box = block.getBoundingClientRect();
        plus.style.top = `${win.scrollY + box.top + Math.max(0, (box.height - 32) / 2)}px`;
        plus.style.left = `${win.scrollX + Math.max(4, box.left - 44)}px`;
        plus.hidden = false;
    };

    // ---- the bar over selected words (and above the keyboard on a phone) ----
    const bar = doc.createElement('div');
    bar.className = `le-prose-bar${onTouch ? ' is-docked' : ''}`;
    bar.setAttribute('data-le-chrome', '');
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Format');
    bar.hidden = true;
    const tools = [
        // the block's kind first, so a heading is turned back into words, or into a smaller heading, in one press
        // (owner, 12 Dec 2026: "change heading"); then the words' own look
        ['p', '¶', 'Text'], ['h2', 'H', 'Heading'], ['h3', 'h', 'Subheading'], ['blockquote', '“', 'Quote'],
        ['bold', 'B', 'Bold'], ['italic', 'I', 'Italic'], ['link', 'Link', 'Link'], ['code', '</>', 'Code in a line'],
        ...(onTouch ? [['add', '+', 'Add a block']] : []),
    ];
    for (const [id, text, label] of tools) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.dataset.tool = id;
        button.textContent = text;
        button.title = label;
        button.setAttribute('aria-label', label);
        button.addEventListener('mousedown', (event) => event.preventDefault());
        button.addEventListener('click', () => tool(id, button));
        bar.append(button);
    }
    const tool = (id, button) => {
        const block = caretBlock();
        if (id === 'bold' || id === 'italic') doc.execCommand(id);
        else if (id === 'link') {
            const selection = win.getSelection();
            const inLink = selection?.anchorNode?.parentElement?.closest?.('a');
            if (inLink) {
                doc.execCommand('unlink');
            } else {
                const address = win.prompt?.('Where does this link go? (a web address)', 'https://');
                if (address && address !== 'https://') doc.execCommand('createLink', false, /^(https?:|mailto:|\/|#)/i.test(address) ? address : `https://${address}`);
            }
        } else if (id === 'code') {
            const selection = win.getSelection();
            if (selection?.rangeCount && !selection.isCollapsed) {
                const words = selection.toString();
                doc.execCommand('insertHTML', false, `<code>${escape(words)}</code>`);
            }
        } else if (id === 'add') {
            if (menu.hidden) openMenu(button); else closeMenu();

            return;
        } else if ((id === 'blockquote' || (id === 'p' && block?.tagName === 'BLOCKQUOTE')) && block && !isCode(block) && !isIsland(block)) {
            // a quote again is its paragraphs again; words made a quote are a paragraph in it
            if (block.tagName === 'BLOCKQUOTE') {
                const lines = [...block.querySelectorAll(':scope > p')];
                const paragraphs = lines.length ? lines : [Object.assign(doc.createElement('p'), { innerHTML: inlineHtml(block) || '<br>' })];
                block.replaceWith(...paragraphs);
                placeCaret(paragraphs[0], true);
            } else {
                const quote = doc.createElement('blockquote');
                const line = doc.createElement('p');
                line.innerHTML = inlineHtml(block) || '<br>';
                quote.append(line);
                block.replaceWith(quote);
                placeCaret(line, true);
            }
        } else if (block && !isCode(block) && !isIsland(block)) {
            // a heading again is a paragraph again
            const kind = block.tagName.toLowerCase() === id ? 'p' : id;
            const turned = doc.createElement(kind);
            turned.innerHTML = inlineHtml(block) || '<br>';
            block.replaceWith(turned);
            placeCaret(turned, true);
        }
        changed();
        place();
    };
    const place = () => {
        const selection = win.getSelection();
        const inside = selection?.rangeCount && body.contains(selection.getRangeAt(0).commonAncestorContainer)
            && !blockOf(selection.anchorNode)?.matches?.('[data-prose-code], [data-prose-island]');
        if (onTouch) {
            const host = doc.getElementById('live-edit-ui');
            // never over a panel's own buttons: a panel open at the foot of a phone has the screen (Fold 4 walk, 12 Dec 2026)
            const panelOpen = Boolean(host?.classList.contains('le-drawer-open')) && win.innerWidth <= 900;
            bar.hidden = panelOpen || !(inside || body.contains(doc.activeElement));
            if (panelOpen && !menu.hidden) closeMenu();
            // While writing, the tools are the one thing at the foot: the Ask AI box steps aside (it is in More), and
            // the tools sit above the editor's bar wherever the keyboard leaves it (owner, 12 Dec 2026, Galaxy Z
            // Fold 4: the Ask AI box covered them)
            host?.classList.toggle('le-prose-open', !bar.hidden || !menu.hidden);
            const view = win.visualViewport;
            if (!bar.hidden && view) {
                let top = view.offsetTop + view.height - bar.offsetHeight - 8;
                const foot = host?.shadowRoot?.querySelector('.le-toolbar')?.getBoundingClientRect();
                if (foot?.height && foot.top < top + bar.offsetHeight + 8) top = Math.min(top, foot.top - bar.offsetHeight - 8);
                bar.style.top = `${Math.max(view.offsetTop + 8, top)}px`;
            }

            return;
        }
        const block = inside ? blockOf(selection.anchorNode) : null;
        // every paragraph and heading shows its tools where the caret is, not only words selected (owner, 12 Dec
        // 2026: "not all paragraph shows the editing tool"); a list, a picture or a divider has its own
        if (!inside || (selection.isCollapsed && (!block || !/^(P|H[1-6]|BLOCKQUOTE|DIV)$/.test(block.tagName)))) {
            bar.hidden = true;

            return;
        }
        const kind = { P: 'p', DIV: 'p', H2: 'h2', H3: 'h3', BLOCKQUOTE: 'blockquote' }[block?.tagName] ?? '';
        bar.querySelectorAll('[data-tool]').forEach((one) => one.classList.toggle('is-active', one.dataset.tool === kind));
        bar.hidden = false;
        const box = selection.isCollapsed ? block.getBoundingClientRect() : selection.getRangeAt(0).getBoundingClientRect();
        const left = selection.isCollapsed ? box.left : box.left + box.width / 2 - bar.offsetWidth / 2;
        bar.style.top = `${win.scrollY + Math.max(8, box.top - bar.offsetHeight - 8)}px`;
        bar.style.left = `${win.scrollX + Math.max(8, Math.min(left, win.innerWidth - bar.offsetWidth - 8))}px`;
    };

    // ---- a picture's own tools: replace it or take it out (owner, 12 Dec 2026: "no way to replace image") ----
    const picBar = doc.createElement('div');
    picBar.className = 'le-prose-bar le-prose-picbar';
    picBar.setAttribute('data-le-chrome', '');
    picBar.setAttribute('role', 'toolbar');
    picBar.setAttribute('aria-label', 'Picture');
    picBar.hidden = true;
    let picture = null;
    const showPicture = (img) => {
        picture = img;
        if (!img) {
            picBar.hidden = true;

            return;
        }
        picBar.hidden = false;
        const box = img.getBoundingClientRect();
        picBar.style.top = `${win.scrollY + box.top + 10}px`;
        picBar.style.left = `${win.scrollX + Math.max(8, box.right - picBar.offsetWidth - 10)}px`;
    };
    for (const [id, text] of [['replace', 'Replace picture'], ['remove', 'Remove picture']]) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.dataset.picture = id;
        button.textContent = text;
        button.addEventListener('mousedown', (event) => event.preventDefault());
        button.addEventListener('click', () => {
            const img = picture;
            if (!img || !body.contains(img)) return showPicture(null);
            const figure = img.closest('figure') && body.contains(img.closest('figure')) ? img.closest('figure') : img;
            if (id === 'remove') {
                const paragraph = doc.createElement('p');
                paragraph.append(doc.createElement('br'));
                (blockOf(figure) === figure ? figure : img).replaceWith(paragraph);
                placeCaret(paragraph);
                showPicture(null);
                changed();

                return;
            }
            if (!pickImage) return notify('Pictures cannot be changed here.');
            void Promise.resolve(pickImage()).then((src) => {
                if (!src) return;
                // the new picture is the one shown: a design's own sizes of the old one would show it instead
                img.removeAttribute('srcset');
                img.removeAttribute('sizes');
                img.src = src;
                changed();
                showPicture(img);
            }, (error) => notify(error?.message || 'The picture could not be changed.'));
        });
        picBar.append(button);
    }

    // ---- typing ----
    // a line typed as a shortcut ("## ", "```js") becomes that block, and code takes the language typed
    const becomes = (kind, block, language = '') => {
        block.innerHTML = '<br>';
        placeCaret(block);
        make(kind, block);
        if (!language) return;
        const made = caretBlock()?.closest?.('[data-prose-code]') ?? body.querySelector('[data-prose-code]:last-of-type');
        if (made) {
            made.dataset.lang = languageOf(language);
            const select = made.querySelector('.le-prose-codebar select');
            if (select) {
                select.value = made.dataset.lang;
                select.dispatchEvent(new Event('change'));
            }
            changed();
        }
    };
    const onKeydown = (event) => {
        if (!menu.hidden) {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                menuAt = (menuAt + (event.key === 'ArrowDown' ? 1 : -1) + menuChoices.length) % Math.max(1, menuChoices.length);
                drawMenu(menuChoices);

                return;
            }
            if (event.key === 'Enter' && menuChoices[menuAt]) {
                event.preventDefault();
                choose(menuChoices[menuAt].id);

                return;
            }
            if (event.key === 'Escape') {
                event.preventDefault();
                closeMenu();

                return;
            }
        }
        const block = caretBlock();
        const inCode = event.target.closest?.('[data-prose-code]');
        if (inCode) {
            // Tab in code is two spaces; Enter is a new line of code; Enter on an empty last line leaves the code
            // the code's own text is written here: a browser's insertText of a new line makes a paragraph inside it
            const code = inCode.querySelector('code') ?? inCode;
            const typeInCode = (words) => {
                const selection = win.getSelection();
                if (!selection?.rangeCount) return;
                if (!selection.isCollapsed) selection.deleteFromDocument();
                const before = doc.createRange();
                before.selectNodeContents(code);
                before.setEnd(selection.getRangeAt(0).endContainer, selection.getRangeAt(0).endOffset);
                const at = before.toString().length;
                const text = codeText(code);
                // a line ending the code shows only with one more new line after it, which is not the owner's
                const next = text.slice(0, at) + words + text.slice(at).replace(/^\n?$/, '');
                code.textContent = next.endsWith('\n') ? `${next}\n` : next;
                const range = doc.createRange();
                range.setStart(code.firstChild, at + words.length);
                range.collapse(true);
                selection.removeAllRanges();
                selection.addRange(range);
            };
            if (event.key === 'Tab') {
                event.preventDefault();
                typeInCode('  ');
                changed();
            } else if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                const selection = win.getSelection();
                const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
                const before = doc.createRange();
                before.selectNodeContents(code);
                const after = doc.createRange();
                after.selectNodeContents(code);
                if (range) {
                    before.setEnd(range.endContainer, range.endOffset);
                    after.setStart(range.endContainer, range.endOffset);
                }
                // Enter on an empty last line leaves the code; anywhere else it is a new line of code
                if (range?.collapsed && !after.toString().replace(/\n+$/, '').length && /(^|\n)$/.test(before.toString()) && before.toString().length) {
                    code.textContent = codeText(code).replace(/\n+$/, '');
                    placeCaret(ensureAfter(inCode));
                } else {
                    typeInCode('\n');
                }
                changed();
            }

            return;
        }
        // Enter on an empty line of a quote leaves the quote, as it leaves a list
        const quote = event.key === 'Enter' && !event.shiftKey ? win.getSelection()?.anchorNode?.parentElement?.closest?.('blockquote') ?? (win.getSelection()?.anchorNode?.closest?.('blockquote') ?? null) : null;
        if (quote && body.contains(quote) && !isIsland(quote)) {
            const anchor = win.getSelection().anchorNode;
            const line = (anchor.nodeType === 1 ? anchor : anchor.parentElement).closest('p, div, blockquote');
            if (line && line !== quote && quote.contains(line) && !line.textContent.trim()) {
                event.preventDefault();
                line.remove();
                const paragraph = doc.createElement('p');
                paragraph.innerHTML = '<br>';
                quote.after(paragraph);
                if (!quote.textContent.trim()) quote.remove();
                placeCaret(paragraph);
                changed();

                return;
            }
        }
        if (event.key === 'Enter' && !event.shiftKey && block && (block.tagName === 'P' || block.tagName === 'DIV') && fenceOf(block.textContent) !== null) {
            event.preventDefault();
            becomes('code', block, fenceOf(block.textContent));

            return;
        }
        if (event.key === 'Enter' && !event.shiftKey && block && /^H[1-6]$/.test(block.tagName)) {
            // a heading's Enter at its end starts a paragraph, not another heading
            const selection = win.getSelection();
            const range = selection.getRangeAt(0);
            const after = doc.createRange();
            after.selectNodeContents(block);
            after.setStart(range.endContainer, range.endOffset);
            if (!after.toString().length) {
                event.preventDefault();
                const paragraph = doc.createElement('p');
                paragraph.innerHTML = '<br>';
                block.after(paragraph);
                placeCaret(paragraph);
                changed();
            }
        }
        if ((event.metaKey || event.ctrlKey) && !event.altKey && ['b', 'i', 'k'].includes(event.key.toLowerCase())) {
            event.preventDefault();
            tool({ b: 'bold', i: 'italic', k: 'link' }[event.key.toLowerCase()]);
        }
        if (event.key === 'Backspace' && block && !block.textContent.trim() && block.previousElementSibling && isIsland(block.previousElementSibling)) {
            // a part of the design is not taken out by a stray Backspace on the empty line after it
            event.preventDefault();
            placeCaret(block);
        }
    };
    const onInput = (event) => {
        if (event.target.closest?.('[data-prose-code]')) {
            changed();

            return;
        }
        const block = caretBlock();
        // a paragraph made with Enter is a plain one: not a second lead, not the design's marks copied
        if (event.inputType === 'insertParagraph' && block) {
            block.removeAttribute('class');
            for (const name of block.getAttributeNames()) if (name.startsWith('data-prose-was-') || name === 'id') block.removeAttribute(name);
        }
        // Markdown closed in a line as it is typed (**bold**, *italic*, `code`, [words](https://…)) becomes what it says
        if (event.inputType === 'insertText' && MARK_ENDS.includes(event.data) && block && markTyped()) {
            changed();

            return;
        }
        if (block && (block.tagName === 'P' || block.tagName === 'DIV')) {
            const line = block.textContent;
            const kind = shortcutFor(line);
            if (kind) {
                becomes(kind, block, kind === 'code' ? line.replace(/^```/, '').trim() : '');

                return;
            }
            // "/" at the start of an empty line: the blocks, found as the owner types
            if (line.startsWith('/') && !line.includes(' ', 1) && line.length <= 20) {
                slashFrom = block;
                openMenu(block, blocksFor(line.slice(1)));
            } else if (slashFrom) closeMenu();
        }
        // a browser's own line (<div>) is a paragraph
        if (block?.tagName === 'DIV' && !block.hasAttribute('data-prose-island') && !block.hasAttribute('data-prose-code')) {
            const paragraph = doc.createElement('p');
            paragraph.append(...block.childNodes);
            block.replaceWith(paragraph);
            placeCaret(paragraph, true);
        }
        changed();
    };
    const markTyped = () => {
        const selection = win.getSelection?.();
        const node = selection?.anchorNode;
        if (!selection?.isCollapsed || node?.nodeType !== 3 || !body.contains(node)) return false;
        if (node.parentElement?.closest('code, pre, a, [data-prose-island], [data-prose-code]')) return false;
        const offset = selection.anchorOffset;
        const mark = closedMark(node.data.slice(0, offset));
        if (!mark) return false;
        const range = doc.createRange();
        range.setStart(node, offset - mark.length);
        range.setEnd(node, offset);
        range.deleteContents();
        const made = doc.createElement(mark.tag);
        made.textContent = mark.words;
        if (mark.href) made.setAttribute('href', mark.href);
        if (mark.rel) made.setAttribute('rel', mark.rel);
        if (mark.target) made.setAttribute('target', mark.target);
        range.insertNode(made);
        // the caret after it, in plain words: what is typed next is not bold too
        // (a browser puts a caret at the start of the words after a mark inside the mark, so a zero-width space,
        // never saved, stands between them)
        let after = made.nextSibling;
        if (after?.nodeType !== 3) {
            after = doc.createTextNode('');
            made.after(after);
        }
        if (!after.data.startsWith('\u200b')) after.data = `\u200b${after.data}`;
        const caret = doc.createRange();
        caret.setStart(after, 1);
        caret.collapse(true);
        selection.removeAllRanges();
        selection.addRange(caret);

        return true;
    };
    const onPaste = (event) => {
        const inCode = event.target.closest?.('[data-prose-code]');
        const data = event.clipboardData;
        if (!data) return;
        event.preventDefault();
        if (inCode) {
            doc.execCommand('insertText', false, data.getData('text/plain'));
        } else {
            const html = data.getData('text/html');
            const plain = data.getData('text/plain');
            // a draft in Markdown (a README, Notion, a code editor's own colours) is read as it says; words from a
            // page or a document that carry their own headings and bold keep them
            const cleaned = looksLikeMarkdown(plain) && !richPaste(html) ? pastedHtml(markdownHtml(plain), doc)
                : html ? pastedHtml(html, doc) : pastedText(plain);
            if (cleaned) doc.execCommand('insertHTML', false, cleaned);
            // code pasted as a block (``` fenced, or from a code page) becomes code blocks
            for (const pre of [...body.querySelectorAll(':scope > pre:not([data-prose-code])')]) codeBlock(pre);
        }
        changed();
    };
    const onClick = (event) => {
        const img = event.target.closest?.('img');
        showPicture(img && body.contains(img) && !img.closest('[data-prose-island], [data-prose-code]') ? img : null);
        const link = event.target.closest?.('a');
        if (link && body.contains(link) && !link.closest('[data-prose-island]')) event.preventDefault();
        win.setTimeout(showPlus, 0);
    };
    const onSelection = () => {
        place();
        showPlus();
    };
    const onLeave = () => void flush();
    const onHidden = () => { if (doc.visibilityState === 'hidden') void flush(); };

    doc.execCommand?.('defaultParagraphSeparator', false, 'p');
    prepare();
    last = proseHtml(body);
    body.contentEditable = 'true';
    body.spellcheck = true;
    body.classList.add('le-prose-writing');
    body.setAttribute('aria-label', 'Your post. Type, or press / for a heading, list, quote, code or picture.');
    body.setAttribute('data-placeholder', 'Write your post…');
    doc.body.append(plus, menu, bar, picBar);
    body.addEventListener('keydown', onKeydown);
    body.addEventListener('input', onInput);
    body.addEventListener('paste', onPaste);
    body.addEventListener('click', onClick);
    body.addEventListener('focusout', onLeave);
    doc.addEventListener('selectionchange', onSelection);
    doc.addEventListener('visibilitychange', onHidden);
    win.visualViewport?.addEventListener('resize', place);
    win.addEventListener('pagehide', onLeave);
    doc.addEventListener('pointerdown', onPointerDown, true);
    // a tap where the caret already was moves nothing, so no selectionchange says it: the tools are placed again
    // (after a panel closed over the post, Fold 4 walk, 12 Dec 2026)
    const placeAgain = () => win.requestAnimationFrame?.(place) ?? place();
    body.addEventListener('pointerup', placeAgain);
    body.addEventListener('focusin', placeAgain);

    return {
        flush,
        get dirty() { return dirty; },
        detach: () => {
            void flush();
            body.contentEditable = 'false';
            body.classList.remove('le-prose-writing');
            doc.getElementById('live-edit-ui')?.classList.remove('le-prose-open');
            body.removeEventListener('keydown', onKeydown);
            body.removeEventListener('input', onInput);
            body.removeEventListener('paste', onPaste);
            body.removeEventListener('click', onClick);
            body.removeEventListener('focusout', onLeave);
            doc.removeEventListener('selectionchange', onSelection);
            doc.removeEventListener('visibilitychange', onHidden);
            win.visualViewport?.removeEventListener('resize', place);
            win.removeEventListener('pagehide', onLeave);
            doc.removeEventListener('pointerdown', onPointerDown, true);
            body.removeEventListener('pointerup', placeAgain);
            body.removeEventListener('focusin', placeAgain);
            body.querySelectorAll('[contenteditable]').forEach((one) => one.removeAttribute('contenteditable'));
            plus.remove();
            menu.remove();
            bar.remove();
            picBar.remove();
        },
    };
}

/** The writing area's own look, on the page (it is part of the page, not of the editor's panels). */
export const PROSE_CSS = `
.le-prose-writing{outline:none;caret-color:currentColor;min-height:6em}
.le-line-writing{outline:none;caret-color:currentColor;cursor:text}
.le-line-writing:focus{box-shadow:0 0 0 2px rgba(26,115,232,.25);border-radius:6px}
.le-prose-writing:focus-within{box-shadow:0 0 0 2px rgba(26,115,232,.25);border-radius:6px}
.le-prose-writing [data-prose-island]{outline:1px dashed rgba(127,127,127,.5);outline-offset:4px;border-radius:4px}
.le-prose-writing figcaption:empty::before,.le-prose-writing>p:only-child:empty::before,.le-prose-writing>p:only-child:has(>br:only-child)::before{content:attr(data-placeholder);opacity:.45}
.le-prose-writing>p:only-child:has(>br:only-child)::before{content:'Write your post…'}
.le-prose-writing [data-prose-code]{position:relative}
.le-prose-writing [data-prose-code] code{outline:none;white-space:pre;display:block;min-height:1.5em}
.le-prose-codebar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:0 0 6px;font:13px/1.3 system-ui,sans-serif;color:#1f2328}
.le-prose-codebar select,.le-prose-codebar input{font:inherit;padding:4px 6px;border:1px solid #c9ced6;border-radius:6px;background:#fff;color:#1f2328;min-width:0}
.le-prose-codebar input{flex:1 1 10em}
.le-prose-codebar button{font:inherit;border:0;background:none;color:#b42318;cursor:pointer;padding:4px 6px}
.le-prose-plus{position:absolute;z-index:2147483000;width:32px;height:32px;border-radius:50%;border:1px solid #c9ced6;background:#fff;color:#1f2328;font:20px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.le-prose-menu{position:absolute;z-index:2147483001;min-width:200px;padding:6px;border-radius:10px;background:#fff;box-shadow:0 8px 28px rgba(0,0,0,.18);display:grid;font:14px/1.3 system-ui,sans-serif;color:#1f2328}
.le-prose-menu button{all:unset;cursor:pointer;padding:8px 10px;border-radius:6px}
.le-prose-menu button:hover,.le-prose-menu button.is-active{background:#eef2f7}
.le-prose-menu p{margin:6px 8px;color:#57606a}
.le-prose-menu.is-docked{position:fixed;left:8px;right:8px;min-width:0;overflow-y:auto;overscroll-behavior:contain}
.le-prose-menu-head{display:flex;align-items:center;justify-content:space-between;padding:4px 4px 6px 10px;font-weight:600}
.le-prose-menu .le-prose-menu-close{padding:0;width:36px;height:36px;display:grid;place-items:center;font-size:22px;border-radius:8px}
.le-prose-bar{position:absolute;z-index:2147483001;display:flex;gap:2px;padding:4px;border-radius:10px;background:#1f2328;box-shadow:0 6px 20px rgba(0,0,0,.25);font:600 14px/1 system-ui,sans-serif}
.le-prose-bar.is-docked{position:fixed;left:8px;right:8px;justify-content:space-around;overflow-x:auto;scrollbar-width:none}
.le-prose-bar.is-docked button{flex:1 1 0;min-width:0;padding:0 2px}
.le-prose-bar button{all:unset;cursor:pointer;color:#fff;min-width:34px;height:34px;display:grid;place-items:center;border-radius:6px;padding:0 6px}
.le-prose-bar button:hover{background:rgba(255,255,255,.14)}
.le-prose-bar button.is-active{background:rgba(255,255,255,.24)}
.le-prose-picbar button{font-weight:500;padding:0 10px}
.le-prose-bar [data-tool="italic"]{font-style:italic}
[hidden].le-prose-plus,[hidden].le-prose-menu,[hidden].le-prose-bar,[hidden].le-prose-picbar{display:none}
`;
