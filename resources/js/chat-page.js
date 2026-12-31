import { rowCollections } from './products.js';
/**
 * The page as the chat sends it to the assistant: every word, link and photo the editor marks, the sections it can
 * show or hide, and the lists it can add to or reorder (LIVE-EDIT-STRUCTURE.md section 13).
 *
 * Read from the page the owner is looking at, so it is right on every adapter (a hosted website, WordPress, Laravel,
 * React, Next.js, plain HTML) and includes their unpublished drafts. A locked part is left out: the assistant is not
 * told about what this person may not change (and the server refuses it anyway, by its key).
 */

import { cardOf, cardSettingsOf } from './card-parts.js';
import { COLLECTION_CHIPS, collectionItemOf, collectionPlaceOf, shopGroupOf, shopSectionOf, shopThingOf } from './collections-here.js';
import { choiceKey, choicesOf, chosen as chosenOf, optionsFor } from './choice.js';
import { declaredStyleProps, displayedValue, ownTextOf, shownWords, stylePropsFor } from './support.js';
import { KINDS as CHART_KINDS, chartData, columnsOf, kindOf as chartKindOf, mostFor as chartMost, rowsOf, tableOf } from './data-kit.js';
import { seedForm, staysBecause, TYPE_NAMES } from './forms.js';
import { PAIRINGS, PALETTES } from './brand.js';
import { clickedName, partName } from './part-name.js';
import { sectionName } from './section-inserter.js';
import { mapsOf, ownedByAnEmbed, videosOf } from './embeds.js';

/**
 * The add window's sections for the chat. Every built-in one (anything with a kind: a video, a map, a chart, a table, a
 * form, a search) always goes, first; then the design's own sections, as many as fit both caps (most entries and
 * characters of names), so a design with 116 sections (NewBanger) still tells Ask AI of the video and the map, and the
 * page data stays small.
 */
export const libraryForTheChat = (library, most = 120, characters = 8000) => {
    const builtIn = library.filter((section) => section && section.kind);
    const own = library.filter((section) => section && !section.kind);
    const out = [...builtIn];
    let used = builtIn.reduce((sum, section) => sum + String(section.label ?? '').length, 0);
    for (const section of own) {
        const size = String(section.label ?? '').length;
        if (out.length >= most || used + size > characters) break;
        out.push(section);
        used += size;
    }

    return out;
};

// enough for the longest home page (The Speaker: 491 parts; at 400 its FAQ and footer were never told to Ask AI, 13 Nov 2026)
const MOST_FIELDS = 800;
const LONGEST_VALUE = 600;

const LOCKED = '[data-live-lock], [data-live-edit-lock]';

const clean = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

const cut = (text, most = LONGEST_VALUE) => {
    const said = clean(text);

    return said.length > most ? `${said.slice(0, most - 1)}…` : said;
};

/** "setting:tpl:8440ea8208b6" is the key "tpl:8440ea8208b6"; other markers save elsewhere and are not offered. */
const keyOf = (marker) => (typeof marker === 'string' && marker.startsWith('setting:') ? marker.slice(8) : null);

const locked = (element) => Boolean(element.closest(LOCKED));

/*
 * A link's address is saved under its marker as written: "setting:tpl:abc" on some sites, the bare "tpl:abc" on the
 * Kit's templates (the editor's link panel saves `dataset.editHref` as it is). The chat never saw the bare ones, so it
 * could change no link on The Speaker (owner, 13 Nov 2026, the coverage walk: 1,127 links). An engine guess ("auto:")
 * is still not offered.
 */
const hrefKeyOf = (marker) => {
    if (typeof marker !== 'string' || marker === '') return null;
    if (marker.startsWith('setting:')) return marker.slice(8);

    return /^[a-z][\w-]*:[\w.:-]+$/i.test(marker) && !marker.startsWith('auto:') ? marker : null;
};

/**
 * The section a part is in, by the name the Sections list shows; the page's hero is said to be at the top as well,
 * since its name is often its heading ("Jordan Reese") and owners call it the hero or the top (owner, 13 Nov 2026:
 * "struggling to delete a check a date button on the hero section"; "how does it know the section i'm talking about").
 */
const isTheTop = (section) => Boolean(section.querySelector('[data-hero="headline"]')) || /(^|[.\-])hero$/i.test(section.getAttribute('data-instance') || '')
    || /^(hero|top|intro|introduction|banner|masthead)$/i.test(section.getAttribute('data-edit-section-label') || '');
const sectionOf = (element) => {
    const section = element.closest('[data-edit-section]');
    // the parts every page shares, outside its sections: the menu bar and the footer (the comprehensive audit, 13 Nov
    // 2026: The Speaker's menu and footer each have a Check a date button, and neither said where it was)
    if (!section) {
        // a part every page shares names itself (the Kit's site.* parts: Header, Menu, Showreel, Cookie notice)
        const shared = element.closest('[data-instance^="site."]');
        const name = cut(shared?.getAttribute('data-label') || '', 40);
        if (shared?.matches('header, [data-instance="site.header"]') || (!shared && element.closest('header'))) return 'Menu bar at the top of every page';
        if (shared?.matches('footer, [data-instance="site.footer"]') || (!shared && element.closest('footer'))) return 'Footer of every page';
        if (shared && /menu/i.test(name)) return 'Phone menu, on every page';
        if (name) return `${name}, on every page`;
        if (element.closest('nav')) return 'Menu bar at the top of every page';

        return '';
    }
    const name = cut(sectionName(section, 70), 70);

    return isTheTop(section) ? `${name || 'Hero'} (the hero, at the top)` : name;
};

/**
 * The page's other layouts the design carries hidden (The Speaker's home holds Home 1, 2 and 3; one is shown): their
 * parts are not on the owner's screen, so they are not told to Ask AI, as their lists are not.
 */
const inAHiddenLayout = (element, shown) => {
    const layout = element.closest('[data-edit-list-kind="sections"]');

    return Boolean(layout && shown.length && !shown.includes(layout));
};

/** An item's words with a space between its parts ("Virtual keynote from ₦4,000,000", never "Virtual keynotefrom"). */
const spacedWords = (element) => {
    const words = [];
    const walker = (element.ownerDocument || document).createTreeWalker(element, 4);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const said = node.nodeValue.replace(/\s+/g, ' ').trim();
        if (said) words.push(said);
    }

    return words.join(' ');
};

/** A part that is itself a card of a list (a button in a row of buttons): it goes with the list's Remove. */
const itemOf = (element) => {
    const item = element.closest('[data-edit-item]');
    const list = item?.parentElement?.closest('[data-edit-list]');
    if (!item || !list || list.getAttribute('data-edit-list-kind') === 'sections') return null;

    return { list: list.getAttribute('data-edit-list'), id: item.getAttribute('data-edit-item') };
};

