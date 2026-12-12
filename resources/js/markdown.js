/**
 * Markdown, as a post is written (the owner, 12 Dec 2026: "Does the blog post support markdown ... I mean both editor
 * and the live view"). A draft written elsewhere (a README, Notion, Obsidian, a gist) becomes the post's own blocks:
 * headings, paragraphs, lists, quotes, code with its language, pictures, links, bold, italic, code in a line.
 *
 * The server reads it the same way (src/Support/ProseMarkdown.php), so what is pasted or typed here, and Markdown that
 * reaches a post without the editor (a value saved as words), are drawn alike on the live site. Words are escaped
 * first; only these rules make markup, and what a post may hold is decided after, as for any paste.
 */

const escape = (text) => String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const FENCE = /^ {0,3}```\s*([\w+#.-]*)\s*(.*?)\s*$/;
const HEADING = /^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/;
const RULE = /^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;
const QUOTE = /^ {0,3}>\s?(.*)$/;
const BULLET = /^\s{0,3}[-*+]\s+(.*)$/;
const NUMBER = /^\s{0,3}\d{1,9}[.)]\s+(.*)$/;
const PICTURE = /^\s*!\[([^\]]*)\]\(\s*(\S+?)(?:\s+"[^"]*")?\s*\)\s*$/;

/** A heading's level in a post: # and ## are its headings, ### and #### its subheadings (as the editor's shortcuts). */
const headingTag = (hashes) => (hashes <= 2 ? 'h2' : hashes <= 4 ? 'h3' : 'h4');

/** The rel words a link may carry (a sponsored or affiliate link says so to search engines). */
const RELS = ['sponsored', 'nofollow', 'ugc', 'noopener', 'noreferrer', 'external', 'me'];

const decoded = (value) => String(value ?? '').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/**
 * A link written in HTML, as a post keeps it: its address (web, mail, the site's own pages), the rel words it may
 * carry, and a new tab. Null for a link to nowhere safe.
 */
export const anchorOf = (attributes) => {
    const found = {};
    for (const [, name, , double, single, bare] of String(attributes ?? '').matchAll(/([\w-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
        found[name.toLowerCase()] ??= decoded(double ?? single ?? bare ?? '').trim();
    }
    const href = found.href ?? '';
    if (!href || /^(javascript|data|vbscript):/i.test(href.replace(/[\s\u0000-\u001f]/g, ''))) return null;
    const rel = [...new Set((found.rel ?? '').toLowerCase().split(/\s+/).filter((one) => RELS.includes(one)))].join(' ');
    const target = (found.target ?? '').toLowerCase() === '_blank' ? '_blank' : '';

    return { href, rel, target };
};

const anchorHtml = ({ href, rel, target }) => `<a href="${escape(href)}"${rel ? ` rel="${rel}"` : ''}${target ? ` target="${target}"` : ''}>`;

/** HTML's own marks in a line, as a post keeps them (b is strong, i is em). */
const TAGS = { strong: 'strong', b: 'strong', em: 'em', i: 'em', code: 'code', del: 'del', s: 's', u: 'u', mark: 'mark', sub: 'sub', sup: 'sup' };

/**
 * Markdown in a line of words, the words escaped: `code`, [links](…), **bold**, *italic*, ~~struck~~; and HTML's own
 * marks written as words (<a href="…" rel="sponsored">, <strong>, <br>), as a post keeps them.
 */
export const inlineMarkdown = (text) => {
    const kept = [];
    const keep = (html) => `\u0000${kept.push(html) - 1}\u0000`;
    const raw = String(text ?? '')
        .replace(/`([^`\n]+)`/g, (_, code) => keep(`<code>${escape(code)}</code>`))
        .replace(/<a\s+([^>]*)>([\s\S]*?)<\/a\s*>/gi, (whole, attributes, words) => {
            const anchor = anchorOf(attributes);

            return anchor ? keep(`${anchorHtml(anchor)}${inlineMarkdown(words)}</a>`) : whole;
        })
        .replace(/<(strong|b|em|i|code|del|s|u|mark|sub|sup)>([\s\S]*?)<\/\1\s*>/gi, (_, tag, words) => {
            const kept_ = TAGS[tag.toLowerCase()];

            return keep(`<${kept_}>${tag.toLowerCase() === 'code' ? escape(words) : inlineMarkdown(words)}</${kept_}>`);
        })
        .replace(/<br\s*\/?>/gi, () => keep('<br>'));
    let out = escape(raw)
        .replace(/!\[([^\]]*)\]\(\s*([^)\s]+?)(?:\s+&quot;[^&]*&quot;)?\s*\)/g, (_, alt) => alt)
        .replace(/\[([^\]\n]+)\]\(\s*([^)\s]+?)(?:\s+&quot;[^&]*&quot;)?\s*\)/g, (_, words, href) => keep(`<a href="${href}">${words}</a>`));
    out = out
        .replace(/\*\*(?=\S)([^\n]+?)(?<=\S)\*\*/g, '<strong>$1</strong>')
        .replace(/(?<![\w])__(?=\S)([^\n]+?)(?<=\S)__(?![\w])/g, '<strong>$1</strong>')
        .replace(/(?<![\w*])\*(?=[^\s*])([^\n*]+?)(?<=[^\s*])\*(?![\w*])/g, '<em>$1</em>')
        .replace(/(?<![\w])_(?=[^\s_])([^\n_]+?)(?<=[^\s_])_(?![\w])/g, '<em>$1</em>')
        .replace(/~~(?=\S)([^\n]+?)(?<=\S)~~/g, '<del>$1</del>');

    return out.replace(/\u0000(\d+)\u0000/g, (_, at) => kept[Number(at)]);
};

