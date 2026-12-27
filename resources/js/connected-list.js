/**
 * A list drawn from the owner's own API, set up from the list's panel (LIVE-EDIT-STRUCTURE.md "A list from a link";
 * owner, 14 Nov 2026: pricing "can be gotten from the api url and the structure can be mapped").
 *
 * Only where the host hands it over (window.liveEditLists: our hosted templates). The owner gives the link and, if it
 * needs one, an access key (a novice "might just know the api access key and url"), presses Check the link, and is
 * shown each part of their first item in their own words ("Club", "₦4,500") with a choice of the fields the link
 * answered with, one pre-selected ("we don't know their structure but we can ask them to map"). Saving keeps only
 * the link, the key and those choices; the rows are cached by the host and drawn on the published page, never stored.
 */

const MONEY = /^\s*([₦$€£₵¥₹]|NGN|USD|GHS|KES|ZAR|EUR|GBP)?\s*[\d][\d,.\s]*\s*$|[₦$€£₵¥₹]\s*\d/;
const SYMBOL = /([₦$€£₵¥₹])/;
const FREE = /^\s*(free|gratis|free forever|0)\s*$/i;

/**
 * The field whose value in the link's first row reads as the design's first item does at this part: the same words,
 * or the same figure ("1,000" and 1000; "₦8 per participant-minute" and 800 kobo). A template made from the owner's
 * own website shows their own rows, so its parts find their fields by themselves. Null when none or several match.
 */
export function sameAsTheDesign(part, fields, row, smallest = false, preferred = null) {
    if (!row || part.as === 'picture' || part.as === 'link') return null;
    const plain = (w) => String(w ?? '').toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const figure = (w) => { const m = String(w ?? '').match(/\d[\d,]*(?:\.\d+)?/); return m ? Number(m[0].replace(/,/g, '')) : null; };
    const words = plain(part.words);
    if (!words) return null;
    const found = fields.filter((field) => {
        // a plan's id ("free") is never its name ("Pay as you go") nor its price, whatever the design's first card says
        // ("Free"; LearnKasts' real page, 27 Dec 2026)
        if (part.as !== 'number' && /(^|\.)(id|slug|uuid|key|code)$/i.test(field)) return false;
        const value = valueAt(row, field);
        if (value === undefined || value === null || typeof value === 'object') return false;
        if (part.as === 'price' && typeof value === 'string' && plain(value) === words) return true;
        if (part.as === 'price' || part.as === 'number') {
            const mine = figure(part.words);
            if (mine === null || typeof value === 'boolean') return false;
            const n = Number(String(value).replace(/,/g, ''));
            if (!Number.isFinite(n)) return false;
            return [n, smallest || part.as === 'price' ? n / 100 : n].some((x) => Math.abs(x - mine) < 0.005) && (part.as === 'number' ? n === mine : true);
        }
        return plain(value) === words || (words.length >= 12 && plain(value).startsWith(words.replace(/\s*…$/, '')));
    });
    // A line that differs from the design's only by its figures ("2% platform fee" against the link's "5% platform fee",
    // LearnKasts /pricing/trainer, 27 Dec 2026): the field that says the same thing with its own figures.
    if (!found.length && part.as === 'words') {
        const shape = (w) => plain(w).replace(/\d+(?:\s\d+)*/g, '#').replace(/\s+/g, ' ').trim();
        const mine = shape(part.words);
        if (/#/.test(mine) && /\p{L}{3}/u.test(mine)) {
            const alike = fields.filter((field) => {
                const value = valueAt(row, field);
                return typeof value === 'string' && !/(^|\.)(id|slug|uuid|key|code)$/i.test(field) && shape(value) === mine;
            });
            if (alike.length === 1) return alike[0];
        }
    }

    if (preferred && found.includes(preferred)) return preferred;

    return found.length === 1 ? found[0] : (found.length > 1 && part.as !== 'price' ? found[0] : null);
}

/** What a plan sold by its own contract shows for its price, as the server draws it (TheRowsAListShows::CUSTOM). */
export const CUSTOM = 'Custom';

/** Whether a row is a plan sold by contract ("contact_sales": true): its price reads Custom, never "Free". */
export function isCustom(row) {
    return Object.entries(row ?? {}).some(([field, value]) => /^(contact_?sales|contact_?us|talk_?to_?sales|custom|custom_?pric(e|ing)|on_?request|by_?quote|quote_?only|is_?custom|is_?enterprise)$/i.test(field)
        && (value === true || value === 1 || value === '1' || value === 'true'));
}

/** The symbol the other items of a list write their prices in (a "Free" first plan has none of its own). */
function symbolNear(item) {
    for (const other of item?.parentElement?.children ?? []) {
        const found = other === item ? null : (other.textContent ?? '').match(/([₦$€£₵¥₹])\s*\d/);
        if (found) return found[1];
    }

    return '';
}
const MONTHS = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';

/** The way a design writes a date, as PHP's date format the host fills it in with ("14 October 2026" is "j F Y"). */
export function dateFormatOf(words) {
    const w = String(words ?? '').trim();
    if (new RegExp(`^\\d{1,2} (${MONTHS}) \\d{4}$`).test(w)) return /^\d{1,2} [A-Za-z]{3} \d{4}$/.test(w) ? 'j M Y' : 'j F Y';
    if (new RegExp(`^(${MONTHS}) \\d{1,2}, \\d{4}$`).test(w)) return /^[A-Za-z]{3} /.test(w) ? 'M j, Y' : 'F j, Y';
    if (/^\d{4}-\d{2}-\d{2}$/.test(w)) return 'Y-m-d';
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(w)) return 'd/m/Y';

    return null;
}