/** Each marker the editor reads, and what the chat calls the thing it marks. */
const MARKERS = [
    ['data-edit', 'text'],
    ['data-edit-href', 'link'],
    ['data-edit-img', 'image'],
    ['data-edit-bg', 'background image'],
    ['data-edit-icon', 'icon'],
    ['data-edit-slide-caption', 'text'],
];

/*
 * What a part's own Style panel offers, for a part that is a box rather than words (a section, a card, a button's box, a
 * list's spacing): the same choices, so Ask AI can do what a press on it does and no more (owner, 7 Dec 2026: "make
 * sure live edit plug-in can edit them 100%"; 13 Nov 2026: "clicks, chat and voice: one product"). Null when its panel
 * offers none.
 */
const boxStyle = (element, doc) => {
    const key = element?.getAttribute?.('data-style');
    if (!key) return null;
    const style = stylePropsFor(element, declaredStyleProps(element.getAttribute('data-style-props'), doc.defaultView?.liveEditStyleProps))
        .filter((prop) => prop !== 'backgroundImage' && prop !== 'hidden').slice(0, 14);

    return style.length ? { style_key: key, style } : null;
};

const kindOf = (element) => {
    if (element.hasAttribute('data-edit-img')) return 'image';
    if (element.hasAttribute('data-edit-bg')) return 'background image';
    if (element.hasAttribute('data-edit-href')) return 'link';
    if (element.hasAttribute('data-edit-icon')) return 'icon';

    return 'text';
};

const markerOf = (element) => element.getAttribute('data-edit')
    || element.getAttribute('data-edit-img')
    || element.getAttribute('data-edit-bg')
    || element.getAttribute('data-edit-href')
    || element.getAttribute('data-edit-icon')
    || element.getAttribute('data-edit-slide-caption')
    || '';

const valueOf = (element, kind) => {
    if (element.hasAttribute('data-edit-slide-caption')) return cut(element.getAttribute('data-cap') || '', 200);
    if (kind === 'image') {
        const alt = element.getAttribute('alt');

        return cut(alt ? `alt: ${alt}` : (element.getAttribute('src') || '').split('/').pop(), 200);
    }
    if (kind === 'background image') return 'a background photo';
    if (kind === 'link') return cut(element.getAttribute('href') || '', 300);
    // an icon by what it shows now (the picker's own name for it, "phone", "map pin"), so "use a phone icon instead" is
    // understood against what is there
    if (kind === 'icon') {
        const name = String(element.dataset?.editIconCurrent ?? '').replace(/^[a-z]+-/, '').replace(/-/g, ' ').trim();

        return cut(name ? `the ${name} icon` : element.getAttribute('aria-label') || 'an icon', 80);
    }

    // the words exactly as the editor's own words panel holds them (live-edit.js editText): what it shows, the words
    // around formatted parts that have keys of their own, a rich setting as it is; so the chat never writes words the
    // panel would not have held
    const key = keyOf(element.getAttribute('data-edit'));
    const raw = displayedValue({ editValue: element.dataset.editValue, ownText: ownTextOf(element), fullText: element.textContent });
    const rich = key !== null && (window.liveEditRich?.settings ?? []).includes(key);

    return cut(rich ? raw.trim() : shownWords(element, raw));
};

const labelOf = (element, kind) => {
    // a link's words say what it is ("Shop women")
    if (kind === 'link') return cut(element.getAttribute('data-edit-label') || element.textContent, 80) || 'Link';
    if (kind === 'icon') return cut(element.getAttribute('data-edit-label') || '', 80);
    if (element.hasAttribute('data-edit-slide-caption')) {
        const slide = element.closest('[data-edit-item]');
        const list = slide?.parentElement?.closest('[data-edit-list]');
        const items = list ? [...list.querySelectorAll(':scope > [data-edit-item]')] : [];
        const number = items.indexOf(slide) + 1;
        const where = sectionOf(element);

        return `Slide ${number || ''} caption${where ? ` in ${where}` : ''}`.replace(/Slide  caption/, 'Slide caption');
    }

    // every other part by the name a click shows for it (part-name.js clickedName): the panel's title, the page's
    // label, Ask AI and voice say the same words (owner, 14 Nov 2026: "replicate same when texted")
    return cut(clickedName(element), 80);
};

/**
 * What sits next to each part on the screen: the nearest part above, below, to the left and to the right, named the
 * way the owner sees it (owner, 13 Nov 2026: "the moat is chatting to replace mouse control"; "if i say delete
 * paragraph next to or beside or above an element, does the ai ask understand that"). Worked out from where each
 * part is drawn, so two paragraphs side by side in columns are beside each other, not one under the other. A part
 * not drawn (a closed menu, a hidden tab) has none, and a button's words and its link are one part.
 *
 * @param {{field: object, element: Element}[]} placed
 */
const besides = (placed) => {
    const nameOf = (field) => {
        if (field.kind === 'text') {
            const label = field.label ?? '';
            // a button is already named by its words
            if (/\u201D button$/.test(label)) return label;
            const words = cut(field.value, 28);
            return `${label || 'Text'} \u201C${words}\u201D`;
        }

        return field.label || (field.kind === 'link' ? 'Link' : 'Photo');
    };
    // one box per drawn part (a button's words and its link share the element: its words name it)
    const boxes = [];
    const byElement = new Map();
    for (const { field, element } of placed) {
        if (byElement.has(element)) continue;
        const rect = element.getBoundingClientRect?.();
        if (!rect || rect.width <= 0 || rect.height <= 0) continue;
        const box = { field, element, top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, name: nameOf(field) };
        byElement.set(element, box);
        boxes.push(box);
    }
    const across = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const down = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    for (const box of boxes) {
        let above = null; let below = null; let left = null; let right = null;
        for (const other of boxes) {
            if (other === box || other.element.contains(box.element) || box.element.contains(other.element)) continue;
            // in the same column: overlapping across; beside: sharing at least a third of the shorter one's height
            if (across(box, other) > 0) {
                if (other.bottom <= box.top + 2 && (!above || other.bottom > above.bottom)) above = other;
                if (other.top >= box.bottom - 2 && (!below || other.top < below.top)) below = other;
            } else if (down(box, other) >= Math.min(box.bottom - box.top, other.bottom - other.top) / 3) {
                if (other.right <= box.left + 2 && (!left || other.right > left.right)) left = other;
                if (other.left >= box.right - 2 && (!right || other.left < right.left)) right = other;
            }
        }
        const near = {};
        if (above) near.above = above.name;
        if (below) near.below = below.name;
        if (left) near.left = left.name;
        if (right) near.right = right.name;
        if (Object.keys(near).length) {
            box.field.near = near;
            // the same neighbours for its link, which is the same part
            for (const { field, element } of placed) if (element === box.element && field !== box.field) field.near = near;
        }
    }
};

