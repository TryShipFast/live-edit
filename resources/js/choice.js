/**
 * Settings a card's words do not show: the categories a filter sorts it by.
 *
 * Most filters can read a card's own words ("Guide · 18 Aug 2026" is a Guide),
 * and a site should prefer that. Some cannot: a gallery photo has no caption
 * that says "Exterior", a course card does not print its start month. The card
 * then carries the category in an attribute the visitor never sees, and an
 * owner who adds or copies a card has no way to say where it belongs, so the
 * copy is filed under its original's category for ever.
 *
 * The site declares them on the list, as JSON in data-edit-choices: for each,
 * the attribute the items carry (attr), the owner's name for it (label), the
 * filter controls whose values are the choices (from, a selector), the
 * attribute on each control holding its value (value, `value` when absent, so
 * radios and options work as they are), and whether an item may hold several
 * (many: a space-separated list). So the choices are the filter's, in its order
 * and its words, and a chip the owner renames is renamed here too.
 *
 * Each item carries one key (data-edit-choice); its value is a JSON object of
 * the item's settings, {"data-faculty": "se", "data-modes": "full part"}.
 */

const ALL = /^(all|any|\*|)$/i;
const ATTR = /^data-[a-z0-9-]+$/;

/** What a control says, without the count some filters show beside it ("Guides (4)"). */
export const choiceLabel = (control) => {
    let source = control;
    if (control.tagName === 'INPUT') source = control.closest('label') ?? (control.id ? control.ownerDocument.querySelector(`label[for="${CSS.escape(control.id)}"]`) : null) ?? control;
    const copy = source.cloneNode(true);
    for (const inner of copy.querySelectorAll('input, svg, [aria-hidden="true"]')) inner.remove();
    for (const inner of copy.querySelectorAll('*')) {
        if (/^\(?\s*\d+\s*\)?$/.test(inner.textContent.trim())) inner.remove();
    }
    const words = copy.textContent.replace(/\s+/g, ' ').trim().replace(/\s*\(\s*\d+\s*\)$/, '').trim();

    return words || (control.getAttribute('aria-label') ?? '').trim();
};

/** The list's declarations: [{ attr, label, from, value, many }], empty when it has none. */
export const choicesOf = (list) => {
    let declared = [];
    try {
        declared = JSON.parse(list?.getAttribute?.('data-edit-choices') || '[]');
    } catch {
        return [];
    }

    // A setting with no filter on the page to take its choices from (a chart's order, whether its
    // line is filled) names them itself: options, [{ value, label }].
    const listed = (choice) => Array.isArray(choice?.options)
        && choice.options.some((option) => typeof option?.value === 'string');

    return (Array.isArray(declared) ? declared : [])
        .filter((choice) => ATTR.test(choice?.attr ?? '') && ((typeof choice.from === 'string' && choice.from !== '') || listed(choice)))
        .map((choice) => ({
            attr: choice.attr,
            label: String(choice.label ?? '').trim() || 'Category',
            from: typeof choice.from === 'string' ? choice.from : '',
            value: choice.value || 'value',
            // the part of each control that says its name (a group of extras: its heading), when the control says more
            ...(typeof choice.named === 'string' && choice.named ? { named: choice.named } : {}),
            // the page the controls are on, when not this one (a package's extras, from the menu page): a link from the site
            ...(typeof choice.page === 'string' && choice.page ? { page: choice.page } : {}),
            many: Boolean(choice.many),
            // how it looks rather than what it does (a pop-up's Where it sits, Size): shown in the Design tab
            ...(choice.look === true ? { look: true } : {}),
            // of several at once, the one that means all of them (a pop-up's "Every page"): offered as a plain choice first
            ...(choice.many && typeof choice.all === 'string' && choice.all ? { all: choice.all } : {}),
            // a line under the setting, in the template's words ("Each is priced on your menu page")
            ...(typeof choice.hint === 'string' && choice.hint.trim() ? { hint: choice.hint.trim().slice(0, 160) } : {}),
            ...(listed(choice) ? {
                options: choice.options
                    .filter((option) => typeof option?.value === 'string')
                    .map((option) => ({ value: option.value, label: String(option.label ?? '').trim() || option.value })),
            } : {}),
        }));
};