const PERIODS = { day: 'a day', daily: 'a day', week: 'a week', weekly: 'a week', month: 'a month', monthly: 'a month', mo: 'a month', quarter: 'every 3 months', quarterly: 'every 3 months', year: 'a year', yearly: 'a year', annually: 'a year', annual: 'a year', yr: 'a year', once: 'once' };

const valueAt = (row, path) => path.split('.').reduce((node, key) => (node && typeof node === 'object' ? node[key] : undefined), row);

const plainWords = (value) => {
    if (value === null || value === undefined) return '';
    if (Array.isArray(value)) return value.map((one) => (one && typeof one === 'object' ? (one.name ?? one.title ?? one.label ?? one.text ?? '') : one)).filter(Boolean).join(', ');
    const box = document.createElement('div');
    box.innerHTML = String(value);

    return (box.textContent ?? '').replace(/\s+/g, ' ').trim();
};

/** A part as the page will show it, the way the host words it (TheRowsAListShows): what the owner checks before saving. */
export function shownAs(value, as, { symbol = '', smallest = false, format = null, free = '' } = {}) {
    if (as === 'price') {
        const plain = typeof value === 'string' ? value.replace(/[,\s]/g, '') : value;
        if (typeof plain === 'string' && !/^-?\d+(\.\d+)?$/.test(plain)) return plainWords(value);
        const amount = Number(plain) / (smallest ? 100 : 1);
        if (!Number.isFinite(amount)) return '';
        if (free && Math.abs(amount) < 0.005) return free;
        const whole = Math.abs(amount - Math.round(amount)) < 0.005;

        return symbol + amount.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 });
    }
    if (as === 'period') {
        const words = plainWords(value);
        // words already written for people ("per month", "a month, 5% per sale") kept as the link wrote them; a code
        // ("monthly", "/mo") said as a card says it
        if (/^(?:per|every|a|an)\s+\S/i.test(words)) return words;

        return PERIODS[words.toLowerCase().replace(/^\/\s*/, '')] ?? words;
    }
    if (as === 'link') return '';
    if (as === 'number') {
        const n = Number(typeof value === 'string' ? value.replace(/[,\s]/g, '') : value);

        return Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 2 }) : plainWords(value);
    }
    if (as === 'date') {
        const when = new Date(String(value ?? ''));
        if (Number.isNaN(when.getTime())) return plainWords(value);
        const long = when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

        return format?.startsWith('M') || format?.startsWith('F') ? when.toLocaleDateString('en-US', { month: format.startsWith('M') ? 'short' : 'long', day: 'numeric', year: 'numeric' })
            : format === 'j M Y' ? when.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                : format === 'Y-m-d' ? when.toISOString().slice(0, 10) : long;
    }

    return said(plainWords(value));
}

/**
 * A reply's code word said as a person writes it ("all_levels" is "All levels", "beginner" is "Beginner"); words with
 * a space, a capital or a figure are someone's own and kept as written. The host does the same (TheRowsAListShows::said).
 */
export function said(words) {
    return typeof words === 'string' && /^[a-z]+(?:[_-][a-z]+){0,3}$/.test(words)
        ? words.charAt(0).toUpperCase() + words.slice(1).replace(/[_-]/g, ' ')
        : words;
}

/**
 * Where a part of a connected list comes from, or null when it is the owner's own words (owner, 30 Nov 2026: "live edit
 * must recognize dynamic component and not attempt to edit it like normal text"). A part matched to a field of the link
 * shows that field on the published page whatever is typed here, so it is never offered as words to type over: the
 * panel names the link and the field, and Ask AI says the same. Parts the owner kept as their own words stay editable.
 *
 * @returns {{ from: string, field: string, list: string } | null}
 */
export function fromTheLink(node, lists = window.liveEditLists) {
    const list = node?.closest?.('[data-edit-list]');
    const connection = list ? connectionOf(list.dataset.editList, lists) : null;
    if (!connection?.matches) return null;
    const raw = node.getAttribute('data-edit') ?? node.getAttribute('data-edit-img') ?? node.getAttribute('data-edit-href');
    if (!raw) return null;
    const key = baseKey(raw);
    const match = connection.matches[key] ?? connection.matches[key.replace(/\.(?:text|href|src|img)$/, '')];
    if (!match?.field) return null;

    return { from: connection.from ?? 'your link', field: match.field, list: list.dataset.editList };
}

/** The words a panel and Ask AI say for a part that comes from a link. */
export function fromTheLinkWords(where) {
    return `This comes from your link (${where.from}, its "${where.field}"), so your website shows what the link says. Change it there, or pick another field for it in the list's Get these from a link.`;
}

/*
 * The rows a list from a link shows, drawn in the editor too (owner, 30 Nov 2026: after Save the page still showed the
 * design's words, so nothing seemed to happen): row 1 in item 1, row 2 in item 2, each part a field fills set as the
 * published page sets it (kit-connected.js), a word for nothing never over the design's own words. Items past the
 * last row step aside; rows past the last item are drawn from the first, as a picture of the page only (no editing
 * marks). Nothing here is saved: Stop using the link puts the design's words back.
 */
const KEPT = new WeakMap();

/**
 * Which choice of a switch an element belongs to (a Monthly/Annual switch: data-when="billing:annual"), or '' for what
 * every card shows: the first choice among its neighbours is what shows by default, so a card without the switch (a
 * free plan's single price) lines up with the Monthly parts of a card that has it (LearnKasts, 27 Dec 2026). The same
 * reading is kit-connected.js's on the published page.
 */
export function choiceOf(el) {
    const when = el?.getAttribute?.('data-when');
    if (!when) return '';
    const first = [...(el.parentElement?.children ?? [])].find((one) => one.hasAttribute('data-when'));

    return first && first.getAttribute('data-when') !== when ? when : '';
}