/**
 * @param {Document|Element} root
 * @returns {{page: {title: string, path: string}, fields: object[], sections: object[], lists: object[]}}
 */
/** The page's photos (at most 40): address from the site's root, and its description. */
function photosOf(doc, root) {
    const base = doc.baseURI || '';
    const seen = new Set();
    const out = [];
    for (const img of root.querySelectorAll('img[src]')) {
        if (out.length >= 40) break;
        if (img.closest('#live-edit-ui, header, footer, [data-logo], svg') || img.hasAttribute('data-logo')) continue;
        if ((img.naturalWidth || img.width || 0) > 0 && (img.naturalWidth || img.width) < 200) continue;
        const raw = img.getAttribute('src') || '';
        if (!raw || raw.startsWith('data:')) continue;
        let src;
        try { src = new URL(raw, base).href; } catch { continue; }
        if (base && src.startsWith(base.replace(/[^/]*$/, ''))) {
            const root = new URL('./', base).href;
            if (src.startsWith(root)) src = src.slice(root.length);
        }
        if (seen.has(src)) continue;
        seen.add(src);
        out.push({ src: cut(src, 300), alt: cut(img.getAttribute('alt') || '', 140) });
    }

    return out;
}

export function pageForTheChat(root = document) {
    const doc = root.ownerDocument || root;
    const fields = [];
    const seen = new Set();
    const placed = [];

    const shownLayouts = [...root.querySelectorAll('[data-edit-list-kind="sections"]')].filter((list) => list.getClientRects().length > 0);
    const marked = root.querySelectorAll('[data-edit], [data-edit-img], [data-edit-bg], [data-edit-href], [data-edit-icon], [data-edit-slide-caption]');
    for (const element of marked) {
        if (fields.length >= MOST_FIELDS) break;
        if (element.closest('#live-edit-ui') || locked(element) || inAHiddenLayout(element, shownLayouts)) continue;
        // one part can hold more than one thing to change (a button's words and where it goes): each is its own
        // field, under its own marker, so a change to the address never lands on the words' key
        for (const [attribute, kind] of MARKERS) {
            if (!element.hasAttribute(attribute)) continue;
            // the business's own facts (name, logo, phone, WhatsApp, email, address) are one value for the whole site,
            // changed in Brand (below, `business`): never one copy here, which publish would overwrite (owner,
            // 13 Nov 2026, the coverage walk: 181 on The Speaker). A link marked "link" keeps its own words.
            if (followsTheBrand(element, attribute)) continue;
            // a shop's terms (delivery prices, free delivery over, the code on offer) are changed as the Shop tab does,
            // every copy at once (`shop_terms`), never one copy here
            if (doc.defaultView?.liveEditShop && element.closest(SHOP_TERMS)) continue;
            // a video's link, cover and title, and a map's address and where its button goes, are changed together with
            // change_video and change_map (`videos`, `maps`), as their panels do; never one part here
            if (ownedByAnEmbed(element, attribute)) continue;
            const key = attribute === 'data-edit-href' ? hrefKeyOf(element.getAttribute(attribute)) : keyOf(element.getAttribute(attribute));
            if (key === null || seen.has(key)) continue;
            const value = valueOf(element, kind);
            // empty words are left out, except a part the design names that is empty until the owner writes it (a
            // school's closure notice on every page: the comprehensive walk, 14 Nov 2026), so "add a closure notice"
            // can be done by chat as a click on its placeholder does
            if (value === '' && kind === 'text' && !(element.hasAttribute('data-instance') && element.getAttribute('data-label'))) continue;
            seen.add(key);
            const field = { key, kind, value };
            const label = labelOf(element, kind);
            const where = sectionOf(element);
            // a plain name says which one ("Heading in Talks"), so the change card tells the owner what changed where
            // (owner, 12 Nov 2026, the novice walk: "Heading" alone named any of a page's headings)
            // a section a designer calls the hero is "at the top" to everyone else
            const said = /^(hero|top|intro|introduction|banner|masthead)$/i.test(where) || where.endsWith('(the hero, at the top)') ? 'at the top' : `in ${where}`;
            // a name many parts share ("Heading", "Text", "Cell") says where it is, as the panel's trail does
            if (label) field.label = where && ['Heading', 'Photo', 'Image', 'Paragraph', 'Sample note', 'Text', 'Link', 'Button', 'Card', 'Cell', 'Row', 'List item', 'Caption', 'Name', 'Details', 'Note', 'Price'].includes(label) ? `${label} ${said}` : label;
            if (where) field.section = where;
            // a button that is one of a row of buttons is taken away with that list's Remove, as its panel does
            const item = itemOf(element);
            if (item) field.list_item = item;
            // a link whose design keeps "open in a new tab" (the link panel shows the box only there)
            if (kind === 'link' && element.hasAttribute('data-edit-target')) field.new_tab = element.getAttribute('target') === '_blank';
            // how it looks, where the design lets it be changed (colour, size, spacing): the same choices its panel
            // offers, so Ask AI can do what the panel's style controls do and no more
            const styleKey = element.getAttribute('data-style');
            if (styleKey && attribute !== 'data-edit-href') {
                const props = declaredStyleProps(element.getAttribute('data-style-props'), doc.defaultView?.liveEditStyleProps);
                if (props.length) {
                    field.style_key = styleKey;
                    field.style = props.filter((prop) => prop !== 'backgroundImage' && prop !== 'hidden').slice(0, 14);
                    // the panel's Delete for one part (a paragraph, a heading, a button): Ask AI may press it too; never
                    // one already deleted (owner, 13 Nov 2026: the chat tried the paragraph they had just deleted)
                    const deleted = String((doc.defaultView?.liveEditStyles ?? {})[styleKey]?.hidden ?? '') === '1';
                    if (!deleted && stylePropsFor(element, props).includes('hidden') && !element.matches('[data-edit-section], [data-edit-item], [data-edit-list]')) field.can_delete = true;
                }
            }
            fields.push(field);
            placed.push({ field, element });
        }
    }
    besides(placed);

    const sections = [];
    for (const element of root.querySelectorAll('[data-edit-section]')) {
        if (locked(element) || element.closest('[data-edit-item]')) continue;
        const id = element.getAttribute('data-edit-section');
        if (!id || sections.length >= 80) continue;
        // named, so the owner's words ("the reviews") find it; taken away with the sections list's Delete, as a press does
        sections.push({ id, label: cut(sectionName(element, 80), 80), ...(boxStyle(element, doc) ?? {}) });
    }

    const containerBlocks = [];
    const visibleLayouts = [...root.querySelectorAll('.kit-layout')].filter((layout) => !locked(layout)
        && !inAHiddenLayout(layout, shownLayouts) && layout.getClientRects().length > 0).slice(0, 40);
    for (const [layoutIndex, layout] of visibleLayouts.entries()) {
        const id = layout.getAttribute('data-instance') || layout.getAttribute('data-edit-section');
        if (!id) continue;
        const columns = [...layout.querySelectorAll('.kit-layout__column')].slice(0, 3).map((column, index, all) => {
            const list = column.querySelector('[data-kit-container-blocks][data-edit-list]');
            if (!list) return null;
            const side = all.length === 1 ? 'content' : all.length === 2 ? (index === 0 ? 'left' : 'right') : (index === 0 ? 'left' : index === 1 ? 'middle' : 'right');
            return {
                side,
                label: cut(column.dataset.label || `${side} column`, 40),
                list: list.dataset.editList,
                blocks: [...list.children].filter((item) => item.matches('[data-edit-item]')).slice(0, 12).map((item) => ({
                    id: item.dataset.editItem,
                    label: cut(item.getAttribute('data-label') || item.textContent || 'Block', 80),
                })),
            };
        }).filter(Boolean);
        if (!columns.length) continue;
        const name = clean(sectionName(layout)) || (columns.length === 1 ? `single container ${layoutIndex + 1}` : `${columns.length} column container ${layoutIndex + 1}`);
        const styleControls = [...layout.querySelectorAll('[data-style], [data-style-edit]')].map((target) => {
            const styleKey = target.getAttribute('data-style-edit') || target.getAttribute('data-style');
            const properties = declaredStyleProps(target.getAttribute('data-style-props'), doc.defaultView?.liveEditStyleProps)
                .filter((property) => property !== 'backgroundImage' && property !== 'hidden');
            // which screens show it goes wherever its animation does (support.js stylePropsFor)
            if (properties.includes('motion') && !properties.includes('shownOn')) properties.push('shownOn');
            if (!styleKey || !properties.length) return null;

            let label;
            if (target.matches('.kit-layout__settings--container')) label = `${name}: container style`;
            else if (target.matches('.kit-layout__settings--columns')) label = `${name}: column layout`;
            else if (target.matches('.kit-layout__column')) label = `${name}: ${target.dataset.label || 'column'} spacing`;
            else if (target.matches('.kit-layout__columns')) label = `${name}: columns`;
            else if (target.matches('.kit-layout__content')) label = `${name}: container content`;
            else if (target.matches('.kit-layout')) label = `${name}: container spacing`;
            else label = `${name}: ${target.getAttribute('data-label') || target.textContent.trim().slice(0, 60) || 'block style'}`;

            const saved = doc.defaultView?.liveEditStyles?.[styleKey] || {};
            const values = Object.fromEntries(properties
                .filter((property) => saved[property] !== undefined && saved[property] !== '')
                .map((property) => [property, String(saved[property])]));

            return { key: styleKey, label: cut(label, 160), properties, ...(Object.keys(values).length ? { values } : {}) };
        }).filter(Boolean).filter((control, index, controls) => controls.findIndex((candidate) => candidate.key === control.key) === index).slice(0, 60);
        containerBlocks.push({ id, name: cut(name, 80), columns, style_controls: styleControls });
    }

    const lists = [];
    let sectionsList = null;
    for (const element of root.querySelectorAll('[data-edit-list]')) {
        const key = element.getAttribute('data-edit-list');
        // the engine's guesses at a list are not offered on a page that names its own (the Kit)
        if (!key || locked(element) || lists.length >= 80) continue;
        if (key.startsWith('auto:') && root.querySelector('[data-instance]')) continue;
        // the page's own sections are a list too: a section is taken away with its Delete, as in the panel
        const ofSections = element.getAttribute('data-edit-list-kind') === 'sections';
        if (ofSections && sectionsList) continue;
        // a page carrying the design's other layouts hidden (The Speaker's home: Home 1, 2 and 3) is told the one shown
        if (ofSections && shownLayouts.length && !shownLayouts.includes(element)) continue;
        // and none of the lists inside the layouts not shown (the comprehensive audit: Home 2's hero buttons were sent)
        if (!ofSections && inAHiddenLayout(element, shownLayouts)) continue;
        // a grid table's rows and columns are the table's (tables, change_table), as its grid holds them: told as lists
        // too, a size guide's tables used up the 80 lists and its footer was never told (the comprehensive walk, Oxbow & Hem)
        const gridTable = element.closest('[data-kit-table]');
        if (gridTable && gridTable.querySelector('thead tr[data-edit-list]') && element.closest('table')) continue;
        const items = [...element.querySelectorAll(':scope > [data-edit-item]')].slice(0, 200).map((item) => ({
            id: item.getAttribute('data-edit-item'),
            label: cut((ofSections && sectionName(item.matches('[data-edit-section], [data-edit-section-label]') ? item : item.querySelector('[data-edit-section], [data-edit-section-label]') ?? item, 80))
                || item.getAttribute('data-edit-item-label') || spacedWords(item), 80),
            // its own box: a card's or a button's ("The whole card: colour and spacing"), a section's (its Style)
            ...(boxStyle(item, doc) ?? {}),
        })).filter((item) => item.id);
        if (items.length === 0) continue;
        if (ofSections) sectionsList = key;
        const max = Number.parseInt(element.getAttribute('data-edit-list-max') || '', 10);
        lists.push({
            key,
            ...(element.getAttribute('data-list') ? { name: element.getAttribute('data-list') } : {}),
            label: ofSections ? 'Page sections' : cut(element.getAttribute('data-edit-list-label') || element.getAttribute('data-label') || 'List', 80),
            max: Number.isInteger(max) && max > 0 ? max : null,
            pair: element.getAttribute('data-edit-list-pair') || null,
            items,
            // the space between its cards ("Space between the people")
            ...(ofSections ? {} : (boxStyle(element, doc) ?? {})),
            // which section it is in: a page can have six lists called Buttons
            ...(!ofSections && sectionOf(element) ? { section: sectionOf(element) } : {}),
        });
    }

    const carousels = [...root.querySelectorAll('[data-crossfade], [data-slides]')].map((media) => {
        const section = media.closest('[data-instance]') || media.closest('section') || media.parentElement;
        const images = [...media.querySelectorAll('[data-edit-img^="setting:"], [data-edit-bg^="setting:"]')]
            .map((image) => {
                const key = keyOf(image.getAttribute(image.hasAttribute('data-edit-img') ? 'data-edit-img' : 'data-edit-bg'));
                const field = fields.find((candidate) => candidate.key === key && candidate.kind === 'image');
                return field?.list_item ? { field, item: field.list_item.id, list: field.list_item.list } : null;
            }).filter(Boolean);
        const imageList = lists.find((list) => list.key === images[0]?.list);
        const captionList = lists.find((list) => list.name === imageList?.pair && list.pair === imageList?.name);
        const slides = images.map(({ field: image, item, list }) => {
            const caption = [...section.querySelectorAll('[data-xf-cap][data-edit]')]
                .map((element) => {
                    const key = keyOf(element.getAttribute('data-edit'));
                    return fields.find((candidate) => candidate.key === key && candidate.kind === 'text');
                })
                .find((candidate) => candidate?.list_item?.list === captionList?.key && candidate.list_item.id === item);

            return {
                item,
                image: image.key,
                caption: caption?.key ?? null,
                caption_item: caption?.list_item?.id ?? null,
                text: caption?.value ?? null,
            };
        });
        if (slides.length < 2) return null;
        const controls = section.querySelector('[data-carousel-controls]');
        if (!imageList || !captionList) return null;

        return {
            list: imageList?.key ?? null,
            caption_list: captionList?.key ?? null,
            section: sectionOf(section),
            slides,
            captions_editable: slides.every((slide) => typeof slide.caption === 'string'),
            navigation: controls ? 'existing' : 'not_detected',
        };
    }).filter((carousel) => carousel?.list && carousel.caption_list);

    return {
        page: { title: cut(doc.title || '', 200), path: (doc.defaultView?.location?.pathname) || '/' },
        fields,
        sections,
        lists,
        container_blocks: containerBlocks,
        carousels,
        sectionsList,
        business: businessOf(doc, root),
        tables: tablesOf(root),
        charts: chartsOf(root),
        // a part's own settings (a kitchen's group of extras: required or optional, how many on a plate), as its panel sets them
        part_settings: partSettingsOf(doc, root),
        // the shop's collections drawn on this page (a kitchen's courses and groups of extras), as the Shop tab lists them
        page_collections: pageCollectionsOf(root),
        // the videos from YouTube or Vimeo and the maps to an address, each as its panel shows it (embeds.js)
        videos: videosOf(root),
        maps: mapsOf(root),
        product_creation: doc.defaultView?.liveEditPages?.catalogue ? {
            available: true,
            collections: (doc.defaultView.liveEditPages.categories ?? [])
                .filter((category) => category.productsKey && Array.isArray(category.has))
                .map((category) => ({ title: cut(category.title, 120) })),
            // the theme's rows of products (a gift guide's budgets): a product is put in one by name, as in a collection
            rows: rowCollections(doc.defaultView.liveEditPages.rows).slice(0, 40).map((row) => ({ title: cut(row.title, 120) })),
        } : { available: false, collections: [] },
        // the page's own photos, for a section Ask AI builds to use one (the host's build_section): each address as the
        // page's base reads it (from the site's root), and what it shows; never a logo or an icon
        photos: photosOf(doc, root),
        forms: formsOf(doc, root),
        brand: brandOf(doc),
        shop_terms: shopTermsOf(doc),
        // the products sold as downloads, with the file buyers get now (the Shop tab's), so "this is the cookbook PDF"
        // with a file attached goes to the right one
        downloads: downloadsOf(doc),
        // every product of the shop as its form holds it (shops step 4: clicks, chat and voice, one product): changed
        // with change_product, never by the words on the page, which the record draws over
        products: productsOf(doc),
        // the design's own sections and forms that can be added, by name (the + Section picker)
        // the add window's sections, at most 80; the video and the map (added after a design's own sections and its
        // charts and tables) always among them, or a design with 80 sections of its own told Ask AI of neither
        library: libraryForTheChat(doc.defaultView?.liveEditPages?.library ?? []).map((section) => ({ name: cut(String(section.label ?? '').replace(/ · \d+ left$/, ''), 80), ...(section.kind === 'form' ? { form: true } : {}), ...(section.kind === 'video' ? { video: true } : {}), ...(section.kind === 'map' ? { map: true } : {}) })).filter((section) => section.name),
        seo: seoOf(doc),
        // the site's pages, by name, so "link it to the Booking page" picks one as the link panel's Goes to does
        // a page the owner added (made) is renamed, hidden and moved in the Pages list; the design's own pages by their
        // words in the menu and the menu's list, as a click does (pages-list.js pageRows)
        pages: (doc.defaultView?.liveEditPages?.pages ?? []).slice(0, 80).map((page) => ({
            id: String(page.id ?? ''),
            title: cut(page.title || page.id || 'Home', 80),
            ...((doc.defaultView?.liveEditPages?.made ?? []).some((made) => made.id === page.id) ? { made: true } : {}),
            // a blog post's settings (its Post settings panel): published, draft or scheduled, its time and date
            ...(doc.defaultView?.liveEditPages?.postSettings?.posts?.[page.id] ? { post: doc.defaultView.liveEditPages.postSettings.posts[page.id] } : {}),
        })),
    };
}

