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

/* Trix's toolbar icons, drawn the same way: a stroke in the button's own colour, 18px. */
const ICONS = {
    bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
    italic: '<path d="M15 5h-5M14 19H9M14 5l-4 14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    bullets: '<path d="M10 6h10M10 12h10M10 18h10"/><circle cx="5" cy="6" r="1.2" fill="currentColor"/><circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="5" cy="18" r="1.2" fill="currentColor"/>',
    numbers: '<path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M3.8 13.5c.4-.9 2.7-.9 2.7.4 0 1-2.7 1.8-2.7 3h2.8"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

/**
 * The box itself, laid out as Trix lays out its editor (owner, 16 Dec 2026: "use any light wight like trix or any
 * lighter one"): icon buttons in two groups over the box, Bold, Italic and Link, then Bulleted and Numbered list, each
 * lit while the words under the cursor have it, and Link opening a small box under the buttons (not the browser's
 * prompt) with Link and Remove link, as Trix's does. Ctrl or Cmd with B, I or K do the same. It is our own few lines,
 * not Trix itself: Trix is about 56 KB more to download on every page that is edited, and it saves HTML, where a
 * description is saved as words (above). Nobody types a mark. `onInput(desc)` gets the description as it is saved.
 * Answers { wrap, area }.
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
        light();
    };
    const run = (command, argument = null) => {
        area.focus();
        // each Enter makes a line of its own (<div>), as descriptionOf reads it
        doc.execCommand?.('defaultParagraphSeparator', false, 'div');
        doc.execCommand?.(command, false, argument);
        changed();
    };
    const tools = [];
    const tool = (name, title, act, state) => {
        const node = el('button', `le-rich-btn le-rich-btn--${name}`);
        node.type = 'button';
        node.innerHTML = icon(name);
        node.title = title;
        node.setAttribute('aria-label', title);
        node.setAttribute('aria-pressed', 'false');
        node.dataset.richTool = name;
        // the words stay selected: the press does not take the focus from the box
        node.addEventListener('mousedown', (event) => event.preventDefault());
        node.addEventListener('click', act);
        tools.push({ node, state });
        return node;
    };
    const group = (...nodes) => {
        const box = el('span', 'le-rich-group');
        box.append(...nodes);
        return box;
    };
    // each button is lit while the words under the cursor have its style, as Trix's are
    const inLink = () => {
        const at = doc.getSelection?.()?.anchorNode;
        const node = at?.nodeType === 3 ? at.parentNode : at;
        const link = node?.closest?.('a');
        return link && area.contains(link) ? link : null;
    };
    const light = () => {
        const sel = doc.getSelection?.();
        const inside = Boolean(sel?.anchorNode && area.contains(sel.anchorNode));
        for (const { node, state } of tools) {
            let on = false;
            try { on = inside && Boolean(state?.()); } catch { on = false; }
            node.classList.toggle('is-on', on);
            node.setAttribute('aria-pressed', String(on));
        }
    };
    const stateOf = (command) => () => doc.queryCommandState?.(command);

    /* Link: a small box under the buttons, as Trix's, with the place in the words kept while it is typed in */
    const linkBox = el('div', 'le-rich-link');
    linkBox.hidden = true;
    const linkField = el('input', 'le-input le-rich-link-field');
    linkField.type = 'url';
    linkField.placeholder = 'Enter a web address, like https://…';
    linkField.setAttribute('aria-label', 'Link to');
    const linkGo = el('button', 'le-btn le-rich-link-go', 'Link');
    linkGo.type = 'button';
    const linkOff = el('button', 'le-btn-outline le-rich-link-off', 'Remove link');
    linkOff.type = 'button';
    const linkSaid = el('p', 'le-hint le-hint--warn le-rich-link-said');
    linkSaid.hidden = true;
    linkBox.append(linkField, linkGo, linkOff, linkSaid);
    let kept = null;
    const keepPlace = () => {
        const sel = doc.getSelection?.();
        kept = sel?.rangeCount && area.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    };
    const backToPlace = () => {
        area.focus();
        if (!kept) return;
        const sel = doc.getSelection?.();
        sel?.removeAllRanges();
        sel?.addRange(kept);
    };
    const closeLink = () => { linkBox.hidden = true; linkSaid.hidden = true; linkTool.classList.remove('is-open'); };
    const openLink = () => {
        if (!linkBox.hidden) { closeLink(); backToPlace(); return; }
        keepPlace();
        const link = inLink();
        linkField.value = link?.getAttribute('href') ?? '';
        linkOff.hidden = !link;
        linkBox.hidden = false;
        linkTool.classList.add('is-open');
        linkField.focus();
    };
    const applyLink = () => {
        const typed = linkField.value.trim();
        if (!typed) { linkSaid.textContent = 'Type the web address to link to.'; linkSaid.hidden = false; return; }
        const href = safeHref(/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(typed) ? `https://${typed}` : typed);
        if (!href) { linkSaid.textContent = 'That is not a web address. It starts with https://'; linkSaid.hidden = false; return; }
        backToPlace();
        const sel = doc.getSelection?.();
        // with no words chosen, the address itself becomes the link's words
        if (!sel || sel.isCollapsed) doc.execCommand?.('insertHTML', false, `<a href="${escape(href)}">${escape(typed)}</a>`);
        else doc.execCommand?.('createLink', false, href);
        closeLink();
        changed();
    };
    linkGo.addEventListener('click', applyLink);
    linkOff.addEventListener('click', () => { backToPlace(); run('unlink'); closeLink(); });
    linkField.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') { event.preventDefault(); applyLink(); }
        if (event.key === 'Escape') { event.preventDefault(); closeLink(); backToPlace(); }
    });
    const linkTool = tool('link', 'Link', openLink, () => Boolean(inLink()));
    bar.append(
        group(tool('bold', 'Bold', () => run('bold'), stateOf('bold')), tool('italic', 'Italic', () => run('italic'), stateOf('italic')), linkTool),
        group(tool('bullets', 'Bulleted list', () => run('insertUnorderedList'), stateOf('insertUnorderedList')),
            tool('numbers', 'Numbered list', () => run('insertOrderedList'), stateOf('insertOrderedList'))),
    );
    // Ctrl or Cmd with K opens Link, as in Trix and every editor (B and I the browser does itself)
    area.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') { event.preventDefault(); openLink(); }
    });
    // pasted words keep their words, not another site's look
    area.addEventListener('paste', (event) => {
        const words = event.clipboardData?.getData('text/plain');
        if (typeof words !== 'string') return;
        event.preventDefault();
        doc.execCommand?.('insertText', false, words);
        changed();
    });
    area.addEventListener('input', changed);
    area.addEventListener('keyup', light);
    area.addEventListener('mouseup', light);
    area.addEventListener('focus', light);
    area.classList.toggle('le-rich-area--empty', !area.textContent.trim());
    wrap.append(bar, linkBox, area);

    return { wrap, area };
};