/** Where a part sits in its card: at each level its place among the neighbours of the same choice. */
export function pathTo(item, node) {
    const path = [];
    for (let at = node; at && at !== item; at = at.parentElement) {
        const c = choiceOf(at);
        path.unshift({ i: [...at.parentElement.children].filter((one) => choiceOf(one) === c).indexOf(at), c });
    }

    return path;
}

export function atPath(item, path) {
    let at = item;
    for (const { i, c } of path) at = at ? [...at.children].filter((one) => choiceOf(one) === c)[i] : null;

    return at ?? null;
}

/** The name of a switch's choice as a person says it ("billing:annual" is Annual). */
function choiceName(when) {
    const value = String(when ?? '').split(':').pop().replace(/[-_]+/g, ' ').trim();

    return value ? value[0].toUpperCase() + value.slice(1) : '';
}

function putRow(item, row, slots) {
    for (const { path, tag, key, as } of slots) {
        const there = atPath(item, path);
        if (!there || there.tagName !== tag || !(key in row)) continue;
        const value = row[key];
        if (as === 'picture') {
            if (value && typeof value.src === 'string' && /^https?:\/\//i.test(value.src)) {
                there.closest('picture')?.querySelectorAll('source').forEach((source) => source.remove());
                there.removeAttribute('srcset');
                there.setAttribute('src', value.src);
                if (value.srcset) there.setAttribute('srcset', value.srcset);
            }
        } else if (as === 'list' && Array.isArray(value)) {
            const parent = there.parentElement;
            const line = there.cloneNode(true);
            [...parent.children].filter((child) => child.tagName === there.tagName).forEach((child) => child.remove());
            value.forEach((words) => { const each = line.cloneNode(true); each.textContent = String(words); parent.append(each); });
        } else if (as === 'price' && typeof value === 'string' && !/\d/.test(value) && there.textContent.trim() !== '') {
            continue;
        } else if (typeof value === 'string' && as !== 'link' && as !== 'post') {
            there.textContent = value;
        }
    }
}

export function showTheLinksRows(list, connection) {
    if (!list) return;
    const kept = KEPT.get(list);
    // the design as it was, back first: a change of link or fields draws from it again, Stop leaves it
    if (kept) {
        list.querySelectorAll(':scope > [data-le-from-link]').forEach((copy) => copy.remove());
        kept.forEach(({ item, html, shown }) => { item.innerHTML = html; item.style.display = shown; });
        KEPT.delete(list);
    }
    const rows = connection?.rows;
    const items = [...list.children].filter((child) => child.hasAttribute('data-edit-item'));
    if (!Array.isArray(rows) || !rows.length || !items.length || !connection.matches) return;
    KEPT.set(list, items.map((item) => ({ item, html: item.innerHTML, shown: item.style.display })));
    const first = items[0];
    const slots = Object.entries(connection.matches).flatMap(([key, match]) => {
        const at = `[data-edit="setting:${CSS.escape(key)}"], [data-edit="setting:${CSS.escape(key)}.text"], [data-edit-img="setting:${CSS.escape(key)}"]`;
        // every copy on the card: a button drawn twice, one shown when the plan is the one recommended and the other
        // when it is not (LearnKasts' plan cards, 27 Dec 2026)
        const nodes = [...first.querySelectorAll(at)];
        if (nodes.length) return nodes.map((node) => ({ path: pathTo(first, node), tag: node.tagName, key, as: match.as }));
        // a part only some cards have (the Annual price under a switch): filled where a card has it, never required
        const holder = items.find((item) => item.querySelector(at));

        return holder ? [{ path: pathTo(holder, holder.querySelector(at)), tag: holder.querySelector(at).tagName, key, as: match.as, extra: true }] : [];
    });
    const design = first.cloneNode(true);
    let last = items[items.length - 1];
    rows.slice(0, 24).forEach((row, i) => {
        const own = items[i];
        const fits = own && slots.every(({ path, tag, extra }) => extra || atPath(own, path)?.tagName === tag);
        if (own && fits) { putRow(own, row, slots); return; }
        const copy = design.cloneNode(true);
        [copy, ...copy.querySelectorAll('*')].forEach((node) => [...node.attributes].forEach(({ name }) => { if (/^data-edit/.test(name) || name === 'id') node.removeAttribute(name); }));
        copy.setAttribute('data-le-from-link', '');
        putRow(copy, row, slots);
        if (own) { own.style.display = 'none'; own.after(copy); } else { last.after(copy); last = copy; }
    });
    items.slice(rows.length).forEach((item) => { item.style.display = 'none'; });
}

/** Every list from a link on the page, drawn from its rows (the editor's first view). */
export function showEveryLinksRows(config = window.liveEditLists) {
    for (const one of config?.lists ?? []) {
        const list = document.querySelector(`[data-edit-list="${CSS.escape(one.list)}"]`);
        if (list && config.offered !== false) showTheLinksRows(list, one);
    }
}

/** The connection the host knows for a list, or null. */
export function connectionOf(listKey, lists = window.liveEditLists) {
    return (lists?.lists ?? []).find((one) => one.list === listKey) ?? null;
}

/**
 * The website's own page a link opens, as publishing names pages ("blog/why-cold-brew-steeps-18-hours"): where it goes
 * in the editor (/sites/{site}/edit/<page>), or null when it leaves the website.
 */
function pageItOpens(link) {
    if (!link.hasAttribute('data-link-page')) return null;
    try {
        // from the page's folder, as the published site resolves it: the editor's address has no closing slash
        const folder = window.location.origin + window.location.pathname.replace(/\/?$/, '/');
        const at = new URL(link.getAttribute('href') ?? '', folder);
        if (at.origin !== window.location.origin) return null;
        const page = (at.pathname.match(/\/edit\/(.*)$/) ?? [])[1];

        return page === undefined ? null : decodeURIComponent(page).replace(/^\/+|\/+$/g, '').replace(/\/index\.html$/, '') || null;
    } catch {
        return null;
    }
}