/** Does this read as Markdown, rather than plain words? A line that opens a block, or marks in a line. */
export const looksLikeMarkdown = (text) => {
    const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
    if (lines.some((line) => FENCE.test(line) || HEADING.test(line) || PICTURE.test(line))) return true;
    if (lines.filter((line) => BULLET.test(line) || NUMBER.test(line) || QUOTE.test(line)).length >= 2) return true;

    return /\*\*\S[^\n]*?\S\*\*|\[[^\]\n]+\]\(\s*(?:https?:|mailto:|\/|#)[^)\s]*\s*\)|`[^`\n]+`|<a\s[^>]*href\s*=|<(strong|b|em|i|code|del|s|u|mark|sub|sup)>[^<]*<\/\1>/i.test(String(text ?? ''));
};

/** Markdown as a post's blocks. */
export const markdownHtml = (text) => {
    const lines = String(text ?? '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
    const out = [];
    let at = 0;
    const startsABlock = (line) => FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line)
        || BULLET.test(line) || NUMBER.test(line) || PICTURE.test(line);

    while (at < lines.length) {
        const line = lines[at];
        if (!line.trim()) {
            at++;
            continue;
        }
        const fence = line.match(FENCE);
        if (fence) {
            const code = [];
            at++;
            while (at < lines.length && !/^ {0,3}```\s*$/.test(lines[at])) code.push(lines[at++]);
            at++;
            // the blank lines at a fence's edges are not the code's
            while (code.length && !code[0].trim()) code.shift();
            while (code.length && !code[code.length - 1].trim()) code.pop();
            const file = fence[2] ? ` data-file="${escape(fence[2])}"` : '';
            out.push(`<pre data-lang="${escape(fence[1].toLowerCase())}"${file}><code>${escape(code.join('\n'))}</code></pre>`);
            continue;
        }
        const heading = line.match(HEADING);
        if (heading) {
            const tag = headingTag(heading[1].length);
            out.push(`<${tag}>${inlineMarkdown(heading[2])}</${tag}>`);
            at++;
            continue;
        }
        if (RULE.test(line)) {
            out.push('<hr>');
            at++;
            continue;
        }
        const picture = line.match(PICTURE);
        if (picture) {
            out.push(`<figure><img src="${escape(picture[2])}" alt="${escape(picture[1])}"></figure>`);
            at++;
            continue;
        }
        if (QUOTE.test(line)) {
            const said = [];
            while (at < lines.length && QUOTE.test(lines[at])) said.push(lines[at++].match(QUOTE)[1]);
            const parts = said.join('\n').split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
            out.push(`<blockquote>${parts.map((part) => `<p>${part.split('\n').map(inlineMarkdown).join(' ')}</p>`).join('')}</blockquote>`);
            continue;
        }
        const list = BULLET.test(line) ? ['ul', BULLET] : NUMBER.test(line) ? ['ol', NUMBER] : null;
        if (list) {
            const [tag, item] = list;
            const items = [];
            while (at < lines.length) {
                const one = lines[at].match(item);
                if (one) {
                    items.push([one[1]]);
                    at++;
                } else if (items.length && lines[at].trim() && /^\s{2,}\S/.test(lines[at]) && !startsABlock(lines[at].trim())) {
                    // a line under an item, indented, is more of its words
                    items[items.length - 1].push(lines[at].trim());
                    at++;
                } else break;
            }
            out.push(`<${tag}>${items.map((words) => `<li>${words.map(inlineMarkdown).join(' ')}</li>`).join('')}</${tag}>`);
            continue;
        }
        const words = [];
        while (at < lines.length && lines[at].trim() && (!words.length || !startsABlock(lines[at]))) words.push(lines[at++]);
        // two spaces (or a backslash) at a line's end is a line break; otherwise the lines are one paragraph
        out.push(`<p>${words.map((one, n) => inlineMarkdown(one.replace(/(?: {2,}|\\)$/, '').trim()) + (n < words.length - 1 ? (/(?: {2,}|\\)$/.test(one) ? '<br>' : ' ') : '')).join('')}</p>`);
    }

    return out.join('');
};

/**
 * What was just typed closes Markdown in a line: the words before the caret, and the mark they make, or null.
 * `**bold**`, `__bold__`, `*italic*`, `_italic_`, `` `code` ``, `~~struck~~`, `[words](https://…)`.
 */
export const closedMark = (before) => {
    const said = String(before ?? '');
    const rules = [
        [/`([^`\n]+)`$/, 'code'],
        [/\*\*(?=\S)([^\n*]+?)(?<=\S)\*\*$/, 'strong'],
        [/(?<![\w])__(?=\S)([^\n_]+?)(?<=\S)__$/, 'strong'],
        [/(?<![\w*])\*(?=[^\s*])([^\n*]+?)(?<=[^\s*])\*$/, 'em'],
        [/(?<![\w_])_(?=[^\s_])([^\n_]+?)(?<=[^\s_])_$/, 'em'],
        [/~~(?=\S)([^\n~]+?)(?<=\S)~~$/, 'del'],
        [/(?<!!)\[([^\]\n]+)\]\(\s*((?:https?:\/\/|mailto:|\/|#)[^)\s]*)\s*\)$/, 'a'],
    ];
    for (const [rule, tag] of rules) {
        const found = said.match(rule);
        if (found) return { tag, words: found[1], href: tag === 'a' ? found[2] : null, length: found[0].length };
    }
    // HTML's own: <a href="…" rel="sponsored">words</a>, <strong>words</strong>
    const link = said.match(/<a\s+([^>]*)>([^<\n]+)<\/a\s*>$/i);
    const anchor = link && anchorOf(link[1]);
    if (anchor) return { tag: 'a', words: link[2], href: anchor.href, rel: anchor.rel || undefined, target: anchor.target || undefined, length: link[0].length };
    const pair = said.match(/<(strong|b|em|i|code|del|s|u|mark|sub|sup)>([^<\n]+)<\/\1\s*>$/i);
    if (pair) return { tag: TAGS[pair[1].toLowerCase()], words: pair[2], href: null, length: pair[0].length };

    return null;
};
