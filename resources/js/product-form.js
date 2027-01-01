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
import { detailsToSave, looksToSave, renderChoiceLooks, renderDetails } from './product-details.js';
import { glyphIcon } from './glyphs.js';
import { renderMadeFrom } from './made-from.js';
import { richDescriptionBox } from './rich-desc.js';
import { amountOf, priceStyleOf, writePrice } from './sale.js';

export const PRODUCT_FORM_JOIN = ' · ';

/** Every choice of the options, in order: ["S", "M"] × ["Red"] is ["S · Red", "M · Red"]. */
export const combinationsOf = (options, join = PRODUCT_FORM_JOIN) => options.reduce(
    (all, option) => (option.values.length ? all.flatMap((before) => option.values.map((value) => (before === null ? value : `${before}${join}${value}`))) : all),
    [null],
).filter((one) => one !== null);

/** A price as a shopper reads it, a number in it: what the host accepts (TheProductRecord::read). */
export const readsAsAPrice = (price) => /\d/.test(String(price ?? '')) && String(price).length <= 40 && !/[<>"]/.test(String(price));

/**
 * One price, not a range: "₦150,000", never "200 - 300" or "₦190,000 – ₦250,000". A range read as a price is charged
 * at its first figure and compared as its digits run together (owner, 11 Dec 2026: "does the 200 - 300 affects how
 * price is calculated"), so neither the form nor the host keeps one. The website's TheProductRecord says the same.
 */
export const isOnePrice = (price) => readsAsAPrice(price) && (String(price).match(/\d[\d,]*(?:\.\d+)?/g) ?? []).length === 1;

/** The price a box shows as typed: its figure alone, thousands grouped ("150000" is "150,000"), at most one point. */
export const figureTyped = (typed, { signed = false, grouped = true } = {}) => {
    const raw = String(typed ?? '');
    const minus = signed && /^\s*[^\d]*[-−]/.test(raw) ? '-' : '';
    const kept = raw.replace(/[^\d.]/g, '');
    const [whole = '', ...rest] = kept.split('.');
    const pence = rest.length ? `.${rest.join('').slice(0, 2)}` : '';
    const digits = whole.replace(/^0+(?=\d)/, '');
    return `${minus}${grouped ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : digits}${pence}`;
};

/**
 * A price far below the others, as "200" typed for ₦200,000: { said, meant } with the likely price, or null. Not a
 * refusal: a cheap thing can be cheap.
 */
export const priceSlip = (minor, others, like) => {
    const known = (others ?? []).filter((one) => Number.isFinite(one) && one > 0).sort((a, b) => a - b);
    if (!minor || minor <= 0 || !known.length) return null;
    const middle = known[Math.floor(known.length / 2)];
    if (minor * 50 > middle) return null;
    const meant = minor * 1000;
    const near = meant * 10 >= middle && meant <= middle * 10;
    return {
        said: `${writePrice(minor, like)} is much less than your other prices.${near ? ` Did you mean ${writePrice(meant, like)}?` : ' Check it before you save.'}`,
        meant: near ? meant : null,
    };
};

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
        if (!isOnePrice(typed) || amountOf(typed) === null || amountOf(typed) <= 0) return { error: 'Type the new price, like ₦150,000.' };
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

/** A product's video as the form keeps it: an uploaded MP4 or WebM's address (the host checks it again). */
export const isAProductVideo = (src) => String(src).length <= 2048 && /^(https?:\/\/|\/)[^\s<>"']+\.(mp4|webm)(\?[^\s<>"']*)?$/i.test(String(src));

/** The most a product's video can be, in bytes: the host's limit (config `max_product_video_kb`). */
export const PRODUCT_VIDEO_BYTES = 5 * 1024 * 1024;

/**
 * What a record holds that this form does not edit, carried as it is so a save never drops it: a package's What's in
 * it (`has`, edited on its card), the groups of extras a dish takes (`takes`, its card's Extras) and the theme's other
 * layout it is drawn in (`template`). The host checks each again.
 */
export const keptAsItIs = (record) => ({
    ...(Array.isArray(record?.has) ? { has: record.has.map(String) } : {}),
    ...(Array.isArray(record?.takes) ? { takes: record.takes.map(String) } : {}),
    ...(typeof record?.template === 'string' && record.template ? { template: record.template } : {}),
});

/**
 * The record as it will be saved, or the sentence that says what to fix (the host checks it again).
 * `limits` = { photos, options, combinations }.
 */
export const productToSave = (draft, { join = PRODUCT_FORM_JOIN, limits = { photos: 12, options: 6, combinations: 300 }, thing = 'product' } = {}) => {
    const name = String(draft.name ?? '').replace(/\s+/g, ' ').trim();
    if (!name) return { error: `Give the ${thing} a name.` };
    if (name.length > 120) return { error: `A ${thing}’s name can be up to 120 letters.` };
    const price = String(draft.price ?? '').trim();
    if (!readsAsAPrice(price)) return { error: `Give ${name} a price, like ₦4,000.` };
    if (!isOnePrice(price)) return { error: `Give ${name} one price, like ₦4,000, not a range.` };
    const sku = String(draft.sku ?? '').trim();
    if (sku && !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(sku)) return { error: 'An SKU uses letters, numbers and dashes, like CWA-1010.' };
    const photos = (draft.photos ?? []).filter(Boolean);
    if (photos.length > limits.photos) return { error: `A product can have up to ${limits.photos} photos.` };
    // one video beside its photos, an MP4 or WebM the form uploaded (owner, 16 Dec 2026: "add photos should also
    // accommodate max of 5mb of video")
    const video = String(draft.video ?? '').trim();
    if (video && !isAProductVideo(video)) return { error: 'A product’s video is an MP4 or WebM file, up to 5 MB.' };
    const options = [];
    for (const option of draft.options ?? []) {
        const values = [...new Set((option.values ?? []).map((value) => String(value).trim()).filter(Boolean))];
        const optionName = String(option.name ?? '').trim();
        if (!values.length && !optionName) continue;
        if (!optionName) return { error: 'Give each option a name, like Size or Colour.' };
        if (!values.length) return { error: `Add a choice to ${optionName}, like Small.` };
        if (values.some((value) => value.includes('·') || /[<>]/.test(value))) return { error: `A choice of ${optionName} cannot have ·, < or > in it.` };
        const { looks, error: lookError } = looksToSave({ ...option, values }, photos);
        if (lookError) return { error: lookError };
        options.push({ name: optionName, hint: String(option.hint ?? '').trim(), values, ...(Object.keys(looks).length ? { looks } : {}) });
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
        if (own && !isOnePrice(own)) return { error: `Give ${combination} one price, like ₦4,000, not a range.` };
        if (code && !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(code)) return { error: `The SKU of ${combination} uses letters, numbers and dashes.` };
        if ((own && own !== price) || code || set.off) prices[combination] = { price: own === price ? '' : own, sku: code, ...(set.off ? { off: true } : {}) };
    }
    if (combinations.length && combinations.every((combination) => prices[combination]?.off)) return { error: 'Sell at least one of its choices, or delete the product.' };
    // what a bundle is made of (Shopify Bundles' components; STANDARDS SH-28): other products, each with how many
    const parts = [];
    for (const part of draft.parts ?? []) {
        const id = String(part.product ?? '').trim();
        if (!id) continue;
        const quantity = Number(part.quantity);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return { error: `Say how many of each product ${name} holds, from 1 to 99.` };
        if (parts.some((one) => one.product === id)) return { error: `${name} lists one product twice: give it once, with how many.` };
        parts.push({ product: id, quantity });
    }
    if (parts.length > 20) return { error: `${name} can be made from up to 20 products.` };

    // its details (cloth, a size chart, care), when the form holds them: none is a choice too, saved as none
    let details;
    if (Array.isArray(draft.details)) {
        const kept = detailsToSave(draft.details, name);
        if (kept.error) return { error: kept.error };
        details = kept.details;
    }

    // each photo's caption, kept by its photo (Shopify's media alt text), for a photo it still shows
    let captions;
    if (draft.captions && typeof draft.captions === 'object') {
        const shown = new Set([...photos, ...options.flatMap((option) => Object.values(option.looks ?? {}).flatMap((look) => look.photos ?? []))]);
        captions = {};
        for (const [src, words] of Object.entries(draft.captions)) {
            const said = String(words ?? '').replace(/\s+/g, ' ').trim();
            if (said.length > 200) return { error: 'A photo’s caption can be up to 200 letters.' };
            if (said && shown.has(src)) captions[src] = said;
        }
    }
    // its theme's own fields (a clothes shop's cloth and cut), each one value
    let fields;
    if (draft.fields && typeof draft.fields === 'object') {
        fields = {};
        for (const [key, words] of Object.entries(draft.fields)) {
            const said = String(words ?? '').replace(/\s+/g, ' ').trim();
            if (said.length > 80 || /[<>]/.test(said)) return { error: `Each field of ${name} can be up to 80 letters.` };
            if (said && /^[a-z][a-z0-9-]{0,31}$/.test(key)) fields[key] = said;
        }
    }

    return { record: { name, price, sku, desc: String(draft.desc ?? '').replace(/\r\n/g, '\n').trim(), photos, ...(video ? { video } : {}), options, prices, ...(parts.length ? { parts } : {}), ...(details ? { details } : {}),
        ...(captions ? { captions } : {}), ...(fields ? { fields } : {}), ...keptAsItIs(draft) } };
};

/**
 * One photo put in another's place in a product (Remove background): in its photos, with its caption, and in the
 * choices it shows. Changes `held` (a record, or the form's draft) and answers it.
 */
export const photoSwapped = (held, from, to) => {
    held.photos = (held.photos ?? []).map((src) => (src === from ? to : src));
    if (held.captions && held.captions[from] !== undefined) { held.captions[to] = held.captions[from]; delete held.captions[from]; }
    (held.options ?? []).forEach((option) => Object.values(option.looks ?? {}).forEach((look) => {
        if (Array.isArray(look?.photos)) look.photos = look.photos.map((src) => (src === from ? to : src));
    }));

    return held;
};

/** Where a photo is shown from: an upload as it is, a design's own photo ("assets/images/wax.jpg") from `photoBase`. */
/**
 * A product's record with a change asked by chat (Ask AI's change_product, clicks, chat and voice as one product): the
 * same record the form would save for the same change, checked by productToSave. `changes`:
 *   name, price, sku, description   the new words, as typed in the form
 *   choices      [{ choice: "250 ml" | "Small · Red", price?, sku?, sell? }]   a choice's own price, SKU, or not sold
 *   add_choices  [{ option: "Size", values: ["1 litre"] }]   a choice added (an option it names that is not there yet
 *                is added too)
 *   remove_choices [{ option, values }]   a choice taken out; an option left with none goes
 *   photo        an uploaded photo's address: its first photo, the one on its cards (the one it had moves to second),
 *                or, with photo_as "added", added after its photos, as the form's + Add a photo does
 *   remove_photos  [2, 3]   its photos taken out, by their place (1 is the first), as the form's ×
 *   main_photo   3   that photo moved to first, the one on its cards, as the form's ← does
 *   video        an uploaded video's address (MP4 or WebM, up to 5 MB): its video, in place of any it had
 *   remove_video true: its video taken out, as the form's Delete video does
 *   details      [{ title, lead?, text?, table?: [[cells]], note? }]   its details in full (cloth, a size chart, care)
 *   looks        [{ option, choice, colour?: "#2e3a55", photos?: [1, 2] }]   a choice's colour and which photos show it
 *   captions     [{ photo: 2, caption: "Worn by a model 180 cm tall" }]   a photo's caption, by its place; "" takes it off
 *   fields       [{ field: "cut", value: "roomy" }]   its theme's own fields; "" clears one
 * Returns { record } or { error } in the form's own words.
 */
export const productChanged = (record, changes, { join = PRODUCT_FORM_JOIN, limits } = {}) => {
    const draft = {
        name: record.name ?? '', price: record.price ?? '', sku: record.sku ?? '', desc: record.desc ?? '',
        photos: [...(record.photos ?? [])],
        video: record.video ?? '',
        options: (record.options ?? []).map((option) => ({ name: option.name, hint: option.hint ?? '', values: [...option.values], ...(option.looks ? { looks: JSON.parse(JSON.stringify(option.looks)) } : {}) })),
        ...(Array.isArray(record.details) ? { details: JSON.parse(JSON.stringify(record.details)) } : {}),
        ...(record.captions && typeof record.captions === 'object' ? { captions: { ...record.captions } } : {}),
        ...(record.fields && typeof record.fields === 'object' ? { fields: { ...record.fields } } : {}),
        prices: JSON.parse(JSON.stringify(record.prices ?? {})),
        parts: (record.parts ?? []).map((part) => ({ ...part })),
        ...keptAsItIs(record),
    };
    // its theme's own fields, each set or cleared
    for (const { field, value } of changes.fields ?? []) {
        draft.fields = draft.fields ?? {};
        if (String(value ?? '').trim()) draft.fields[String(field)] = String(value).trim();
        else delete draft.fields[String(field)];
    }
    // its video, as the form's Video part changes it: an uploaded one in its place, or taken out
    if (typeof changes.video === 'string' && changes.video) draft.video = changes.video;
    if (changes.remove_video === true) draft.video = '';
    // what it is made of, the whole list after the change ("it holds 2 jollof rice and a chicken")
    if (Array.isArray(changes.parts)) draft.parts = changes.parts.map((part) => ({ product: part.product, quantity: part.quantity }));
    const was = String(draft.price);
    if (typeof changes.name === 'string') draft.name = changes.name;
    if (typeof changes.price === 'string') draft.price = changes.price;
    if (typeof changes.sku === 'string') draft.sku = changes.sku;
    if (typeof changes.description === 'string') draft.desc = changes.description;
    // a choice priced as the product was keeps following the product's price, as the form's empty box does
    for (const set of Object.values(draft.prices)) if (set.price === was) set.price = '';
    const optionNamed = (name) => draft.options.find((option) => option.name.toLowerCase() === String(name ?? '').trim().toLowerCase());
    for (const { option, values = [] } of changes.add_choices ?? []) {
        let into = optionNamed(option);
        if (!into) {
            into = { name: String(option ?? '').trim(), hint: '', values: [] };
            draft.options.push(into);
        }
        for (const value of values.map((one) => String(one).trim()).filter(Boolean)) if (!into.values.includes(value)) into.values.push(value);
    }
    for (const { option, values = [] } of changes.remove_choices ?? []) {
        const from = optionNamed(option);
        if (!from) return { error: `${record.name} has no ${option} to take a choice out of.` };
        const gone = values.map((one) => String(one).trim().toLowerCase());
        from.values = from.values.filter((value) => !gone.includes(value.toLowerCase()));
    }
    draft.options = draft.options.filter((option) => option.values.length);
    const combinations = combinationsOf(draft.options, join);
    for (const { choice, price, sku, sell } of changes.choices ?? []) {
        const wanted = String(choice ?? '').trim().toLowerCase();
        const which = combinations.filter((combination) => combination.toLowerCase() === wanted
            || combination.toLowerCase().split(join).includes(wanted));
        if (!which.length) return { error: `${record.name} has no choice called ${choice}.` };
        for (const combination of which) {
            const set = { price: '', sku: '', ...(draft.prices[combination] ?? {}) };
            if (typeof price === 'string') set.price = price.trim() === String(draft.price).trim() ? '' : price;
            if (typeof sku === 'string' && which.length === 1) set.sku = sku;
            if (sell === false) set.off = true;
            if (sell === true) delete set.off;
            draft.prices[combination] = set;
        }
    }
    // its photos as the form's Photos part changes them (owner, 13 Dec 2026: "there's a space for attaching multiple
    // images to a product"): the main one chosen, some taken out, then the one sent first or added after the rest
    const count = draft.photos.length;
    const place = (n) => Number.isInteger(n) && n >= 1 && n <= count;
    const removing = changes.remove_photos ?? [];
    if ([...(changes.main_photo === undefined ? [] : [changes.main_photo]), ...removing].some((n) => !place(n))) {
        return { error: count ? `${record.name} has ${count} ${count === 1 ? 'photo' : 'photos'}: say a photo from 1 to ${count}.` : `${record.name} has no photos yet.` };
    }
    if (changes.main_photo && removing.includes(changes.main_photo)) return { error: 'A photo taken out cannot be the main one too.' };
    // a photo's caption, by its place before any photo moves (it stays with its photo)
    for (const { photo, caption } of changes.captions ?? []) {
        if (!place(photo)) return { error: count ? `${record.name} has ${count} ${count === 1 ? 'photo' : 'photos'}: say a photo from 1 to ${count}.` : `${record.name} has no photos yet.` };
        draft.captions = draft.captions ?? {};
        if (String(caption ?? '').trim()) draft.captions[draft.photos[photo - 1]] = String(caption).trim();
        else delete draft.captions[draft.photos[photo - 1]];
    }
    const main = changes.main_photo ? draft.photos[changes.main_photo - 1] : null;
    draft.photos = draft.photos.filter((src, i) => !removing.includes(i + 1));
    if (main) draft.photos = [main, ...draft.photos.filter((src) => src !== main)];
    if (typeof changes.photo === 'string' && changes.photo) {
        const most = limits?.photos ?? 12;
        if (changes.photo_as === 'added') {
            if (draft.photos.length >= most) return { error: `That is the most photos a product can have (${most}). Take one out to add another.` };
            draft.photos.push(changes.photo);
        } else {
            draft.photos = [changes.photo, ...draft.photos].slice(0, most);
        }
    }

    // its details, the list in full as the chat says it (a heading, words, a table, a line under it)
    if (Array.isArray(changes.details)) draft.details = changes.details.map((detail) => ({ ...detail, ...(detail.table ? { table: detail.table.map((row) => [...row]) } : {}) }));
    // a choice's colour or photos: { option, choice, colour?: "#2e3a55", photos?: [2, 3] } (its photos by their place)
    for (const { option, choice, colour, photos } of changes.looks ?? []) {
        const into = draft.options.find((one) => one.name.toLowerCase() === String(option ?? '').trim().toLowerCase())
            ?? draft.options.find((one) => one.values.includes(choice));
        if (!into || !into.values.includes(choice)) return { error: `${record.name} has no choice called ${choice}.` };
        into.looks = into.looks ?? {};
        const look = { ...(into.looks[choice] ?? {}) };
        if (typeof colour === 'string') { if (colour) look.swatch = colour.toLowerCase(); else delete look.swatch; }
        if (Array.isArray(photos)) {
            if (photos.some((n) => !Number.isInteger(n) || n < 1 || n > draft.photos.length)) return { error: `${record.name} has ${draft.photos.length} photos: say photos from 1 to ${draft.photos.length}.` };
            look.photos = photos.map((n) => draft.photos[n - 1]);
        }
        into.looks[choice] = look;
    }
    return productToSave(draft, { join, ...(limits ? { limits } : {}) });
};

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
    container, product, collections = [], featured = null, save, upload = null, uploadVideo = null, pickUpload = null, ask = null, done = () => {}, notify = () => {},
    remove = null, join = PRODUCT_FORM_JOIN, limits = { photos: 12, options: 6, combinations: 300 }, photoBase = '', doc = document,
    more = null, shopProducts = [], thing = 'product', partThing = 'product', priceSample = '', cleanPhoto = null,
}) => {
    /*
     * The shop's own word for what this is, as its Shop tab says it (data-kit-shop-thing: a kitchen's "dish", "package",
     * "extra"; owner, 16 Dec 2026, on a package's form: "package edit should say package edit"; "not product"; "same as
     * extras"; "dish is the language here not product"; "product can be good for others but it's not a food language").
     */
    const Thing = thing.charAt(0).toUpperCase() + thing.slice(1);
    const start = product.record ?? {};
    const draft = {
        name: start.name ?? '', price: start.price ?? '', sku: start.sku ?? '', desc: start.desc ?? '',
        photos: [...(start.photos ?? [])],
        video: start.video ?? '',
        options: (start.options ?? []).map((option) => ({ name: option.name, hint: option.hint ?? '', values: [...option.values], ...(option.looks ? { looks: JSON.parse(JSON.stringify(option.looks)) } : {}) })),
        // its details, as the host read them (its own, or its page's); a product sold by its card alone has none to show
        ...(Array.isArray(start.details) || !product.card ? { details: JSON.parse(JSON.stringify(start.details ?? [])) } : {}),
        // its photos' captions, where its theme draws them under its photos (or it has some), and its theme's own fields
        ...(product.captioned || (start.captions && typeof start.captions === 'object') ? { captions: { ...(start.captions ?? {}) } } : {}),
        ...(product.fields?.length || (start.fields && typeof start.fields === 'object') ? { fields: { ...(start.fields ?? {}) } } : {}),
        prices: JSON.parse(JSON.stringify(start.prices ?? {})),
        ...(start.parts?.length ? { parts: start.parts.map((part) => ({ ...part })) } : {}),
        ...keptAsItIs(start),
    };
    // each option's choice looks (product-details.js), drawn again when the photos or choices change
    let lookDrawers = [];
    const ticked = new Set(collections.filter((collection) => (collection.has ?? []).includes(product.id)).map((collection) => collection.id));
    let onHome = Boolean(featured?.has?.includes(product.id));
    const before = JSON.stringify({ draft, ticked: [...ticked].sort(), onHome });
    const now = () => JSON.stringify({ draft, ticked: [...ticked].sort(), onHome });
    // more: the rest of a card the product is sold by (card-parts.js), { part, isChanged(), save() }, saved after it
    // what the product holds (made-from.js), drawn further down
    let madeFrom = null;
    const isChanged = () => now() !== before || Boolean(more?.isChanged?.()) || Boolean(madeFrom?.isChanged());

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
    // a button that holds one drawn icon (a 16px stroke path) and says what it does to a screen reader
    const iconButton = (className, path, label) => {
        const node = button(className, undefined, label);
        const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '16');
        svg.setAttribute('height', '16');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        const line = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', path);
        svg.append(line);
        node.append(svg);
        return node;
    };
    let fieldCount = 0;
    const field = (label, control, hint, target = control.querySelector?.('.le-money-box') ?? control) => {
        const wrap = el('div', 'le-field');
        const tag = el('label', 'le-label', label);
        target.id = `le-product-${product.id}-${fieldCount += 1}`;
        tag.htmlFor = target.id;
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
    /*
     * A price box (owner, 11 Dec 2026: "i'm looking for the best UX/UI to avoid any complications"): the currency stands
     * before it and is not typed, only a figure can be typed (the phone shows its number keys), thousands are grouped as
     * typed, and pasting two figures ("₦190,000 – ₦250,000") keeps what was there and says why. It gives the price
     * written as the shop writes them ("₦150,000"). `percent` is a percentage, `signed` lets a minus take off,
     * `others` the prices it is checked against for a slip ("200" for ₦200,000), `shown` says what shoppers see.
     */
    /*
     * A bare figure ("18000", as the Shop tab's + Add a product keeps it) says nothing of the currency the shop prints it
     * in, so the box then writes prices like one of the shop's own (priceSample): "Shoppers see ₦18,000", not "18000"
     * (car-wash-auto, 18 Dec 2026).
     */
    const like = () => {
        const price = draft.price || Object.values(draft.prices ?? {}).map((set) => set?.price).find(Boolean) || start.price || '';
        if (/[^\d\s.,]/.test(price)) return price;
        return /\d/.test(String(priceSample ?? '')) ? String(priceSample) : (price || '₦0');
    };
    const money = (value, onInput, { label = '', placeholder = '', percent = false, signed = false, others = null, shown = false } = {}) => {
        const style = () => priceStyleOf(like());
        const wrap = el('div', 'le-money-field');
        const line = el('div', percent ? 'le-money le-money--percent' : 'le-money');
        const before = el('span', 'le-money-sign');
        const after = el('span', 'le-money-sign le-money-sign--after');
        before.setAttribute('aria-hidden', 'true');
        after.setAttribute('aria-hidden', 'true');
        const box = el('input', 'le-input le-money-box');
        box.type = 'text';
        box.inputMode = 'decimal';
        box.autocomplete = 'off';
        if (label) box.setAttribute('aria-label', label);
        const note = el('p', 'le-hint le-money-note');
        note.setAttribute('role', 'status');
        note.hidden = true;
        const see = el('p', 'le-hint le-money-shown');
        const minorOf = (figure) => (figure.replace(/[-,]/g, '') === '' ? null : amountOf(figure.replace(/^-/, '')));
        const written = (figure) => {
            const minor = minorOf(figure);
            if (minor === null) return '';
            if (percent) return figure.replace(/,/g, '');
            return `${figure.startsWith('-') ? '-' : ''}${writePrice(minor, style())}`;
        };
        let kept = '';
        let dismissed = null;
        let warned = '';
        let stopped = false;
        const sayWhat = (figure) => {
            const minor = minorOf(figure);
            see.textContent = minor === null ? '' : `Shoppers see ${writePrice(minor, style())}`;
            see.hidden = !shown || minor === null || percent;
            note.replaceChildren();
            note.hidden = !warned;
            note.classList.toggle('le-hint--warn', Boolean(warned));
            if (warned) note.append(el('span', 'le-money-warned', warned));
            if (!others || percent || signed || minor === null || minor === dismissed) return;
            const slip = priceSlip(minor, others(), style());
            if (!slip) return;
            note.hidden = false;
            note.classList.add('le-hint--warn');
            note.append(el('span', null, `${warned ? ' ' : ''}${slip.said}`));
            if (slip.meant) {
                const use = button('le-chip-btn le-money-use', `Use ${writePrice(slip.meant, style())}`);
                use.addEventListener('click', () => { set(figureTyped(String(slip.meant / 100))); box.focus(); });
                note.append(use);
            }
            const keep = button('le-chip-btn le-money-keep', `Keep ${writePrice(minor, style())}`);
            keep.addEventListener('click', () => { dismissed = minor; sayWhat(kept); box.focus(); });
            note.append(keep);
            // pressing them keeps the box focused, so the note does not shift under the pointer mid-click
            for (const one of note.querySelectorAll('button')) one.addEventListener('mousedown', (event) => event.preventDefault());
        };
        const set = (figure, tell = true) => {
            kept = figure;
            box.value = figure;
            if (tell) onInput(written(figure));
            sayWhat(figure);
        };
        const decorate = () => {
            const { before: b, after: a } = style();
            before.textContent = percent ? '' : b.trim();
            after.textContent = percent ? '%' : a.trim();
            before.hidden = !before.textContent;
            line.style.setProperty('--le-sign', String(Math.max(1, [...before.textContent].length)));
            after.hidden = !after.textContent;
        };
        const ONE = `One price only, in numbers, like ${percent ? '10' : '150,000'}.`;
        box.addEventListener('input', () => {
            const raw = box.value;
            const figures = raw.match(/\d[\d,]*(?:\.\d*)?/g) ?? [];
            if (figures.length > 1) {
                // two figures at once: a range, or two prices pasted together. What was there stays.
                warned = `${ONE} Shoppers are charged one price, so a range cannot be kept.`;
                box.value = kept;
                sayWhat(kept);
                return;
            }
            // after "200 -", "200 to" or "200 ", what is typed next is not added on: "200 - 300" stays 200, not 200,300
            const grew = raw.length > kept.length;
            if (stopped && grew && raw.startsWith(kept)) { box.value = kept; sayWhat(kept); return; }
            if (!grew) stopped = false;
            if (/\d[\d,.]*\s*(?:[-–—~]|to|\s)\s*$/i.test(raw)) { stopped = true; warned = ONE; }
            // a letter or any other sign typed is not kept either
            const extra = raw.replace(/[\d,.]/g, '').replace(signed || percent ? /^\s*[-−]/ : /^$/, '');
            if (extra.trim() !== '') warned = ONE;
            const at = box.selectionStart ?? raw.length;
            const digitsBefore = raw.slice(0, at).replace(/[^\d.]/g, '').length;
            const figure = figureTyped(raw, { signed: signed || percent, grouped: !percent });
            set(figure);
            // the caret stays after the same figure it was after
            let seen = 0;
            let place = figure.length;
            if (digitsBefore === 0) place = figure.startsWith('-') ? 1 : 0;
            else for (let i = 0; i < figure.length; i += 1) if (/[\d.]/.test(figure[i]) && (seen += 1) === digitsBefore) { place = i + 1; break; }
            try { box.setSelectionRange(place, place); } catch { /* not focused */ }
        });
        // a slip's buttons stay to be pressed: the note is said again only when a warning about typing ends
        box.addEventListener('blur', () => {
            stopped = false;
            if (!warned) return;
            // only the words about typing go: a slip's buttons stay where they are, to be pressed
            warned = '';
            note.querySelector('.le-money-warned')?.remove();
            const span = note.querySelector('span');
            if (span) span.textContent = span.textContent.trimStart();
            if (!note.childElementCount) { note.hidden = true; note.classList.remove('le-hint--warn'); }
        });
        const show = (price) => {
            const text = String(price ?? '');
            const figure = text.trim() === '' ? '' : (percent ? figureTyped(text, { signed: true, grouped: false }) : `${/^\s*[^\d]*[-−]/.test(text) && signed ? '-' : ''}${figureTyped(writePrice(amountOf(text) ?? 0, { ...style(), before: '', after: '' }))}`);
            kept = figure;
            box.value = figure;
            sayWhat(figure);
        };
        const hint = (words) => {
            const text = String(words ?? '');
            box.placeholder = text && amountOf(text) !== null && !/[–-]/.test(text) && isOnePrice(text) ? figureTyped(writePrice(amountOf(text), { ...style(), before: '', after: '' })) : text;
        };
        decorate();
        show(value);
        hint(placeholder);
        line.append(before, box, after);
        wrap.append(line, see, note);
        return { wrap, box, show, hint, note, set, value: () => written(kept) };
    };
    const section = (title, hint, name) => {
        const box = el('section', `le-product-part le-product-part-${name}`);
        // a part whose boxes each carry their own label needs no heading over them (owner, 16 Dec 2026: "Name and price
        // heading is not really necessary" "when the bottom already have their own labels")
        if (title) box.append(el('h3', 'le-shop-heading', title));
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
            img.alt = n === 0 ? `${draft.name || Thing}, first photo` : `${draft.name || Thing}, photo ${n + 1}`;
            li.append(img);
            if (n === 0) li.append(el('span', 'le-product-photo-first', 'On cards'));
            const tools = el('div', 'le-product-photo-tools');
            // the three small tools are drawn icons of one size in buttons of one size, so they sit level and evenly spaced
            // whatever the font (owner, 17 Dec 2026: "the picture cancel button, right and left navigations all not
            // well aligned, the padding are not unifkrm"); a font's ←, → and × each sit at their own height
            const earlier = iconButton('le-chip-btn le-product-photo-tool le-product-photo-earlier', 'M15 6l-6 6 6 6', `Move photo ${n + 1} earlier`);
            earlier.disabled = n === 0;
            earlier.addEventListener('click', () => { draft.photos = moved(draft.photos, n, n - 1); drawPhotos(); });
            const later = iconButton('le-chip-btn le-product-photo-tool le-product-photo-later', 'M9 6l6 6-6 6', `Move photo ${n + 1} later`);
            later.disabled = n === draft.photos.length - 1;
            later.addEventListener('click', () => { draft.photos = moved(draft.photos, n, n + 1); drawPhotos(); });
            const replace = button('le-chip-btn le-product-photo-replace', 'Replace', `Replace photo ${n + 1}`);
            replace.addEventListener('click', () => choose((url) => { draft.photos[n] = url; drawPhotos(); }));
            const gone = iconButton('le-chip-btn le-product-photo-tool le-product-photo-remove', 'M6 6l12 12M18 6L6 18', `Delete photo ${n + 1}`);
            gone.addEventListener('click', () => { draft.photos.splice(n, 1); drawPhotos(); });
            tools.append(earlier, later, replace, gone);
            li.append(tools);
            // Remove background: the photo put on plain white, as Shopify's, Canva's and Wix's own button does
            if (cleanPhoto) {
                const white = button('le-chip-btn le-product-photo-clean', 'Remove background', `Remove the background of photo ${n + 1}`);
                white.disabled = cleaning;
                white.addEventListener('click', () => void whiten(n));
                li.append(white);
            }
            grid.append(li);
        });
        if (!draft.photos.length) grid.append(el('li', 'le-hint le-product-no-photo', 'No photos yet. Its cards show a plain square until you add one.'));
        // the line under each photo on its page (Shopify's alt text, kept by photo): a row a photo, its thumbnail beside it
        captionList.replaceChildren();
        captionPart.hidden = !draft.captions || !draft.photos.length;
        if (draft.captions) {
            draft.photos.forEach((src, n) => {
                const row = el('li', 'le-product-caption');
                const thumb = el('img');
                thumb.src = photoShown(src, photoBase);
                thumb.alt = '';
                const box = text(draft.captions[src] ?? '', (value) => { if (value.trim()) draft.captions[src] = value; else delete draft.captions[src]; },
                    { placeholder: n === 0 ? 'On a door, in Light wash' : 'Worn by a model 178 cm tall, in size M', label: `Photo ${n + 1}: the line under it` });
                box.maxLength = 200;
                row.append(thumb, box);
                captionList.append(row);
            });
        }
        add.hidden = !upload || draft.photos.length >= limits.photos;
        addUploaded.hidden = !pickUpload || draft.photos.length >= limits.photos;
        full.hidden = draft.photos.length < limits.photos;
        lookDrawers.forEach((redraw) => redraw());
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
    /*
     * Remove background (STORE-THEMES 6c, the AI tools): the photo put on plain white by the site's AI, five credits,
     * about a minute. It takes the photo's place in the form, its caption and the choices it shows kept with it, and
     * is kept only when the form is saved; Undo puts the photo back as it was.
     */
    let cleaning = false;
    const cleanNote = el('div', 'le-product-clean-note');
    cleanNote.setAttribute('role', 'status');
    cleanNote.hidden = true;
    const swapPhoto = (from, to) => photoSwapped(draft, from, to);
    const whiten = async (n) => {
        const before = draft.photos[n];
        if (!before || cleaning) return;
        if (ask && !await ask({ title: `Remove the background of photo ${n + 1}?`, subtitle: `Your ${thing} is put on plain white. It uses 5 AI credits and takes about a minute. You see it before it is kept.`, yes: 'Remove background', no: 'Cancel' })) return;
        cleaning = true;
        cleanNote.hidden = false;
        cleanNote.replaceChildren(el('p', 'le-hint', `Removing the background of photo ${n + 1}… about a minute.`));
        drawPhotos();
        try {
            const after = await cleanPhoto(photoShown(before, photoBase));
            const at = draft.photos.indexOf(before);
            if (at === -1) { cleanNote.hidden = true; return; }
            swapPhoto(before, after);
            const undo = button('le-btn-link le-product-clean-undo', 'Undo', `Put photo ${at + 1} back as it was`);
            undo.addEventListener('click', () => { swapPhoto(after, before); cleanNote.hidden = true; drawPhotos(); });
            cleanNote.replaceChildren(el('p', 'le-hint', `Photo ${at + 1} is on white now. Save to keep it.`), undo);
        } catch (error) {
            cleanNote.hidden = true;
            notify(error?.message || 'The background could not be removed just now. You have not been charged.');
        } finally {
            cleaning = false;
            drawPhotos();
        }
    };
    const captionPart = el('div', 'le-product-captions');
    captionPart.append(el('h4', 'le-label', 'The line under each photo (optional)'));
    const captionList = el('ul', 'le-product-caption-list');
    captionPart.append(captionList);
    const add = button('le-btn-outline le-wide le-product-photo-add', '+ Add a photo');
    add.addEventListener('click', () => choose((url) => { draft.photos.push(url); drawPhotos(); }));
    // or one uploaded before, from the website's uploads (1 Jan 2027: the same photo was uploaded again for each product)
    const addUploaded = button('le-btn-outline le-wide le-product-photo-uploaded', 'Choose from your uploads');
    addUploaded.hidden = !pickUpload;
    addUploaded.addEventListener('click', async () => {
        const url = await pickUpload?.('picture');
        if (url && draft.photos.length < limits.photos) { draft.photos.push(url); drawPhotos(); }
    });
    const full = el('p', 'le-hint', `That is the most photos a ${thing} can have (${limits.photos}). Delete one to add another.`);
    const working = el('p', 'le-hint le-product-uploading', 'Uploading the photo…');
    working.setAttribute('role', 'status');
    working.hidden = true;
    photosPart.append(grid, cleanNote, add, addUploaded, full, working, captionPart, picker);

    /* ---------------- Its video ---------------- */
    /*
     * One short video beside its photos (owner, 16 Dec 2026: "add photos should also accommodate max of 5mb of video"),
     * the way a Shopify product's media takes a video: an MP4 or WebM up to 5 MB, uploaded when chosen, kept when Save
     * product is pressed. A file over 5 MB is refused here, before it is sent, in the form's own words. A product sold
     * by its card alone offers it only where its card has a place for a video (data-kit-video).
     */
    const videoPart = section('Video', card ? `It plays when someone opens the ${thing}. One video, up to 5 MB (MP4 or WebM).` : 'It plays on its page, after the photos. One video, up to 5 MB (MP4 or WebM).', 'video');
    videoPart.hidden = !uploadVideo || Boolean(card && !card.video);
    const videoShown = el('div', 'le-product-video');
    const videoPicker = el('input');
    videoPicker.type = 'file';
    videoPicker.accept = 'video/mp4,video/webm';
    videoPicker.hidden = true;
    const videoAdd = button('le-btn-outline le-wide le-product-video-add', '+ Add a video');
    const videoWorking = el('p', 'le-hint le-product-uploading', 'Uploading the video…');
    videoWorking.setAttribute('role', 'status');
    videoWorking.hidden = true;
    const drawVideo = () => {
        videoShown.replaceChildren();
        if (draft.video) {
            const clip = el('video');
            clip.src = draft.video;
            clip.controls = true;
            clip.muted = true;
            clip.playsInline = true;
            clip.preload = 'metadata';
            clip.setAttribute('aria-label', `${draft.name || Thing}, video`);
            const tools = el('div', 'le-product-photo-tools');
            const replace = button('le-chip-btn le-product-video-replace', 'Replace', 'Replace the video');
            replace.addEventListener('click', () => videoPicker.click());
            const gone = button('le-chip-btn le-product-video-remove', 'Delete video', 'Delete the video');
            gone.addEventListener('click', () => { draft.video = ''; drawVideo(); });
            tools.append(replace, gone);
            videoShown.append(clip, tools);
        }
        videoAdd.hidden = Boolean(draft.video);
        videoUploaded.hidden = !pickUpload || Boolean(draft.video);
    };
    // or a video uploaded before (TheSitesUploads)
    const videoUploaded = button('le-btn-outline le-wide le-product-video-uploaded', 'Choose from your uploads');
    videoUploaded.hidden = !pickUpload;
    videoUploaded.addEventListener('click', async () => {
        const url = await pickUpload?.('video');
        if (url) { draft.video = url; drawVideo(); }
    });
    videoAdd.addEventListener('click', () => videoPicker.click());
    videoPicker.addEventListener('change', async () => {
        const file = videoPicker.files?.[0];
        videoPicker.value = '';
        if (!file || !uploadVideo) return;
        if (!/^video\/(mp4|webm)$/.test(file.type) && !/\.(mp4|webm)$/i.test(file.name)) {
            notify('Choose an MP4 or WebM video.');
            return;
        }
        if (file.size > PRODUCT_VIDEO_BYTES) {
            notify(`That video is ${(file.size / 1048576).toFixed(1)} MB. A ${thing}’s video can be up to 5 MB.`);
            return;
        }
        videoWorking.hidden = false;
        videoAdd.disabled = true;
        try {
            draft.video = await uploadVideo(file);
            drawVideo();
        } catch (error) {
            notify(error?.message ?? 'That video could not be uploaded. Try again.');
        } finally {
            videoWorking.hidden = true;
            videoAdd.disabled = false;
        }
    });
    drawVideo();
    videoPart.append(videoShown, videoAdd, videoUploaded, videoWorking, videoPicker);

    /* ---------------- Photos and video, as two tabs ---------------- */
    /*
     * Photos and its video share one place, one shown at a time (owner, 16 Dec 2026: "save space / tab"), the way a
     * Shop tab's parts are moved through: the tab names the part, so the part's own heading is not shown twice.
     * Where only one of them is offered, it shows alone, with its heading, and no tabs.
     */
    const media = el('div', 'le-product-media');
    const mediaParts = [{ name: 'Photos', part: photosPart }, { name: 'Video', part: videoPart }].filter(({ part }) => !part.hidden);
    if (mediaParts.length > 1) {
        const row = el('div', 'le-shop-chips le-product-media-tabs');
        row.setAttribute('role', 'tablist');
        row.setAttribute('aria-label', 'Photos and video');
        const showMedia = (one) => {
            for (const m of mediaParts) {
                const on = m === one;
                m.button.classList.toggle('is-on', on);
                m.button.setAttribute('aria-selected', String(on));
                m.button.tabIndex = on ? 0 : -1;
                m.part.hidden = !on;
            }
        };
        for (const m of mediaParts) {
            const id = `le-product-media-${m.name.toLowerCase()}-${product.id}`;
            m.button = button('le-shop-chip le-product-media-tab', m.name);
            m.button.setAttribute('role', 'tab');
            m.button.id = `${id}-tab`;
            m.button.dataset.mediaTab = m.name;
            m.button.setAttribute('aria-controls', id);
            m.part.id = id;
            m.part.setAttribute('role', 'tabpanel');
            m.part.setAttribute('aria-labelledby', m.button.id);
            const heading = m.part.querySelector(':scope > h3');
            if (heading) heading.hidden = true;
            m.button.addEventListener('click', () => showMedia(m));
            m.button.addEventListener('keydown', (event) => {
                const at = mediaParts.indexOf(m);
                const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: mediaParts.length - 1 }[event.key];
                if (to === undefined) return;
                event.preventDefault();
                const next = mediaParts[(to + mediaParts.length) % mediaParts.length];
                showMedia(next);
                next.button.focus();
            });
            row.append(m.button);
        }
        media.append(row);
        showMedia(mediaParts[0]);
    }
    media.append(photosPart, videoPart);

    /* ---------------- Its words ---------------- */
    const wordsPart = section(null, null, 'words');
    wordsPart.setAttribute('aria-label', 'Name and price');
    const amountsOf = (prices) => prices.map((price) => amountOf(String(price ?? ''))).filter((amount) => amount !== null);
    const priceBox = money(draft.price, (value) => { draft.price = value; drawPrices(); madeFrom?.redraw(); }, {
        label: 'Price', placeholder: '15,000', shown: true, others: () => amountsOf(Object.values(draft.prices ?? {}).map((set) => set?.price)),
    });
    priceBox.box.title = 'The price on its cards and its page, for example 15,000. The currency is added for you.';
    const wordsPrice = el('div');
    const wordsPriceField = field('Price', priceBox.wrap, `What a customer pays for one ${thing}.`);
    wordsPart.append(
        field('Name', text(draft.name, (value) => { draft.name = value; }, { placeholder: 'The name shoppers see' }), `What customers call this ${thing}, on its card and at checkout.`),
        wordsPrice,
        ...(!card || card.sku ? [field('SKU (optional)', text(draft.sku, (value) => { draft.sku = value; }, { placeholder: 'CWA-1010' }), 'Your own code for it, on orders. Letters, numbers and dashes.')] : []),
        // bold, italic, lists and links, as a shop's description box has them (rich-desc.js)
        ...(!card || card.desc ? [(() => {
            const rich = richDescriptionBox({ doc, value: draft.desc, onInput: (value) => { draft.desc = value; }, placeholder: 'What it is, what it is made of and who it is for' });
            const wrap = field('Description', rich.wrap, card ? 'What it is, as its card says it.' : 'What it is, what it is for and why customers will like it. Select words to make them bold, or press a list button.', rich.area);
            const tag = wrap.querySelector('.le-label');
            tag.id = `${rich.area.id}-label`;
            rich.area.setAttribute('aria-labelledby', tag.id);
            tag.addEventListener('click', () => rich.area.focus());

            return wrap;
        })()] : []),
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
            priceBox.show(draft.price);
        }
        wordsPrice.hidden = named.length > 0;
    };
    const drawSizes = () => {
        sizeRows.replaceChildren();
        sizes.forEach((size, n) => {
            const row = el('div', 'le-row le-product-size');
            const name = text(size.name, (value) => { size.name = value; sizesToDraft(); gone.setAttribute('aria-label', `Delete size ${value.trim() || n + 1}`); }, { placeholder: n === 0 ? '1L' : '2L', label: `Size ${n + 1}` });
            const price = money(size.price, (value) => { size.price = value; sizesToDraft(); }, {
                placeholder: '5,000', label: `Price of size ${n + 1}`, others: () => amountsOf(sizes.filter((one) => one !== size).map((one) => one.price)),
            });
            price.box.title = 'The price of this size, for example 5,000. The currency is added for you.';
            name.classList.add('le-product-size-name');
            price.wrap.classList.add('le-product-size-price');
            const gone = button('le-chip-x le-product-size-remove', '×', `Delete size ${size.name || n + 1}`);
            gone.addEventListener('click', () => { sizes.splice(n, 1); sizesToDraft(); drawSizes(); });
            row.append(name, price.wrap, gone);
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
        lookDrawers = [];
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
                    gone.addEventListener('click', () => { option.values.splice(v, 1); drawValues(); drawPrices(); lookDrawers.forEach((redraw) => redraw()); });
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
                lookDrawers.forEach((redraw) => redraw());
                typed.focus();
            };
            typed.addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); take(); } });
            addValue.addEventListener('click', take);
            const adding = el('div', 'le-row le-product-value-new');
            adding.append(typed, addValue);
            box.append(el('p', 'le-label', 'Choices'), chips, adding);
            box.append(field('Help line (optional)', text(option.hint, (value) => { option.hint = value; }, { placeholder: `How to choose a ${(option.name || (n === 0 ? 'size' : 'colour')).toLowerCase()}` })));
            // each choice's colour and photos (Shopify's swatches and variant images): shown when a shopper picks it
            const looks = renderChoiceLooks({ option, ui: { el, button, doc }, photosNow: () => draft.photos, shown: (src) => photoShown(src, photoBase) });
            lookDrawers.push(looks.draw);
            box.append(looks.box);
            const gone = button('le-btn-danger le-product-option-remove', `Delete this option`);
            gone.addEventListener('click', () => { draft.options.splice(n, 1); drawOptions(); });
            box.append(gone);
            optionsList.append(box);
        });
        addOption.hidden = draft.options.length >= limits.options;
        drawPrices();
    };
    /* "We sell it": a combination the shop does not sell is not on the page and cannot be bought. */
    const selling = (combination, boxes, row, then = () => {}) => {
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
            then();
        });
        wrap.append(tick, words);
        show();
        return wrap;
    };
    let bulkSaid = '';
    let lastSet = null;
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
        box.append(el('p', 'le-hint', `Pick which choices, then how. Every price they are part of changes; Save ${thing} keeps it.`));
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
        const amountSlot = el('div', 'le-product-bulk-amount-slot');
        let amount = null;
        const showHow = () => {
            amount = money('', () => {}, {
                label: 'Amount', percent: how.value === 'percent', signed: how.value !== 'set',
                placeholder: { set: 'New price, like 150,000', add: '10,000, or -5,000 to take off', percent: '10, or -10 to take off' }[how.value] ?? '',
            });
            amount.wrap.classList.add('le-product-bulk-amount');
            amount.box.title = {
                set: 'The new price of each one, for example 150,000.',
                add: 'Added to each price, for example 10,000 makes each one 10,000 more; -5,000 takes 5,000 off.',
                percent: 'Added to each price, for example 10 makes each one 10% more; -10 takes 10% off.',
            }[how.value] ?? '';
            amountSlot.replaceChildren(amount.wrap);
            amountSlot.hidden = how.value === 'off' || how.value === 'on';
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
            const answer = pricesChangedAtOnce(draft.prices, picked, { how: how.value, amount: amount.value(), base: draft.price });
            if (answer.error) { said.textContent = answer.error; said.classList.add('le-hint--warn'); amount.box.focus(); return; }
            lastSet = null;
            draft.prices = answer.prices;
            const whom = which.value === '' ? 'every combination' : `every ${value}`;
            bulkSaid = answer.changed
                ? `${answer.changed} ${answer.changed === 1 ? 'price' : 'prices'} changed (${whom}). Save ${thing} to keep ${answer.changed === 1 ? 'it' : 'them'}.`
                : `Nothing to change: ${whom} already ${how.value === 'off' ? 'is not sold' : how.value === 'on' ? 'is sold' : 'has that price'}.`;
            drawPrices();
            optionsPart.querySelector('.le-product-bulk-go')?.focus();
        });
        const row = el('div', 'le-product-bulk-row');
        row.append(which, how, amountSlot, go);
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
        /*
         * A length priced on its own keeps its price when a colour is added, and back: "12\"" at ₦150,000 makes
         * "12\" / Natural black" ₦150,000, not the product's price. Found recording the start-afresh video, 11 Dec 2026:
         * three lengths typed at three prices all saved at the first one once Colour was added.
         */
        for (const combination of combinations) {
            if (draft.prices[combination]?.price) continue;
            const group = options.length > 1 ? combination.split(join)[0] : combination;
            const carried = options.length > 1
                ? draft.prices[group]?.price
                : Object.entries(draft.prices).find(([key, set]) => key.startsWith(`${group}${join}`) && set?.price)?.[1]?.price;
            if (carried) draft.prices[combination] = { ...(draft.prices[combination] ?? { sku: '' }), price: carried };
        }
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
                    const price = money(draft.prices[group]?.price ?? '', (value) => { draft.prices[group] = { ...(draft.prices[group] ?? { sku: '' }), price: value }; }, {
                        placeholder: draft.price, label: `Price of ${group}`,
                        others: () => amountsOf([draft.price, ...options[0].values.filter((one) => one !== group).map((one) => draft.prices[one]?.price)]),
                    });
                    const code = text(draft.prices[group]?.sku ?? '', (value) => { draft.prices[group] = { price: draft.prices[group]?.price ?? '', sku: value }; }, { placeholder: 'SKU', label: `SKU of ${group}` });
                    price.wrap.classList.add('le-product-value-price');
                    code.classList.add('le-product-value-sku');
                    price.box.title = `The price of ${group}, for example 150,000. Leave it empty to sell it at ${draft.price || 'the product’s price'}.`;
                    code.placeholder = 'SKU (optional)';
                    code.title = 'Your own code for it, on orders. Letters, numbers and dashes, for example MT-1002-14-NB.';
                    // its price, SKU and Sell on a line of their own under its words: beside them, three boxes left the
                    // words one letter a line ("1", "2", "\"") and pushed Sell out of the drawer (11 Dec 2026)
                    cost.classList.add('le-product-value-cost--row');
                    cost.replaceChildren(price.wrap, code, selling(group, [price.box, code], cost.closest('.le-product-value')));
                    more.replaceChildren();
                    continue;
                }
                cost.classList.remove('le-product-value-cost--row');
                const mine = combinations.filter((combination) => combination.startsWith(`${group}${join}`));
                const priceOf = (combination) => draft.prices[combination]?.price || draft.price;
                /*
                 * Owner, 11 Dec 2026: "is textbox the right control for range?"; "i'm looking for the best UX/UI to avoid
                 * any complications". The range its prices span is words, always shown; a box is for one price. When they
                 * all cost the same the box is that price, and typing changes them all; when they differ, one price for
                 * all is a button, then Apply, then Undo: 18 prices set one by one are not lost to a key pressed.
                 */
                const sold = () => mine.filter((combination) => !draft.prices[combination]?.off);
                const span = () => {
                    const counted = sold().length ? sold() : mine;
                    const amounts = amountsOf(counted.map(priceOf));
                    if (!amounts.length) return { low: '', high: '', count: counted.length };
                    const like = counted.map(priceOf).find(Boolean);
                    return { low: writePrice(Math.min(...amounts), like), high: writePrice(Math.max(...amounts), like), count: counted.length };
                };
                const summary = el('p', 'le-hint le-product-value-range');
                const panel = el('div', 'le-product-value-set');
                const inputs = [];
                let shownSame = null;
                let every = null;
                const sayRange = () => {
                    const { low, high, count } = span();
                    summary.textContent = !low
                        ? `${count} ${count === 1 ? 'price' : 'prices'}, none set yet`
                        : low === high ? `${count === 1 ? '1 price' : `All ${count}`} at ${low}` : `${count} prices · ${low} – ${high}`;
                    return low !== '' && low === high || !low;
                };
                const openSet = () => {
                    const { low } = span();
                    const box = money('', () => {}, {
                        label: `One price for every ${group}`, placeholder: low || draft.price, shown: true, others: () => amountsOf(mine.map(priceOf)),
                    });
                    box.box.title = `All ${mine.length} ${group} will cost this. For example, 150,000 sells every ${group} at ${writePrice(15000000, like())}.`;
                    const apply = button('le-btn-outline le-product-value-apply', 'Apply', `Give every ${group} this price`);
                    const cancel = button('le-link-btn le-product-value-cancel', 'Cancel');
                    apply.addEventListener('click', () => {
                        const price = box.value();
                        if (!price) { box.note.hidden = false; box.note.classList.add('le-hint--warn'); box.note.textContent = 'Type the price first, like 150,000.'; box.box.focus(); return; }
                        const before = Object.fromEntries(mine.map((combination) => [combination, draft.prices[combination] ? { ...draft.prices[combination] } : null]));
                        for (const combination of mine) draft.prices[combination] = { ...(draft.prices[combination] ?? { sku: '' }), price };
                        lastSet = { group, before, said: `${mine.length} prices set to ${price}. Save ${thing} to keep them.` };
                        drawPrices();
                        [...optionsList.querySelectorAll('.le-product-value-undo')].find((one) => one.dataset.group === group)?.focus();
                    });
                    cancel.addEventListener('click', () => { panel.replaceChildren(); head(); });
                    const row = el('div', 'le-row le-product-value-set-row');
                    row.append(box.wrap, apply, cancel);
                    panel.replaceChildren(row);
                    box.box.focus();
                };
                const head = () => {
                    const same = sayRange();
                    shownSame = same;
                    if (same) {
                        const all = [...new Set(mine.map((combination) => draft.prices[combination]?.price ?? ''))];
                        every = money(all.length === 1 ? all[0] : priceOf(mine[0]), (value) => {
                            for (const combination of mine) draft.prices[combination] = { ...(draft.prices[combination] ?? { sku: '' }), price: value };
                            for (const one of inputs) one.show(value);
                            sayRange();
                        }, { label: `Price of every ${group}`, placeholder: draft.price, others: () => amountsOf([draft.price, ...options[0].values.filter((one) => one !== group).flatMap((one) => combinations.filter((c) => c.startsWith(`${one}${join}`)).map(priceOf))]) });
                        every.wrap.classList.add('le-product-value-price', 'le-product-value-every');
                        every.box.title = `The price of every ${group}, all ${mine.length}, for example 150,000. To give some their own price, open “Price with each other choice”.`;
                        cost.replaceChildren(every.wrap);
                    } else {
                        every = null;
                        const setAll = button('le-chip-btn le-product-value-set-all', 'Set one price for all', `Set one price for every ${group}`);
                        setAll.title = `Give all ${mine.length} ${group} the same price. You can undo it.`;
                        setAll.addEventListener('click', () => { setAll.hidden = true; openSet(); });
                        cost.replaceChildren(setAll);
                    }
                };
                const changed = () => { if (sayRange() !== shownSame) { panel.replaceChildren(); head(); } };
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
                    const price = money(draft.prices[combination]?.price ?? '', (value) => { draft.prices[combination] = { ...(draft.prices[combination] ?? { sku: '' }), price: value }; changed(); }, {
                        placeholder: draft.price, label: `Price of ${combination}`, others: () => amountsOf(mine.filter((one) => one !== combination).map(priceOf)),
                    });
                    price.box.title = `The price of ${combination}, for example 150,000. Leave it empty to sell it at ${draft.price || 'the product’s price'}.`;
                    const code = text(draft.prices[combination]?.sku ?? '', (value) => { draft.prices[combination] = { ...(draft.prices[combination] ?? { price: '' }), sku: value }; }, { placeholder: 'SKU (optional)', label: `SKU of ${combination}` });
                    code.title = 'Your own code for it, on orders. Letters, numbers and dashes, for example MT-1002-14-NB.';
                    inputs.push(price);
                    const a = el('td');
                    a.append(price.wrap);
                    const b = el('td');
                    b.append(code);
                    const c = el('td', 'le-product-price-sell');
                    c.append(selling(combination, [price.box, code], tr, changed));
                    tr.append(a, b, c);
                    tbody.append(tr);
                }
                table.append(tbody);
                box.append(table);
                head();
                const parts = [summary, panel];
                if (lastSet?.group === group) {
                    const done = el('p', 'le-hint le-product-value-done');
                    done.setAttribute('role', 'status');
                    const undo = button('le-chip-btn le-product-value-undo', 'Undo', `Undo the prices set for every ${group}`);
                    undo.dataset.group = group;
                    const was = lastSet;
                    undo.addEventListener('click', () => {
                        for (const [combination, set] of Object.entries(was.before)) { if (set) draft.prices[combination] = set; else delete draft.prices[combination]; }
                        lastSet = null;
                        drawPrices();
                    });
                    done.append(el('span', null, `${lastSet.said} `), undo);
                    parts.push(done);
                }
                more.replaceChildren(...parts, box);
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
                const every = money('', () => {}, { placeholder: draft.price, label: `A price for every ${group}` });
                every.wrap.classList.add('le-product-price-every');
                const set = button('le-chip-btn', `Set every ${group} to this`);
                set.addEventListener('click', () => {
                    for (const combination of mine) draft.prices[combination] = { ...(draft.prices[combination] ?? { sku: '' }), price: every.value() };
                    drawPrices();
                });
                head.append(every.wrap, set);
                pricesPart.append(head);
            }
            const tbody = el('tbody');
            for (const combination of mine) {
                const tr = el('tr', 'le-product-price-row');
                tr.dataset.choice = combination;
                tr.append(el('th', null, group === null ? combination : combination.slice(group.length + join.length)));
                const cost = money(draft.prices[combination]?.price ?? '', (value) => { draft.prices[combination] = { ...(draft.prices[combination] ?? { sku: '' }), price: value }; }, { placeholder: draft.price, label: `Price of ${combination}` });
                const code = text(draft.prices[combination]?.sku ?? '', (value) => { draft.prices[combination] = { price: draft.prices[combination]?.price ?? '', sku: value }; }, { placeholder: 'SKU', label: `SKU of ${combination}` });
                const a = el('td');
                a.append(cost.wrap);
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
        box.append(el('legend', 'le-label', 'Categories'));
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
    // not offered for a product with no card to show there (a kitchen's extra), unless it is already on it
    if (featured?.key && (!Array.isArray(featured.can) || featured.can.includes(product.id) || onHome)) {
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
    const saveButton = button('le-btn le-product-save', `Save ${thing}`);
    const saveNow = async () => {
        // every size named and priced: a size with no price would sell at another's
        const unpriced = sizesPart.hidden ? null : sizes.find((size) => size.name.trim() && !readsAsAPrice(size.price.trim()));
        const unnamed = sizesPart.hidden ? null : sizes.find((size) => !size.name.trim() && size.price.trim());
        const answer = unpriced ? { error: `Give ${unpriced.name.trim()} a price, like ₦5,000.` }
            : unnamed ? { error: 'Give each size a name, like 1L.' }
            // the card's own parts (an extra with no price), said before anything is saved
            : more?.check?.() ? { error: more.check() }
            : madeFrom?.check() ? { error: madeFrom.check() }
            : productToSave(madeFrom ? { ...draft, parts: madeFrom.partsNow() } : draft, { join, limits, thing });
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
            if (onCard && madeFrom) onCard.setLines(madeFrom.linesNow());
            if (more?.save) await more.save();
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
        const gone = button('le-btn-danger le-product-delete', `Delete ${thing}`);
        gone.addEventListener('click', async () => {
            const name = draft.name || start.name || `this ${thing}`;
            const yes = ask
                ? await ask({ title: `Delete ${name}?`, subtitle: card ? 'Its card leaves your website. Undo brings it back.' : 'It leaves your shop: its page, its cards and every category. Undo brings it back.', yes: `Delete ${thing}`, no: 'Keep it', danger: true })
                : (doc.defaultView ?? window).confirm(`Delete ${name}? It leaves your shop: its page, its cards and every category.`);
            if (!yes) return;
            try {
                await remove();
            } catch (error) {
                notify(error?.message ?? 'It could not be deleted. Try again.');
            }
        });
        foot.append(gone);
    }

    // Made from (Shopify Bundles' components; STANDARDS SH-28): the shop's other products it holds, each with how many,
    // and what they cost bought separately (made-from.js). Where its card says what is in it (a package's "What's in
    // it", data-kit-made-from), it is that list, in the card's Details: products and typed lines in one list.
    const others = shopProducts.filter((one) => one.id && one.id !== product.id && one.name);
    const madePart = section('Made from', '', 'parts');
    madePart.querySelector('.le-hint')?.remove();
    const onCard = more?.madeFrom ?? null;
    madeFrom = (others.length || onCard) ? renderMadeFrom({
        label: onCard?.label ?? 'Made from',
        products: others,
        parts: draft.parts ?? [],
        lines: onCard ? onCard.lines : null,
        thing: partThing,
        most: onCard?.most ?? null,
        priceNow: () => draft.price ?? '',
        doc,
    }) : null;
    if (madeFrom && onCard) onCard.slot.replaceWith(madeFrom.field);
    else if (madeFrom) {
        madeFrom.field.querySelector('.le-label')?.remove();
        madePart.append(madeFrom.field);
    }
    madePart.hidden = !madeFrom || Boolean(onCard);

    // a card is shown where it is listed: no collection or home page of the shop's lists it
    wherePart.hidden = Boolean(card);
    // its details (cloth, a size chart, care): a product with a page of its own; one sold by its card alone has none
    const detailsPart = Array.isArray(draft.details) ? renderDetails({ draft, ui: { el, button, field, text, section, doc }, thing }).part : null;
    /*
     * Its theme's own fields (Shopify's metafields; a clothes shop's cloth and how it is cut), as the theme declares them
     * (data-kit-fields): one of its choices each, or words where it has none. Its cards, filters and fit finder read them.
     */
    const offered = Array.isArray(product.fields) ? product.fields.filter((one) => one?.field) : [];
    let aboutPart = null;
    if (draft.fields && offered.length) {
        aboutPart = section('About it', `What its shop’s filters and pages read about this ${thing}.`, 'about');
        for (const one of offered) {
            let control;
            if (one.choices?.length) {
                control = el('select', 'le-input le-product-field');
                const none = el('option', '', 'Not set');
                none.value = '';
                control.append(none, ...one.choices.map((choice) => { const option = el('option', '', choice.label || choice.value); option.value = choice.value; return option; }));
                const now = draft.fields[one.field] ?? '';
                // a value the theme does not list (another theme's) is kept and shown as it is
                if (now && !one.choices.some((choice) => choice.value === now)) { const kept = el('option', '', now); kept.value = now; control.append(kept); }
                control.value = now;
                control.addEventListener('change', () => { if (control.value) draft.fields[one.field] = control.value; else delete draft.fields[one.field]; });
            } else {
                control = text(draft.fields[one.field] ?? '', (value) => { if (value.trim()) draft.fields[one.field] = value; else delete draft.fields[one.field]; });
                control.maxLength = 80;
            }
            aboutPart.append(field(one.label || one.field, control));
        }
    }
    form.append(said, media, wordsPart, ...(more?.part ? [more.part] : []), madePart, sizesPart, optionsPart, ...(detailsPart ? [detailsPart] : []), ...(aboutPart ? [aboutPart] : []), wherePart, foot);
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
    box.append(el('p', 'le-hint', 'Press a product to change its photos, name, price, options and categories.'));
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