/**
 * The page's tables (data-kit-table), each with its columns and rows as its grid shows them, so the chat can change a
 * cell, a row or a column the way the grid does (owner, 13 Nov 2026, the coverage walk: 115 table cells on The
 * Speaker could not be changed by chat). Its id is its rows' list key.
 */
/**
 * The page's charts, each with its kind and its rows as its grid shows them, so the chat can change a chart the way its
 * grid does (the comprehensive walk, 14 Nov 2026: 261 of Halvermoor University's 342 gaps were its charts).
 */
/**
 * The settings parts of the page keep on themselves (a kitchen's group of extras: must a customer choose from it, the
 * most portions on one plate), as the panel under their heading sets them: the part's key, its name (its heading's
 * words), and each setting with its options and the one chosen, in the owner's words.
 */
/*
 * A shop's collections drawn on the page (data-kit-collection), as the Shop tab's Collections lists them (live-edit.js
 * shopCollectionsOnThePage): its name, its products, and whether the owner can delete it (a course they can add and
 * delete, alone in its section; a group of extras is kept as drawn).
 */
const wordsOf = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
// a shop whose collections are kinds its products say (data-kit-collection="kinds": a kitchen's packages), one per chip
const kindCollectionsOf = (node) => {
    const chips = node.querySelector(COLLECTION_CHIPS);
    // its products' list: the one beside the chips, not inside a card (empty too, in a shop started empty)
    const list = [...node.querySelectorAll('[data-edit-list]')].find((one) => one !== chips && !chips?.contains(one) && ((holder) => !holder || holder === node || !node.contains(holder))(one.parentElement?.closest('[data-edit-item]')));
    if (!chips || !list) return [];
    const cards = [...list.children].filter((child) => child.dataset?.editItem);

    return [...chips.children].filter((chip) => chip.dataset?.editItem && !chip.matches('[data-kit-all]') && !chip.querySelector('[data-kit-all]')).map((chip) => {
        const name = wordsOf(chip) || 'Category';
        const products = cards.filter((child) => wordsOf(child.querySelector('[data-kit-collection-name]')).toLowerCase() === name.toLowerCase()).map((child) => {
            const card = child.matches('[data-kit-product]') ? child : child.querySelector('[data-kit-product]');

            return card ? { id: cut(card.getAttribute('data-kit-product'), 200), name: cut(wordsOf(card.querySelector('[data-kit-name]')), 200) } : null;
        }).filter(Boolean).slice(0, 60);

        return { key: cut(`${list.dataset.editList}#${chip.dataset.editItem}`, 200), name: cut(name, 120), place: collectionPlaceOf(node), products, can_delete: true, ...(shopSectionOf(node) ? { section: shopSectionOf(node), thing: shopThingOf(node), group_word: shopGroupOf(node) } : {}) };
    });
};
export const pageCollectionsOf = (root) => [...root.querySelectorAll('[data-kit-collection]')].flatMap((node) => {
    if (node.dataset.kitCollection === 'kinds') return kindCollectionsOf(node);
    const list = [...node.querySelectorAll('[data-edit-list]')].find((one) => one.dataset.editListKind !== 'sections');
    if (!list) return null;
    const heading = [...node.querySelectorAll('h1, h2, h3')].find((h) => !list.contains(h)) ?? null;
    const products = [...list.children].filter((child) => child.dataset?.editItem).map((child) => {
        const card = child.matches('[data-kit-product]') ? child : child.querySelector('[data-kit-product]');

        return card ? { id: cut(card.getAttribute('data-kit-product'), 200), name: cut((card.querySelector('[data-kit-name]')?.textContent ?? '').replace(/\s+/g, ' ').trim(), 200) } : null;
    }).filter(Boolean).slice(0, 60);

    return {
        key: cut(list.dataset.editList, 200),
        name: cut((heading?.textContent ?? list.dataset.editListLabel ?? '').replace(/\s+/g, ' ').trim() || 'Category', 120),
        products,
        place: collectionPlaceOf(node),
        can_delete: Boolean(collectionItemOf(node)),
        // the Shop tab's section this collection sits in (data-kit-shop-section), with the template's words for one of
        // its things and for a collection, so "add a dish to Rice meals" and "a new group of extras" mean what a click does
        ...(shopSectionOf(node) ? { section: shopSectionOf(node), thing: shopThingOf(node), group_word: shopGroupOf(node) } : {}),
    };
}).filter(Boolean).slice(0, 30);