/*
 * The controls a setting takes its choices from, on this page or the one it names (pagesForChoices), and the page they
 * were read on: { controls, doc, read }. `read` is false where they could not be looked for (no page read yet, a bad
 * selector): the template's own options stand then. An empty list that was read means none is left there.
 */
export const controlsFor = (choice, root = document) => {
    if (!choice.from) return { controls: [], doc: null, read: false };
    try {
        const here = [...root.querySelectorAll(choice.from)];
        if (here.length) return { controls: here, doc: root, read: true };
        // on another page (pagesForChoices): the owner's own there, the ones they added and renamed included
        if (choice.page && fetched.has(pageKey(choice.page))) {
            const away = fetched.get(pageKey(choice.page));

            return { controls: [...away.querySelectorAll(choice.from)], doc: away, read: true };
        }
    } catch {
        return { controls: [], doc: null, read: false };
    }

    return { controls: [], doc: null, read: false };
};
/** Pages read for choices, forgotten once the owner changed what they offer (a group of extras made in a dish's form). */
export const forgetChoicePages = () => {
    fetched.clear();
    asked.clear();
};

/** The choices on offer for one setting, in the filter's order: [{ value, label }]. */
export const optionsFor = (choice, root = document) => {
    if (!choice.from) return choice.options ?? [];
    const { controls, read } = controlsFor(choice, root);
    // read there and none left (the owner deleted every group of extras): none offered, never the design's own
    // (owner, 15 Dec 2026: "they have been deleted before", of Sides, Swallow, Proteins and Drinks on a new package)
    if (!controls.length) return read && choice.page ? [] : (choice.options ?? []);
    const seen = new Set();
    const out = [];
    for (const control of controls) {
        const value = (choice.value === 'value' && 'value' in control ? control.value : control.getAttribute(choice.value)) ?? '';
        if (ALL.test(value.trim()) || seen.has(value)) continue;
        seen.add(value);
        const named = choice.named ? control.querySelector(choice.named) : null;
        out.push({ value, label: (named ? named.textContent.replace(/\s+/g, ' ').trim() : choiceLabel(control)) || value });
    }

    return out;
};

/*
 * Pages whose controls a setting takes its choices from (choice.page: Ann's Kitchen's packages offer the groups of extras
 * on its menu page, the owner's own groups among them, owner 15 Dec 2026: "how do i add more?"), each read once as the
 * editor shows it, so a group added or renamed there is offered here. Without it, the template's own options.
 */
const fetched = new Map();
// pages asked for, read or not: a page that could not be read offers the template's own options, once asked
const asked = new Map();
const pageKey = (page) => String(page).replace(/^\.?\/+/, '').replace(/index\.html$/, '').replace(/\/+$/, '');
export const pagesForChoices = async (doc = document) => {
    const wanted = new Set();
    for (const list of doc.querySelectorAll('[data-edit-choices]')) {
        for (const choice of choicesOf(list)) {
            if (choice.page && choice.from && !doc.querySelector(choice.from)) wanted.add(choice.page);
        }
    }
    await Promise.all([...wanted].map((page) => {
        const key = pageKey(page);
        if (!asked.has(key)) asked.set(key, readPage(doc, page, key));

        return asked.get(key);
    }));
};
/** Whether a choice's options wait on another page not read yet (a panel opened before pagesForChoices finished). */
const waitsOnPage = (choice, doc) => Boolean(choice.page && choice.from && !doc.querySelector(choice.from) && !fetched.has(pageKey(choice.page))
    && !(asked.has(pageKey(choice.page)) && asked.get(pageKey(choice.page)).done));
