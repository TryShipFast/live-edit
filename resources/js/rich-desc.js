/*
 * A product's description, with bold, italic, lists and links, typed like any shop's (owner, 16 Dec 2026, on Ann's
 * Kitchen: "so that each meal can have further details"; "maybe introduce a WYSIWGG editor"; "then wheere is the editor
 * supportinfg the dish details"). The box in the product form looks like Shopify's description: a few buttons over a
 * box that shows the words as they will look. Nobody types a mark.
 *
 * It is saved as words, as before (`desc` in `shop.product:<id>`), with a few marks a person can read: **bold**,
 * *italic*, [words](https://…), a line that starts "- " (a bulleted list) or "1. " (a numbered list), an empty line
 * between paragraphs. A description written before this is the same words and is drawn as it was, a line break where
 * the owner made one. Go Live draws it on the page the same way (TheProductRecord::descriptionHtml), and Ask AI and the
 * chat read it as words.
 */

const escape = (text) => String(text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBER = /^\s*\d{1,3}[.)]\s+(.*)$/;

/** Where a link may go: a web page, an email, a phone number, or a page of the site itself. */
export const safeHref = (href) => {
    const bare = String(href ?? '').trim();

    return /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(bare) && !/[\s"'<>]/.test(bare) ? bare : null;
};

/** One line's words, escaped, with its bold, italic and links. */
export const inlineHtml = (line) => {
    const kept = [];
    const keep = (html) => `\u0000${kept.push(html) - 1}\u0000`;
    let out = String(line ?? '').replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (whole, words, href) => {
        const safe = safeHref(href);

        return safe ? keep(`<a href="${escape(safe)}">${inlineHtml(words)}</a>`) : whole;
    });
    out = escape(out)
        .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<strong>$1</strong>')
        .replace(/(?<![\w*])\*(?=[^\s*])([^*]+?)(?<=[^\s*])\*(?![\w*])/g, '<em>$1</em>');

    return out.replace(/\u0000(\d+)\u0000/g, (_, at) => kept[Number(at)]);
};

/** The description's blocks: paragraphs (their lines) and lists (their items). */
export const blocksOf = (desc) => {
    const blocks = [];
    for (const line of String(desc ?? '').replace(/\r\n?/g, '\n').split('\n')) {
        const bullet = line.match(BULLET);
        const number = bullet ? null : line.match(NUMBER);
        const last = blocks.at(-1);
        if (bullet || number) {
            const kind = bullet ? 'ul' : 'ol';
            if (last?.kind === kind) last.lines.push((bullet ?? number)[1]);
            else blocks.push({ kind, lines: [(bullet ?? number)[1]] });
        } else if (!line.trim()) {
            if (last && !last.closed) last.closed = true;
        } else if (last?.kind === 'p' && !last.closed) {
            last.lines.push(line);
        } else {
            blocks.push({ kind: 'p', lines: [line] });
        }
    }

    return blocks.map(({ kind, lines }) => ({ kind, lines }));
};

/**
 * The description as HTML. `inline` is for a part of the page that holds only words (a <p>): paragraphs are kept apart
 * by an empty line and a list's items each start a line with "•" or their number, as they read anywhere.
 */
// The words alone, with the marks taken off, for a one-line summary ("Smoky jollof, mild").
export const plainWords = (desc) => String(desc ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .split('\n').map((line) => line.replace(BULLET, '$1').replace(NUMBER, '$1')).join('\n');

export const descriptionHtml = (desc, { inline = false } = {}) => {
    const blocks = blocksOf(desc);
    if (inline) {
        return blocks.map(({ kind, lines }) => lines
            .map((line, n) => (kind === 'ul' ? '• ' : kind === 'ol' ? `${n + 1}. ` : '') + inlineHtml(line))
            .join('<br>')).join('<br><br>');
    }

    return blocks.map(({ kind, lines }) => (kind === 'p'
        ? `<p>${lines.map(inlineHtml).join('<br>')}</p>`
        : `<${kind}>${lines.map((line) => `<li>${inlineHtml(line)}</li>`).join('')}</${kind}>`)).join('');
};

/** The words a part of the box says, with its bold, italic and links as marks. */
const marksOf = (node) => {
    let out = '';
    for (const child of node.childNodes) {
        if (child.nodeType === 3) {
            out += child.textContent.replace(/ /g, ' ').replace(/\n/g, ' ');
            continue;
        }
        if (child.nodeType !== 1) continue;
        const tag = child.tagName.toLowerCase();
        if (tag === 'br') {
            out += '\n';
            continue;
        }
        const inner = marksOf(child);
        const style = child.getAttribute('style') ?? '';
        const bold = tag === 'b' || tag === 'strong' || /font-weight:\s*(bold|[6-9]00)/i.test(style);
        const italic = tag === 'i' || tag === 'em' || /font-style:\s*italic/i.test(style);
        let words = inner;
        if (words.trim()) {
            const lead = words.match(/^\s*/)[0];
            const tail = words.match(/\s*$/)[0];
            let core = words.trim();
            if (tag === 'a' && safeHref(child.getAttribute('href'))) core = `[${core}](${safeHref(child.getAttribute('href'))})`;
            if (italic) core = `*${core}*`;
            if (bold) core = `**${core}**`;
            words = lead + core + tail;
        }
        out += ['p', 'div', 'li', 'ul', 'ol', 'h1', 'h2', 'h3', 'h4', 'blockquote'].includes(tag) ? `\n${words}\n` : words;
    }

    return out;
};

/** What the box shows for a description: a line per line, an empty line between paragraphs, its lists as lists. */
export const editorHtml = (desc) => blocksOf(desc).map(({ kind, lines }, n, all) => (kind === 'p'
    ? lines.map((line) => `<div>${inlineHtml(line)}</div>`).join('') + (all[n + 1]?.kind === 'p' ? '<div><br></div>' : '')
    : `<${kind}>${lines.map((line) => `<li>${inlineHtml(line)}</li>`).join('')}</${kind}>`)).join('');

const LINES = ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'blockquote'];

