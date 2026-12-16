/**
 * The rest of a product's card, in its form (owner, 14 Dec 2026, Ann's Kitchen: "for a package the only thing on the
 * drawer / Name and price"; "where are the items in the package"; "how can the shop owner setup packages extras").
 *
 * A product sold by its card alone (a kitchen's package or dish, a salon's treatment) is all on its card: what it
 * serves, what is in it, which extras it takes, its price before a promo. The product form already holds its photos,
 * name, price and description; this is everything else the card says, read from the card itself, so whatever a
 * template puts on a card is in its form, named as the template names it (part-name.js):
 *
 *   - each part with words of its own: a box;
 *   - each list inside the card (what is in a package): a row a line, × to take one out, + Add to add one;
 *   - the card's settings (choice.js: the groups of extras it takes): ticks, or a choice of one.
 *
 * Parts the template works out (data-kit-computed) are not typed: where they come from another page, the form says
 * so. Nothing is saved until Save product, which saves these after the product's record.
 */
import { choiceKey, choicesOf, chosen, controlsFor, optionsFor } from './choice.js';
import { offersGroupsOfExtras, renderExtrasEditor } from './extras-in-form.js';
import { partName } from './part-name.js';

const WORDS = '[data-edit^="setting:"]';
const keyOf = (node, attribute = 'data-edit') => String(node?.getAttribute?.(attribute) ?? '').replace(/^setting:/, '');
const said = (node) => String(node?.getAttribute?.('data-edit-value') ?? node?.textContent ?? '').replace(/\s+/g, ' ').trim();

/*
 * A label the design puts before a part ("Goes with:", "Allergens:"): the design's own words, changed on the page if at
 * all, never a box in a product's form (owner, 16 Dec 2026, on Rice's form: "Before the extras / Goes with:").
 */
const isLabel = (node) => node.matches('b, strong, dt, label') || /^before\b/i.test(node.getAttribute('data-edit-label') ?? '');

/** The parts of `card` its form holds already, or that are not the owner's to type. */
const notHere = (node, card, record) => isLabel(node) || node.closest('[data-kit-computed], button, [data-kit-action], select, textarea, [data-kit-sale], [data-kit-variant], [data-variant-row]')
    || node.matches('img, picture, [data-kit-name], [data-kit-price]')
    || (record.sku && node.matches('[data-kit-sku]'))
    || (record.desc && node.matches('[data-kit-about]'))
    || (node.querySelector(WORDS) && !(node.firstChild && [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())))
    || !card.contains(node);

/** The lists inside the card, with the line each of its items says. */
export const listsOf = (card) => [...card.querySelectorAll('[data-edit-list]')]
    .filter((list) => list !== card.parentElement && list.parentElement?.closest('[data-edit-item]') === card && !list.closest('[data-kit-computed]'))
    .map((list) => ({
        list,
        key: list.dataset.editList,
        label: (list.dataset.editListLabel || 'Items').trim(),
        most: parseInt(list.dataset.editListMax ?? '', 10),
        items: [...list.children].filter((item) => item.dataset.editItem).map((item) => {
            const words = item.matches(WORDS) ? item : item.querySelector(WORDS);

            return { id: item.dataset.editItem, item, key: keyOf(words), was: said(words) };
        }).filter((row) => row.key),
    }));

/** The card's parts with words of their own, outside its lists, in the order the card shows them. */
export const partsOf = (card, record = {}) => [...card.querySelectorAll(WORDS)]
    .filter((node) => node.closest('[data-edit-item]') === card && !notHere(node, card, record))
    .map((node) => ({ node, key: keyOf(node), name: partName(node) || 'Words', was: said(node), hint: (node.getAttribute('data-edit-hint') ?? '').replace(/\s+/g, ' ').trim() }));

/**
 * Draws the part into the form. `save(key, value, what)` stores one setting; `copyOf(item, id)` is the copy a list
 * draws for an item added as a copy of `item` (content.js copyOfItem); `newId(source)` mints the copy's id.
 * `extras` (live-edit.js): where the shop can set up groups of extras from here, a setting that offers them is drawn as
 * the groups themselves, each with its extras and their prices (extras-in-form.js), not as bare ticks.
 * Answers { part, isChanged(), check(), save(), restore() }, or null when the card has nothing more than the form holds.
 */