/** A setting key as the design item carries it, without the copy's `@id`. */
const baseKey = (key) => String(key ?? '').replace(/^setting:/, '').split('@')[0];

/**
 * The parts of a list's first item a field can fill, in the order they are drawn, each named by its own words and
 * given what it most likely is: its heading the name, a sum of money the price, the words beside the price its period,
 * the first line of a list inside it the features, its button's address the link.
 *
 * @returns {{ key: string, as: string, role: string, words: string, symbol?: string }[]}
 */
export function partsOf(item, others = []) {
    if (!item) return [];
    const extras = choicePartsOf(item, others);
    const parts = [];
    const lists = new Set();
    let priceAt = null;
    for (const el of item.querySelectorAll('[data-edit], [data-edit-href], img[data-edit-img]')) {
        // its photo: a picture the template keyed, filled from a picture the link gives
        if (el.tagName === 'IMG' && el.hasAttribute('data-edit-img')) {
            const key = baseKey(el.getAttribute('data-edit-img'));
            if (/^tpl:[0-9a-f]{12}$/.test(key) && !parts.some((p) => p.key === key)) parts.push({ key, as: 'picture', role: 'picture', words: el.currentSrc || el.getAttribute('src') || '' });
            continue;
        }
        const href = el.getAttribute('data-edit-href');
        if (href && /^tpl:[0-9a-f]{12}/.test(baseKey(href))) {
            // a card that opens one of the website's own pages can open its post's own page, in that page's design
            parts.push({ key: baseKey(href), as: 'link', role: 'link', words: el.getAttribute('href') ?? '', page: pageItOpens(el) });
        }
        const edit = el.getAttribute('data-edit') ?? '';
        if (!edit.startsWith('setting:') || el.hasAttribute('data-edit-img')) continue;
        const key = baseKey(edit);
        if (!/^tpl:[0-9a-f]{12}(\.text)?$/.test(key)) continue;
        const words = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
        // A line of a list inside the item (a plan's features): the first stands for all of them.
        const group = el.parentElement;
        const lines = group ? [...group.children].filter((child) => child.tagName === el.tagName && child.matches('[data-edit^="setting:"]')) : [];
        if (lines.length >= 2 && el.tagName === 'LI') {
            if (lists.has(group)) continue;
            lists.add(group);
            parts.push({ key, as: 'list', role: 'features', words: lines.map((line) => line.textContent.trim()).join(', ') });
            continue;
        }
        // Its button's words: short words in a link or button, never a heading that is also the card's link, nor
        // words inside a card that is one link as a whole (its name is in it: a course card's level, its price).
        const holder = el.closest('a, button');
        const wholeCard = Boolean(holder && holder !== el && holder.querySelector('h1, h2, h3, h4, h5, h6'));
        if (key.endsWith('.text') && holder && !wholeCard && !/^H[1-6]$/.test(el.tagName) && !el.querySelector('h1, h2, h3, h4, h5, h6') && words.split(' ').length <= 5) {
            parts.push({ key, as: 'words', role: 'button', words });
            continue;
        }
        if (/^\s*\d[\d,.\s]*$/.test(words) && SYMBOL.test(item.textContent ?? '')) {
            // a bare figure where the card writes its prices with a symbol ("1,000" beside "₦8,000"): a quantity
            parts.push({ key, as: 'number', role: 'number', words });
            continue;
        }
        if (MONEY.test(words) && /\d/.test(words)) {
            priceAt = el;
            parts.push({ key, as: 'price', role: 'price', words, symbol: (words.match(SYMBOL) ?? [])[1] ?? '' });
            continue;
        }
        // A price written as a word for nothing ("Free" on a first plan or a free course): still its price, in the
        // symbol its neighbours write, and a 0 from the link is shown in the design's own word.
        if (FREE.test(words) && !/^H[1-6]$/.test(el.tagName) && (!holder || wholeCard) && !parts.some((p) => p.role === 'price')) {
            priceAt = el;
            parts.push({ key, as: 'price', role: 'price', words, symbol: symbolNear(item), free: words });
            continue;
        }
        const format = el.tagName === 'TIME' || dateFormatOf(words) ? (dateFormatOf(words) ?? 'j F Y') : null;
        if (format) {
            parts.push({ key, as: 'date', role: 'date', words, format });
            continue;
        }
        const nextToPrice = priceAt && (priceAt.nextElementSibling === el || priceAt.parentElement === el.parentElement);
        if (nextToPrice) {
            parts.push({ key, as: 'period', role: 'period', words });
            continue;
        }
        parts.push({ key, as: 'words', role: /^H[1-6]$/.test(el.tagName) ? 'name' : 'words', words, heading: /^H[1-6]$/.test(el.tagName) });
    }

    // Its heading is its name; without one, its first words are. Its description is the first sentence after it
    // (several words, not a badge or a chip); the other words keep the design's own until the owner picks a field
    // for them, so one field is never written into every line of the card ("Recommended for you", "Includes").
    const named = parts.find((p) => p.heading) ?? parts.find((p) => p.role === 'words');
    const told = parts.find((p) => p !== named && (p.role === 'name' || p.role === 'words') && p.words.split(' ').length >= 4)
        ?? parts.find((p) => p !== named && (p.role === 'name' || p.role === 'words'));
    for (const part of parts) {
        if (part.role === 'name' || part.role === 'words') part.role = part === named ? 'name' : (part === told ? 'description' : 'words');
    }

    return [...parts, ...extras];
}