export const partSettingsOf = (doc, root) => [...root.querySelectorAll('[data-edit-choices][data-edit-choice]:not([data-edit-item]):not([data-chart]):not([data-search])')]
    .filter((part) => !part.closest('#live-edit-ui') && choiceKey(part))
    .slice(0, 20)
    .map((part) => ({
        id: cut(choiceKey(part), 120),
        // a website's header and footer by those names, never by the first heading inside them (a footer's call to action,
        // "Ready when you are.", named the whole footer to Ask AI)
        name: cut((part.matches('header, footer') && clean(part.getAttribute('data-label') ?? '')) || clean(part.querySelector('h1, h2, h3, h4')?.textContent ?? '') || part.getAttribute('data-label') || 'Part', 80),
        ...(part.getAttribute('data-kit-part-title') ? { about: cut(part.getAttribute('data-kit-part-title'), 80) } : {}),
        settings: choicesOf(part).map((choice) => {
            const options = optionsFor(choice, doc);
            const now = chosenOf(part, choice);

            return { setting: cut(choice.label, 80), options: options.map((o) => cut(o.label, 60)), chosen: options.filter((o) => now.includes(o.value)).map((o) => cut(o.label, 60))[0] ?? '' };
        }).filter((one) => one.options.length),
    }))
    .filter((part) => part.settings.length);