export const renderCardParts = ({ card, record = {}, save, copyOf, newId, doc = document, root = doc, focusOn = null, pageOf = () => null, extras = null, thing = 'product' }) => {
    const el = (tag, className, text) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    const parts = partsOf(card, record);
    const lists = listsOf(card);
    // its settings, offered from the page they are on (`root`: the card's own page, when it is not this one)
    const declared = choiceKey(card) ? choicesOf(card.closest('[data-edit-choices]')).map((choice) => ({ choice, options: optionsFor(choice, root) })) : [];
    // groups of extras, set up right here with their prices (owner, 16 Dec 2026: "still no way to add extras and prices")
    const groupsHere = (one) => {
        if (!extras || !one.choice.many || !one.choice.from) return false;
        const { controls, read } = controlsFor(one.choice, root);
        if (controls.length) return offersGroupsOfExtras(controls, one.choice);

        return read && Boolean(extras.canMakeGroups?.(one.choice));
    };
    const editors = declared.filter(groupsHere).map((one) => ({ ...one, controls: controlsFor(one.choice, root).controls }));
    const choices = declared.filter((one) => one.options.length && !editors.some((editor) => editor.choice === one.choice));
    // offered from the website and none left there (every group of extras deleted): said, with where to make one
    const noneYet = declared.filter((one) => !one.options.length && one.choice.from && !editors.some((editor) => editor.choice === one.choice));
    // parts drawn from another page (a home page's package, from Packages): said, with where to change them
    const elsewhere = [...card.querySelectorAll('[data-kit-computed][data-kit-from-page]')].filter((node) => node.closest('[data-edit-item]') === card);
    if (!parts.length && !lists.length && !choices.length && !noneYet.length && !editors.length && !elsewhere.length) return null;

    const part = el('section', 'le-product-part le-product-part-card');
    part.append(el('h3', 'le-shop-heading', 'Details'));
    if (parts.length || lists.length || choices.length || noneYet.length || editors.length) part.append(el('p', 'le-hint', `What its card says. Save ${thing} to keep it.`));
    const boxes = [];
    let focus = null;

    for (const one of parts) {
        const wrap = el('label', 'le-field le-card-part');
        wrap.append(el('span', 'le-label', one.name));
        const box = el('textarea', 'le-input le-textarea le-item-word');
        box.rows = one.was.length > 60 ? 3 : 1;
        box.value = one.was;
        box.dataset.key = one.key;
        wrap.append(box);
        // every box says what it does (owner, 16 Dec 2026: "everty form field must be explained to let the owner
        // understand what they do"): in the template's words (data-edit-hint), else where its words show
        wrap.append(el('span', 'le-hint', one.hint || `Shown on its card as ${one.name}.`));
        part.append(wrap);
        boxes.push({ ...one, box });
        if (focusOn && (focusOn === one.node || one.node.contains(focusOn))) focus = box;
    }

    /*
     * The list that says what the product holds (data-kit-made-from: a package's "What's in it"): drawn by the product
     * form with its Made from (made-from.js), one list of products and typed lines, here only kept in its place.
     */
    let madeFrom = null;
    // each list: rows of its lines, as the form's sizes are drawn
    const rowsOf = lists.map((one) => {
        if (!madeFrom && one.list.matches('[data-kit-made-from]')) {
            const slot = el('div', 'le-card-made-from');
            part.append(slot);
            const state = { ...one, rows: one.items.map((row) => ({ ...row, now: row.was })), madeFrom: true };
            madeFrom = {
                label: one.label,
                most: Number.isFinite(one.most) && one.most > 0 ? one.most : null,
                lines: one.items.map((row) => row.was).filter(Boolean),
                slot,
                // the lines to write on Save product: kept on the card's own items where it has them, in order
                setLines: (lines) => {
                    state.rows = lines.map((now, n) => (n < state.items.length ? { ...state.items[n], now } : { id: null, item: null, key: null, was: '', now }));
                },
            };

            return state;
        }
        const holder = el('div', 'le-field le-card-list');
        holder.append(el('p', 'le-label', one.label));
        const rows = el('div', 'le-product-sizes');
        const add = el('button', 'le-btn-outline le-wide le-card-list-add', '+ Add a line');
        add.type = 'button';
        const state = { ...one, rows: one.items.map((row) => ({ ...row, now: row.was })) };
        const draw = () => {
            rows.replaceChildren();
            state.rows.forEach((row, n) => {
                const line = el('div', 'le-row le-product-size');
                const box = el('input', 'le-input le-card-list-line');
                box.type = 'text';
                box.value = row.now;
                box.setAttribute('aria-label', `${one.label}: line ${n + 1}`);
                box.addEventListener('input', () => { row.now = box.value; });
                const gone = el('button', 'le-chip-x', '×');
                gone.type = 'button';
                gone.setAttribute('aria-label', `Take out ${row.now || `line ${n + 1}`}`);
                gone.addEventListener('click', () => { state.rows.splice(n, 1); draw(); });
                line.append(box, gone);
                rows.append(line);
                if (focusOn && row.item && (focusOn === row.item || row.item.contains(focusOn)) && !focus) focus = box;
            });
            const full = Number.isFinite(state.most) && state.most > 0 && state.rows.length >= state.most;
            add.disabled = full || !state.items.length;
            add.title = full ? `It holds ${state.most} at most.` : '';
        };
        add.addEventListener('click', () => {
            state.rows.push({ id: null, item: null, key: null, was: '', now: '' });
            draw();
            rows.querySelector('.le-product-size:last-child input')?.focus();
        });
        draw();
        holder.append(rows, add);
        part.append(holder);

        return state;
    });

    // the card's settings: kept here until Save product, like the rest of the form
    const settings = {};
    const settingsBefore = {};
    const settingFields = [];
    for (const one of editors) {
        settingsBefore[one.choice.attr] = card.getAttribute(one.choice.attr) ?? '';
        settings[one.choice.attr] = chosen(card, one.choice);
        one.editor = renderExtrasEditor({ choice: one.choice, controls: one.controls, ticked: settings[one.choice.attr], host: extras, thing: thing === 'product' ? 'dish' : thing, doc });
        settingFields.push(one.editor.field);
    }
    for (const { choice } of noneYet) {
        const field = el('div', 'le-field le-card-setting le-card-setting-none');
        field.append(el('p', 'le-label', choice.label), el('p', 'le-hint le-hint--warn', 'Nothing to choose from yet. Make one in the Shop tab, under Categories, then tick it here.'));
        settingFields.push(field);
    }
    for (const { choice, options } of choices) {
        settingsBefore[choice.attr] = card.getAttribute(choice.attr) ?? '';
        settings[choice.attr] = chosen(card, choice);
        const field = el('div', 'le-field le-card-setting');
        field.append(el('p', 'le-label', choice.label));
        if (choice.hint) field.append(el('p', 'le-hint', choice.hint));
        if (choice.many) {
            const ticks = el('div', 'le-card-setting-boxes');
            for (const option of options) {
                const row = el('label', 'le-check');
                const tick = el('input');
                tick.type = 'checkbox';
                tick.value = option.value;
                tick.checked = settings[choice.attr].includes(option.value);
                tick.addEventListener('change', () => {
                    settings[choice.attr] = [...ticks.querySelectorAll('input:checked')].map((box) => box.value);
                    // the page follows, so the owner sees the card as it will be
                    card.setAttribute(choice.attr, settings[choice.attr].join(' '));
                });
                row.append(tick, doc.createTextNode(` ${option.label}`));
                ticks.append(row);
            }
            field.append(ticks);
        } else {
            const pick = el('select', 'le-input');
            pick.setAttribute('aria-label', choice.label);
            const known = new Set(options.map((option) => option.value));
            for (const option of [...options, ...settings[choice.attr].filter((value) => !known.has(value)).map((value) => ({ value, label: value }))]) {
                const item = el('option', '', option.label);
                item.value = option.value;
                item.selected = settings[choice.attr][0] === option.value;
                pick.append(item);
            }
            pick.addEventListener('change', () => {
                settings[choice.attr] = [pick.value];
                card.setAttribute(choice.attr, pick.value);
            });
            field.append(pick);
        }
        settingFields.push(field);
    }
    /*
     * Where the card says them (Ann's Kitchen: "Goes with: Sides, Proteins", worked out from these ticks), not at the
     * foot of the form (owner, 16 Dec 2026: "where is the place to add the extras and all"): before the first part
     * the card shows after the words these settings draw, else last.
     */
    const drawn = [...card.querySelectorAll('[data-kit-computed]')].find((node) => node.closest('[data-edit-item]') === card && !node.hasAttribute('data-kit-from-page'));
    const next = drawn ? boxes.find((one) => drawn.compareDocumentPosition(one.node) & 4) : null;
    const before = next?.box.closest('.le-card-part') ?? (drawn && rowsOf.length ? part.querySelector('.le-card-list, .le-card-made-from') : null);
    for (const field of settingFields) part.insertBefore(field, before ?? null);

    if (elsewhere.length) {
        const page = pageOf(elsewhere[0].getAttribute('data-kit-from-page'));
        part.append(el('p', 'le-hint le-card-elsewhere', page
            ? `Its other details are set on your ${page} page: open it there to change them.`
            : 'Its other details are set on another page of your website: open it there to change them.'));
    }

    const settled = [...choices, ...editors];
    const settingsNow = () => Object.fromEntries(settled.map(({ choice }) => [choice.attr, choice.many ? settings[choice.attr].join(' ') : (settings[choice.attr][0] ?? '')]));
    const listChanged = (state) => state.rows.length !== state.items.length
        || state.rows.some((row, n) => row.id !== state.items[n].id || row.now.trim() !== row.was);
    const isChanged = () => boxes.some((one) => one.box.value.trim() !== one.was)
        || rowsOf.some(listChanged)
        || choices.some(({ choice }) => settingsNow()[choice.attr] !== settingsBefore[choice.attr])
        || editors.some((one) => one.editor.isChanged());
    const check = () => editors.map((one) => one.editor.check()).find(Boolean) ?? '';

    const saveAll = async () => {
        // the groups of extras first: a group made here has its own value to tick once it is made
        for (const one of editors) {
            if (one.editor.isChanged()) settings[one.choice.attr] = await one.editor.save();
        }
        for (const one of boxes) {
            const now = one.box.value.trim();
            if (now !== one.was) await save(one.key, now, one.name);
        }
        for (const state of rowsOf) {
            if (!listChanged(state)) continue;
            const kept = state.rows.filter((row) => row.now.trim() !== '');
            const ids = [];
            for (const row of kept) {
                if (row.id) {
                    if (row.now.trim() !== row.was) await save(row.key, row.now.trim(), state.label);
                    ids.push(row.id);
                    continue;
                }
                // a new line: a copy of the list's first, its own words saved under the copy's key first
                const source = state.items[0]?.item;
                if (!source) continue;
                const id = newId(source.dataset.editItem);
                const copy = copyOf(source, id);
                const words = copy.matches(WORDS) ? copy : copy.querySelector(WORDS);
                await save(keyOf(words), row.now.trim(), state.label);
                ids.push(id);
            }
            /*
             * Every line taken out: the list keeps its first line, empty and out of sight, as a list with no line left
             * has nothing to draw a new one from, and + Add a line was dead from then on (owner, 15 Dec 2026).
             */
            if (!ids.length && state.items[0]) {
                if (state.items[0].was !== '') await save(state.items[0].key, '', state.label);
                ids.push(state.items[0].id);
            }
            await save(state.key, JSON.stringify(ids), state.label);
        }
        if (settled.length && settled.some(({ choice }) => settingsNow()[choice.attr] !== settingsBefore[choice.attr])) {
            await save(choiceKey(card), JSON.stringify(settingsNow()), settled.map(({ choice }) => choice.label).join(', '));
        }
    };
    const restore = () => {
        for (const [attribute, value] of Object.entries(settingsBefore)) card.setAttribute(attribute, value);
    };

    return { part, isChanged, check, save: saveAll, restore, focus: () => focus?.focus(), madeFrom };
};

