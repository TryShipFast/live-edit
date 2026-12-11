/**
 * One product, edited in one form (owner, 9 Dec 2026: "create a single source of truth for editing and creating"; "it
 * should be from the product edit as source of truth"; "let the click send them to the edit product"; "if the product
 * has collection of images, make it easy for me to replace or delete them"; "nothing should be uneditable").
 *
 * The host keeps each product's record (LIVE-EDIT-STRUCTURE.md, "One product, one record"): its name, price, SKU,
 * description, photos, and its options with a price for each choice, saved under one key (`shop.product:<id>`) and drawn
 * on its card, its page and checkout. The form is Shopify's product page in the editor's words: Photos first (add, ×,
 * Replace, move), then the words, then Options ("Size: S, M, L"; every choice with its price and SKU, grouped by the
 * first option when there are many), then which collections show it and whether the home page features it.
 *
 * Nothing is saved until Save product. A collection or the home page's row is saved under its own key, as the Shop tab
 * saves them, and a product is deleted the way a page is (a design product's page goes on the host's list of removed
 * pages; one the owner added leaves their catalogue), every collection letting go of it.
 *
 * product = { id, key, record: { name, price, sku, desc, photos, options: [{ name, hint, values }], prices }, saved,
 *             href, page, priced }   // `priced`: the page shows a price for each choice (else options have none)
 */
import { glyphIcon } from './glyphs.js';
import { amountOf, writePrice } from './sale.js';

export const PRODUCT_FORM_JOIN = ' · ';

/** Every choice of the options, in order: ["S", "M"] × ["Red"] is ["S · Red", "M · Red"]. */
export const combinationsOf = (options, join = PRODUCT_FORM_JOIN) => options.reduce(
    (all, option) => (option.values.length ? all.flatMap((before) => option.values.map((value) => (before === null ? value : `${before}${join}${value}`))) : all),
    [null],
).filter((one) => one !== null);