const chartsOf = (root) => {
    const charts = [];
    // only the layout shown (a dashboard home carries three, eleven charts each: Tallyline), and room for every one
    const shown = [...root.querySelectorAll('[data-edit-list-kind="sections"]')].filter((list) => list.getClientRects().length > 0);
    for (const chart of root.querySelectorAll('[data-chart]')) {
        if (chart.closest('#live-edit-ui') || locked(chart) || inAHiddenLayout(chart, shown) || charts.length >= 40) continue;
        const kind = chartKindOf(chart);
        const { list, heads, rows } = chartData(chart);
        const id = list?.dataset?.editList;
        if (!kind || !id) continue;
        const spec = CHART_KINDS[kind];
        const width = 1 + spec.fields.length;
        charts.push({
            id,
            name: cut(clean(chart.querySelector('.kit-data__title, h2, h3')?.textContent ?? '') || clean(chart.closest('[data-edit-section]')?.querySelector('h1, h2, h3')?.textContent ?? '') || 'Chart', 80),
            kind,
            columns: Array.from({ length: width }, (_, i) => cut(heads[i] || [spec.label, ...spec.fields][i], 60)),
            rows: rows.slice(0, 60).map((tr) => [...tr.children].filter((cell) => cell.matches('th, td')).slice(0, width).map((cell) => cut(cell.textContent, 120))),
            most: chartMost(chart),
        });
    }

    return charts;
};

const tablesOf = (root) => {
    const tables = [];
    const shown = [...root.querySelectorAll('[data-edit-list-kind="sections"]')].filter((list) => list.getClientRects().length > 0);
    for (const block of root.querySelectorAll('[data-kit-table]')) {
        if (block.closest('#live-edit-ui') || locked(block) || inAHiddenLayout(block, shown) || tables.length >= 40) continue;
        const info = tableOf(block.querySelector('th, td') ?? block);
        const id = info?.rowsList?.dataset?.editList;
        if (!info || !id) continue;
        const section = block.closest('[data-edit-section]');
        // named as its panel is (the table's own title), else its caption or its section's heading
        const named = clean(block.querySelector('.kit-data__title, h2, h3')?.textContent ?? '')
            || clean(info.table.querySelector('caption')?.textContent ?? '')
            || clean(section?.querySelector('h1, h2, h3')?.textContent ?? '')
            || 'Table';
        tables.push({
            id,
            name: cut(named, 80),
            columns: columnsOf(info).map((column) => cut(column.name, 80)),
            rows: rowsOf(info).slice(0, 40).map((tr) => [...tr.children].filter((cell) => cell.matches('th, td')).slice(0, 8).map((cell) => cut(cell.textContent, 200))),
            most: { rows: parseInt(info.rowsList.dataset.editListMax ?? '', 10) || 40, columns: parseInt(info.head?.dataset?.editListMax ?? '', 10) || 8 },
        });
    }

    return tables;
};

/**
 * The page's forms a click can shape (the form builder: where the host keeps forms), each with its questions as the
 * builder shows them, so the chat can reword, add, remove, move a question or change its choices the builder's way.
 */