/**
 * The parts only some cards have, shown for another choice of a switch (a paid plan's Annual price and its "billed
 * annually" line, which the free first plan has not): offered too, each once, with the card it was read from
 * (`item`, its row in the link) and its choice ("Annual"). Never pre-filled from a guess: only where the link's row
 * for that card says what the design does (LearnKasts /pricing/trainer, 27 Dec 2026).
 */
function choicePartsOf(first, others) {
    const extras = [];
    const seen = new Set();
    others.forEach((card, index) => {
        if (card === first) return;
        for (const el of card.querySelectorAll('[data-edit^="setting:"]')) {
            let choice = '';
            for (let at = el; at && at !== card; at = at.parentElement) choice = choice || choiceOf(at);
            if (!choice) continue;
            const key = baseKey(el.getAttribute('data-edit'));
            if (!/^tpl:[0-9a-f]{12}(\.text)?$/.test(key)) continue;
            const path = pathTo(card, el);
            const where = JSON.stringify(path);
            if (seen.has(where) || atPath(first, path)?.tagName === el.tagName) continue;
            seen.add(where);
            const words = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
            const priced = MONEY.test(words) && /\d/.test(words) && !/\s/.test(words);
            extras.push({ key, as: priced ? 'price' : 'words', role: 'choice', words, item: index, choice: choiceName(choice), path, tag: el.tagName, ...(priced ? { symbol: (words.match(SYMBOL) ?? [])[1] ?? '' } : {}) });
        }
    });

    return extras;
}

/** A field's choice in words: its name and an example from the owner's own rows. */
const choiceLabel = (field) => (field.label ? field.label : `${field.field}${field.example ? ` (${field.example})` : ''}`);

async function send(url, body, token) {
    const response = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token ?? '', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify(body),
    });
    const answer = await response.json().catch(() => ({}));
    if (!response.ok && !answer.error) {
        throw new Error(answer.message || 'That did not work. Please try again.');
    }

    return answer;
}

const el = (tag, className = '', text = '') => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;

    return node;
};

const field = (label, input) => {
    const wrap = el('label', 'le-field');
    wrap.append(label, input);

    return wrap;
};

/**
 * The block on a list's panel: "Get these from a link", the steps that connect it, or where a connected list comes
 * from with Check now, Change and Stop using the link. Null where the host offers no such thing.
 */