/** A price as a shopper reads it, a number in it: what the host accepts (TheProductRecord::read). */
export const readsAsAPrice = (price) => /\d/.test(String(price ?? '')) && String(price).length <= 40 && !/[<>"]/.test(String(price));

/** The combinations a choice is in: `which` = { option, value } (option counts the options that have choices), or null for all. */
export const combinationsWith = (combinations, which, join = PRODUCT_FORM_JOIN) => (which
    ? combinations.filter((combination) => combination.split(join)[which.option] === which.value)
    : [...combinations]);

/*
 * Many prices changed at once, as Shopify's bulk editor and WooCommerce's "Set regular prices" / "Increase prices by"
 * do (owner, 11 Dec 2026: "our commerce should be complex and easy to understand especially for novices and others
 * coming from similar settings"). `how`: set (the price is the amount), add (the amount on top; "-₦5,000" takes it
 * off), percent ("10" or "-10"), off (not sold: a variant deleted in Shopify, not made in WooCommerce) or on (sold
 * again). A combination with no price of its own starts from `base`, the product's price. Returns { prices, changed }
 * or { error }; `prices` is a new object, the one given is not touched.
 */
export const pricesChangedAtOnce = (prices, combinations, { how, amount = '', base = '' }) => {
    const out = JSON.parse(JSON.stringify(prices ?? {}));
    const typed = String(amount ?? '').trim();
    const take = /^\s*[-−]/.test(typed) ? -1 : 1;
    let changed = 0;
    if (!combinations.length) return { error: 'Pick the choices to change.' };
    if (how === 'off' || how === 'on') {
        for (const combination of combinations) {
            const set = out[combination] ?? { price: '', sku: '' };
            if (how === 'off' && !set.off) { out[combination] = { ...set, off: true }; changed += 1; }
            if (how === 'on' && set.off) { const { off, ...rest } = set; out[combination] = rest; changed += 1; }
        }
        return { prices: out, changed };
    }
    if (how === 'set') {
        if (!readsAsAPrice(typed) || amountOf(typed) === null || amountOf(typed) <= 0) return { error: 'Type the new price, like ₦150,000.' };
        const price = /^\D*\d/.test(typed) && /^[\d.,\s]+$/.test(typed) ? writePrice(amountOf(typed), base || '₦0') : typed;
        for (const combination of combinations) {
            const set = out[combination] ?? { price: '', sku: '' };
            if ((set.price || base) !== price || !set.price) { out[combination] = { ...set, price }; changed += 1; }
        }
        return { prices: out, changed };
    }
    const figure = how === 'percent' ? Number(typed.replace(/[%\s+−-]/g, '')) : amountOf(typed);
    if (figure === null || !Number.isFinite(figure) || figure === 0) {
        return { error: how === 'percent' ? 'Type a percentage, like 10 or -10.' : 'Type an amount, like ₦10,000 or -₦5,000.' };
    }
    for (const combination of combinations) {
        const set = out[combination] ?? { price: '', sku: '' };
        const from = set.price || base;
        const now = amountOf(from);
        if (now === null) return { error: `${combination} has no price to change. Give the product a price first.` };
        const next = how === 'percent' ? Math.round((now * (1 + (take * figure) / 100)) / 100) * 100 : now + take * figure;
        if (next <= 0) return { error: `That would make ${combination} cost nothing.` };
        out[combination] = { ...set, price: writePrice(next, from) };
        changed += 1;
    }
    return { prices: out, changed };
};

/**
 * The record as it will be saved, or the sentence that says what to fix (the host checks it again).
 * `limits` = { photos, options, combinations }.
 */
export const productToSave = (draft, { join = PRODUCT_FORM_JOIN, limits = { photos: 12, options: 6, combinations: 300 } } = {}) => {
    const name = String(draft.name ?? '').replace(/\s+/g, ' ').trim();
    if (!name) return { error: 'Give the product a name.' };
    if (name.length > 120) return { error: 'A product’s name can be up to 120 letters.' };
    const price = String(draft.price ?? '').trim();
    if (!readsAsAPrice(price)) return { error: `Give ${name} a price, like ₦4,000.` };
    const sku = String(draft.sku ?? '').trim();
    if (sku && !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(sku)) return { error: 'An SKU uses letters, numbers and dashes, like CWA-1010.' };
    const photos = (draft.photos ?? []).filter(Boolean);
    if (photos.length > limits.photos) return { error: `A product can have up to ${limits.photos} photos.` };
    const options = [];
    for (const option of draft.options ?? []) {
        const values = [...new Set((option.values ?? []).map((value) => String(value).trim()).filter(Boolean))];
        const optionName = String(option.name ?? '').trim();
        if (!values.length && !optionName) continue;
        if (!optionName) return { error: 'Give each option a name, like Size or Colour.' };
        if (!values.length) return { error: `Add a choice to ${optionName}, like Small.` };
        if (values.some((value) => value.includes('·') || /[<>]/.test(value))) return { error: `A choice of ${optionName} cannot have ·, < or > in it.` };
        options.push({ name: optionName, hint: String(option.hint ?? '').trim(), values });
    }
    if (options.length > limits.options) return { error: `A product can have up to ${limits.options} options.` };
    const combinations = combinationsOf(options, join);
    if (combinations.length > limits.combinations) return { error: `That makes ${combinations.length} choices; a product can have up to ${limits.combinations}.` };
    const prices = {};
    for (const combination of combinations) {
        const set = draft.prices?.[combination] ?? {};
        const own = String(set.price ?? '').trim();
        const code = String(set.sku ?? '').trim();
        if (own && !readsAsAPrice(own)) return { error: `The price of ${combination} needs a number, like ₦4,000.` };
        if (code && !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(code)) return { error: `The SKU of ${combination} uses letters, numbers and dashes.` };
        if ((own && own !== price) || code || set.off) prices[combination] = { price: own === price ? '' : own, sku: code, ...(set.off ? { off: true } : {}) };
    }
    if (combinations.length && combinations.every((combination) => prices[combination]?.off)) return { error: 'Sell at least one of its choices, or delete the product.' };

    return { record: { name, price, sku, desc: String(draft.desc ?? '').replace(/\r\n/g, '\n').trim(), photos, options, prices } };
};

/** Where a photo is shown from: an upload as it is, a design's own photo ("assets/images/wax.jpg") from `photoBase`. */
export const photoShown = (src, photoBase = '') => (/^(https?:|\/|data:)/.test(String(src)) ? String(src) : `${photoBase}${src}`);

/** Moving one of a list: the copy with the item at `from` now at `to`. */
export const moved = (list, from, to) => {
    const copy = [...list];
    if (to < 0 || to >= copy.length || from === to) return copy;
    const [item] = copy.splice(from, 1);
    copy.splice(to, 0, item);

    return copy;
};

/**
 * The form, drawn into `container`. Answers { isChanged(), saveNow() }.
 *
 * collections = [{ id, title, productsKey, has: [ids] }]   the shop's collections a product can be in
 * featured    = { key, has: [ids], title } | null          the home page's row of products
 * remove      = async () => void | null                     deletes the product (the host's way); null where it cannot be
 */
export const renderProductForm = ({
    container, product, collections = [], featured = null, save, upload = null, ask = null, done = () => {}, notify = () => {},
    remove = null, join = PRODUCT_FORM_JOIN, limits = { photos: 12, options: 6, combinations: 300 }, photoBase = '', doc = document,
}) => {
    const start = product.record ?? {};
    const draft = {
        name: start.name ?? '', price: start.price ?? '', sku: start.sku ?? '', desc: start.desc ?? '',
        photos: [...(start.photos ?? [])],
        options: (start.options ?? []).map((option) => ({ name: option.name, hint: option.hint ?? '', values: [...option.values] })),
        prices: JSON.parse(JSON.stringify(start.prices ?? {})),
    };
    const ticked = new Set(collections.filter((collection) => (collection.has ?? []).includes(product.id)).map((collection) => collection.id));
    let onHome = Boolean(featured?.has?.includes(product.id));
    const before = JSON.stringify({ draft, ticked: [...ticked].sort(), onHome });
    const now = () => JSON.stringify({ draft, ticked: [...ticked].sort(), onHome });
    const isChanged = () => now() !== before;

    const el = (tag, className, text) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    const button = (className, text, label) => {
        const node = el('button', className, text);
        node.type = 'button';
        if (label) node.setAttribute('aria-label', label);
        return node;
    };
    let fieldCount = 0;
    const field = (label, control, hint) => {
        const wrap = el('div', 'le-field');
        const tag = el('label', 'le-label', label);
        control.id = `le-product-${product.id}-${fieldCount += 1}`;
        tag.htmlFor = control.id;
        wrap.append(tag, control);
        if (hint) wrap.append(el('p', 'le-hint', hint));
        return wrap;
    };
    const text = (value, onInput, { placeholder = '', kind = 'text', label = '' } = {}) => {
        const box = el(kind === 'area' ? 'textarea' : 'input', 'le-input');
        if (kind !== 'area') box.type = 'text';
        else box.rows = 5;
        box.value = value ?? '';
        if (placeholder) box.placeholder = placeholder;
        if (label) box.setAttribute('aria-label', label);
        box.addEventListener('input', () => onInput(box.value));
        return box;
    };
    const section = (title, hint, name) => {
        const box = el('section', `le-product-part le-product-part-${name}`);
        box.append(el('h3', 'le-shop-heading', title));
        if (hint) box.append(el('p', 'le-hint', hint));
        return box;
    };

    container.replaceChildren();
    const form = el('div', 'le-product-form');
    form.dataset.product = product.id;
    const said = el('p', 'le-hint le-hint--warn le-product-error');
    said.setAttribute('role', 'alert');
    said.hidden = true;

    /* ---------------- Photos ---------------- */
    /*
     * A product sold by its card alone (Ann's Kitchen's dishes, a salon's treatments; owner, 10 Dec 2026: "just like
     * only on shop can products be edited"): the form offers what its card shows, no more.
     */
    const card = product.card ?? null;
    const photosPart = section('Photos', card ? 'Its card shows the first.' : 'The first is on its cards. Its page shows them all, in this order.', 'photos');
    photosPart.hidden = Boolean(card && !card.photo);
    const grid = el('ul', 'le-product-photos');
    const drawPhotos = () => {
        grid.replaceChildren();
        draft.photos.forEach((src, n) => {
            const li = el('li', 'le-product-photo');
            const img = el('img');
            img.src = photoShown(src, photoBase);
            img.alt = n === 0 ? `${draft.name || 'Product'}, first photo` : `${draft.name || 'Product'}, photo ${n + 1}`;
            li.append(img);
            if (n === 0) li.append(el('span', 'le-product-photo-first', 'On cards'));
            const tools = el('div', 'le-product-photo-tools');
            const earlier = button('le-chip-btn le-product-photo-earlier', '←', `Move photo ${n + 1} earlier`);
            earlier.disabled = n === 0;
            earlier.addEventListener('click', () => { draft.photos = moved(draft.photos, n, n - 1); drawPhotos(); });
            const later = button('le-chip-btn le-product-photo-later', '→', `Move photo ${n + 1} later`);
            later.disabled = n === draft.photos.length - 1;
            later.addEventListener('click', () => { draft.photos = moved(draft.photos, n, n + 1); drawPhotos(); });
            const replace = button('le-chip-btn le-product-photo-replace', 'Replace', `Replace photo ${n + 1}`);
            replace.addEventListener('click', () => choose((url) => { draft.photos[n] = url; drawPhotos(); }));
            const gone = button('le-chip-btn le-product-photo-remove', '×', `Delete photo ${n + 1}`);
            gone.addEventListener('click', () => { draft.photos.splice(n, 1); drawPhotos(); });
            tools.append(earlier, later, replace, gone);
            li.append(tools);
            grid.append(li);
        });
        if (!draft.photos.length) grid.append(el('li', 'le-hint le-product-no-photo', 'No photos yet. Its cards show a plain square until you add one.'));
        add.hidden = !upload || draft.photos.length >= limits.photos;
        full.hidden = draft.photos.length < limits.photos;
    };
    // one hidden picker: Add and Replace both choose a file, uploaded at once, kept when Save product is pressed
    const picker = el('input');
    picker.type = 'file';
    picker.accept = 'image/*';
    picker.hidden = true;
    let chosen = null;
    picker.addEventListener('change', async () => {
        const file = picker.files?.[0];
        picker.value = '';
        if (!file || !chosen) return;
        const then = chosen;
        chosen = null;
        working.hidden = false;
        try {
            then(await upload(file));
        } catch (error) {
            notify(error?.message ?? 'That photo could not be uploaded. Try again.');
        } finally {
            working.hidden = true;
        }
    });
    const choose = (then) => {
        if (!upload) return;
        chosen = then;
        picker.click();
    };
    const add = button('le-btn-outline le-wide le-product-photo-add', '+ Add a photo');
    add.addEventListener('click', () => choose((url) => { draft.photos.push(url); drawPhotos(); }));
    const full = el('p', 'le-hint', `That is the most photos a product can have (${limits.photos}). Delete one to add another.`);
    const working = el('p', 'le-hint le-product-uploading', 'Uploading the photo…');
    working.setAttribute('role', 'status');
    working.hidden = true;
    photosPart.append(grid, add, full, working, picker);

    /* ---------------- Its words ---------------- */
    const wordsPart = section('Name and price', null, 'words');
    const priceBox = text(draft.price, (value) => { draft.price = value; drawPrices(); }, { placeholder: '₦15,000' });
    const wordsPrice = el('div');
    const wordsPriceField = field('Price', priceBox, 'As shoppers see it, with the currency: ₦15,000.');
    wordsPart.append(
        field('Name', text(draft.name, (value) => { draft.name = value; }, { placeholder: 'The name shoppers see' })),
        wordsPrice,
        ...(!card || card.sku ? [field('SKU (optional)', text(draft.sku, (value) => { draft.sku = value; }, { placeholder: 'CWA-1010' }), 'Your own code for it, on orders. Letters, numbers and dashes.')] : []),
        ...(!card || card.desc ? [field('Description', text(draft.desc, (value) => { draft.desc = value; }, { kind: 'area', placeholder: 'What it is, what it is made of and who it is for' }), card ? 'What it is, as its card says it.' : 'What it is, what it is for and why customers will like it. A new line starts a new line on its page.')] : []),
    );

    /* ---------------- Sizes and prices ---------------- */
    /*
     * Owner, 9 Dec 2026: "too many steps just to update product variation price"; "it should be dead simple". A row a
     * size, its name and its price, and + Add a size: the record's first option and each choice's price, written as the
     * rows say. The first size's price is the product's. Colour and the rest stay in Options, behind a link.
     */
    const sizesFirst = product.priced !== false && draft.options.length <= 1;
    const sizeName = draft.options[0]?.name || 'Size';
    const sizes = sizesFirst ? (draft.options[0]?.values ?? []).map((value) => ({ name: value, price: draft.prices[value]?.price || draft.price, sku: draft.prices[value]?.sku ?? '' })) : [];
    const sizesPart = section('Sizes and prices', 'One row for each size, with its price. Leave it empty if it comes in one size.', 'sizes');
    const sizeRows = el('div', 'le-product-sizes');
    const addSize = button('le-btn-outline le-wide le-product-size-add', '+ Add a size');
    const sizesToDraft = () => {
        const named = sizes.filter((size) => size.name.trim());
        if (!named.length) {
            draft.options = [];
            draft.prices = {};
        } else {
            draft.options = [{ name: draft.options[0]?.name || sizeName, hint: draft.options[0]?.hint ?? '', values: named.map((size) => size.name.trim()) }];
            draft.prices = Object.fromEntries(named.map((size) => [size.name.trim(), { price: size.price.trim(), sku: size.sku }]));
            draft.price = named[0].price.trim();
            priceBox.value = draft.price;
        }
        wordsPrice.hidden = named.length > 0;
    };
    const drawSizes = () => {
        sizeRows.replaceChildren();
        sizes.forEach((size, n) => {
            const row = el('div', 'le-row le-product-size');
            const name = text(size.name, (value) => { size.name = value; sizesToDraft(); gone.setAttribute('aria-label', `Delete size ${value.trim() || n + 1}`); }, { placeholder: n === 0 ? '1L' : '2L', label: `Size ${n + 1}` });
            const price = text(size.price, (value) => { size.price = value; sizesToDraft(); }, { placeholder: '₦5,000', label: `Price of size ${n + 1}` });
            name.classList.add('le-product-size-name');
            price.classList.add('le-product-size-price');
            const gone = button('le-chip-x le-product-size-remove', '×', `Delete size ${size.name || n + 1}`);
            gone.addEventListener('click', () => { sizes.splice(n, 1); sizesToDraft(); drawSizes(); });
            row.append(name, price, gone);
            sizeRows.append(row);
        });
        addSize.hidden = sizes.length >= limits.combinations;
    };
    addSize.addEventListener('click', () => {
        // a new size starts at the last one's price: most sizes cost about the same
        sizes.push({ name: '', price: sizes[sizes.length - 1]?.price ?? draft.price, sku: '' });
        drawSizes();
        sizeRows.querySelector('.le-product-size:last-child input')?.focus();
    });
    const moreChoices = button('le-link-btn le-product-more-choices', 'More choices, like colour');
    sizesPart.append(sizeRows, addSize, moreChoices);

    /* ---------------- Options ---------------- */
    const optionsPart = section('Options', product.priced === false
        ? 'Choices like colour or size. This design shows one price for every choice.'
        : 'Choices like size or colour, each with its own price if it costs more or less.', 'options');
    const optionsList = el('div', 'le-product-options-list');
    const addOption = button('le-btn-outline le-wide le-product-option-add', '+ Add an option, like Size');
    addOption.addEventListener('click', () => {
        draft.options.push({ name: '', hint: '', values: [] });
        drawOptions();
        optionsList.querySelector('.le-product-option:last-child input')?.focus();
    });
    const pricesPart = el('div', 'le-product-prices');
    const bulkPart = el('div', 'le-product-bulk-part');
    const drawOptions = () => {
        optionsList.replaceChildren();
        draft.options.forEach((option, n) => {
            const box = el('fieldset', 'le-product-option');
            box.append(el('legend', 'le-label', `Option ${n + 1}`));
            box.append(field('Name', text(option.name, (value) => { option.name = value; drawPrices(); }, { placeholder: n === 0 ? 'Size' : 'Colour' })));
            // Owner, 11 Dec 2026: "the price for each is below the options … it would be great for the price and all to be
            // in each option". The first option's choices are rows, each holding its own price and SKU (drawPrices fills them).
            const priced = n === 0 && product.priced !== false;
            const chips = el('ul', priced ? 'le-product-values le-product-values--priced' : 'le-product-values');
            const drawValues = () => {
                chips.replaceChildren();
                option.values.forEach((value, v) => {
                    const chip = el('li', priced ? 'le-product-value le-product-value--priced' : 'le-product-value');
                    const gone = button('le-chip-x', '×', `Delete ${value}`);
                    gone.addEventListener('click', () => { option.values.splice(v, 1); drawValues(); drawPrices(); });
                    if (priced) {
                        const head = el('div', 'le-product-value-head');
                        const cost = el('div', 'le-product-value-cost');
                        cost.dataset.group = value;
                        head.append(el('span', null, value), cost, gone);
                        const more = el('div', 'le-product-value-more');
                        more.dataset.group = value;
                        chip.append(head, more);
                    } else chip.append(el('span', null, value), gone);
                    chips.append(chip);
                });
            };
            drawValues();
            const typed = text('', () => {}, { placeholder: n === 0 ? 'Small, then press Enter' : 'Red, then press Enter', label: `Add a choice to option ${n + 1}` });
            const addValue = button('le-chip-btn le-product-value-add', 'Add', `Add the choice to option ${n + 1}`);
            const take = () => {
                // several at once, as typed or pasted: "S, M, L"
                const values = typed.value.split(',').map((value) => value.trim()).filter(Boolean);
                for (const value of values) if (!option.values.includes(value)) option.values.push(value);
                typed.value = '';
                drawValues();
                drawPrices();
                typed.focus();
            };
            typed.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); take(); } });
            addValue.addEventListener('click', take);
            const adding = el('div', 'le-row le-product-value-new');
            adding.append(typed, addValue);
            box.append(el('p', 'le-label', 'Choices'), chips, adding);
            box.append(field('Help line (optional)', text(option.hint, (value) => { option.hint = value; }, { placeholder: `How to choose a ${(option.name || (n === 0 ? 'size' : 'colour')).toLowerCase()}` })));
            const gone = button('le-btn-danger le-product-option-remove', `Delete this option`);
            gone.addEventListener('click', () => { draft.options.splice(n, 1); drawOptions(); });
            box.append(gone);
            optionsList.append(box);
        });
        addOption.hidden = draft.options.length >= limits.options;
        drawPrices();
    };
    /* "We sell it": a combination the shop does not sell is not on the page and cannot be bought. */
    const selling = (combination, boxes, row) => {
        const wrap = el('label', 'le-product-sell');
        const tick = el('input');
        tick.type = 'checkbox';
        tick.checked = !draft.prices[combination]?.off;
        tick.setAttribute('aria-label', `Sell ${combination}`);
        wrap.title = 'Untick it if you do not sell this one: it leaves your website and cannot be bought. For example, untick 28" Dark brown if you never make it.';
        const words = el('small', null, 'Sell');
        const show = () => {
            const off = !tick.checked;
            row?.classList.toggle('le-product-not-sold', off);
            for (const box of boxes) box.disabled = off;
            words.textContent = off ? 'Not sold' : 'Sell';
        };
        tick.addEventListener('change', () => {
            const set = draft.prices[combination] ?? { price: '', sku: '' };
            if (tick.checked) { const { off, ...rest } = set; draft.prices[combination] = rest; } else draft.prices[combination] = { ...set, off: true };
            show();
        });
        wrap.append(tick, words);
        show();
        return wrap;
    };
    let bulkSaid = '';
    let bulkWhich = '';
    let bulkHow = 'set';
    const choice = (words, value) => {
        const node = el('option', null, words);
        node.value = value;
        return node;
    };
    const drawBulk = (options, combinations) => {
        const box = el('div', 'le-product-bulk');
        box.append(el('h4', 'le-label', 'Change many prices at once'));
        box.append(el('p', 'le-hint', 'Pick which choices, then how. Every price they are part of changes; Save product keeps it.'));
        const which = el('select', 'le-input le-product-bulk-which');
        which.setAttribute('aria-label', 'Which prices');
        which.title = 'Which prices to change: every one, or every one with a choice. For example, Every Dark brown changes all the Dark brown ones.';
        which.append(choice(`Every one (${combinations.length})`, ''));
        options.forEach((option, n) => {
            const group = doc.createElement('optgroup');
            group.label = option.name || `Option ${n + 1}`;
            for (const value of option.values) group.append(choice(`Every ${value} (${combinationsWith(combinations, { option: n, value }, join).length})`, `${n}\u0000${value}`));
            which.append(group);
        });
        const how = el('select', 'le-input le-product-bulk-how');
        how.setAttribute('aria-label', 'How');
        how.title = 'Set one price, add an amount or a percentage (a minus takes off), or stop or start selling them. For example, Add an amount of ₦10,000 makes each one ₦10,000 more.';
        for (const [value, words] of [['set', 'Set the price to'], ['add', 'Add an amount (or -₦ to take off)'], ['percent', 'Add a percentage (or - to take off)'], ['off', 'Stop selling these'], ['on', 'Sell these again']]) how.append(choice(words, value));
        const amount = text('', () => {}, { placeholder: '₦150,000', label: 'Amount' });
        amount.classList.add('le-product-bulk-amount');
        const showHow = () => {
            amount.hidden = how.value === 'off' || how.value === 'on';
            amount.placeholder = { set: `New price, like ${draft.price || '₦150,000'}`, add: 'Amount, like ₦10,000 or -₦5,000', percent: 'Percentage, like 10 or -10' }[how.value] ?? '';
        };
        // what was picked stays picked after a change, so the next one starts from it
        if ([...which.options].some((one) => one.value === bulkWhich)) which.value = bulkWhich;
        how.value = bulkHow;
        showHow();
        which.addEventListener('change', () => { bulkWhich = which.value; });
        how.addEventListener('change', () => { bulkHow = how.value; showHow(); });
        const go = button('le-btn-outline le-product-bulk-go', 'Change prices');
        const said = el('p', 'le-hint le-product-bulk-said', bulkSaid);
        said.setAttribute('role', 'status');
        go.addEventListener('click', () => {
            const [n, value] = which.value === '' ? [null, null] : which.value.split('\u0000');
            const picked = combinationsWith(combinations, n === null ? null : { option: Number(n), value }, join);
            const answer = pricesChangedAtOnce(draft.prices, picked, { how: how.value, amount: amount.value, base: draft.price });
            if (answer.error) { said.textContent = answer.error; said.classList.add('le-hint--warn'); amount.focus(); return; }
            draft.prices = answer.prices;
            const whom = which.value === '' ? 'every combination' : `every ${value}`;
            bulkSaid = answer.changed
                ? `${answer.changed} ${answer.changed === 1 ? 'price' : 'prices'} changed (${whom}). Save product to keep ${answer.changed === 1 ? 'it' : 'them'}.`
                : `Nothing to change: ${whom} already ${how.value === 'off' ? 'is not sold' : how.value === 'on' ? 'is sold' : 'has that price'}.`;
            drawPrices();
            optionsPart.querySelector('.le-product-bulk-go')?.focus();
        });
        const row = el('div', 'le-product-bulk-row');
        row.append(which, how, amount, go);
        box.append(row, said);
        return box;
    };
    const drawPrices = () => {
        pricesPart.replaceChildren();
        bulkPart.replaceChildren();
        if (product.priced === false) return;
        const options = draft.options.filter((option) => option.values.length);
        if (!options.length) return;
        const combinations = combinationsOf(options, join);
        pricesPart.append(el('h4', 'le-label', 'Price of each choice'));
        if (combinations.length > limits.combinations) {
            pricesPart.append(el('p', 'le-hint le-hint--warn', `That makes ${combinations.length} choices; a product can have up to ${limits.combinations}.`));
            return;
        }
        pricesPart.append(el('p', 'le-hint', `Leave a price empty to sell it at ${draft.price || 'the product’s price'}.`));
        const slot = (part, group) => [...optionsList.querySelectorAll(`.le-product-value-${part}`)].find((one) => one.dataset.group === group);
        const inline = options[0] === draft.options[0] && options[0].values.every((value) => slot('cost', value));
        if (inline) {
            pricesPart.replaceChildren(el('p', 'le-hint', `Each choice of ${options[0].name || 'the first option'} holds its price. Leave one empty to sell it at ${draft.price || 'the product’s price'}.`));
            bulkPart.replaceChildren(drawBulk(options, combinations));
            for (const group of options[0].values) {
                const cost = slot('cost', group);
                const more = slot('more', group);
                if (options.length === 1) {
                    const price = text(draft.prices[group]?.price ?? '', (value) => { draft.prices[group] = { price: value, sku: draft.prices[group]?.sku ?? '' }; }, { placeholder: draft.price || '₦', label: `Price of ${group}` });
                    const code = text(draft.prices[group]?.sku ?? '', (value) => { draft.prices[group] = { price: draft.prices[group]?.price ?? '', sku: value }; }, { placeholder: 'SKU', label: `SKU of ${group}` });
                    price.classList.add('le-product-value-price');
                    code.classList.add('le-product-value-sku');
                    price.title = `The price of ${group}, for example ₦150,000. Leave it empty to sell it at ${draft.price || 'the product’s price'}.`;
                    code.placeholder = 'SKU (optional)';
                    code.title = 'Your own code for it, on orders. Letters, numbers and dashes, for example MT-1002-14-NB.';
                    cost.replaceChildren(price, code, selling(group, [price, code], cost.closest('.le-product-value')));
                    more.replaceChildren();
                    continue;
                }
                const mine = combinations.filter((combination) => combination.startsWith(`${group}${join}`));
                const same = () => {
                    const all = [...new Set(mine.map((combination) => draft.prices[combination]?.price ?? ''))];
                    return all.length === 1 ? all[0] : '';
                };
                const inputs = [];
                // Owner, 11 Dec 2026: "what is the meaning of varies"; "placeholder is important for textbox … or we use
                // tooltip … to help them understand". The box shows the range its combinations' prices span, as
                // Shopify shows a product's price range, and its tooltip says what typing a price does.
                const range = () => {
                    const own = mine.map((combination) => draft.prices[combination]?.price || draft.price).filter(Boolean);
                    const amounts = own.map((price) => amountOf(price)).filter((amount) => amount !== null);
                    if (!amounts.length) return { low: '', high: '' };
                    const like = own[0];
                    return { low: writePrice(Math.min(...amounts), like), high: writePrice(Math.max(...amounts), like) };
                };
                const hint = () => {
                    const { low, high } = range();
                    every.title = !low
                        ? `Type the price of every ${group}. For example, ₦150,000 sells every ${group} at ₦150,000.`
                        : low === high
                            ? `Every ${group} costs ${low}. Type a price to change all ${mine.length}: for example, ₦150,000 sells every ${group} at ₦150,000.`
                            : `${mine.length} prices for ${group}, from ${low} to ${high}. Type one price to give them all the same (for example, ₦150,000 sells every ${group} at ₦150,000), or open "Price with each other choice" to change one.`;
                    return !low ? draft.price || '₦' : low === high ? low : `${low} – ${high}`;
                };
                const every = text(same(), (value) => {
                    for (const combination of mine) draft.prices[combination] = { price: value, sku: draft.prices[combination]?.sku ?? '' };
                    for (const one of inputs) one.value = value;
                    every.placeholder = hint();
                }, { placeholder: '', label: `Price of every ${group}` });
                every.placeholder = hint();
                every.classList.add('le-product-value-price', 'le-product-value-every');
                cost.replaceChildren(every);
                const open = more.querySelector('details')?.open ?? false;
                const box = el('details', 'le-product-value-each');
                box.open = open;
                const fold = el('summary', null, `Price with each other choice (${mine.length})`);
                fold.prepend(glyphIcon('chevronRight', 14));
                box.append(fold);
                const table = el('table', 'le-product-price-table');
                const tbody = el('tbody');
                for (const combination of mine) {
                    const tr = el('tr', 'le-product-price-row');
                    tr.dataset.choice = combination;
                    tr.append(el('th', null, combination.slice(group.length + join.length)));
                    const price = text(draft.prices[combination]?.price ?? '', (value) => { draft.prices[combination] = { price: value, sku: draft.prices[combination]?.sku ?? '' }; every.value = same(); every.placeholder = hint(); }, { placeholder: every.value || draft.price, label: `Price of ${combination}` });
                    price.title = `The price of ${combination}, for example ₦150,000. Leave it empty to sell it at ${every.value || draft.price || 'the product’s price'}.`;
                    const code = text(draft.prices[combination]?.sku ?? '', (value) => { draft.prices[combination] = { price: draft.prices[combination]?.price ?? '', sku: value }; }, { placeholder: 'SKU (optional)', label: `SKU of ${combination}` });
                    code.title = 'Your own code for it, on orders. Letters, numbers and dashes, for example MT-1002-14-NB.';
                    inputs.push(price);
                    const a = el('td');
                    a.append(price);
                    const b = el('td');
                    b.append(code);
                    const c = el('td', 'le-product-price-sell');
                    c.append(selling(combination, [price, code], tr));
                    tr.append(a, b, c);
                    tbody.append(tr);
                }
                table.append(tbody);
                box.append(table);
                more.replaceChildren(box);
            }
            return;
        }
        const groups = options.length > 1 ? options[0].values : [null];
        for (const group of groups) {
            const mine = group === null ? combinations : combinations.filter((combination) => combination.startsWith(`${group}${join}`));
            const table = el('table', 'le-product-price-table');
            if (group !== null) {
                const head = el('div', 'le-row le-product-price-group');
                head.append(el('strong', null, group));
                const every = text('', () => {}, { placeholder: draft.price || '₦', label: `A price for every ${group}` });
                every.classList.add('le-product-price-every');
                const set = button('le-chip-btn', `Set every ${group} to this`);
                set.addEventListener('click', () => {
                    for (const combination of mine) draft.prices[combination] = { price: every.value.trim(), sku: draft.prices[combination]?.sku ?? '' };
                    drawPrices();
                });
                head.append(every, set);
                pricesPart.append(head);
            }
            const tbody = el('tbody');
            for (const combination of mine) {
                const tr = el('tr', 'le-product-price-row');
                tr.dataset.choice = combination;
                tr.append(el('th', null, group === null ? combination : combination.slice(group.length + join.length)));
                const cost = text(draft.prices[combination]?.price ?? '', (value) => { draft.prices[combination] = { price: value, sku: draft.prices[combination]?.sku ?? '' }; }, { placeholder: draft.price, label: `Price of ${combination}` });
                const code = text(draft.prices[combination]?.sku ?? '', (value) => { draft.prices[combination] = { price: draft.prices[combination]?.price ?? '', sku: value }; }, { placeholder: 'SKU', label: `SKU of ${combination}` });
                const a = el('td');
                a.append(cost);
                const b = el('td');
                b.append(code);
                tr.append(a, b);
                tbody.append(tr);
            }
            table.append(tbody);
            pricesPart.append(table);
        }
    };
    optionsPart.append(optionsList, addOption, bulkPart, pricesPart);
    // Options in full (several options, a price for each combination): where the sizes cannot say it
    optionsPart.hidden = sizesFirst || Boolean(card);
    sizesPart.hidden = !sizesFirst || Boolean(card);
    moreChoices.addEventListener('click', () => {
        sizesToDraft();
        sizesPart.hidden = true;
        optionsPart.hidden = false;
        wordsPrice.hidden = false;
        drawOptions();
        optionsPart.scrollIntoView?.({ block: 'start' });
    });

    /* ---------------- Where it shows ---------------- */
    const wherePart = section('Where it shows', null, 'where');
    if (collections.length) {
        const box = el('fieldset', 'le-product-collections');
        box.append(el('legend', 'le-label', 'Collections'));
        for (const collection of collections) {
            const line = el('label', 'le-check');
            const tick = el('input');
            tick.type = 'checkbox';
            tick.value = collection.id;
            tick.checked = ticked.has(collection.id);
            tick.addEventListener('change', () => { if (tick.checked) ticked.add(collection.id); else ticked.delete(collection.id); });
            line.append(tick, doc.createTextNode(` ${collection.title}`));
            box.append(line);
        }
        wherePart.append(box);
    }
    if (featured?.key) {
        const line = el('label', 'le-check le-product-featured');
        const tick = el('input');
        tick.type = 'checkbox';
        tick.checked = onHome;
        tick.addEventListener('change', () => { onHome = tick.checked; });
        line.append(tick, doc.createTextNode(' Show it on your home page'));
        wherePart.append(line);
    }

    /* ---------------- Save, delete ---------------- */
    const foot = el('div', 'le-row le-product-foot');
    const saveButton = button('le-btn le-product-save', 'Save product');
    const saveNow = async () => {
        // every size named and priced: a size with no price would sell at another's
        const unpriced = sizesPart.hidden ? null : sizes.find((size) => size.name.trim() && !readsAsAPrice(size.price.trim()));
        const unnamed = sizesPart.hidden ? null : sizes.find((size) => !size.name.trim() && size.price.trim());
        const answer = unpriced ? { error: `Give ${unpriced.name.trim()} a price, like ₦5,000.` }
            : unnamed ? { error: 'Give each size a name, like 1L.' }
            : productToSave(draft, { join, limits });
        if (answer.error) {
            said.textContent = answer.error;
            said.hidden = false;
            said.scrollIntoView?.({ block: 'center' });

            return false;
        }
        said.hidden = true;
        saveButton.disabled = true;
        try {
            await save(product.key, JSON.stringify(answer.record));
            for (const collection of collections) {
                const was = (collection.has ?? []).includes(product.id);
                if (was === ticked.has(collection.id)) continue;
                const has = was ? collection.has.filter((id) => id !== product.id) : [...collection.has, product.id];
                await save(collection.productsKey, JSON.stringify(has));
                collection.has = has;
            }
            if (featured?.key && Boolean(featured.has?.includes(product.id)) !== onHome) {
                const has = onHome ? [...(featured.has ?? []), product.id] : featured.has.filter((id) => id !== product.id);
                await save(featured.key, JSON.stringify(has));
                featured.has = has;
            }
            done(card ? `${answer.record.name} is saved: its card and checkout show it.` : `${answer.record.name} is saved: its cards, its page and checkout show it.`);

            return true;
        } catch (error) {
            said.textContent = error?.message ?? 'It could not be saved. Try again.';
            said.hidden = false;

            return false;
        } finally {
            saveButton.disabled = false;
        }
    };
    saveButton.addEventListener('click', () => { void saveNow(); });
    foot.append(saveButton);
    if (remove) {
        const gone = button('le-btn-danger le-product-delete', 'Delete product');
        gone.addEventListener('click', async () => {
            const name = draft.name || start.name || 'this product';
            const yes = ask
                ? await ask({ title: `Delete ${name}?`, subtitle: card ? 'Its card leaves your website. Undo brings it back.' : 'It leaves your shop: its page, its cards and every collection. Undo brings it back.', yes: 'Delete product', no: 'Keep it', danger: true })
                : (doc.defaultView ?? window).confirm(`Delete ${name}? It leaves your shop: its page, its cards and every collection.`);
            if (!yes) return;
            try {
                await remove();
            } catch (error) {
                notify(error?.message ?? 'It could not be deleted. Try again.');
            }
        });
        foot.append(gone);
    }

    // a card is shown where it is listed: no collection or home page of the shop's lists it
    wherePart.hidden = Boolean(card);
    form.append(said, photosPart, wordsPart, sizesPart, optionsPart, wherePart, foot);
    container.append(form);
    // A field pressed or reached with Tab is never left under the Save bar, which stays at the bottom of the panel
    // (an owner on a phone, 11 Dec 2026: the Price box sat behind Save product). Again once a phone's keyboard is up.
    form.addEventListener('focusin', (event) => {
        const field = event.target;
        if (!field?.matches?.('input, textarea, select')) return;
        const clear = () => {
            const box = field.getBoundingClientRect(), bar = foot.getBoundingClientRect();
            if (box.bottom > bar.top - 8) field.scrollIntoView?.({ block: 'nearest' });
        };
        clear();
        setTimeout(clear, 350);
    });
    wordsPrice.append(wordsPriceField);
    wordsPrice.hidden = !sizesPart.hidden && sizes.length > 0;
    drawPhotos();
    drawSizes();
    drawOptions();

    return { isChanged, saveNow, form };
};