/** The card a product is sold by on this page: the one pressed, else its first card in main; null when none. */
export const cardOf = (productId, doc = document) => [...doc.querySelectorAll('main [data-edit-item][data-kit-product]')]
    .find((node) => node.getAttribute('data-kit-product') === productId) ?? null;

/**
 * A card's settings as its form's Details shows them (Ask AI reads the same, clicks, chat and voice as one product):
 * [{ attr, setting, many, options: [{ value, label }], chosen: [values] }]. Empty when the card has none.
 */
export const cardSettingsOf = (card, doc = document) => (card && choiceKey(card)
    ? choicesOf(card.closest('[data-edit-choices]'))
        .map((choice) => ({ attr: choice.attr, setting: choice.label, many: choice.many, options: optionsFor(choice, doc), chosen: chosen(card, choice) }))
        .filter((one) => one.options.length)
    : []);

/**
 * A card's settings with a change asked by chat: wanted [{ setting: "Paid extras offered with it", values: ["Sides",
 * "Swallow"] }], each the whole set it should hold, by an option's words or value. Answers { key, values } (every
 * setting of the card, as the form saves them) or { error } in the owner's words.
 */
export const cardSettingsChanged = (card, wanted, doc = document) => {
    const settings = cardSettingsOf(card, doc);
    if (!settings.length) return { error: 'This product has no settings on its card.' };
    const values = Object.fromEntries(settings.map((one) => [one.attr, one.chosen.join(' ')]));
    const plain = (text) => String(text ?? '').trim().toLowerCase();
    for (const ask of wanted ?? []) {
        const one = settings.find((s) => plain(s.setting) === plain(ask?.setting)) ?? (settings.length === 1 ? settings[0] : null);
        if (!one) return { error: `Its card has no setting called ${ask?.setting}. Its settings are ${settings.map((s) => s.setting).join(', ')}.` };
        const picked = [];
        for (const said of ask?.values ?? []) {
            const option = one.options.find((o) => plain(o.label) === plain(said) || plain(o.value) === plain(said));
            if (!option) return { error: `${one.setting} has no choice called ${said}. Its choices are ${one.options.map((o) => o.label).join(', ')}.` };
            if (!picked.includes(option.value)) picked.push(option.value);
        }
        if (!one.many && picked.length > 1) return { error: `${one.setting} takes one choice.` };
        values[one.attr] = picked.join(' ');
    }

    return { key: choiceKey(card), values };
};