export function renderConnectedList({ list, label = 'This list', notify = () => {}, askTo = async () => true, settle = async () => {}, onForm = () => {}, config = window.liveEditLists }) {
    if (!config || !list?.dataset?.editList || list.dataset.editListKind === 'sections') return null;
    // a page builder column's blocks are the owner's own layout, never rows from a link (page builder audit, 5 Dec 2026)
    if (list.matches?.('[data-kit-container-blocks]')) return null;
    const key = list.dataset.editList;
    const first = list.querySelector(':scope > [data-edit-item]');
    const parts = partsOf(first, [...list.querySelectorAll(':scope > [data-edit-item]')]);
    if (!parts.length) return null;

    const block = el('div', 'le-connected');
    // not on this plan: offered at the foot of the panel, under what the owner came to change (live-edit.js openDrawer)
    if (config.offered === false) block.dataset.notOnPlan = '';
    // Its choices are saved by its own Save, never by the panel's Save changes: a change in here must not light that
    // one up as unsaved words (two Saves side by side is the one thing a first-time owner cannot tell apart).
    for (const kind of ['input', 'change', 'keydown']) {
        block.addEventListener(kind, (event) => { if (kind !== 'keydown' || event.key !== 'Escape') event.stopPropagation(); });
    }
    const remember = (described) => {
        const lists = (config.lists ?? []).filter((one) => one.list !== key);
        if (described) lists.push(described);
        config.lists = lists;
        // the page in the editor shows what the link says at once, as visitors will see it once published
        showTheLinksRows(list, described);
    };

    // Pro and Agency only (owner, 14 Nov 2026: "make sure dynamic data is pro only"): the reason said here, with the way to Pro.
    const planNote = (words) => {
        const note = el('div', 'le-connected-plan');
        note.append(el('p', 'le-hint', words));
        if (config.plans) {
            const see = el('a', 'le-chip-btn', 'See plans');
            see.href = config.plans;
            see.target = '_blank';
            see.rel = 'noopener';
            note.append(see);
        }

        return note;
    };

    const showConnected = (one) => {
        onForm(false);
        if (config.offered === false) {
            block.replaceChildren();
            block.append(el('div', 'le-section-heading', `${label} from a link`));
            block.append(planNote(`${label} came from ${one.from}. Lists from a link come with the Pro plan, so your website shows your own words here until you choose Pro. Your link and choices are kept.`));
            const stopOnly = el('button', 'le-btn-danger', 'Stop using the link');
            stopOnly.type = 'button';
            stopOnly.addEventListener('click', async () => {
                if (!await askTo({ title: 'Stop using the link?', subtitle: `${label} shows your own words, and your link and choices are forgotten.`, yes: 'Stop using it', no: 'Keep it' })) return;
                try {
                    await send(config.stop, { list: key, label }, config.token);
                    remember(null);
                    await settle(`${label}: your own words again. Publish to show them \u2713`);
                    showStart();
                } catch (error) { notify(error.message); }
            });
            block.append(stopOnly);

            return;
        }
        block.replaceChildren();
        block.append(el('div', 'le-section-heading', `${label} from a link`));
        block.append(el('p', 'le-hint', `From ${one.from}, checked every 5 minutes. Change them there, and your website shows the change.`));
        // What fills what: each part of the first card, and the field of the link that fills it or "Your words",
        // so a wrong match is seen here and changed with "Change the link or what fills what" (learnkasts, 27 Dec 2026)
        const fills = el('div', 'le-connected-fills');
        fills.dataset.connected = 'fills';
        fills.append(el('div', 'le-section-heading', 'What fills what'));
        for (const part of parts) {
            const match = one.matches?.[part.key];
            const named = part.as === 'link' ? 'Where its button goes' : part.as === 'picture' ? 'Its photo' : `\u201C${part.words.length > 40 ? `${part.words.slice(0, 40)}\u2026` : part.words}\u201D${part.choice ? ` (${part.choice})` : ''}`;
            const from = !match?.field ? 'your own words' : match.as === 'post' ? 'its own page on this website' : match.field;
            fills.append(el('p', 'le-hint', `${named}: ${from}`));
        }
        block.append(fills);
        if (one.rows?.length) {
            // They read: the first ones as the published page draws them (the server's own words, Custom included)
            const preview = el('div', 'le-connected-preview');
            preview.dataset.connected = 'preview';
            preview.append(el('div', 'le-section-heading', 'They read'));
            for (const row of one.rows.slice(0, 6)) {
                const line = parts
                    .filter((p) => p.as !== 'link' && p.as !== 'picture' && typeof row[p.key] === 'string' && row[p.key] !== '')
                    .map((p) => row[p.key]).join(', ');
                if (line) preview.append(el('p', 'le-hint', line));
            }
            if (one.rows.length > 6) preview.append(el('p', 'le-hint', `and ${one.rows.length - 6} more`));
            block.append(preview);
        }
        if (one.problem) block.append(el('p', 'le-hint le-problem', `${one.problem} Your website keeps showing the last ones it had.`));
        const row = el('div', 'le-row');
        const check = el('button', 'le-chip-btn', 'Check now');
        check.type = 'button';
        check.dataset.act = 'connected-check';
        check.addEventListener('click', check.leRun = async () => {
            check.disabled = true;
            try {
                const answer = await send(config.check, { list: key }, config.token);
                if (answer.list) { remember(answer.list); showConnected(answer.list); }
                notify(answer.list?.problem ? answer.list.problem : 'Checked ✓');
            } catch (error) { notify(error.message); check.disabled = false; }
        });
        const change = el('button', 'le-chip-btn', 'Change what fills what');
        change.dataset.act = 'connected-change';
        change.type = 'button';
        change.addEventListener('click', () => showSteps(one));
        const stop = el('button', 'le-btn-danger', 'Stop using the link');
        stop.type = 'button';
        stop.dataset.act = 'connected-stop';
        stop.addEventListener('click', stop.leRun = async () => {
            if (!await askTo({ title: 'Stop using the link?', subtitle: `${label} shows your own words again once you publish.`, yes: 'Stop using it', no: 'Keep it' })) return 'kept';
            try {
                await send(config.stop, { list: key, label }, config.token);
                remember(null);
                await settle(`${label}: your own words again. Publish to show them ✓`);
                showStart();
            } catch (error) { notify(error.message); }

            return true;
        });
        row.append(check, change, stop);
        block.append(row);
    };

    const showStart = () => {
        onForm(false);
        block.replaceChildren();
        const open = el('button', 'le-chip-btn', 'Get these from a link');
        open.type = 'button';
        open.title = 'Show this list from your own system (an API link), kept up to date';
        open.dataset.act = 'connected-open';
        open.addEventListener('click', () => {
            if (config.offered === false) {
                block.replaceChildren(open, planNote('Lists from a link come with the Pro plan: your prices or posts from your own system, kept up to date on your website.'));
                return;
            }
            showSteps(null);
        });
        block.append(open);
    };

    const showSteps = (one) => {
        // its own Save is the only one while it is open: the panel's Save changes and Discard step aside
        onForm(true);
        block.replaceChildren();
        block.append(el('div', 'le-section-heading', `Get ${label.toLowerCase()} from a link`));
        block.append(el('p', 'le-hint', 'Paste the link your system gives for this list. Only the link and its key are kept; your list is read from it each time.'));
        const url = el('input', 'le-input');
        url.type = 'url';
        url.placeholder = 'https://';
        url.value = one?.url ?? '';
        url.dataset.connected = 'url';
        const keyBox = el('input', 'le-input');
        keyBox.type = 'password';
        keyBox.autocomplete = 'off';
        keyBox.placeholder = one?.hasKey ? 'Kept. Type a new one to change it' : '';
        keyBox.dataset.connected = 'key';
        const user = el('input', 'le-input');
        user.autocomplete = 'off';
        user.dataset.connected = 'user';
        const keyLabel = document.createTextNode('Access key, if it needs one');
        const userField = field('Username', user);
        userField.hidden = !one?.user;
        if (one?.user) keyLabel.textContent = 'Password';
        const both = el('button', 'le-link-btn', 'It asks for a username and password');
        both.type = 'button';
        both.hidden = Boolean(one?.user);
        both.addEventListener('click', () => { userField.hidden = false; both.hidden = true; keyLabel.textContent = 'Password'; user.focus(); });
        const keyField = el('label', 'le-field');
        keyField.append(keyLabel, keyBox);
        /*
         * Headers of its own, written out as the API's docs show them, one a line ("Authorization: Bearer sk_…",
         * "X-Tenant-Id: 42"; owner, 30 Nov 2026: "and some other headers"): sent as written by the host
         * (TheLinkTheyGave::HEADERS) and kept encrypted with the key, never shown again.
         */
        const headersBox = el('textarea', 'le-input le-textarea');
        headersBox.rows = 3;
        headersBox.autocomplete = 'off';
        headersBox.spellcheck = false;
        headersBox.placeholder = 'Authorization: Bearer sk_live_…\nX-Tenant-Id: 42';
        headersBox.dataset.connected = 'headers';
        const headersField = field('Headers, one a line', headersBox);
        headersField.hidden = true;
        headersField.append(el('p', 'le-hint', one?.hasKey ? 'Kept. Write them again to change them.' : 'As your API\'s docs show them: a name, a colon, its value.'));
        const others = el('button', 'le-link-btn', 'It needs other headers');
        others.type = 'button';
        others.addEventListener('click', () => {
            headersField.hidden = false; keyField.hidden = true; others.hidden = true; both.hidden = true; userField.hidden = true;
            headersBox.focus();
        });
        const said = el('p', 'le-hint');
        said.setAttribute('role', 'status');
        const look = el('button', 'le-btn', 'Check the link');
        look.type = 'button';
        look.dataset.act = 'connected-look';
        const matching = el('div', 'le-connected-matches');
        const cancel = el('button', 'le-chip-btn', 'Cancel');
        cancel.type = 'button';
        cancel.addEventListener('click', () => (one ? showConnected(one) : showStart()));
        const actions = el('div', 'le-row');
        actions.append(look, cancel);
        block.append(field('Link', url), userField, keyField, headersField, both, others, actions, said, matching);

        const asked = () => ({ url: url.value.trim(), key: headersField.hidden ? keyBox.value : headersBox.value, user: userField.hidden ? '' : user.value.trim(), list: key });
        look.addEventListener('click', look.leRun = async (at = null) => {
            if (!/^https:\/\//i.test(url.value.trim())) { said.textContent = 'Use the full link, starting with https://'; url.focus(); return false; }
            look.disabled = true;
            said.textContent = 'Checking the link…';
            matching.replaceChildren();
            try {
                const answer = await send(config.look, { ...asked(), ...(typeof at === 'string' ? { at } : {}) }, config.token);
                look.disabled = false;
                if (!answer.ok) { said.textContent = answer.error; return false; }
                said.textContent = `Found ${answer.count} at ${answer.host}. Choose what fills each part of your first one.`;
                drawMatches(answer, one);

                return true;
            } catch (error) {
                look.disabled = false;
                said.textContent = error.message;

                return false;
            }
        });

        const drawMatches = (answer, was) => {
            matching.replaceChildren();
            if (answer.choices.length > 1) {
                const which = el('select', 'le-input');
                which.dataset.connected = 'at';
                for (const choice of answer.choices) {
                    const option = el('option', '', `${choice.at || 'The whole answer'}: ${choice.count}${choice.example ? `, first "${choice.example}"` : ''}`);
                    option.value = choice.at;
                    option.selected = choice.at === answer.at;
                    which.append(option);
                }
                which.addEventListener('change', () => look.leRun(which.value));
                matching.append(field('Which list', which));
            }
            const dateField = answer.fields.find((f) => /(^|\.)(date|published(_at)?|created(_at)?|posted(_at)?|start(s|_at|_date)?|when)$/i.test(f.field))?.field;
            const guessFor = { picture: answer.guess.picture, date: dateField, name: answer.guess.name, price: answer.guess.price, period: answer.guess.period, description: answer.guess.description, features: answer.guess.features, button: answer.guess.button, link: answer.guess.link };
            const picks = [];
            for (const part of parts) {
                const pick = el('select', 'le-input');
                pick.dataset.connected = `part:${part.key}`;
                pick.append(Object.assign(el('option', '', 'Keep my words'), { value: '' }));
                const postId = answer.fields.find((f) => /(^|\.)(id|slug|uuid|key)$/i.test(f.field))?.field;
                if (part.as === 'link' && part.page && postId) {
                    pick.append(Object.assign(el('option', '', `Its own page on this website, in the design of your \u201C${part.page.split('/').pop()}\u201D page`), { value: '@post' }));
                }
                for (const one of answer.fields) {
                    if (part.as === 'list' && one.kind !== 'list' && one.kind !== 'words') continue;
                    if (part.as === 'link' && one.kind !== 'link') continue;
                    if ((part.as === 'picture') !== (one.kind === 'picture')) continue;
                    const option = el('option', '', choiceLabel(one));
                    option.value = one.field;
                    pick.append(option);
                }
                const opensItsOwn = part.as === 'link' && part.page && postId && (was ? was.matches?.[part.key]?.as === 'post' : true);
                // a part already matched keeps its field; else the field whose first row reads as the design does at
                // that place (its own words, figure or price), else the field the link's names suggest for its role
                const offered = [...pick.options].map((o) => o.value).filter((v) => v && v !== '@post');
                pick.value = opensItsOwn ? '@post' : (was?.matches?.[part.key]?.field ?? (part.role === 'choice'
                    ? sameAsTheDesign(part, offered, answer.rows?.[part.item], answer.smallest)
                    : sameAsTheDesign(part, offered, answer.rows?.[0], answer.smallest, guessFor[part.role]) ?? guessFor[part.role]) ?? '');
                if (pick.selectedIndex < 0) pick.value = '';
                if (part.as === 'picture') {
                    const wrap = el('label', 'le-field');
                    const head = el('span', 'le-connected-photo');
                    const thumb = el('img');
                    thumb.src = part.words;
                    thumb.alt = '';
                    head.append(thumb, 'Its photo');
                    wrap.append(head, pick);
                    matching.append(wrap);
                    picks.push([part, pick]);
                    continue;
                }
                const named = part.as === 'link' ? 'Where its button goes' : `“${part.words.length > 40 ? `${part.words.slice(0, 40)}…` : part.words}”${part.choice ? ` (${part.choice})` : ''}`;
                matching.append(field(named, pick));
                picks.push([part, pick]);
            }
            const priceField = answer.fields.find((f) => f.field === (picks.find(([p]) => p.role === 'price')?.[1].value));
            const smallest = el('input');
            smallest.type = 'checkbox';
            smallest.checked = was ? Boolean(was.smallest) : Boolean(answer.smallest);
            smallest.dataset.connected = 'smallest';
            const smallestField = el('label', 'le-default');
            smallestField.append(smallest, ' Prices are in kobo or cents (450000 is ₦4,500)');
            smallestField.hidden = !priceField || priceField.kind !== 'number';
            matching.append(smallestField);

            // The first ones as they will read, redrawn as the owner changes a choice: a price in kobo shown as
            // naira a hundred times too big is seen here, before anything is saved.
            const preview = el('div', 'le-connected-preview');
            preview.setAttribute('aria-live', 'polite');
            const drawPreview = () => {
                const price = picks.find(([p]) => p.role === 'price');
                const priceKind = answer.fields.find((f) => f.field === price?.[1].value)?.kind;
                smallestField.hidden = priceKind !== 'number';
                // a price of nothing shown in the design's word ("Free") keeps the design's period too ("forever")
                const isFree = (row) => price?.[0].free && price[1].value && shownAs(valueAt(row, price[1].value), 'price', { smallest: smallest.checked, free: price[0].free }) === price[0].free;
                const cards = [...list.querySelectorAll(':scope > [data-edit-item]')];
                const lines = (answer.rows ?? []).slice(0, 3).map((row, i) => picks
                    .filter(([part, pick]) => pick.value && part.as !== 'link' && part.as !== 'picture' && part.role !== 'features' && part.role !== 'button' && part.role !== 'choice')
                    .filter(([part]) => !(part.as === 'period' && (isFree(row) || isCustom(row))))
                    .map(([part, pick]) => (part.as === 'price' && isCustom(row) ? CUSTOM : shownAs(valueAt(row, pick.value), part.as, { symbol: part.symbol, smallest: smallest.checked, format: part.format, free: part.free })))
                    .map((words) => (words.length > 70 ? `${words.slice(0, 70).replace(/\s+\S*$/, '')}\u2026` : words))
                    .filter(Boolean)
                    .join(', ')
                    // a card's own Annual parts, on the cards that have them (never "Annual: ₦0" on the free plan)
                    + [...new Set(picks.filter(([part, pick]) => part.role === 'choice' && pick.value && atPath(cards[i], part.path)?.tagName === part.tag).map(([part]) => part.choice))]
                        .map((choice) => {
                            const said = picks.filter(([part, pick]) => part.choice === choice && pick.value && atPath(cards[i], part.path)?.tagName === part.tag)
                                .map(([part, pick]) => (part.as === 'price' && isCustom(row) ? CUSTOM : shownAs(valueAt(row, pick.value), part.as, { symbol: part.symbol, smallest: smallest.checked })))
                                .filter(Boolean);
                            return said.length ? ` (${choice}: ${said.join(', ')})` : '';
                        }).join(''));
                const photo = picks.find(([p]) => p.as === 'picture')?.[1].value;
                const rowsShown = lines.map((line, i) => {
                    const row = el('div', 'le-connected-row');
                    const src = photo ? valueAt((answer.rows ?? [])[i] ?? {}, photo.replace(/#first-picture$/, '')) : null;
                    const url = photo?.endsWith('#first-picture') ? (String(src ?? '').match(/<img\b[^>]*\bsrc=["'](https:[^"']+)/i) ?? [])[1] : src;
                    if (typeof url === 'string' && /^https:\/\//.test(url)) {
                        const thumb = el('img');
                        thumb.src = url;
                        thumb.alt = '';
                        thumb.loading = 'lazy';
                        row.append(thumb);
                    }
                    row.append(el('p', 'le-hint', line));
                    return row;
                });
                preview.replaceChildren(el('div', 'le-section-heading', 'They will read'), ...rowsShown);
            };
            for (const [, pick] of picks) pick.addEventListener('change', drawPreview);
            smallest.addEventListener('change', drawPreview);
            drawPreview();
            matching.append(preview);

            const save = el('button', 'le-btn', 'Save');
            save.type = 'button';
            save.dataset.act = 'connected-save';
            const saveRow = el('div', 'le-row');
            saveRow.append(save);
            matching.append(saveRow);
            save.addEventListener('click', save.leRun = async () => {
                const matches = {};
                let postPage = null;
                for (const [part, pick] of picks) {
                    if (pick.value === '@post') {
                        // each card opens its post's own page (ShowAListsPost), by the post's id
                        matches[part.key] = { field: answer.fields.find((f) => /(^|\.)(id|slug|uuid|key)$/i.test(f.field)).field, as: 'post' };
                        postPage = part.page;
                        continue;
                    }
                    if (pick.value) matches[part.key] = { field: pick.value, as: part.as, ...(part.symbol ? { symbol: part.symbol } : {}), ...(part.free ? { free: part.free } : {}), ...(part.format ? { format: part.format } : {}) };
                }
                if (!Object.keys(matches).length) { said.textContent = 'Choose what fills at least one part, or press Cancel.'; return false; }
                save.disabled = true;
                said.textContent = 'Saving…';
                try {
                    const answered = await send(config.save, { ...asked(), at: answer.at, label, smallest: smallest.checked, matches, page: location.pathname, post_page: postPage }, config.token);
                    save.disabled = false;
                    if (!answered.ok) { said.textContent = answered.error; return false; }
                    remember(answered.list);
                    await settle(`${label} now come from ${answered.list.from}. Publish to show them on your website ✓`);
                    showConnected(answered.list);

                    return true;
                } catch (error) {
                    save.disabled = false;
                    said.textContent = error.message;

                    return false;
                }
            });
        };

        // Opened from a list already connected: its link is checked at once (its key is kept on our side), so what
        // fills each part is there to change, chosen as before, and Save keeps it (learnkasts, 27 Dec 2026)
        if (one?.url) look.leRun(one.at ?? null);
    };

    const kept = connectionOf(key, config);
    if (kept) showConnected(kept); else showStart();

    return block;
}