/** The address a setting's page is opened at in the editor: its own link's editor address where the host adds one. */
export const pageAddressFor = (page, doc = document) => {
    const target = new URL(page, doc.baseURI).pathname.replace(/index\.html$/, '');
    const link = [...doc.querySelectorAll('a[href]')].find((a) => new URL(a.href, doc.baseURI).pathname.replace(/index\.html$/, '') === target);

    return link?.dataset?.editorHref || link?.href || new URL(page, doc.baseURI).href;
};
const readPage = (doc, page, key) => {
    const reading = (async () => {
        // the page's own link on this page carries the editor's address (data-editor-href) where the host adds one
        const address = pageAddressFor(page, doc);
        try {
            const answer = await fetch(address, { credentials: 'same-origin', headers: { Accept: 'text/html' } });
            if (!answer.ok) return;
            fetched.set(key, new DOMParser().parseFromString(await answer.text(), 'text/html'));
        } catch { /* the template's own options are offered */ }
    })().finally(() => { reading.done = true; });

    return reading;
};

/** What the item holds now for one setting, as a list of values. */
export const chosen = (item, choice) => {
    const now = item.getAttribute(choice.attr) ?? '';

    return choice.many ? now.split(/\s+/).filter(Boolean) : (now ? [now] : []);
};

/** The key an item's settings are saved under, or '' when it has none. */
export const choiceKey = (item) => {
    const marker = item?.getAttribute?.('data-edit-choice') ?? '';

    return marker.startsWith('setting:') ? marker.slice('setting:'.length) : '';
};

/** The saved object, or null when it is not one. */
const parsed = (value) => {
    try {
        const object = JSON.parse(String(value));
        return object && typeof object === 'object' && !Array.isArray(object) ? object : null;
    } catch {
        return null;
    }
};

/**
 * Put saved settings on the page: the attributes the site's filter reads. Only
 * attributes the list declares are written, so a saved value cannot reach any
 * other attribute. The list may sit anywhere above the item.
 */
export const applyChoices = (root, settings) => {
    let applied = 0;
    for (const item of root.querySelectorAll('[data-edit-choice]')) {
        const key = choiceKey(item);
        if (!key || !Object.hasOwn(settings, key)) continue;
        const saved = parsed(settings[key]);
        if (!saved) continue;
        for (const choice of choicesOf(item.closest('[data-edit-choices]'))) {
            if (Object.hasOwn(saved, choice.attr) && ['string', 'number'].includes(typeof saved[choice.attr])) {
                item.setAttribute(choice.attr, String(saved[choice.attr]));
                applied++;
            }
        }
    }

    return applied;
};

/**
 * The controls in the item's panel: a select for one choice, boxes for several,
 * one per declared setting. `save(key, json)` stores all of the item's settings
 * together; the page is updated at once so the owner can try the filter.
 */