/**
 * The box's words, saved as the description (the marks above). Each line the box shows is a line (a browser makes a
 * <div> or <p> for each Enter, a <br> for Shift+Enter), an empty one is the gap between paragraphs, and a list keeps a
 * gap after it.
 */
export const descriptionOf = (box) => {
    const lines = [];
    const gap = () => { if (lines.length && lines.at(-1) !== '') lines.push(''); };
    let open = false;
    const add = (text) => {
        const parts = String(text).split('\n').map((line) => line.replace(/[ \t]+$/g, ''));
        if (open && lines.length) lines[lines.length - 1] += parts.shift();
        lines.push(...parts);
    };
    for (const child of box.childNodes) {
        const tag = child.nodeType === 1 ? child.tagName.toLowerCase() : '';
        if (tag === 'ul' || tag === 'ol') {
            [...child.children].filter((li) => li.tagName.toLowerCase() === 'li')
                .forEach((li, n) => lines.push(`${tag === 'ul' ? '-' : `${n + 1}.`} ${marksOf(li).trim().replace(/\n+/g, ' ')}`));
            lines.push('');
            open = false;
        } else if (LINES.includes(tag)) {
            const words = marksOf(child).replace(/^\n+|\n+$/g, '');
            if (!words.trim()) gap();
            else {
                open = false;
                add(words);
            }
            open = false;
        } else if (tag === 'br') {
            lines.push('');
            open = true;
        } else {
            const words = child.nodeType === 3 ? child.textContent.replace(/\u00a0/g, ' ') : marksOf({ childNodes: [child] });
            if (!words) continue;
            if (!open) lines.push('');
            open = true;
            lines[lines.length - 1] += words;
        }
    }

    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

/**
 * The box itself: Bold, Italic, Bulleted list, Numbered list and Link over a box that shows the words as they will look.
 * `onInput(desc)` gets the description as it is saved. Answers { wrap, area }.
 */
export const richDescriptionBox = ({ doc = document, value = '', onInput, placeholder = '', label = '' }) => {
    const el = (tag, className, text) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    const wrap = el('div', 'le-rich');
    const bar = el('div', 'le-rich-bar');
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Text style');
    const area = el('div', 'le-input le-rich-area');
    area.contentEditable = 'true';
    area.setAttribute('role', 'textbox');
    area.setAttribute('aria-multiline', 'true');
    if (label) area.setAttribute('aria-label', label);
    if (placeholder) area.dataset.placeholder = placeholder;
    area.innerHTML = editorHtml(value);
    const changed = () => {
        area.classList.toggle('le-rich-area--empty', !area.textContent.trim());
        onInput?.(descriptionOf(area));
    };
    const run = (command, argument = null) => {
        area.focus();
        // each Enter makes a line of its own (<div>), as descriptionOf reads it
        doc.execCommand?.('defaultParagraphSeparator', false, 'div');
        doc.execCommand?.(command, false, argument);
        changed();
    };
    const tool = (text, title, act, className = '') => {
        const node = el('button', `le-rich-btn ${className}`.trim(), text);
        node.type = 'button';
        node.title = title;
        node.setAttribute('aria-label', title);
        // the words stay selected: the press does not take the focus from the box
        node.addEventListener('mousedown', (event) => event.preventDefault());
        node.addEventListener('click', act);
        return node;
    };
    bar.append(
        tool('B', 'Bold', () => run('bold'), 'le-rich-btn--bold'),
        tool('I', 'Italic', () => run('italic'), 'le-rich-btn--italic'),
        tool('• List', 'Bulleted list', () => run('insertUnorderedList')),
        tool('1. List', 'Numbered list', () => run('insertOrderedList')),
        tool('Link', 'Link', () => {
            const typed = doc.defaultView?.prompt?.('Link to (a web address, like https://…)', 'https://');
            if (typed === null || typed === undefined) return;
            const href = safeHref(/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(typed.trim()) ? `https://${typed.trim()}` : typed);
            if (href) run('createLink', href);
            else if (!typed.trim()) run('unlink');
        }),
    );
    // pasted words keep their words, not another site's look
    area.addEventListener('paste', (event) => {
        const words = event.clipboardData?.getData('text/plain');
        if (typeof words !== 'string') return;
        event.preventDefault();
        doc.execCommand?.('insertText', false, words);
        changed();
    });
    area.addEventListener('input', changed);
    area.classList.toggle('le-rich-area--empty', !area.textContent.trim());
    wrap.append(bar, area);

    return { wrap, area };
};