const formsOf = (doc, root) => {
    const kept = doc.defaultView?.liveEditForms;
    if (!kept) return [];
    const forms = [];
    for (const element of root.querySelectorAll('form[data-kit-form]')) {
        if (element.closest('#live-edit-ui') || locked(element) || forms.length >= 6) continue;
        const key = element.dataset.kitForm;
        const instance = element.closest('[data-component^="form."]') ?? element;
        const handed = kept.forms?.[key] ?? seedForm(instance);
        if (!key || !handed?.fields) continue;
        forms.push({
            key,
            name: cut(handed.label || element.dataset.kitFormLabel || 'Form', 80),
            questions: handed.fields.slice(0, 30).map((field) => ({
                key: field.key,
                question: cut(field.label, 200),
                answer: TYPE_NAMES[field.type] ?? field.type,
                ...(field.required ? { required: true } : {}),
                ...(field.help ? { help: cut(field.help, 200) } : {}),
                ...((field.options ?? []).some((o) => !o.retired) ? { choices: field.options.filter((o) => !o.retired).map((o) => cut(o.label, 120)) } : {}),
                // choices that are words on the page (the template's own dropdown): changed there, as list items
                ...(field.choices === 'template' ? { choices_on_page: true } : {}),
                ...(field.retired ? { taken_off: true } : {}),
                ...(staysBecause(field) ? { stays: true } : {}),
            })),
        });
    }

    return forms;
};

/** What Brand offers on this design (the palettes, pairs of fonts and colour roles its tab shows), for the chat. */
const brandOf = (doc) => {
    const config = doc.defaultView?.liveEditBrand;
    const tokens = config?.tokens ?? [];
    if (!tokens.length) return null;
    const roles = tokens.filter((t) => t.kind === 'colour').map((t) => t.key.split('.').pop());
    const faces = new Set((config.faces ?? []).map((face) => face.id));
    const styles = doc.defaultView.getComputedStyle(doc.documentElement);

    return {
        palettes: PALETTES.filter((p) => roles.every((role) => p.colours[role])).map((p) => p.name),
        fonts: PAIRINGS.filter((p) => faces.has(p.display) && faces.has(p.body)).map((p) => p.name),
        colours: Object.fromEntries(tokens.filter((t) => t.kind === 'colour').map((t) => [t.key.split('.').pop(), styles.getPropertyValue(t.property).trim()])),
    };
};

/** The page's title and description as Google shows them, where the SEO tab can change them. */
const seoOf = (doc) => {
    const config = doc.defaultView?.liveEditSeo;
    if (!config?.title?.key && !config?.descriptionKey) return null;

    return {
        title: cut(config.title?.title ?? doc.title, 200),
        description: cut(config.description ?? doc.querySelector('meta[name="description"]')?.content ?? '', 400),
        // the summary and questions AI answers can quote (the SEO tab's In AI answers), where the website keeps them
        ...(config.answersKey ? {
            summary: cut(config.answers?.summary ?? '', 600),
            faqs: (Array.isArray(config.answers?.faqs) ? config.answers.faqs : []).slice(0, 8).map((faq) => ({ q: cut(faq?.q ?? '', 200), a: cut(faq?.a ?? '', 600) })),
        } : {}),
    };
};

/**
 * The shop's products as their forms hold them (the host's records, read by the editor as editing starts:
 * window.liveEditShop.recordsRead): each one's id, name, price, SKU, description, choices with their own prices and SKUs,
 * its collections and whether the home page shows it; the ones on this page first, marked here.
 */
const productsOf = (doc) => {
    const view = doc.defaultView;
    const read = view?.liveEditShop?.recordsRead;
    if (!read?.products?.length) return [];
    const join = read.join ?? ' · ';
    const builder = view.liveEditPages ?? {};
    // a store theme's rows of products (a gift guide's budgets) are collections a product is put in by name too
    const collections = [...(builder.categories ?? []).filter((category) => category.productsKey && Array.isArray(category.has)), ...rowCollections(builder.rows)];
    const onThisPage = new Set([...doc.querySelectorAll('main [data-kit-product], main [data-kit-record]')]
        .map((node) => node.getAttribute('data-kit-product') || node.getAttribute('data-kit-record')).filter(Boolean));
    // the product whose own page this is: "make this ₦16,000" on it means it, not a card for another one below
    const pathOf = (href) => { try { return new URL(href, doc.baseURI).pathname.replace(/(index)?\.html$/, '').replace(/\/+$/, ''); } catch { return null; } };
    const here = pathOf(doc.location?.href ?? '');
    const itsPage = (product) => Boolean(product.href && here && pathOf(product.href) === here);
    const all = read.products.filter((product) => product.record?.name);
    const rank = (product) => (itsPage(product) ? 2 : 0) + (onThisPage.has(product.id) ? 1 : 0);
    all.sort((a, b) => rank(b) - rank(a));

    const cardSettings = (product) => {
        const settings = cardSettingsOf(cardOf(String(product.id), doc), doc);

        return settings.length ? settings.map((one) => ({ setting: cut(one.setting, 60), ...(one.many ? { many: true } : {}), options: one.options.map((o) => cut(o.label, 60)), chosen: one.options.filter((o) => one.chosen.includes(o.value)).map((o) => cut(o.label, 60)) })) : null;
    };

    return all.slice(0, 60).map((product) => {
        const record = product.record;
        const options = (record.options ?? []).map((option) => ({ name: cut(option.name, 60), choices: option.values.slice(0, 60).map((value) => cut(value, 60)),
            // each choice's colour and the photos that show it, by place (the form's "Each choice's colour and photos")
            ...(option.looks && Object.keys(option.looks).length ? { looks: Object.fromEntries(Object.entries(option.looks).map(([value, look]) => [cut(value, 60), {
                ...(look.swatch ? { colour: look.swatch } : {}),
                ...(look.photos?.length ? { photos: look.photos.map((src) => (record.photos ?? []).indexOf(src) + 1).filter((n) => n > 0) } : {}),
            }])) } : {}) }));
        const combos = options.reduce((made, option) => made.flatMap((left) => option.choices.map((value) => (left ? `${left}${join}${value}` : value))), ['']).filter(Boolean);
        const choices = combos.slice(0, 120).map((choice) => {
            const set = record.prices?.[choice] ?? {};
            return { choice, price: set.price || record.price, ...(set.sku ? { sku: set.sku } : {}), ...(set.off ? { sold: false } : {}) };
        });

        return {
            id: cut(String(product.id), 120),
            name: cut(record.name, 120),
            price: cut(record.price ?? '', 40),
            ...(record.sku ? { sku: cut(record.sku, 60) } : {}),
            description: cut(record.desc ?? '', 300),
            photos: (record.photos ?? []).length,
            // its one video, as its form's Video part holds it (owner, 16 Dec 2026: "also ability to add a video to the product")
            ...(record.video ? { video: true } : {}),
            ...(options.length ? { options, choices } : {}),
            // its details as its form's Details holds them (cloth, a size chart, care): changed whole with change_product details
            ...(record.details?.length ? { details: record.details.slice(0, 8).map((detail) => ({ title: cut(detail.title, 60), ...(detail.lead ? { lead: cut(detail.lead, 200) } : {}),
                ...(detail.text ? { text: cut(detail.text, 600) } : {}), ...(detail.table ? { table: detail.table.slice(0, 30).map((row) => row.slice(0, 8).map((cell) => cut(cell, 60))) } : {}),
                ...(detail.note ? { note: cut(detail.note, 200) } : {}) })) } : {}),
            // each photo's caption, by place (the line under it), changed with change_product captions
            ...(record.captions && Object.keys(record.captions).length ? { captions: (record.photos ?? []).map((src, n) => ({ photo: n + 1, caption: cut(record.captions[src] ?? '', 200) })).filter((one) => one.caption) } : {}),
            // its theme's own fields (a clothes shop's cloth and cut), each with its choices and what it is now
            ...(product.fields?.length ? { fields: product.fields.slice(0, 12).map((field) => ({ field: cut(field.field, 32), label: cut(field.label, 60),
                ...(field.choices?.length ? { choices: field.choices.slice(0, 30).map((choice) => ({ value: cut(choice.value, 80), label: cut(choice.label, 80) })) } : {}),
                value: cut(record.fields?.[field.field] ?? '', 80) })) } : {}),
            collections: collections.filter((category) => category.has.includes(product.id)).map((category) => cut(category.title, 80)),
            // a product sold only with another (a kitchen's extra) has no card of its own for the home page
            ...(builder.featured?.key && Array.isArray(builder.featured.can) && !builder.featured.can.includes(product.id) && !builder.featured.has?.includes(product.id)
                ? { only_with_another: true }
                : builder.featured?.key ? { on_home_page: Boolean(builder.featured.has?.includes(product.id)) } : {}),
            ...(onThisPage.has(product.id) ? { here: true } : {}),
            ...(itsPage(product) ? { its_page: true } : {}),
            // a card on a shared page (a dish, a treatment) holds only what its card shows; no own price per choice
            ...(product.priced === false ? { one_price: true } : {}),
            // what a bundle is made of, as its form's Made from lists it (STANDARDS SH-28)
            ...(record.parts?.length ? { made_from: record.parts.map((part) => ({ product: cut(String(part.product), 120), quantity: part.quantity })) } : {}),
            // its card's settings, as its form's Details ticks them (Ann's Kitchen: the paid extras offered with a dish)
            ...(cardSettings(product) ? { card_settings: cardSettings(product) } : {}),
        };
    });
};