export const renderChoice = ({ item, list, save, notify = () => {}, hint: said = 'Where the filter on this page shows it. Visitors see the result, not these settings.' }) => {
    const choices = choicesOf(item.closest('[data-edit-choices]') ?? list);
    const key = choiceKey(item);
    if (!choices.length || !key) return null;

    const wrap = document.createElement('div');
    wrap.className = 'le-card-settings';

    const store = async (choice, value) => {
        const was = item.getAttribute(choice.attr) ?? '';
        item.setAttribute(choice.attr, value);
        const all = Object.fromEntries(choices.map((c) => [c.attr, item.getAttribute(c.attr) ?? '']));
        try {
            await save(key, JSON.stringify(all));
            notify(`${choice.label} saved ✓`);
        } catch (error) {
            item.setAttribute(choice.attr, was);
            notify(error.message);
        }
    };

    const fieldFor = (choice) => {
        const options = optionsFor(choice, item.ownerDocument);
        if (!options.length) return null;
        const current = chosen(item, choice);
        const field = document.createElement('div');
        field.className = 'le-field le-card-setting';
        const name = document.createElement(choice.many ? 'p' : 'label');
        name.className = 'le-label';
        name.textContent = choice.label;
        field.append(name);

        field.dataset.leSavesItself = '';
        if (choice.look) field.dataset.leLook = '';
        /*
         * "Every page", or only some (owner, 31 Dec 2026: "Yes" to turning a pop-up's long list of page boxes into
         * "Every page" or a short picker): one choice first, the boxes only once "Only some pages" is picked, as Wix
         * and Elementor show "Display on: All pages / Selected pages".
         */
        const all = choice.many && choice.all && options.some((o) => o.value === choice.all) ? choice.all : null;
        if (all) {
            const allLabel = options.find((o) => o.value === all).label;
            const some = options.filter((o) => o.value !== all);
            const picked = current.filter((v) => v !== all && some.some((o) => o.value === v));
            const select = document.createElement('select');
            select.className = 'le-input';
            select.id = `le-choice-${Math.random().toString(36).slice(2, 8)}`;
            const label = document.createElement('label');
            label.className = 'le-label';
            label.textContent = choice.label;
            label.htmlFor = select.id;
            name.replaceWith(label);
            for (const [value, text] of [['all', allLabel], ['some', 'Only some pages']]) {
                const element = document.createElement('option');
                element.value = value;
                element.textContent = text;
                select.append(element);
            }
            select.value = picked.length ? 'some' : 'all';
            const boxes = document.createElement('div');
            boxes.className = 'le-card-setting-boxes';
            boxes.hidden = select.value === 'all';
            const keep = () => {
                const ticked = [...boxes.querySelectorAll('input:checked')].map((b) => b.value);
                store(choice, ticked.length ? ticked.join(' ') : all);
            };
            for (const option of some) {
                const row = document.createElement('label');
                row.className = 'le-check';
                const box = document.createElement('input');
                box.type = 'checkbox';
                box.value = option.value;
                box.checked = picked.includes(option.value);
                box.addEventListener('change', keep);
                row.append(box, document.createTextNode(` ${option.label}`));
                boxes.append(row);
            }
            const note = document.createElement('p');
            note.className = 'le-hint';
            note.textContent = 'Tick the pages it shows on.';
            note.hidden = boxes.hidden;
            select.addEventListener('change', () => {
                boxes.hidden = note.hidden = select.value === 'all';
                if (select.value === 'all') {
                    boxes.querySelectorAll('input:checked').forEach((b) => { b.checked = false; });
                    store(choice, all);
                }
            });
            field.append(select, note, boxes);

            return field;
        }

        if (choice.many) {
            const boxes = document.createElement('div');
            boxes.className = 'le-card-setting-boxes';
            for (const option of options) {
                const row = document.createElement('label');
                row.className = 'le-check';
                const box = document.createElement('input');
                box.type = 'checkbox';
                box.value = option.value;
                box.checked = current.includes(option.value);
                box.addEventListener('change', () => {
                    store(choice, [...boxes.querySelectorAll('input:checked')].map((b) => b.value).join(' '));
                });
                row.append(box, document.createTextNode(` ${option.label}`));
                boxes.append(row);
            }
            field.append(boxes);
        } else {
            const select = document.createElement('select');
            select.className = 'le-input';
            select.id = `le-choice-${Math.random().toString(36).slice(2, 8)}`;
            name.htmlFor = select.id;
            // A value the filter no longer offers stays visible rather than being silently replaced.
            const known = new Set(options.map((o) => o.value));
            for (const option of [...options, ...current.filter((v) => !known.has(v)).map((v) => ({ value: v, label: v }))]) {
                const element = document.createElement('option');
                element.value = option.value;
                element.textContent = option.label;
                element.selected = current[0] === option.value;
                select.append(element);
            }
            if (!current.length) {
                const none = document.createElement('option');
                none.value = '';
                none.textContent = 'Choose…';
                none.selected = true;
                select.prepend(none);
            }
            select.addEventListener('change', () => store(choice, select.value));
            field.append(select);
        }

        return field;
    };
    const doc = item.ownerDocument ?? document;
    for (const choice of choices) {
        /*
         * Offered from another page not read yet (a package's extras, from the menu, when its panel opens the moment it
         * is added): drawn once that page is read, so the groups the owner deleted there are never offered meanwhile.
         */
        if (waitsOnPage(choice, doc)) {
            const holder = document.createElement('div');
            holder.className = 'le-card-setting le-card-setting--reading';
            wrap.append(holder);
            void pagesForChoices(doc).then(() => {
                const field = fieldFor(choice);
                if (field) holder.replaceWith(field);
                else holder.remove();
            });
            continue;
        }
        const field = fieldFor(choice);
        if (field) wrap.append(field);
    }
    if (!wrap.children.length) return null;

    const hint = document.createElement('p');
    hint.className = 'le-hint';
    hint.textContent = said;
    wrap.append(hint);

    return wrap;
};