/**
 * Every product, as the Products list: its first photo, name and price, each opening its form (`open(product)`), and
 * + Add a product (`add`, where the host can add one).
 */
export const renderProductsList = ({ container, products, open, add = null, alike = [], photoBase = '', giftCards = [], removeGift = null, doc = document }) => {
    const el = (tag, className, text) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    container.replaceChildren();
    const box = el('div', 'le-products-list');
    box.append(el('p', 'le-hint', 'Press a product to change its photos, name, price, options and collections.'));
    for (const ids of alike) {
        const names = ids.map((id) => products.find((product) => product.id === id)?.record?.name).filter(Boolean);
        if (names.length) box.append(el('p', 'le-hint le-hint--warn', `“${names[0]}” is in your shop ${ids.length} times. Open each and delete the one you do not want.`));
    }
    const ul = el('ul', 'le-shop-list');
    for (const product of products) {
        const li = el('li', 'le-shop-row le-products-list-row');
        const press = el('button', 'le-products-list-open');
        press.type = 'button';
        press.dataset.product = product.id;
        const photo = product.record?.photos?.[0];
        if (photo) {
            const img = el('img', 'le-products-list-photo');
            img.alt = '';
            img.src = photoShown(photo, photoBase);
            press.append(img);
        } else press.append(el('span', 'le-products-list-photo is-empty', ''));
        press.append(el('span', 'le-shop-name', product.record?.name ?? product.id), el('span', 'le-products-list-price', product.record?.price ?? ''));
        press.addEventListener('click', () => open(product));
        li.append(press);
        ul.append(li);
    }
    /*
     * A gift card has no form: it sells an amount the shopper picks, edited on its own page. Listed all the same, with
     * Delete, or the samples could never all go from here (owner, 9 Dec 2026, Car Wash Auto: the two gift cards stayed).
     */
    for (const gift of giftCards) {
        const li = el('li', 'le-shop-row le-products-list-row le-products-list-gift');
        const press = el('button', 'le-products-list-open');
        press.type = 'button';
        press.dataset.product = gift.id;
        press.setAttribute('aria-label', `Open ${gift.name ?? gift.id}, its page`);
        press.append(el('span', 'le-products-list-photo is-empty', ''), el('span', 'le-shop-name', gift.name ?? gift.id), el('span', 'le-products-list-price', 'Gift card'));
        press.addEventListener('click', () => open(gift));
        li.append(press);
        if (removeGift) {
            const gone = el('button', 'le-btn-danger le-btn-danger--small le-products-list-delete', 'Delete');
            gone.type = 'button';
            gone.setAttribute('aria-label', `Delete ${gift.name ?? gift.id}`);
            gone.addEventListener('click', () => removeGift(gift));
            li.append(gone);
        }
        ul.append(li);
    }
    if (!products.length && !giftCards.length) ul.append(el('li', 'le-hint', 'No products yet.'));
    box.append(ul);
    if (add) {
        const more = el('button', 'le-btn-outline le-wide le-products-list-add', '+ Add a product');
        more.type = 'button';
        more.addEventListener('click', () => add());
        box.append(more);
    }
    container.append(box);
};