/** The shop's downloads as the Shop tab lists them: each product's id, its name, and its file's name or null. */
const downloadsOf = (doc) => {
    const shop = doc.defaultView?.liveEditShop;
    if (!shop?.downloads?.attach) return [];

    return (shop.products ?? []).filter((p) => p.download).slice(0, 40)
        .map((p) => ({ product: cut(String(p.id), 120), name: cut(p.name ?? '', 120), file: p.file?.name ? cut(p.file.name, 120) : null }));
};

/** A shop's terms, written as words on its pages, which the Shop tab saves everywhere at once. */
const SHOP_TERMS = '[data-kit-rate], [data-kit-free-over], [data-kit-deal-code], [data-kit-deal-percent], [data-kit-deposit]';

/** The shop's terms and delivery choices as the Shop tab shows them, for the chat to change the same way. */
const shopTermsOf = (doc) => {
    const shop = doc.defaultView?.liveEditShop;
    if (!shop) return [];
    const terms = (shop.fields ?? []).filter((f) => f.label).map((f) => ({ term: cut(f.label, 80), value: cut(f.value ?? '', 120) }));
    for (const choice of shop.delivery?.choices ?? []) {
        terms.push({ term: cut(`Delivery: ${choice.name}`, 80), value: cut(choice.price ?? '', 60) });
    }

    return terms.slice(0, 30);
};

/** The business's own facts, set once in Brand and shown wherever the template marks them. */
const BRAND_MARKERS = ['data-logo', 'data-brand-name', 'data-brand-phone', 'data-brand-phone-2', 'data-brand-whatsapp', 'data-brand-email', 'data-brand-address'];

/** Whether this marker on this element shows a business fact rather than words of its own. */
const followsTheBrand = (element, attribute) => {
    const marker = BRAND_MARKERS.find((name) => element.hasAttribute(name));
    if (!marker) return false;
    // "link": only where it leads follows the brand; its words are the owner's here
    if (element.getAttribute(marker) === 'link') return attribute === 'data-edit-href';

    return true;
};

/**
 * The business details the chat can change for the whole site, as Brand does (key, what it is, what it says now):
 * the name and the ways it is reached that this page shows.
 */
const businessOf = (doc, root) => {
    const identity = doc.defaultView?.liveEditBrand?.identity ?? {};
    const details = [];
    if (identity.nameKey && root.querySelector('[data-brand-name]')) {
        const shown = clean(root.querySelector('[data-brand-name]')?.textContent ?? '');
        details.push({ key: identity.nameKey, label: 'Business name', value: cut(identity.name || shown, 120) });
    }
    for (const contact of identity.contacts ?? []) {
        if (!contact?.key || !contact.marker || !root.querySelector(`[${contact.marker}]`)) continue;
        // what the page shows when Brand holds nothing yet (the design's own), as the Brand tab fills its box
        const shown = clean(root.querySelector(`[${contact.marker}]:not([${contact.marker}="link"])`)?.textContent ?? '');
        details.push({ key: contact.key, label: cut(contact.label || 'Contact', 60), value: cut(contact.value || shown, 240) });
    }
    // the logo, one for the whole site as Brand sets it (owner, 13 Nov 2026: "change my logo" was asked "header,
    // footer or both?"): what it is now, the owner's upload or the design's own
    if (identity.logoKey && root.querySelector('[data-logo], [data-brand-header]')) {
        const own = String(identity.logo ?? '');
        details.push({ key: identity.logoKey, label: 'Logo', value: own ? `your uploaded logo (${cut(own.split('/').pop(), 80)})` : "the design's own logo" });
    }

    return details;
};

/** What the owner has tapped, so "this" means it. */
export function tappedForTheChat(element) {
    if (!element || !(element instanceof Element)) return null;
    const holder = element.closest('[data-edit], [data-edit-img], [data-edit-bg], [data-edit-href], [data-edit-icon]');
    if (!holder || locked(holder)) return null;
    // the clicked part as one thing: the first of its markers, with that marker's own key and kind (a button's words,
    // not its words' key called a link)
    const [attribute, kind] = MARKERS.find(([name]) => holder.hasAttribute(name)) ?? [];
    const key = !attribute ? null : attribute === 'data-edit-href' ? hrefKeyOf(holder.getAttribute(attribute)) : keyOf(holder.getAttribute(attribute));
    if (key === null) return null;

    return { key, kind, label: labelOf(holder, kind) || cut(holder.textContent, 80) || 'This part' };
}
