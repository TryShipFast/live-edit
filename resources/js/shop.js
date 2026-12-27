/**
 * The Shop tab: running a shop, in the order a shop owner sets one up.
 *
 *   1. Your products: Edit products (every product in one grid: products.js, live-edit.js editProducts), each one
 *      with Edit (its page), the owner's own with Remove, and Add a product (its SKU checked like an import's). A
 *      download also has the file buyers get once they pay (`attachFile`).
 *   2. Collections: each one with Choose products (which products it shows), Copy and Open, then + New collection.
 *      (A shop's categories and its collections are one thing: pages that show some of its products.)
 *   Catalogue layout: the template's layouts as drawings (filters on top, at the side; more on paid plans).
 *   Currency: what every price is shown and charged in, Naira by default.
 *   3. Delivery: every delivery choice with the name and price customers see, both the owner's, whether customers
 *      can pay when it arrives (`payOnDelivery`), and the free-delivery threshold.
 *   4. How customers pay: the checkout's ways, and the WhatsApp number orders go to.
 *   5. Offers: the code on offer and its discount, then the shop's discount codes (`offers`).
 *   6. Gift cards: the amounts a gift card is sold for (`giftCards`), where the shop sells them.
 *
 * Owner, 2 Nov 2026: "this is a total confusing, are they editing product, add new category or removing
 * products from categories"; "it need to be explicit and correct so that it's easy to manage the shop by a
 * novice". So every button says what it does to what ("Edit", "Remove", "Choose products"), every part says
 * what it is for in one line, and every example is in naira.
 *
 * A shop's facts are words on its pages: the delivery prices in the bag and checkout, the threshold in the
 * footer, the WhatsApp number behind the checkout's second button. The host gathers them (window.liveEditShop)
 * with the key each is saved under, so this edits the same content the page shows.
 *
 * config = {
 *   products: [{ id, name, href, download?, file? }],  // the design's products, each with its page in the editor; a
 *             // download (`download: true`) with the file buyers get after paying (`file: { name, size }` or null)
 *   downloads: { attach, start, finish, token, room, accept },   // where a download's file goes (the host's: straight
 *             // to its storage by start and finish, else attach), the room the plan leaves, the kinds it takes
 *   checkout: { href, modes: [{ id, label, needs: [..], setUp, ready, setUpSays, setUpOpen, readySays }] },
 *   currency: { key, value, options: [{ value, label }] },   // what the shop sells in (naira by default)
 *   layouts:  { key, value, paid?, options: [{ id, label, hint, plan: 'all' | 'paid' }] },  // the catalogue's layouts
 *   pageSize: { key, value, options: [8, 12, ..] },     // products a shop page shows before Show more products
 *   delivery: { listKey, ids, max, copyOf, source: { nameKeys, priceKeys }, choices: [{ id, standard, name, nameKeys, price, priceKeys }] },
 *             // delivery choices the owner adds and removes, where the checkout's choices are a list
 *   payOnDelivery: { key, ways: [..] },   // the delivery choices (by `way`) customers can pay for when it arrives
 *   offers:   { key, list: [{ code, kind, value, ends, limit, on, first? }], used: { CODE: n }, kinds: [{ value, label }] },
 *   giftCards: { href, listKey, ids, max, copyOf, source: { priceKeys }, amounts: [{ id, price, priceKeys }] },
 *             // the gift card amounts, a list the owner adds to and takes from, as the delivery choices are
 *   fields:   [{ keys: [..], label, kind: 'rate' | 'text' | 'whatsapp', value, name?, nameKeys? }],
 *             // 'Booking deposit' (data-kit-deposit) is shown in How customers pay
 *             // a term written on several pages (the bag's delivery price and the checkout's) is one field
 *             // saved to every copy; a delivery choice's name (`name`, saved under `nameKeys`) is the words
 *             // the checkout shows beside its price
 * }
 * catalogue = window.liveEditPages.catalogue: the owner's own products ({ key, items, drawn, likes }), where
 * the shop can hold them. Adding and removing one is the same write Import products makes (catalogue.js).
 */
import { readRows } from './catalogue.js';
import { whatANewOneIs, withArticle } from './collections-here.js';
import { amountOf } from './sale.js';
import { uploadWidget } from './upload.js';

/**
 * A download's file sent to the host that keeps it (window.liveEditShop.downloads), the one way both the Shop tab and
 * Ask AI attach one. Straight to the host's private storage, however big (the conventional presigned upload: `start`
 * gives an upload address, the browser PUTs the file there, `finish` says it arrived), so a file of gigabytes never
 * passes through the host's server. Its size is held only to the room the website's plan leaves, which the host says
 * in its own words; any refusal (the room, the kind of file) is passed on as the host words it. A host with no upload
 * address, or one that gives none for its storage (`direct: false`), takes the file in the request instead (`attach`).
 * `progress(0..1)` follows the upload. Answers the file as the host keeps it ({ name, size }).
 */
export const attachADownload = async (product, file, shop = window.liveEditShop, progress = () => {}) => {
    const downloads = shop?.downloads;
    if (!downloads?.attach && !downloads?.start) throw new Error('This website does not sell downloads.');
    const headers = { Accept: 'application/json', 'X-CSRF-TOKEN': downloads.token ?? '', 'X-Requested-With': 'XMLHttpRequest' };
    const answered = async (response) => {
        const answer = await response.json().catch(() => ({}));
        if (!response.ok || !answer.ok) {
            const refused = new Error(answer.error || (response.status === 413 ? 'That file did not arrive. Please try again.' : 'That did not upload. Please try again.'));
            // The website's storage is full: the editor says so with Get more storage, as every upload does (storageIsFull).
            if (answer.storage) {
                refused.storage = true;
                refused.upgrade = typeof answer.upgrade === 'string' ? answer.upgrade : null;
                window.dispatchEvent(new CustomEvent('live-edit:storage-full', { detail: { message: refused.message, upgrade: refused.upgrade } }));
            }
            throw refused;
        }
        return answer;
    };
    const post = async (url, body) => answered(await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));

    // Said before anything is sent, from what the browser knows: a kind the host does not take, or bigger than the most
    // one file may be (the host's `accept` and `mostBytes`). The host checks both again when it arrives.
    const kinds = String(downloads.accept ?? '').split(',').map((kind) => kind.trim().toLowerCase()).filter(Boolean);
    const ending = `.${String(file?.name ?? '').split('.').pop().toLowerCase()}`;
    if (kinds.length && !kinds.includes(ending)) throw new Error('That kind of file cannot be added. Use a picture, a video, or a document such as a PDF.');
    const video = (downloads.video ?? []).map((kind) => String(kind).toLowerCase()).includes(ending);
    if (video && Number(downloads.videoMostBytes) > 0 && file.size > Number(downloads.videoMostBytes)) {
        throw new Error(`That video is bigger than ${downloads.videoMost ?? '200 MB'}, the most a video can be. Put it on YouTube or Vimeo, then add it with + Add a section › Video and paste its link.`);
    }
    if (Number(downloads.mostBytes) > 0 && file.size > Number(downloads.mostBytes)) {
        throw new Error(`That file is bigger than ${downloads.most ?? '500 MB'}, the most one file can be. Make it smaller, or split it into parts and sell them as two products.`);
    }

    let kept = null;
    const started = downloads.start ? await post(downloads.start, { product: product.id, name: file.name, size: file.size, type: file.type || '' }) : { direct: false };
    if (started.upload?.url) {
        await new Promise((resolve, reject) => {
            const put = new XMLHttpRequest();
            put.open('PUT', started.upload.url);
            for (const [name, value] of Object.entries(started.upload.headers ?? {})) {
                if (String(name).toLowerCase() !== 'host') put.setRequestHeader(name, Array.isArray(value) ? value.join(', ') : String(value));
            }
            put.upload.onprogress = (event) => { if (event.lengthComputable) progress(event.loaded / event.total); };
            put.onload = () => (put.status >= 200 && put.status < 300 ? resolve() : reject(new Error('That did not upload. Please try again.')));
            put.onerror = () => reject(new Error('That did not upload. Check your connection and try again.'));
            put.send(file);
        });
        kept = (await post(downloads.finish, { upload: started.upload.id })).file;
    } else {
        const body = new FormData();
        body.append('product', product.id);
        body.append('file', file);
        kept = (await answered(await fetch(downloads.attach, { method: 'POST', credentials: 'same-origin', headers, body }))).file;
    }
    // the Shop tab's products list shows it from now on
    const listed = (shop.products ?? []).find((one) => one.id === product.id);
    if (listed) listed.file = kept;

    return kept;
};

/** What the Shop tab and Ask AI both say once a download's file is attached. */
export const downloadAttachedWords = (name, file) => `${name}: buyers now download ${file.name} after they pay.`;

/** The number in a WhatsApp link, as digits ("https://wa.me/447700900123?text=Hi" gives "447700900123"). */
export const whatsappNumber = (href) => (String(href ?? '').match(/wa\.me\/(\d+)/) ?? String(href ?? '').match(/phone=(\d+)/) ?? [])[1] ?? '';

/** The same link with another number, keeping anything after it (the message it starts with). */
export const withWhatsappNumber = (href, typed) => {
    const digits = String(typed ?? '').replace(/\D+/g, '');
    const was = String(href ?? '');
    if (/wa\.me\/\d+/.test(was)) return was.replace(/wa\.me\/\d+/, `wa.me/${digits}`);
    if (/phone=\d+/.test(was)) return was.replace(/phone=\d+/, `phone=${digits}`);

    return `https://wa.me/${digits}`;
};

/** The broadest product collection: all products in Shop, before its nested collections. */
export const mainShopCollection = (categories) => {
    const available = categories.filter((category) => category.productsKey && Array.isArray(category.has));
    const main = available.find((category) => category.id === 'shop');
    if (main) return main;
    const roots = available.filter((category) => !available.some((other) => other !== category
        && String(category.id).startsWith(`${other.id}/`)));

    return roots.sort((a, b) => (b.products ?? b.has.length) - (a.products ?? a.has.length))[0] ?? null;
};

/**
 * An example amount for a placeholder or a hint, always in naira: ShipFast starts in Nigeria, and a template's
 * sample prices (pounds, dollars) are never the example a novice copies (owner, 2 Nov 2026: "any default currency
 * should be Naira"; "remove pounds symbol from the placeholders").
 */
/** Set when Add a product goes to the page of the shop's cards: the form opens there. */
export const ADD_CARD_OPEN = 'le-shop-add-card-open';
/** Set when Add a product adds to a collection on another page: { name, price, line, group, where }, added there. */
export const ADD_CARD_THERE = 'le-shop-add-card-there';

/**
 * The JSON object that starts at `from` in a script's text (`window.liveEditShop={...};`), or null: its braces counted
 * outside its strings, so a brace in a product's name does not end it early.
 */
export const jsonObjectAt = (text, from) => {
    if (text[from] !== '{') return null;
    let depth = 0;
    let quoted = false;
    for (let at = from; at < text.length; at += 1) {
        const char = text[at];
        if (quoted) {
            if (char === '\\') at += 1;
            else if (char === '"') quoted = false;
            continue;
        }
        if (char === '"') quoted = true;
        else if (char === '{') depth += 1;
        else if (char === '}' && (depth -= 1) === 0) return text.slice(from, at + 1);
    }

    return null;
};

const nairaExample = (naira) => `₦${naira.toLocaleString('en-NG')}`;

/**
 * A price typed as a bare figure ("10") written the way the shop's own prices are ("CA$14.00" makes it "CA$10.00"),
 * so a new product never shows a number with no currency (owner, 15 Dec 2026: "the price says 10 like a number no
 * currency added like CAD 10"). A price already written with a sign or words is the owner's and kept as typed.
 */
export const priceLike = (typed, sample) => {
    const said = String(typed ?? '').trim();
    if (!/^\d[\d,]*(\.\d+)?$/.test(said)) return said;
    const shape = String(sample ?? '').trim().match(/^(.*?)(\d[\d,]*)(?:\.(\d+))?(.*)$/);
    if (!shape) return said;
    const sign = shape[1].trim().split(/\s+/).pop() ?? '';
    const after = /^\s*([A-Z]{3}|[^\w\s]{1,3})$/.test(shape[4]) ? shape[4] : '';
    if (!sign && !after) return said;
    const amount = Number(said.replace(/,/g, ''));
    if (!Number.isFinite(amount)) return said;
    const decimals = shape[3]?.length ?? 0;
    const figure = amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: Math.max(decimals, 2) });
    const spaced = /\s$/.test(shape[1]) ? ' ' : '';

    return `${sign}${sign ? spaced : ''}${figure}${after}`;
};

/**
 * One of the shop's own prices, to write examples and bare figures like it: a product's, a delivery choice's or the
 * free-delivery figure on the page, else the currency the shop is set to sell in.
 */
export const shopPriceSample = (doc = document, config = null) => {
    // the sign the shop's prices are written with, which is its currency (the host's TheShopsCurrency puts the
    // chosen one on every price; "A shop with no choice keeps the sign its prices are written with")
    const said = [...doc.querySelectorAll('main [data-kit-price], [data-kit-rate], [data-kit-free-over]')]
        .map((node) => node.textContent.trim()).find((words) => /\d/.test(words));
    if (said) return said;
    // the delivery prices the Shop tab edits, written on pages other than this one
    const priced = [...(config?.fields ?? []).map((field) => field?.value), ...(config?.delivery?.choices ?? []).map((choice) => choice?.price)]
        .map((words) => String(words ?? '').trim()).find((words) => /\d/.test(words) && /[^\d\s.,]/.test(words));
    if (priced) return priced;

    // no price anywhere yet: the currency the host says the shop sells in (naira by default)
    const signs = { NGN: '₦1,000', CAD: 'CA$10.00', USD: '$10.00', GBP: '£10.00', EUR: '€10.00', GHS: 'GH₵10.00', KES: 'KSh 1,000', ZAR: 'R10.00' };

    return signs[String(config?.currency?.value ?? '').toUpperCase()] ?? '';
};

/** Free delivery, the code and its discount are terms; any other priced term is a delivery choice. */
const kindOf = (field) => {
    if (field.kind === 'whatsapp' || field.kind === 'rate') return field.kind;
    if (field.label === 'Free delivery over') return 'free';
    if (field.label === 'Promo code' || field.label === 'Promo discount') return 'offer';
    if (field.label === 'Booking deposit') return 'deposit';

    return 'rate';
};

/*
 * `categories` (window.liveEditPages.categories, from the host) and `newCategory(from)` give the tab its
 * Categories: each one opens its page, Copy copies it, and New category makes one (pages.js
 * renderNewCategory). Without them the tab has no Categories part.
 */
export const renderShopPanel = ({
    container, config, save, done, notify = () => {}, doc = document,
    categories = [], rows = [], newCategory = null, renameCategory = null, deleteCategory = null, startEmpty = null, deleteListed = null, categoryProducts = null, importProducts = null, undoImport = null,
    catalogue = null, upload = null, taken = [], flashSale = null, ask = null, products = null, knownSkus = async () => [],
    attachFile = null, productAdded = null, openProduct = null, addCard = null, addsCardsAnywhere = false, cardGroups = () => [], cardGroupsEverywhere = null,
    groupCollections = () => [], groupCollectionActions = null, keptCollections = () => [], keptSections = () => [], groupCollectionsReading = () => false,
}) => {
    /*
     * Examples in the shop's own currency (owner, 15 Dec 2026, on Ann's Kitchen: "“Lagos, 1 to 2 days” ₦3,000 ...
     * wrong illustration on a CAD shop"). A naira shop, or one with no price yet, reads naira and Lagos as before; any
     * other is shown its own sign and a figure of its scale (₦3,000 is CA$3.00), and a place no one has to look up.
     */
    const shopSample = shopPriceSample(doc, config);
    const inNaira = !shopSample || /₦|NGN/.test(shopSample);
    const example = (naira) => (inNaira ? nairaExample(naira) : priceLike(String(naira / 1000), shopSample));
    const place = inNaira ? 'Lagos' : 'In town';
    // the Add a product form, opened from a collection with that collection chosen (set where the form is drawn)
    let openAddCard = null;
    /*
     * Every form closes (owner, 16 Dec 2026: "everry form must have a way to close it"; "add product, i changed my mind,
     * cancel should close it"): Cancel beside its button hides it, as pressing its + button again does; what was typed
     * stays for next time. The button that opened it says so (form.opener).
     */
    const cancelBeside = (form, go) => {
        const row = el('div', 'le-shop-form-actions');
        const cancel = button('le-link-btn le-shop-form-cancel', 'Cancel');
        cancel.addEventListener('click', () => {
            form.hidden = true;
            form.opener?.setAttribute('aria-expanded', 'false');
            form.opener?.focus?.();
        });
        go.replaceWith(row);
        row.append(go, cancel);
    };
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
    /*
     * An action said by its icon, its name on hover and for screen readers: a pencil to rename, a red bin to delete
     * (owner, 9 Dec 2026: "delete should be red icon and rename pencil"; Delete as a word wrapped out of sight).
     */
    const ICON_PATHS = {
        pencil: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'],
        bin: ['M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6', 'M10 11v6', 'M14 11v6'],
    };
    const iconButton = (className, icon, label, node = button(`le-icon-btn ${className}`, undefined, label)) => {
        node.title = label;
        const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
        for (const [name, value] of Object.entries({ viewBox: '0 0 24 24', width: '18', height: '18', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(name, value);
        for (const d of ICON_PATHS[icon]) {
            const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            svg.append(path);
        }
        node.append(svg);
        return node;
    };
    const section = (title, hint, name) => {
        const box = el('section', 'le-shop-section');
        if (name) box.dataset.shopPart = name;
        box.append(el('h3', 'le-shop-heading', title));
        if (hint) box.append(el('p', 'le-hint', hint));
        return box;
    };
    /*
     * A sectioned tab shows one section at a time, chosen from a row of chips at its top (owner, 16 Dec 2026, choosing
     * the drawer drawn as Menu, Packages, Extras and Promos; the Go Live dashboard's "one item at a time let the user
     * click what they want next"): each section of collections, then Promos (sale and stock, offers) and Shop settings
     * (products, layout, currency, delivery, payment). Start afresh stays above them. The one last open comes back open.
     */
    const SHOWN_KEY = 'le-shop-section-shown';
    const showOneSectionAtATime = (all, saveRow) => {
        const ofSections = all.filter((part) => part.dataset.shopSection);
        const promos = all.filter((part) => ['flash-sale', 'offers'].includes(part.dataset.shopPart));
        const settings = all.filter((part) => !ofSections.includes(part) && !promos.includes(part) && part.dataset.shopPart !== 'afresh');
        const chips = [
            ...ofSections.map((part) => ({ name: part.dataset.shopSection, parts: [part] })),
            ...(promos.length ? [{ name: 'Promos', parts: promos }] : []),
            ...(settings.length ? [{ name: 'Shop settings', parts: settings }] : []),
        ];
        if (chips.length < 2) return;
        const row = el('div', 'le-shop-chips');
        row.setAttribute('role', 'tablist');
        row.setAttribute('aria-label', 'Parts of your shop');
        const win = doc.defaultView ?? window;
        let wanted = '';
        try { wanted = win.sessionStorage.getItem(SHOWN_KEY) ?? ''; } catch { wanted = ''; }
        const show = (chip) => {
            for (const one of chips) {
                const on = one === chip;
                one.button.classList.toggle('is-on', on);
                one.button.setAttribute('aria-selected', String(on));
                one.button.tabIndex = on ? 0 : -1;
                for (const part of one.parts) {
                    part.hidden = !on;
                    part.dataset.shopIn = one.name;
                }
            }
            // Save shop details only where there is a field it saves
            // (a field drawn as a group, the layouts or the discount codes, says where it is with `at`)
            saveRow.hidden = !chip.parts.some((part) => inputs.some(({ input: box, at }) => {
                const node = at ?? box;

                return Boolean(node?.nodeType) && part.contains(node);
            }));
            try { win.sessionStorage.setItem(SHOWN_KEY, chip.name); } catch { /* a convenience */ }
        };
        for (const chip of chips) {
            chip.button = button('le-shop-chip', chip.name);
            chip.button.setAttribute('role', 'tab');
            chip.button.dataset.shopChip = chip.name;
            chip.button.addEventListener('click', () => show(chip));
            // as tabs are moved through everywhere: the arrow keys, Home and End, the chosen one alone in the Tab order
            chip.button.addEventListener('keydown', (event) => {
                const at = chips.indexOf(chip);
                const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: chips.length - 1 }[event.key];
                if (to === undefined) return;
                event.preventDefault();
                const next = chips[(to + chips.length) % chips.length];
                show(next);
                next.button.focus();
            });
            row.append(chip.button);
        }
        const afresh = all.find((part) => part.dataset.shopPart === 'afresh');
        if (afresh) afresh.after(row);
        else container.prepend(row);
        show(chips.find((chip) => chip.name === wanted) ?? chips[0]);
    };
    const fields = (config?.fields ?? []).map((f) => ({ ...f, part: kindOf(f) }));
    const inputs = [];
    const input = (spec, { label, value, keys, kind = spec.kind, placeholder, hint }) => {
        const wrap = el('div', 'le-field');
        const tag = el('label', 'le-label', label);
        const box = el('input', 'le-input');
        box.id = `le-shop-${inputs.length}`;
        tag.htmlFor = box.id;
        if (kind === 'whatsapp') {
            box.type = 'tel';
            box.inputMode = 'tel';
            box.autocomplete = 'tel';
            box.placeholder = 'Country code and number, digits only: 2348031234567';
            box.value = whatsappNumber(value);
        } else {
            box.type = 'text';
            box.value = value ?? '';
            if (placeholder) box.placeholder = placeholder;
        }
        // Where each is saved, so pressing that term on the page finds its field here (live-edit.js, SHOP_TERMS).
        box.dataset.shopKeys = (keys ?? []).join(' ');
        inputs.push({ spec: { ...spec, keys, kind, value }, input: box, start: box.value });
        wrap.append(tag, box);
        if (hint) wrap.append(el('p', 'le-hint', hint));
        return wrap;
    };

    container.replaceChildren();
    const parts = [];

    /*
     * Start afresh, first in the tab while the design's samples are there (owner, 15 Dec 2026: "give them a link to
     * start afresh and that removes sample data"; "sample data are for the template"; "not for owners to edit"; earlier,
     * 9 Dec 2026: "sample product are just for templates", "starting afresh ... from ground up"). The samples show the
     * design; an owner selling their own starts from none, so the way out of them is the first thing they see, not a
     * button under the products. A shop of cards in lists (Ann's Kitchen's dishes) has every card taken out too.
     */
    const samples = (config?.products ?? []).filter((product) => !product.copy && (product.href || product.places?.length));
    const sampleCode = (config?.fields ?? []).some((field) => field.label === 'Promo code' && field.lineKeys?.length);
    if (startEmpty && (samples.length || categories.some((category) => !category.made) || sampleCode)) {
        const fresh = el('section', 'le-shop-section le-shop-afresh');
        fresh.dataset.shopPart = 'afresh';
        fresh.append(el('p', 'le-shop-afresh-say', 'These products and categories are samples that show the design. Swap them for your own.'));
        const go = button('le-btn le-wide le-shop-start-empty', 'Start afresh');
        go.addEventListener('click', () => startEmpty());
        fresh.append(go, el('p', 'le-hint', 'Clears all the samples so you can add your own. Anything you added stays.'));
        parts.push(fresh);
    }

    // 1. Your products.
    const designed = config?.products ?? [];
    const own = catalogue?.items ?? [];
    const drawn = new Map((catalogue?.drawn ?? []).map((d) => [d.id, d.href]));
    // a shop of cards emptied has no products and still its groups to add the first to (TheShopTheyRun `lists`)
    if (designed.length || own.length || catalogue || importProducts || Object.keys(config?.lists ?? {}).length) {
        const total = designed.length + own.length;
        const part = section(`Your products (${total})`, openProduct
            ? 'What your shop sells. Press the pencil to change a product, or the bin to delete it.'
            : 'What your shop sells. Press Edit to open a product\u2019s page, then click its name, price or photos to change them.', 'products');
        // the grid reads one product per page: a product sold as a card on a shared page (`shown`) is edited there
        if (products && (designed.some((product) => product.href || (openProduct && product.shown)) || own.length)) {
            const grid = button('le-btn le-wide le-shop-products-grid', 'Edit products');
            grid.addEventListener('click', () => products());
            part.append(grid, el('p', 'le-hint', openProduct
                ? 'Every product with its photo and price: press one to change it.'
                : 'Every product and size in one grid: price, SKU, categories, featured and stock.'));
        }
        const ul = el('ul', 'le-shop-list le-shop-products');
        const row = (name, href, extra = [], id = null) => {
            const li = el('li', 'le-shop-row le-shop-product');
            li.append(el('span', 'le-shop-name', name));
            // its form (shops step 3): every part of a product in one place; a gift card is still edited on its page
            if (openProduct && id) {
                const edit = iconButton('le-shop-edit', 'pencil', `Edit ${name}`);
                edit.addEventListener('click', () => openProduct(id));
                li.append(edit);
            } else if (href) {
                const link = el('a', 'le-icon-btn le-shop-edit');
                link.href = href;
                link.setAttribute('aria-label', `Edit ${name}`);
                li.append(iconButton('', 'pencil', `Edit ${name}`, link));
            }
            // the pencil and the bin together at the end of the row; a note under it
            const notes = extra.filter((one) => one.tagName === 'P');
            li.append(...extra.filter((one) => one.tagName !== 'P'), ...notes);
            ul.append(li);
        };
        // a product of the design's (a sample, a gift card) is deleted here too, as its form's Delete product does
        const binFor = (product) => {
            // one with no page of its own (a dish on Ann's Kitchen's menu) is a card on its page: deleted there, where
            // the pencil goes; here it deleted nothing (novice walk, 10 Dec 2026)
            // a product with its own page, or a card the owner added (a copy, taken out of its list)
            if (!deleteListed || !(product.href || product.copy)) return [];
            const bin = iconButton('le-icon-btn--danger le-shop-delete-listed', 'bin', `Delete ${product.name}`);
            bin.addEventListener('click', () => deleteListed(product));
            return [bin];
        };
        /*
         * A menu listed as food ordering sites list it (owner, 15 Dec 2026: "check food ordering sites"): each group of
         * cards under its own heading, in the page's order (Ann's Kitchen: Rice meals, Soups and swallow..., then
         * "Extras, by the portion" with Sides, Swallow, Proteins and Drinks), so an extra is never lost among the dishes.
         * A shop whose products are in no named group lists them as before.
         */
        const grouped = designed.some((product) => product.group);
        let lastSection = null;
        let lastGroup = null;
        // a section, then its groups, then their dishes, each where it first stands on the page (place), or
        // where it first comes in the list when the page did not say
        const placeOf = (product, i) => (Number.isFinite(product.place) ? product.place : 1e9 + i);
        const firstAt = (same) => Math.min(...designed.map((one, i) => (same(one) ? placeOf(one, i) : Infinity)));
        const order = grouped ? [...designed].map((product, i) => ({ product, i })).sort((a, b) => {
            const section = (p) => firstAt((one) => (one.section ?? '') === (p.section ?? ''));
            const group = (p) => firstAt((one) => (one.section ?? '') === (p.section ?? '') && (one.group ?? '') === (p.group ?? ''));
            return section(a.product) - section(b.product) || group(a.product) - group(b.product)
                || placeOf(a.product, a.i) - placeOf(b.product, b.i) || a.i - b.i;
        }).map((one) => one.product) : designed;
        for (const product of order) {
            if (grouped) {
                const sectionName = product.section && product.section !== product.group ? product.section : '';
                if (sectionName && sectionName !== lastSection) ul.append(el('li', 'le-shop-group le-shop-group--section', sectionName));
                if ((product.group ?? '') !== lastGroup) ul.append(el('li', `le-shop-group${sectionName ? ' le-shop-group--inner' : ''}`, product.group || 'Other products'));
                lastSection = sectionName;
                lastGroup = product.group ?? '';
            }
            row(product.name, product.href ?? product.shown, [...(product.download ? [downloadFile(product)] : []), ...binFor(product)], product.id);
        }
        /*
         * A product of the owner's own in no collection is on no shop page: counted here, shown nowhere (a car wash's
         * "Your products (11)" beside a shop page of 7; products added before 0.23.39 went into no collection). Said on
         * the product, with the press that puts it on the shop page; and, for several, one press for all of them.
         */
        const listed = categories.filter((category) => category.productsKey && Array.isArray(category.has));
        const mainShop = mainShopCollection(categories);
        // what the shop page shows is its main collection ("Car care shop"): a product outside it is on no shop page
        const inNone = (product) => listed.length > 0 && !mainShop?.has.includes(product.id);
        const showIn = async (ids) => {
            const has = [...mainShop.has, ...ids.filter((id) => !mainShop.has.includes(id))];
            await save(mainShop.productsKey, JSON.stringify(has));
            mainShop.has.splice(0, mainShop.has.length, ...has);
            done?.(ids.length === 1 ? `It is on your shop page now, in “${mainShop.title}”.` : `${ids.length} products are on your shop page now, in “${mainShop.title}”.`);
        };
        const missing = mainShop ? own.filter(inNone) : [];
        if (missing.length > 1) {
            const note = el('div', 'le-shop-missing');
            note.append(el('p', 'le-hint le-hint--warn', `${missing.length} of your products are not in “${mainShop.title}”, so your shop page does not show them.`));
            const all = button('le-btn-outline le-wide', `Show all ${missing.length} on your shop page`);
            all.addEventListener('click', () => { all.disabled = true; void showIn(missing.map((product) => product.id)).catch((error) => { all.disabled = false; notify(error.message); }); });
            note.append(all);
            part.append(note);
        }
        for (const product of own) {
            const remove = iconButton('le-icon-btn--danger le-shop-remove', 'bin', `Remove ${product.name} from your shop`);
            remove.addEventListener('click', () => removeProduct(product));
            const extra = [remove];
            if (mainShop && inNone(product)) {
                const said = el('p', 'le-hint le-hint--warn le-shop-unlisted', `Not on your shop page: it is not in “${mainShop.title}”.`);
                const show = button('le-link-btn le-shop-show', 'Show it', `Show ${product.name} on your shop page`);
                show.addEventListener('click', () => { show.disabled = true; void showIn([product.id]).catch((error) => { show.disabled = false; notify(error.message); }); });
                extra.unshift(show);
                extra.push(said);
            }
            row(product.name, drawn.get(product.id), extra, product.id);
        }
        if (!total) ul.append(el('li', 'le-hint', 'No products yet.'));
        part.append(ul);

        if (catalogue?.key && (catalogue.likes ?? []).length) {
            const add = button('le-btn-outline le-wide le-shop-add-product', '+ Add a product');
            const form = addProductForm();
            form.hidden = true;
            form.opener = add;
            add.addEventListener('click', () => {
                form.hidden = !form.hidden;
                add.setAttribute('aria-expanded', String(!form.hidden));
                if (!form.hidden) form.querySelector('input')?.focus();
            });
            add.setAttribute('aria-expanded', 'false');
            part.append(add, form);
        } else if (addCard && (designed.length || Object.keys(config?.lists ?? {}).length)) {
            /*
             * A shop whose products are cards with no page of their own (Ann's Kitchen's dishes): a product added is a
             * card like the others, in the group the owner picks (owner, 10 Dec 2026: a novice could only add one by
             * Duplicate, then Give it its own page). Its groups are the page's lists of such cards; elsewhere, Add
             * goes to the page that shows them and opens this form there.
             */
            const add = button('le-btn-outline le-wide le-shop-add-product le-shop-add-card', '+ Add a product');
            const win = doc.defaultView ?? window;
            const isHere = (address) => { try { return new URL(address, win.location.href).pathname.replace(/\/+$/, '') === win.location.pathname.replace(/\/+$/, ''); } catch { return false; } };
            /*
             * A shop of several kinds, each listed on its own page and each with a page of its own (Quillstack's classes
             * on the timetable, its courses, its coaches): the owner picks the kind, and the product is added on the
             * page that lists that kind, a page of its own made like the others (owner, 10 Dec 2026).
             */
            const kinds = [];
            for (const one of designed) {
                if (one.listed && !kinds.some((kind) => kind.where === one.listed)) kinds.push({ where: one.listed, label: one.kind || one.listed });
            }
            if (kinds.length) {
                const form = addCardForm([], kinds);
                form.hidden = true;
                form.opener = add;
                add.setAttribute('aria-expanded', 'false');
                add.addEventListener('click', () => {
                    form.hidden = !form.hidden;
                    add.setAttribute('aria-expanded', String(!form.hidden));
                    if (!form.hidden) form.querySelector('select, input')?.focus();
                });
                part.append(add, form);
                // Asked for on another page: added here, once this page is open.
                let asked = null;
                try {
                    asked = JSON.parse(win.sessionStorage.getItem(ADD_CARD_OPEN) ?? 'null');
                    win.sessionStorage.removeItem(ADD_CARD_OPEN);
                } catch { asked = null; }
                if (asked?.name && asked?.where && isHere(asked.where)) {
                    const kind = kinds.find((one) => one.where === asked.where);
                    void (async () => {
                        try {
                            notify?.(`Adding ${asked.name}…`);
                            await addCard({ name: asked.name, price: asked.price, line: asked.line ?? '', kind: asked.where });
                            done?.(`${asked.name} is added to ${kind?.label ?? 'your shop'}. It has a page of its own: open it from the list to add its details.`);
                        } catch (error) {
                            notify(error.message);
                        }
                    })();
                }
            } else if (cardGroupsEverywhere) {
                /*
                 * A shop is a shop on every page (owner, 15 Dec 2026: "shop shouldn't concern itself with whatever page
                 * they are on"; "shop is shop no matter what page you're on"): rice added on the Packages page was made a
                 * package, as only that page's collections were offered. The form is the same on every page and offers
                 * every collection of the shop, each under the page it is on; one on another page is added there.
                 */
                // never a list that copies products set up on another page (a kitchen's home page packages, drawn from Packages):
                // the home page's packages were the first collection offered there, before the other pages were read, and
                // rice pressed in fast went in as a package (owner, 16 Dec 2026: "it still find a way to internal redirect
                // and create it as a package")
                const form = addCardForm(cardGroups().filter((one) => !one.mirrors).map((one) => ({ ...one, where: null })), [], { everywhere: true });
                form.hidden = true;
                form.opener = add;
                add.setAttribute('aria-expanded', 'false');
                const open = () => {
                    form.hidden = false;
                    add.setAttribute('aria-expanded', 'true');
                    form.querySelector('input')?.focus();
                };
                form.chooseGroup(null);
                add.addEventListener('click', () => {
                    if (form.hidden) { form.chooseGroup(null); open(); }
                    else { form.hidden = true; add.setAttribute('aria-expanded', 'false'); }
                });
                part.append(add, form);
                openAddCard = (key, at = null) => {
                    if (at) at.append(form);
                    open();
                    form.chooseGroup(key);
                    form.scrollIntoView?.({ block: 'center' });
                };
                void form.groupsLoaded(cardGroupsEverywhere);
                // sent here by Add a product on another page: added to its collection on this page, once
                let asked = null;
                try {
                    asked = JSON.parse(win.sessionStorage.getItem(ADD_CARD_THERE) ?? 'null');
                    win.sessionStorage.removeItem(ADD_CARD_THERE);
                    if (win.sessionStorage.getItem(ADD_CARD_OPEN) === '1') {
                        win.sessionStorage.removeItem(ADD_CARD_OPEN);
                        open();
                    }
                } catch { asked = null; }
                if (asked?.name && asked?.group && (!asked.where || isHere(asked.where))) {
                    void (async () => {
                        try {
                            notify?.(`Adding ${asked.name}…`);
                            await addCard({ name: asked.name, price: asked.price, line: asked.line ?? '', group: asked.group });
                            done?.(`${asked.name} is added to ${asked.label || 'your shop'}.`);
                        } catch (error) {
                            notify(error.message);
                        }
                    })();
                }
            } else {
            // the page that shows most of the shop's products (Ann's Kitchen's Menu, not the home page's promos)
            const counted = new Map();
            // only where a card can be added like the others: one in a list (a clinic's lone gift voucher is in none)
            for (const one of designed) if (one.shown && one.inAList !== false) counted.set(one.shown, (counted.get(one.shown) ?? 0) + 1);
            // a shop emptied of its cards: the page its groups are on (TheShopTheyRun `lists`), where the first is added
            if (!counted.size) for (const one of Object.values(config?.lists ?? {})) if (one?.shown) counted.set(one.shown, (counted.get(one.shown) ?? 0) + 1);
            let where = [...counted.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
            // this page, or any page whose groups take products (a kitchen's packages page as well as its menu)
            const samePage = (at) => { try { return new URL(at, win.location.href).pathname === win.location.pathname; } catch { return true; } };
            let here = !where || samePage(where) || [...counted.keys()].some(samePage)
                || Object.values(config?.lists ?? {}).some((one) => one?.shown && samePage(one.shown));
            // never a list copying products set up on another page (a kitchen's home page packages): added where they are set up
            const groups = here ? cardGroups().filter((one) => !one.mirrors) : [];
            const form = groups.length ? addCardForm(groups) : null;
            /*
             * No list here to add to, but another page has one (a kitchen's home page, its menu emptied: the owner saw
             * "This design sells only the products above" on an empty shop, owner 15 Dec 2026: "no form, nothing"):
             * the button takes them there, with the form open, as it does from a page that shows no products.
             */
            let sentHere = false; // sent here by Add a product on another page: never sent back again
            try { sentHere = (doc.defaultView ?? window).sessionStorage.getItem(ADD_CARD_OPEN) === '1'; } catch { /* not sent */ }
            const elsewhere = !form && here && !sentHere ? [...counted.entries(), ...Object.values(config?.lists ?? {}).map((one) => [one?.shown, 0])]
                .filter(([at]) => at && !samePage(at)).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null : null;
            if (elsewhere) { where = elsewhere; here = false; }
            /*
             * Nowhere to add one: no page shows the shop's cards, or this is that page and it has no list of them (a
             * clinic's one gift voucher, a blog's e-book on a page of its own). The button went to a page that offered
             * nothing, or said "Open the page that shows your products" on it (novice walk, 10 Dec 2026: Dermis, Maren,
             * The Blogger).
             */
            if (!form && (!where || here)) {
                try { (doc.defaultView ?? window).sessionStorage.removeItem(ADD_CARD_OPEN); } catch { /* nothing asked */ }
                part.append(el('p', 'le-hint le-shop-no-add', 'This design sells only the products above, with no list to add another to. Press a product to change its name, price or photos.'));
            } else {
            if (form) { form.hidden = true; form.opener = add; }
            add.setAttribute('aria-expanded', 'false');
            add.addEventListener('click', () => {
                if (!form) {
                    if (!where) return notify('Open the page that shows your products, then press Add a product again.');
                    try {
                        (doc.defaultView ?? window).sessionStorage.setItem('le-open-tab', 'Shop');
                        (doc.defaultView ?? window).sessionStorage.setItem(ADD_CARD_OPEN, '1');
                    } catch { /* the form opens with one more press */ }
                    (doc.defaultView ?? window).location.assign(where);

                    return;
                }
                form.hidden = !form.hidden;
                add.setAttribute('aria-expanded', String(!form.hidden));
                if (!form.hidden) form.querySelector('input')?.focus();
            });
            part.append(add, ...(form ? [form] : []));
            if (form) {
                openAddCard = (key, at = null) => {
                    if (at) at.append(form);
                    form.hidden = false;
                    add.setAttribute('aria-expanded', 'true');
                    const choice = form.querySelector('select.le-shop-card-group');
                    if (choice && key && [...choice.options].some((option) => option.value === key && !option.disabled)) choice.value = key;
                    form.scrollIntoView?.({ block: 'center' });
                    form.querySelector('input')?.focus();
                };
                let asked = false;
                try {
                    asked = (doc.defaultView ?? window).sessionStorage.getItem(ADD_CARD_OPEN) === '1';
                    (doc.defaultView ?? window).sessionStorage.removeItem(ADD_CARD_OPEN);
                } catch { /* not asked */ }
                if (asked) {
                    form.hidden = false;
                    add.setAttribute('aria-expanded', 'true');
                }
            }
            }
            }
        } else if (designed.length) {
            part.append(el('p', 'le-hint', 'To add a product, open your shop page, click a product card, press Duplicate, then Give it its own page on the copy.'));
        }
        if (importProducts) {
            const bring = button('le-link-btn le-import-btn', 'Add many products from a spreadsheet');
            bring.addEventListener('click', () => importProducts());
            part.append(bring);
        }
        if (undoImport) {
            const back = button('le-link-btn le-undo-import', 'Undo the last spreadsheet import');
            back.addEventListener('click', () => undoImport());
            part.append(back);
        }
        parts.push(part);
    }

    // 2. Categories.
    let groups = null;
    if (newCategory && categories.length) {
        // plain words, with one of the shop's own categories as the example (owner, 16 Dec 2026: "make sure it's in a layman
        // terms and not AI jargons")
        const example = categories.find((one) => one.title?.trim())?.title.trim();
        groups = section('Categories', `Each category is a page of products${example ? `, like ${example}` : ''}. Press Choose products to pick what it shows.`, 'categories');
        const rows = el('ul', 'le-shop-list le-shop-categories');
        for (const category of categories) {
            /*
             * One card each (owner, 9 Dec 2026: "make the best UI/UX out of it"): the name, its count under it, and a
             * pencil and a red bin beside the name, never wrapped away; what you do with it on a line of its own below.
             * The shop's own collection says why it has neither: it is the shop page.
             */
            const theShop = category === mainShopCollection(categories);
            const li = el('li', 'le-shop-row le-shop-category le-category-card');
            const head = el('div', 'le-category-head');
            const titled = el('div', 'le-category-title');
            const name = el('span', 'le-shop-name', category.title);
            const many = Array.isArray(category.has) ? `${category.has.length} ${category.has.length === 1 ? 'product' : 'products'}` : '';
            const said = [many, theShop ? 'your shop page' : ''].filter(Boolean).join(' · ');
            titled.append(name, ...(said ? [el('span', 'le-hint le-shop-count', said)] : []));
            const icons = el('span', 'le-category-icons');
            head.append(titled, icons);
            li.append(head);
            const actions = el('span', 'le-shop-actions le-category-actions');
            if (categoryProducts && category.productsKey && Array.isArray(category.has)) {
                const choose = button('le-link-btn le-category-products', 'Choose products', `Choose the products in ${category.title}`);
                choose.addEventListener('click', () => categoryProducts(category));
                actions.append(choose);
            }
            if ((category.copies ?? []).length) {
                const copy = button('le-link-btn le-category-duplicate', 'Copy', `Make a new category like ${category.title}`);
                copy.addEventListener('click', () => newCategory(category));
                actions.append(copy);
            }
            const open = el('a', 'le-link-btn le-category-open', 'Open');
            open.href = category.href;
            open.setAttribute('aria-label', `Open the ${category.title} page`);
            actions.append(open);
            // Rename and Delete where it is listed (owner, 9 Dec 2026: "can i delete collections now?"); never the
            // shop's own collection, which is the shop page and every product
            if (renameCategory && !theShop) {
                const rename = iconButton('le-category-rename', 'pencil', `Rename ${category.title}`);
                rename.addEventListener('click', () => {
                    const input = el('input', 'le-input le-category-name');
                    input.value = category.title;
                    input.maxLength = 120;
                    input.setAttribute('aria-label', `New name for ${category.title}`);
                    const keep = button('le-btn le-category-rename-save', 'Save');
                    const cancel = button('le-link-btn', 'Cancel');
                    const shownBefore = [...head.childNodes];
                    const back = () => head.replaceChildren(...shownBefore);
                    keep.addEventListener('click', async () => {
                        const title = input.value.trim();
                        if (!title) { notify('Give the category a name.'); input.focus(); return; }
                        if (title === category.title) { back(); return; }
                        keep.disabled = true;
                        keep.textContent = 'Saving…';
                        try {
                            await renameCategory(category, title);
                        } catch (error) {
                            notify(error?.message || 'The category name could not be saved.');
                            keep.disabled = false;
                            keep.textContent = 'Save';
                        }
                    });
                    cancel.addEventListener('click', back);
                    input.addEventListener('keydown', (event) => { if (event.key === 'Enter') keep.click(); if (event.key === 'Escape') cancel.click(); });
                    const row = el('span', 'le-shop-actions');
                    row.append(keep, cancel);
                    head.replaceChildren(input, row);
                    input.focus();
                    input.select();
                });
                icons.append(rename);
            }
            if (deleteCategory && !theShop) {
                const remove = iconButton('le-icon-btn--danger le-category-delete', 'bin', `Delete ${category.title}`);
                remove.addEventListener('click', () => deleteCategory(category));
                icons.append(remove);
            }
            li.append(actions);
            rows.append(li);
        }
        const add = button('le-btn-outline le-wide le-new-category-btn', '+ New category');
        add.addEventListener('click', () => newCategory(null));
        groups.append(rows, add);
        parts.push(groups);
    }

    /*
     * Rows of products drawn from a collection that has no page of its own (a store theme's New in, a gift guide's
     * budgets: `data-kit-collection-products`), each filled with Choose products, as Shopify's featured-collection
     * section is (owner, 22 Dec 2026, Sabi Store: "Keep the tabs"). Never renamed, copied, deleted or opened here: the
     * row's heading is its section's words, and it is on the page it is drawn on.
     */
    const collectionRows = (Array.isArray(rows) ? rows : []).filter((row) => row?.key && Array.isArray(row.has));
    if (categoryProducts && collectionRows.length) {
        const part = section('Rows of products', 'Rows on your pages that show some of your products, like New in. Press Choose products to pick what each one shows.', 'rows');
        const list = el('ul', 'le-shop-list le-shop-rows');
        for (const row of collectionRows) {
            const li = el('li', 'le-shop-row le-category-card le-shop-collection-row');
            li.dataset.row = row.handle ?? row.key;
            const titled = el('div', 'le-category-title');
            const count = `${row.has.length} ${row.has.length === 1 ? 'product' : 'products'}`;
            const shows = row.shows > 0 && row.has.length > row.shows ? ` · shows the first ${row.shows}` : '';
            titled.append(el('span', 'le-shop-name', row.title), el('span', 'le-hint le-shop-count', count + shows));
            const head = el('div', 'le-category-head');
            head.append(titled);
            const actions = el('span', 'le-shop-actions le-category-actions');
            const choose = button('le-link-btn le-category-products', 'Choose products', `Choose the products in ${row.title}`);
            choose.addEventListener('click', () => categoryProducts({ ...row, id: row.key, productsKey: row.key, row: true }));
            actions.append(choose);
            li.append(head, actions);
            list.append(li);
        }
        part.append(list);
        parts.push(part);
    }

    /*
     * Collections drawn on a page (data-kit-collection: a menu's courses and its groups of extras), listed as a shop's
     * collections are, with nothing in them too (owner, 15 Dec 2026: "Let's standardize our shops like shopify and co
     * would"; "Every shop will definitely start from scratch"). Each says how many products it has and which; a pencil
     * renames it (its heading); a bin deletes one the owner can add to (a course); + Add a product fills it.
     */
    const onThePage = groupCollectionActions && !groups ? groupCollections() : [];
    // places where every collection was deleted: still a place to make one (MarkupScanner keepTheDesignsCollection)
    const keptPlaces = groupCollectionActions && !groups ? keptCollections() : [];
    /*
     * None on this page, but the shop's collections are on another (a kitchen's home page: its courses are on the menu;
     * owner, 15 Dec 2026: "you see add a product no add a collection"): said here, with the way to them.
     */
    const collectionsAt = !onThePage.length && !keptPlaces.length && !groups && groupCollectionActions ? (() => {
        const win = doc.defaultView ?? window;
        const same = (at) => { try { return new URL(at, win.location.href).pathname === win.location.pathname; } catch { return true; } };

        // only a page the host says draws collections (TheShopTheyRun `collectionsOn`): never one with nothing to create
        return (Array.isArray(config?.collectionsOn) ? config.collectionsOn : []).find((at) => at && !same(at)) ?? null;
    })() : null;
    // read from the page they are on, for the tab to list them here (live-edit.js collectionsForTheShop)
    // every other page that draws them is read too (a kitchen's menu and its packages page), the tab drawn again once read
    const reading = groupCollectionActions && !groups && groupCollectionsReading() && Boolean(collectionsAt);
    if (reading) {
        const away = section('Categories', 'How your products are grouped for customers, like the sections of a menu.', 'categories');
        away.append(el('p', 'le-hint le-shop-collections-reading', 'Reading your categories…'));
        parts.push(away);
    } else if (collectionsAt) {
        const away = section('Categories', 'Your categories, like the sections of a menu, are on another page of your website. Open it to add, rename or fill them.', 'categories');
        const go = button('le-btn-outline le-wide le-open-collections', 'Open your categories');
        go.addEventListener('click', () => {
            const win = doc.defaultView ?? window;
            try { win.sessionStorage.setItem('le-open-tab', 'Shop'); } catch { /* one more press */ }
            win.location.assign(collectionsAt);
        });
        away.append(go);
        parts.push(away);
    }
    /*
     * One collection's card (the Collections list and each section of a sectioned tab): its name, what is in it, a pencil
     * to rename it, a bin to delete one the owner can add to, + Add to fill it, and the way to it on its page. In a
     * section (listed) each product is listed with its price, and a group of extras says what offers it (owner, 16 Dec
     * 2026, on the dish form's extras: "nothing helps novice to understand"; "can i add extras without going through
     * products").
     */
    const collectionCard = (collection, { manyPlaces = false, listed = false } = {}) => {
        const li = el('li', 'le-shop-row le-shop-category le-category-card');
        li.dataset.collection = collection.key;
        const head = el('div', 'le-category-head');
        const titled = el('div', 'le-category-title');
        const count = collection.products.length;
        const thing = collection.thing || 'product';
        if (manyPlaces && collection.place) titled.append(el('span', 'le-shop-place', collection.place));
        titled.append(el('span', 'le-shop-name', collection.title));
        if (!listed) {
            titled.append(el('span', 'le-hint le-shop-count', count ? `${count} ${count === 1 ? 'product' : 'products'}: ${collection.products.map((one) => one.name).filter(Boolean).slice(0, 4).join(', ')}${count > 4 ? ', …' : ''}` : 'No products yet'));
        }
        const icons = el('span', 'le-category-icons');
        head.append(titled, icons);
        li.append(head);
        if (listed) {
            if (count) {
                const things = el('ul', 'le-shop-things');
                for (const product of collection.products) {
                    const row = el('li', 'le-shop-thing');
                    row.append(el('span', 'le-shop-thing-name', product.name || 'Untitled'), el('span', 'le-shop-thing-price', product.price || ''));
                    /*
                     * Edit and Delete on each, as Your products has them (owner, 16 Dec 2026: "there must be a way to edit
                     * packae"; "right now it has no delete or edit"): Edit opens its form, with its photos and what is in it.
                     */
                    const known = designed.find((one) => String(one?.id) === String(product.id)) ?? null;
                    const tools = el('span', 'le-shop-thing-tools');
                    if (openProduct && product.id) {
                        const edit = iconButton('le-shop-edit le-shop-thing-edit', 'pencil', `Edit ${product.name || 'this product'}`);
                        edit.addEventListener('click', () => openProduct(String(product.id)));
                        tools.append(edit);
                    }
                    if (deleteListed && known && (known.href || known.copy)) {
                        const bin = iconButton('le-icon-btn--danger le-shop-thing-delete', 'bin', `Delete ${product.name || 'this product'}`);
                        bin.addEventListener('click', () => deleteListed({ ...known, name: product.name || known.name }));
                        tools.append(bin);
                    }
                    if (tools.childElementCount) row.append(tools);
                    things.append(row);
                }
                li.append(things);
            } else {
                li.append(el('p', 'le-hint le-shop-count', `Nothing in ${collection.title} yet. Add the first with + Add ${withArticle(thing)}.`));
            }
            // a group of extras: the dishes and packages that offer it (the dishes' ticks, live-edit.js offeredOnIn)
            if (Array.isArray(collection.offeredOn)) {
                const offered = collection.offeredOn;
                li.append(el('p', 'le-hint le-shop-offered-on', offered.length
                    ? `Offered with: ${offered.slice(0, 6).join(', ')}${offered.length > 6 ? `, and ${offered.length - 6} more` : ''}.`
                    : `Not offered with anything yet. Open what should offer ${collection.title} and tick it there.`));
            }
        }
        /*
         * Its photo, where the design gives a category one (data-kit-collection-photo: Ann's Kitchen's courses), shown
         * beside its name and changed from here like a product's (owner, 16 Dec 2026: "no way to. add image to category").
         * Pressing it picks a photo; it is saved as the photo on the page is.
         */
        if (collection.photo && groupCollectionActions?.photo && upload) {
            const has = Boolean(collection.photo.src);
            const pick = el('button', `le-category-photo${has ? '' : ' is-empty'}`);
            pick.type = 'button';
            pick.setAttribute('aria-label', has ? `Change the photo of ${collection.title}` : `Add a photo to ${collection.title}`);
            pick.title = has ? 'Change photo' : 'Add a photo';
            if (has) {
                const thumb = el('img', '');
                thumb.src = collection.photo.src;
                thumb.alt = '';
                pick.append(thumb);
            } else {
                pick.append(el('span', '', '+ Photo'));
            }
            const box = el('input', '');
            box.type = 'file';
            box.accept = 'image/*';
            box.hidden = true;
            pick.addEventListener('click', () => box.click());
            box.addEventListener('change', async () => {
                const file = box.files?.[0];
                if (!file) return;
                pick.disabled = true;
                pick.classList.add('is-saving');
                try {
                    await groupCollectionActions.photo(collection, await upload(file));
                } catch (error) {
                    notify(error?.message || 'That photo did not upload. Please try again.');
                    pick.disabled = false;
                    pick.classList.remove('is-saving');
                }
            });
            head.prepend(pick, box);
        }
        /*
         * Edit category: its name, its short description and its photo in one small form under its name, as a shop's
         * collection is edited everywhere people sell (title, description, image; owner, 16 Dec 2026: "still no way to
         * upload cover art for category or little description"). Only the parts the design gives a category are shown;
         * nothing is saved until Save, and Cancel puts the card back as it was.
         */
        const canSave = typeof groupCollectionActions?.save === 'function';
        if (collection.headingKey || (canSave && (collection.about || (collection.photo && upload)))) {
            const rename = iconButton('le-category-rename', 'pencil', `Edit ${collection.title}`);
            rename.addEventListener('click', () => {
                const form = el('div', 'le-category-edit');
                const field = (label, box, hint = '') => {
                    const wrap = el('div', 'le-field');
                    const id = `le-category-${label.toLowerCase().replace(/\W+/g, '-')}-${String(collection.key).replace(/\W+/g, '-')}`;
                    box.id = id;
                    const said = el('label', 'le-label', label);
                    said.htmlFor = id;
                    wrap.append(said, box);
                    if (hint) wrap.append(el('p', 'le-hint', hint));
                    form.append(wrap);
                };
                const input = el('input', 'le-input le-category-name');
                input.value = collection.title;
                input.maxLength = 120;
                if (collection.headingKey) field('Name', input);
                let about = null;
                if (canSave && collection.about) {
                    about = el('textarea', 'le-input le-category-about');
                    about.rows = 2;
                    about.maxLength = 300;
                    about.value = collection.about.text;
                    about.placeholder = 'For example: Cooked fresh every morning.';
                    field('Description', about, 'A line under its name on your menu.');
                }
                let photo = null;
                if (canSave && collection.photo && upload) {
                    const wrap = el('div', 'le-field le-category-photo-field');
                    wrap.append(el('span', 'le-label', 'Photo'));
                    const row = el('div', 'le-category-photo-row');
                    const thumb = el('img', 'le-category-photo-thumb');
                    thumb.alt = '';
                    thumb.src = collection.photo.src || '';
                    thumb.hidden = !collection.photo.src;
                    const choose = button('le-btn-outline le-category-photo-choose', collection.photo.src ? 'Change photo' : '+ Add a photo');
                    const box = el('input', '');
                    box.type = 'file';
                    box.accept = 'image/*';
                    box.hidden = true;
                    choose.addEventListener('click', () => box.click());
                    box.addEventListener('change', async () => {
                        const file = box.files?.[0];
                        if (!file) return;
                        choose.disabled = true;
                        choose.textContent = 'Uploading the photo…';
                        try {
                            photo = await upload(file);
                            thumb.src = photo;
                            thumb.hidden = false;
                            choose.textContent = 'Change photo';
                        } catch (error) {
                            notify(error?.message || 'That photo did not upload. Please try again.');
                            choose.textContent = collection.photo.src ? 'Change photo' : '+ Add a photo';
                        }
                        choose.disabled = false;
                        box.value = '';
                    });
                    row.append(thumb, choose, box);
                    wrap.append(row, el('p', 'le-hint', 'Shown beside its name on your menu.'));
                    form.append(wrap);
                }
                const keep = button('le-btn le-category-rename-save', 'Save');
                const cancel = button('le-link-btn', 'Cancel');
                const before = [...li.childNodes];
                cancel.addEventListener('click', () => li.replaceChildren(...before));
                keep.addEventListener('click', async () => {
                    const title = input.value.trim();
                    if (!title) { notify('Give it a name.'); input.focus(); return; }
                    const aboutNow = about ? about.value.replace(/\s+/g, ' ').trim() : undefined;
                    const same = title === collection.title && (aboutNow === undefined || aboutNow === (collection.about?.text ?? '')) && !photo;
                    if (same) { li.replaceChildren(...before); return; }
                    keep.disabled = true;
                    keep.textContent = 'Saving…';
                    try {
                        if (canSave) await groupCollectionActions.save(collection, { title, about: aboutNow, photo });
                        else await groupCollectionActions.rename(collection, title);
                    } catch (error) {
                        notify(error?.message || 'The category could not be saved.');
                        keep.disabled = false;
                        keep.textContent = 'Save';
                    }
                });
                input.addEventListener('keydown', (event) => { if (event.key === 'Enter') keep.click(); if (event.key === 'Escape') cancel.click(); });
                const actions = el('span', 'le-shop-actions');
                actions.append(keep, cancel);
                form.append(actions);
                li.replaceChildren(el('p', 'le-label le-category-edit-title', `Edit ${collection.title}`), form);
                (collection.headingKey ? input : about ?? keep).focus();
            });
            icons.append(rename);
        }
        if (collection.removable) {
            const remove = iconButton('le-icon-btn--danger le-category-delete', 'bin', `Delete ${collection.title}`);
            remove.addEventListener('click', () => groupCollectionActions.remove(collection));
            icons.append(remove);
        }
        const actions = el('span', 'le-shop-actions le-category-actions');
        if (openAddCard) {
            const words = listed ? `+ Add ${withArticle(thing)}` : '+ Add a product';
            const fill = button('le-link-btn le-collection-add', words, `${words.slice(2)} to ${collection.title}`);
            // the form opens under this card in a section, where the owner is looking; in the list, where it is drawn
            fill.addEventListener('click', () => openAddCard(collection.key, listed ? li : null));
            actions.append(fill);
        }
        // on the page it is drawn on: shown there; from another page, that page opened at it
        const show = button('le-link-btn le-category-open', collection.where ? 'Open its page' : 'Show on the page', collection.where ? `Open the page ${collection.title} is on` : `Show ${collection.title} on the page`);
        show.addEventListener('click', () => {
            if (!collection.where) { collection.node?.scrollIntoView?.({ block: 'start', behavior: 'smooth' }); return; }
            const win = doc.defaultView ?? window;
            try { win.sessionStorage.setItem('le-open-tab', 'Shop'); win.sessionStorage.setItem('le-show-collection', collection.title); } catch { /* a convenience */ }
            win.location.assign(collection.where);
        });
        actions.append(show);
        li.append(actions);

        return li;
    };
    /*
     * + New collection and its form: its name, and where it shows when there is more than one place for it (Ann's
     * Kitchen's menu: the menu itself, and the extras on Build your plate; owner, 15 Dec 2026: "Ask when it is made").
     * In a section it is named as the template names one there (+ New course, + New group of extras).
     */
    const newCollectionForm = (places, { word = 'category', placeholder = 'For example: Desserts', thing = 'product', said = '' } = {}) => {
        const Word = word.charAt(0).toUpperCase() + word.slice(1);
        const add = button('le-btn-outline le-wide le-new-category-btn', `+ New ${word}`);
        const form = el('form', 'le-shop-new-collection');
        form.hidden = true;
        const name = el('input', 'le-input');
        name.id = `le-shop-new-collection-name-${word.replace(/\W+/g, '-')}`;
        name.type = 'text';
        name.maxLength = 120;
        name.placeholder = placeholder;
        const label = el('label', 'le-label', `${Word} name`);
        label.htmlFor = name.id;
        const go = el('button', 'le-btn le-shop-new-collection-go', `Add ${word}`);
        go.type = 'submit';
        // label over its box, spaced as every field of the Shop tab is (owner, 15 Dec 2026: "the label very close to
        // the textfield")
        const field = el('div', 'le-field');
        const means = el('p', 'le-hint', whatANewOneIs({ group: word, thing, said }));
        means.id = `${name.id}-means`;
        name.setAttribute('aria-describedby', means.id);
        field.append(label, name, means);
        form.append(field);
        const where = { value: places[0] ?? '' };
        if (places.length > 1) {
            const choose = el('fieldset', 'le-field le-shop-new-collection-place');
            choose.append(el('legend', 'le-label', 'Show it on'));
            for (const [n, place] of places.entries()) {
                const row = el('label', 'le-check');
                const radio = el('input');
                radio.type = 'radio';
                radio.name = `le-shop-new-collection-place-${word.replace(/\W+/g, '-')}`;
                radio.value = place;
                radio.checked = n === 0;
                radio.addEventListener('change', () => { if (radio.checked) where.value = place; });
                row.append(radio, doc.createTextNode(` ${place}`));
                choose.append(row);
            }
            form.append(choose);
        }
        form.append(go);
        form.opener = add;
        cancelBeside(form, go);
        add.setAttribute('aria-expanded', 'false');
        add.addEventListener('click', () => {
            form.hidden = !form.hidden;
            add.setAttribute('aria-expanded', String(!form.hidden));
            if (!form.hidden) name.focus();
        });
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const title = name.value.trim();
            if (!title) { notify(`Give the ${word} a name.`); name.focus(); return; }
            if (onThePage.some((one) => one.title.toLowerCase() === title.toLowerCase())) { notify(`You already have one called “${title}”.`); name.focus(); return; }
            go.disabled = true;
            go.textContent = 'Adding…';
            try {
                await groupCollectionActions.create(title, places.length > 1 ? where.value : (places[0] ?? ''));
            } catch (error) {
                notify(error?.message || `The ${word} could not be added.`);
                go.disabled = false;
                go.textContent = `Add ${word}`;
            }
        });

        return [add, form];
    };
    /*
     * A sectioned Shop tab (owner, 16 Dec 2026, shown a drawer of Menu, Packages, Extras and Promos: "this is more
     * prefeerable"): where the template names the section each collection is listed under (data-kit-shop-section), each
     * section is its own part, with its own add buttons in the template's words, wherever in the website it is drawn.
     */
    const sectioned = onThePage.some((one) => one.shopSection);
    if (sectioned) {
        const buckets = new Map();
        const bucketFor = (one, seen) => {
            const name = one.shopSection || 'Categories';
            if (!buckets.has(name)) buckets.set(name, { name, order: one.shopOrder ?? 99, seen, hint: one.shopHint || '', group: one.groupWord || 'category', thing: one.thing || 'product', newHint: one.newHint || '', collections: [], places: [] });

            return buckets.get(name);
        };
        onThePage.forEach((one, n) => {
            const bucket = bucketFor(one, n);
            bucket.collections.push(one);
            if (one.removable && one.place && !bucket.places.includes(one.place)) bucket.places.push(one.place);
        });
        keptSections().forEach((one, n) => {
            const bucket = bucketFor(one, onThePage.length + n);
            // a section with nothing to make a collection from, but a list to add to (an emptied packages page)
            if (one.whole) { bucket.whole ??= one.whole; return; }
            if (one.place && !bucket.places.includes(one.place)) bucket.places.push(one.place);
        });
        for (const bucket of [...buckets.values()].sort((a, b) => a.order - b.order || a.seen - b.seen)) {
            const part = section(bucket.name, bucket.hint, `section:${bucket.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
            part.dataset.shopSection = bucket.name;
            const rows = el('ul', 'le-shop-list le-shop-categories le-shop-collections-here');
            const manyPlaces = new Set(bucket.collections.map((one) => one.place)).size > 1;
            for (const collection of bucket.collections) rows.append(collectionCard(collection, { manyPlaces, listed: true }));
            if (!bucket.collections.length && bucket.whole) rows.append(collectionCard({ ...bucket.whole, thing: bucket.thing, removable: false, headingKey: '' }, { listed: true }));
            else if (!bucket.collections.length) rows.append(el('li', 'le-hint le-shop-no-collections', `Nothing here yet. Make the first with + New ${bucket.group}.`));
            part.append(rows);
            if (bucket.places.length) part.append(...newCollectionForm(bucket.places, { word: bucket.group, thing: bucket.thing, said: bucket.newHint, placeholder: bucket.group === 'category' ? 'For example: Desserts' : `Name the new ${bucket.group}` }));
            parts.push(part);
        }
    } else if (onThePage.length || keptPlaces.length) {
        groups = section('Categories', 'How your products are grouped for customers, like the sections of a menu. Add products to a category, rename it, or make a new one.', 'categories');
        const rows = el('ul', 'le-shop-list le-shop-categories le-shop-collections-here');
        // where each shows, said where a page has more than one place for them (the menu, the extras on Build your plate)
        const manyPlaces = new Set(onThePage.map((one) => one.place)).size > 1;
        for (const collection of onThePage) rows.append(collectionCard(collection, { manyPlaces }));
        if (!onThePage.length) rows.append(el('li', 'le-hint le-shop-no-collections', 'No categories yet. Make your first with + New category.'));
        groups.append(rows);
        if (onThePage.some((one) => one.removable) || keptPlaces.length) {
            const places = [...new Set([...onThePage.filter((one) => one.removable).map((one) => one.place), ...keptPlaces].filter(Boolean))];
            groups.append(...newCollectionForm(places));
        }
        parts.push(groups);
    }

    // How the catalogue is laid out (the host's TheShopsLayout): the template's own layouts, as small drawings to pick
    // from. A layout for paid plans is shown, and chosen only on one (owner: "for paid account, we can add more").
    if (config?.layouts?.key && (config.layouts.options ?? []).length > 1) {
        const part = section('Catalogue layout', 'How your shop page shows its products and filters. You can change it any time.', 'layout');
        const group = el('div', 'le-shop-layouts');
        group.setAttribute('role', 'radiogroup');
        group.setAttribute('aria-label', 'Catalogue layout');
        const holder = { value: config.layouts.value };
        const spec = { keys: [config.layouts.key], kind: 'layout', value: holder.value };
        for (const option of config.layouts.options) {
            const locked = option.plan === 'paid' && !config.layouts.paid;
            const card = el('label', `le-shop-layout${locked ? ' is-locked' : ''}`);
            const radio = el('input');
            radio.type = 'radio';
            radio.name = 'le-shop-layout';
            radio.value = option.id;
            radio.checked = option.id === holder.value;
            radio.disabled = locked;
            const drawing = el('span', `le-shop-layout-drawing is-${option.id === 'side' ? 'side' : option.id === 'top' ? 'top' : 'other'}`);
            drawing.setAttribute('aria-hidden', 'true');
            drawing.append(el('span', 'le-shop-layout-filters'), el('span', 'le-shop-layout-grid'));
            const words = el('span', 'le-shop-layout-words');
            words.append(el('strong', null, option.label));
            if (option.hint) words.append(el('span', 'le-hint', option.hint));
            if (locked) words.append(el('span', 'le-shop-layout-plan', 'On paid plans'));
            radio.addEventListener('change', () => { if (radio.checked) holder.value = option.id; });
            card.append(radio, drawing, words);
            group.append(card);
        }
        // Saved with the rest: its "input" is the chosen layout.
        inputs.push({ spec, input: { get value() { return holder.value; }, focus() {} }, at: group, start: holder.value });
        part.append(group);
        if (config?.pageSize?.key) part.append(pageSizeField());
        parts.push(part);
    } else if (config?.pageSize?.key) {
        const part = section('Catalogue', 'How your shop page shows its products.', 'layout');
        part.append(pageSizeField());
        parts.push(part);
    }

    /* How many products a shop page shows before "Show more products" (the host's TheShopsLayout::PAGE_SIZE). */
    function pageSizeField() {
        const wrap = el('div', 'le-field');
        const tag = el('label', 'le-label', 'Products shown at a time');
        const pick = el('select', 'le-input le-shop-page-size');
        pick.id = `le-shop-${inputs.length}`;
        tag.htmlFor = pick.id;
        for (const n of config.pageSize.options ?? [12]) {
            const option = el('option', null, String(n));
            option.value = String(n);
            pick.append(option);
        }
        pick.value = String(config.pageSize.value ?? 12);
        inputs.push({ spec: { keys: [config.pageSize.key], kind: 'page-size', value: pick.value }, input: pick, start: pick.value });
        wrap.append(tag, pick, el('p', 'le-hint', 'A long list shows this many first, then a Show more products button adds as many again.'));
        return wrap;
    }

    // The currency the shop sells in (the host's TheShopsCurrency): one choice, every price follows.
    if (config?.currency?.key && (config.currency.options ?? []).length) {
        const part = section('Currency', 'What your prices are shown and charged in. Changing it changes the sign on every price, not the amounts: check your prices afterwards.', 'currency');
        const wrap = el('div', 'le-field');
        const tag = el('label', 'le-label', 'Your shop sells in');
        const pick = el('select', 'le-input le-shop-currency');
        pick.id = `le-shop-${inputs.length}`;
        tag.htmlFor = pick.id;
        for (const option of config.currency.options) {
            const choice = el('option', null, option.label);
            choice.value = option.value;
            pick.append(choice);
        }
        pick.value = config.currency.value ?? 'NGN';
        inputs.push({ spec: { keys: [config.currency.key], kind: 'currency', value: pick.value }, input: pick, start: pick.value });
        wrap.append(tag, pick);
        part.append(wrap);
        parts.push(part);
    }

    // 3. Delivery: each choice's name and price are the owner's, as customers see them at checkout.
    const rates = fields.filter((f) => f.part === 'rate');
    const free = fields.filter((f) => f.part === 'free');
    const list = config?.delivery?.listKey ? config.delivery : null;
    if (list) {
        // Choices the owner adds and removes (the host's TheShopTheyRun::deliveryChoices): a list on the checkout
        // page, saved as Live Edit's Duplicate and Delete save it, so the page and this tab never disagree.
        const part = section('Delivery', `The delivery choices customers pick at checkout. Name each the way your customers know it, with its price: “${place}, 1 to 2 days” ${example(3000)}. The first is your standard delivery, the one free delivery is for.`, 'delivery');
        // Pay on delivery (the host's TheShopsPayOnDelivery), ticked per choice and saved with the rest as one list.
        const onDelivery = config?.payOnDelivery?.key ? new Set(config.payOnDelivery.ways ?? []) : null;
        const waysInOrder = list.choices.map((choice) => choice.way).filter(Boolean);
        if (onDelivery) {
            const said = () => JSON.stringify(waysInOrder.filter((way) => onDelivery.has(way)));
            inputs.push({ spec: { keys: [config.payOnDelivery.key], kind: 'pay-on-delivery' }, input: { get value() { return said(); }, focus() {} }, at: part, start: said() });
        }
        list.choices.forEach((choice, i) => {
            const box = el('fieldset', 'le-shop-choice');
            box.append(el('legend', 'le-label', choice.standard ? 'Standard delivery' : `Delivery choice ${i + 1}`));
            if (choice.nameKeys?.length) box.append(input({ keys: choice.nameKeys }, { label: 'Name customers see', value: choice.name, keys: choice.nameKeys, kind: 'name', placeholder: `${place}, 1 to 2 days` }));
            box.append(input({ keys: choice.priceKeys }, { label: 'Price', value: choice.price, keys: choice.priceKeys, kind: 'rate', placeholder: example(3000) }));
            if (onDelivery && choice.way) {
                const line = el('label', 'le-check le-shop-pay-on-delivery');
                const tick = el('input');
                tick.type = 'checkbox';
                tick.checked = onDelivery.has(choice.way);
                tick.dataset.way = choice.way;
                tick.addEventListener('change', () => { if (tick.checked) onDelivery.add(choice.way); else onDelivery.delete(choice.way); });
                line.append(tick, doc.createTextNode(' Customers can pay when it arrives'));
                box.append(line);
            }
            // any choice, the design's first one too, while another is left to deliver with (owner, 15 Dec 2026: "you
            // added a sample delivery and discount no one can delete"); the next one becomes the standard
            if (list.choices.length > 1) {
                const remove = button('le-btn-danger le-shop-remove le-shop-remove-choice', 'Remove this choice', `Remove ${choice.name || 'this delivery choice'}`);
                remove.addEventListener('click', async () => {
                    const win = doc.defaultView ?? window;
                    if (!(ask ? await ask({ title: `Remove “${choice.name}” from your checkout?`, subtitle: 'Customers no longer see it as a delivery choice.', yes: 'Remove', no: 'Keep it' }) : win.confirm(`Remove “${choice.name}” from your checkout?`))) return;
                    try {
                        await save(list.listKey, JSON.stringify(list.ids.filter((id) => id !== choice.id)));
                        done?.(`“${choice.name}” is removed from your checkout.`);
                    } catch (error) {
                        notify(error.message);
                    }
                });
                box.append(remove);
            }
            part.append(box);
        });
        if (list.ids.length < (list.max ?? 6)) {
            const add = button('le-btn-outline le-wide le-shop-add-choice', '+ Add a delivery choice');
            const form = el('form', 'le-shop-new-product le-shop-new-choice');
            form.noValidate = true;
            form.hidden = true;
            const name = el('input', 'le-input');
            const price = el('input', 'le-input');
            name.id = 'le-shop-new-choice-name';
            price.id = 'le-shop-new-choice-price';
            name.placeholder = inNaira ? 'Lagos express, next day' : 'Express, next day';
            price.placeholder = example(8000);
            for (const [box, words] of [[name, 'Name customers see'], [price, 'Price']]) {
                const wrap = el('div', 'le-field');
                const tag = el('label', 'le-label', words);
                tag.htmlFor = box.id;
                wrap.append(tag, box);
                form.append(wrap);
            }
            const go = el('button', 'le-btn le-shop-new-go', 'Add this choice');
            go.type = 'submit';
            form.append(go);
            form.opener = add;
            cancelBeside(form, go);
            add.setAttribute('aria-expanded', 'false');
            add.addEventListener('click', () => {
                form.hidden = !form.hidden;
                add.setAttribute('aria-expanded', String(!form.hidden));
                if (!form.hidden) name.focus();
            });
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (!name.value.trim()) { notify('A delivery choice needs a name customers recognise.'); name.focus(); return; }
                if (!/\d/.test(price.value)) { notify(`Write its price with its figure: ${example(8000)}, or ${example(0)} for free.`); price.focus(); return; }
                go.disabled = true;
                go.textContent = 'Adding…';
                // A copy of the design's first choice, named as Live Edit's Duplicate names one.
                const id = `n${Date.now().toString(36)}_${list.copyOf}`;
                try {
                    for (const key of list.source.nameKeys ?? []) await save(`${key}@${id}`, name.value.trim());
                    for (const key of list.source.priceKeys ?? []) await save(`${key}@${id}`, price.value.trim());
                    await save(list.listKey, JSON.stringify([...list.ids, id]));
                    done?.(`“${name.value.trim()}” is added to your checkout.`);
                } catch (error) {
                    notify(error.message);
                    go.disabled = false;
                    go.textContent = 'Add this choice';
                }
            });
            part.append(add, form);
        }
        free.forEach((f) => part.append(input(f, { label: 'Free delivery on orders over', value: f.value, keys: f.keys, placeholder: example(50000), hint: 'Customers pay no standard delivery when their order reaches this amount.' })));
        parts.push(part);
    } else if (rates.length || free.length) {
        const part = section('Delivery', `The delivery choices customers pick at checkout. Name each the way your customers know it, with its price: “${place}, 1 to 2 days” ${example(3000)}.`, 'delivery');
        rates.forEach((f, i) => {
            const choice = el('fieldset', 'le-shop-choice');
            choice.append(el('legend', 'le-label', rates.length > 1 ? `Delivery choice ${i + 1}` : 'Delivery choice'));
            if (f.nameKeys?.length) choice.append(input(f, { label: 'Name customers see', value: f.name ?? f.label, keys: f.nameKeys, kind: 'name', placeholder: `${place}, 1 to 2 days` }));
            else choice.append(el('p', 'le-shop-choice-name', f.label));
            choice.append(input(f, { label: 'Price', value: f.value, keys: f.keys, placeholder: example(3000) }));
            part.append(choice);
        });
        free.forEach((f) => part.append(input(f, { label: 'Free delivery on orders over', value: f.value, keys: f.keys, placeholder: example(50000), hint: 'Customers pay no delivery when their order reaches this amount.' })));
        parts.push(part);
    }

    // 4. How customers pay.
    const pay = section('How customers pay', 'Your own checkout: customers fill in their details, then choose one of these.', 'pay');
    const modes = el('ul', 'le-shop-list');
    for (const mode of config?.checkout?.modes ?? []) {
        const li = el('li', 'le-shop-row');
        li.append(el('strong', null, mode.label));
        // in the host's own words where it gives them (Go Live: Get paid, the one place a shop's payments are set up,
        // said the same in its dashboard and its chat; owner, 15 Dec 2026: "reference only one UI")
        if (mode.setUp && mode.ready) {
            li.append(el('span', 'le-hint', mode.readySays || 'Set up: customers pay online and the money goes to your bank account.'));
        } else if (mode.setUp) {
            // where it is set up, when the host says (first-time owner walk on Oxbow Hem, 4 Dec 2026: it said what was
            // needed and nowhere how)
            li.append(el('span', 'le-hint', mode.setUpSays || 'Not set up yet. Add the bank account your money goes to, in your dashboard.'));
            const go = el('a', 'le-chip-btn', mode.setUpOpen || 'Set up payments');
            go.href = mode.setUp;
            go.target = '_blank';
            go.rel = 'noopener';
            li.append(go);
        } else if (mode.needs?.length) li.append(el('span', 'le-hint', `Needs ${mode.needs.join(' and ')}.`));
        modes.append(li);
    }
    pay.append(modes);
    fields.filter((f) => f.part === 'whatsapp').forEach((f) => {
        const field = input(f, { label: 'WhatsApp number for orders', value: f.value, keys: f.keys, hint: 'Orders on WhatsApp arrive here as a message listing what the customer chose.' });
        // still the design's own number (the host's `sample`): orders would go to a stranger (first-time owner walk,
        // Oxbow Hem, 4 Dec 2026); said in red until the owner's own is typed, and Publish asks (live-edit.js)
        if (f.sample) {
            const said = el('p', 'le-hint le-hint--warn le-shop-sample', 'This is the design\'s sample number. Put your own, or WhatsApp orders go to someone else.');
            const box = field.querySelector('input');
            box?.addEventListener('input', () => { said.hidden = box.value.replace(/\D+/g, '') !== '' && box.value !== field.dataset.sampleWas; });
            if (box) field.dataset.sampleWas = box.value;
            box?.after(said);
        }
        pay.append(field);
    });
    // A booking's deposit (data-kit-deposit): what customers pay to hold their time, as booking apps ask for one.
    fields.filter((f) => f.part === 'deposit').forEach((f) => {
        pay.append(input(f, { label: 'Deposit to book', value: f.value, keys: f.keys, kind: 'deposit', placeholder: example(5000), hint: `What customers pay to hold their time: an amount, like ${example(5000)}, or a part of the price, like 20%. The rest is paid at the appointment.` }));
    });
    if (config?.checkout?.href) {
        const open = el('a', 'le-chip-btn', 'Open the checkout page →');
        open.href = config.checkout.href;
        pay.append(open);
    }
    parts.push(pay);

    // A flash sale and stock: every product in one grid (live-edit.js editFlashSale), the same one a sale on the page opens.
    if (flashSale && designed.length) {
        const part = section('Sale and stock', 'Put products on sale and set how many you have, all in one grid.', 'flash-sale');
        const open = button('le-btn le-shop-flash-sale', 'Edit sale and stock');
        open.addEventListener('click', () => flashSale());
        part.append(open);
        parts.push(part);
    }

    // 5. Offers: the code the pages name, then the shop's discount codes (the host's TheShopsOffers).
    const offers = fields.filter((f) => f.part === 'offer');
    const codes = config?.offers?.key ? config.offers : null;
    if (offers.length || codes) {
        const part = section('Offers', 'Codes customers type at checkout for money off or free delivery.', 'offers');
        // One list (owner, 5 Dec 2026: "One list"; a first-time owner saw "Promo code" and "Promo discount", then
        // "Discount codes" with its own + Add): the code the pages show is the list's first row, saved to the page's
        // own words as before; the shop's other codes follow it.
        if (codes) part.append(discountCodes(codes, offers));
        else offers.forEach((f) => part.append(input(f, { label: f.label, value: f.value, keys: f.keys, placeholder: f.label === 'Promo code' ? 'WELCOME10' : '10%' })));
        parts.push(part);
    }

    /*
     * Gift cards: the amounts a shopper picks from (the host's TheShopTheyRun::giftCardAmounts), as Shopify lists a gift
     * card's denominations. A list on the gift cards page, added to and taken from as the page's own Duplicate and Delete
     * do (as the delivery choices are), so the page and this tab never disagree.
     */
    const gifts = config?.giftCards?.listKey ? config.giftCards : null;
    if (gifts) {
        const part = section('Gift cards', `The amounts customers can buy a gift card for, like ${example(25000)}.`, 'gift-cards');
        gifts.amounts.forEach((amount, i) => {
            const row = el('div', 'le-shop-gift-amount');
            row.append(input({ keys: amount.priceKeys }, { label: `Amount ${i + 1}`, value: amount.price, keys: amount.priceKeys, kind: 'amount', placeholder: example(25000) }));
            // any amount while another is left to buy
            if (gifts.amounts.length > 1) {
                const remove = button('le-btn-danger le-shop-remove le-shop-remove-gift', 'Remove this amount', `Remove ${amount.price || 'this amount'}`);
                remove.addEventListener('click', async () => {
                    const win = doc.defaultView ?? window;
                    if (!(ask ? await ask({ title: `Remove ${amount.price} from your gift cards?`, subtitle: 'Customers can no longer choose it.', yes: 'Remove', no: 'Keep it' }) : win.confirm(`Remove ${amount.price} from your gift cards?`))) return;
                    try {
                        await save(gifts.listKey, JSON.stringify(gifts.ids.filter((id) => id !== amount.id)));
                        done?.(`${amount.price} is removed from your gift cards.`);
                    } catch (error) {
                        notify(error.message);
                    }
                });
                row.append(remove);
            }
            part.append(row);
        });
        if (gifts.ids.length < (gifts.max ?? 8)) {
            const add = button('le-btn-outline le-wide le-shop-add-gift', '+ Add an amount');
            const form = el('form', 'le-shop-new-product le-shop-new-gift');
            form.noValidate = true;
            form.hidden = true;
            const price = el('input', 'le-input');
            price.id = 'le-shop-new-gift-amount';
            price.placeholder = example(75000);
            const wrap = el('div', 'le-field');
            const tag = el('label', 'le-label', 'Amount');
            tag.htmlFor = price.id;
            wrap.append(tag, price);
            const go = el('button', 'le-btn le-shop-new-go', 'Add this amount');
            go.type = 'submit';
            form.append(wrap, go);
            form.opener = add;
            cancelBeside(form, go);
            add.setAttribute('aria-expanded', 'false');
            add.addEventListener('click', () => {
                form.hidden = !form.hidden;
                add.setAttribute('aria-expanded', String(!form.hidden));
                if (!form.hidden) price.focus();
            });
            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                if (!/[1-9]/.test(price.value)) { notify(`Write the amount with its figure, like ${example(75000)}.`); price.focus(); return; }
                go.disabled = true;
                go.textContent = 'Adding…';
                // a copy of the design's first amount, named as Live Edit's Duplicate names one
                const id = `n${Date.now().toString(36)}_${gifts.copyOf}`;
                try {
                    for (const key of gifts.source.priceKeys ?? []) await save(`${key}@${id}`, price.value.trim());
                    await save(gifts.listKey, JSON.stringify([...gifts.ids, id]));
                    done?.(`${price.value.trim()} is added to your gift cards.`);
                } catch (error) {
                    notify(error.message);
                    go.disabled = false;
                    go.textContent = 'Add this amount';
                }
            });
            part.append(add, form);
        }
        if (gifts.href) {
            const open = el('a', 'le-chip-btn', 'Open the gift cards page →');
            open.href = gifts.href;
            part.append(open);
        }
        parts.push(part);
    }

    const actions = el('div', 'le-row');
    const saveButton = button('le-btn', 'Save shop details');
    actions.append(saveButton);
    container.append(...parts, ...(inputs.length ? [actions] : []));
    if (sectioned) showOneSectionAtATime(parts, actions);

    saveButton.addEventListener('click', async () => {
        const changed = inputs.filter(({ input: box, start }) => box.value.trim() !== start.trim());
        if (!changed.length) {
            notify('Nothing has changed.');
            return;
        }
        for (const { check } of changed) {
            const problem = check?.();
            if (problem) {
                notify(problem[0]);
                problem[1]?.();
                return;
            }
        }
        for (const { spec, input: box } of changed) {
            if (spec.kind === 'whatsapp' && box.value.replace(/\D+/g, '').length < 7) {
                notify('That WhatsApp number looks too short. Use the country code and number, digits only.');
                box.focus();
                return;
            }
            if ((spec.kind === 'deposit' || spec.kind === 'amount') && !/[1-9]/.test(box.value)) {
                notify(spec.kind === 'deposit' ? `Write the deposit as an amount, like ${example(5000)}, or a part of the price, like 20%.` : `Write the amount with its figure, like ${example(25000)}.`);
                box.focus();
                return;
            }
            if (spec.kind === 'name' && !box.value.trim()) {
                notify('A delivery choice needs a name customers recognise.');
                box.focus();
                return;
            }
        }
        saveButton.disabled = true;
        saveButton.textContent = 'Saving…';
        try {
            const saved = new Map();
            for (const { spec, input: box } of changed) {
                for (const key of spec.keys ?? [spec.key]) {
                    const value = spec.kind === 'whatsapp' ? withWhatsappNumber(spec.value, box.value) : box.value.trim();
                    await save(key, value);
                    saved.set(key, value);
                }
                // the owner's own number now: Publish no longer asks about the design's (live-edit.js)
                if (spec.kind === 'whatsapp') {
                    (config?.fields ?? []).filter((f) => f.kind === 'whatsapp' && (f.keys ?? []).some((key) => (spec.keys ?? []).includes(key))).forEach((f) => { delete f.sample; });
                }
            }
            /*
             * What was saved, kept in the tab's own facts, so it is drawn again from them without reloading the page
             * (owner, 5 Dec 2026: "make sure no reload happens when on drawer changing anything"; live-edit.js).
             */
            const was = (keys) => (keys ?? []).find((key) => saved.has(key));
            for (const f of config?.fields ?? []) {
                const key = was(f.keys);
                if (key) f.value = saved.get(key);
                const nameKey = was(f.nameKeys);
                if (nameKey) f.name = saved.get(nameKey);
            }
            for (const choice of config?.delivery?.choices ?? []) {
                const price = was(choice.priceKeys);
                if (price) choice.price = saved.get(price);
                const name = was(choice.nameKeys);
                if (name) choice.name = saved.get(name);
            }
            for (const amount of config?.giftCards?.amounts ?? []) {
                const price = was(amount.priceKeys);
                if (price) amount.price = saved.get(price);
            }
            if (config?.offers?.key && saved.has(config.offers.key)) {
                try { config.offers.list = JSON.parse(saved.get(config.offers.key)); } catch { /* drawn from the page next time */ }
            }
            done?.('Shop details saved ✓', { inPlace: true });
        } catch (error) {
            notify(error.message);
            saveButton.disabled = false;
            saveButton.textContent = 'Save shop details';
        }
    });

    /*
     * The shop's discount codes, as Shopify and Paystack list them: each a code, what it gives (% off, an amount off or
     * free delivery), an optional last day and number of uses, how many orders used it (counted by the host, read
     * only), and whether customers can use it now. Saved with the rest as one list (`offers.key`).
     */
    function discountCodes(codes, onThePage = []) {
        const kinds = codes.kinds?.length ? codes.kinds : [{ value: 'percent', label: '% off' }, { value: 'amount', label: 'Amount off' }, { value: 'delivery', label: 'Free delivery' }];
        const used = codes.used ?? {};
        const wrap = el('div', 'le-shop-codes');
        wrap.append(el('h4', 'le-shop-subheading', 'Discount codes'));
        const list = el('div', 'le-shop-code-list');
        // The code your pages show (the bag page names it): first, in the same box as the others, its words saved where
        // the page keeps them. It is always on and has no last day, as the page says it.
        const pageCode = onThePage.find((f) => f.label === 'Promo code');
        const pageDeal = onThePage.find((f) => f.label === 'Promo discount');
        if (pageCode || pageDeal) {
            const box = el('fieldset', 'le-shop-choice le-shop-code le-shop-code-page');
            box.append(el('legend', 'le-label', pageCode?.value || 'The code on your pages'));
            if (pageCode) box.append(input(pageCode, { label: 'Code', value: pageCode.value, keys: pageCode.keys, placeholder: 'WELCOME10' }));
            if (pageDeal) box.append(input(pageDeal, { label: 'How much', value: pageDeal.value, keys: pageDeal.keys, placeholder: '10%' }));
            box.append(el('p', 'le-hint', 'Shown on your pages, so customers already know it. Always on.'));
            // the design's code comes off the page with its line (owner, 15 Dec 2026: "you added a sample delivery and
            // discount no one can delete"): the line saved empty, so no page shows it and no checkout takes it
            const lines = [...new Set([...(pageCode?.lineKeys ?? []), ...(pageDeal?.lineKeys ?? [])])];
            // the line's own words and the code and its discount inside it, each a field of its own
            const cleared = [...new Set([...lines, ...(pageCode?.keys ?? []), ...(pageDeal?.keys ?? [])])];
            if (lines.length) {
                const name = pageCode?.value || 'this code';
                const off = button('le-btn-danger le-shop-remove le-shop-remove-code le-shop-remove-page-code', 'Remove this code', `Remove ${name}`);
                off.addEventListener('click', async () => {
                    const win = doc.defaultView ?? window;
                    if (!(ask ? await ask({ title: `Remove ${name}?`, subtitle: 'It comes off your pages and customers can no longer use it. Nothing changes on your live website until you publish.', yes: 'Remove', no: 'Keep it' }) : win.confirm(`Remove ${name}?`))) return;
                    try {
                        for (const key of cleared) await save(key, '');
                        done?.(`${name} is removed from your pages.`);
                    } catch (error) {
                        notify(error.message);
                    }
                });
                box.append(off);
            }
            list.append(box);
        }
        const rows = [];
        const tidy = (item) => ({
            code: String(item.code ?? '').trim().toUpperCase(),
            kind: item.kind,
            value: item.kind === 'delivery' ? 0 : Number(item.value) || 0,
            ends: item.ends || null,
            limit: item.limit === null || item.limit === undefined || item.limit === '' ? null : Number(item.limit),
            on: item.on !== false,
            // a welcome code: only a shopper with no order at the shop yet (by email or phone) can use it
            ...(item.first ? { first: true } : {}),
        });
        const listNow = () => rows.map((row) => row.read());
        let made = 0;
        const add = (item = { code: '', kind: 'percent', value: '', ends: null, limit: null, on: true }, saved = false) => {
            made += 1;
            const n = made;
            const box = el('fieldset', 'le-shop-choice le-shop-code');
            box.append(el('legend', 'le-label', item.code || 'New code'));
            const field = (label, control, hint) => {
                const wrapField = el('div', 'le-field');
                const tag = el('label', 'le-label', label);
                control.id = `le-shop-code-${n}-${label.toLowerCase().replace(/\W+/g, '-')}`;
                tag.htmlFor = control.id;
                wrapField.append(tag, control);
                if (hint) wrapField.append(el('p', 'le-hint', hint));

                return wrapField;
            };
            const code = el('input', 'le-input le-shop-code-name');
            code.type = 'text';
            code.value = item.code ?? '';
            code.placeholder = 'WELCOME10';
            code.autocapitalize = 'characters';
            code.addEventListener('change', () => { code.value = code.value.trim().toUpperCase(); box.querySelector('legend').textContent = code.value || 'New code'; });
            const kind = el('select', 'le-input le-shop-code-kind');
            for (const option of kinds) {
                const choice = el('option', null, option.label);
                choice.value = option.value;
                kind.append(choice);
            }
            kind.value = item.kind ?? 'percent';
            const amount = el('input', 'le-input le-shop-code-value');
            amount.type = 'text';
            amount.inputMode = 'decimal';
            const amountField = field('How much', amount);
            const sayAmount = () => {
                amountField.hidden = kind.value === 'delivery';
                amount.placeholder = kind.value === 'amount' ? example(2000) : '10%';
            };
            amount.value = item.kind === 'delivery' || item.value === '' || item.value === undefined ? '' : item.kind === 'amount' ? (inNaira ? nairaExample(Number(item.value)) : priceLike(String(Number(item.value)), shopSample)) : `${Number(item.value)}%`;
            kind.addEventListener('change', sayAmount);
            sayAmount();
            const ends = el('input', 'le-input le-shop-code-ends');
            ends.type = 'date';
            ends.value = item.ends ?? '';
            const limit = el('input', 'le-input le-shop-code-limit');
            limit.type = 'text';
            limit.inputMode = 'numeric';
            limit.placeholder = '100';
            limit.value = item.limit ?? '';
            const times = Number(used[String(item.code ?? '').toUpperCase()] ?? 0);
            const on = el('label', 'le-check le-shop-code-on');
            const onBox = el('input');
            onBox.type = 'checkbox';
            onBox.checked = item.on !== false;
            on.append(onBox, doc.createTextNode(' Customers can use it now'));
            // Shopify's "Customer eligibility", in one tick: a welcome code for a first order
            const first = el('label', 'le-check le-shop-code-first');
            const firstBox = el('input');
            firstBox.type = 'checkbox';
            firstBox.checked = item.first === true;
            first.append(firstBox, doc.createTextNode(' First order only'));
            const firstHint = el('p', 'le-hint', 'For new customers: someone who has ordered before, with the same email or phone, cannot use it.');
            box.append(
                field('Code', code),
                field('Gives', kind),
                amountField,
                field('Last day (optional)', ends, 'Leave empty to keep it running.'),
                field('How many orders can use it (optional)', limit, 'Leave empty for no limit.'),
            );
            box.append(first, firstHint);
            if (saved) box.append(el('p', 'le-hint le-shop-code-used', times === 1 ? 'Used by 1 order.' : `Used by ${times} orders.`));
            box.append(on);
            const remove = button('le-btn-danger le-shop-remove le-shop-remove-code', 'Remove this code', `Remove ${item.code || 'this code'}`);
            const row = {
                box,
                code,
                read: () => ({
                    code: code.value.trim().toUpperCase(),
                    kind: kind.value,
                    value: kind.value === 'delivery' ? 0 : (kind.value === 'amount' ? (amountOf(amount.value) ?? 0) / 100 : Number(String(amount.value).replace(/[^\d.]/g, '')) || 0),
                    ends: ends.value || null,
                    limit: limit.value.trim() === '' ? null : Number(limit.value.trim()),
                    on: onBox.checked,
                    first: firstBox.checked,
                    typedLimit: limit.value.trim(),
                    typedValue: amount.value.trim(),
                }),
            };
            remove.addEventListener('click', async () => {
                const name = code.value.trim() || 'this code';
                const win = doc.defaultView ?? window;
                if (saved && !(ask ? await ask({ title: `Remove ${name}?`, subtitle: 'Customers can no longer use it once you save.', yes: 'Remove', no: 'Keep it' }) : win.confirm(`Remove ${name}?`))) return;
                rows.splice(rows.indexOf(row), 1);
                box.remove();
            });
            box.append(remove);
            rows.push(row);
            list.append(box);

            return row;
        };
        for (const item of codes.list ?? []) add(item, true);
        const more = button('le-btn-outline le-wide le-shop-add-code', '+ Add a discount code');
        more.addEventListener('click', () => add().code.focus());
        wrap.append(list, more);
        const said = () => JSON.stringify(listNow().map(tidy));
        inputs.push({ spec: { keys: [codes.key], kind: 'offers' }, input: { get value() { return said(); }, focus() { rows[0]?.code.focus(); } }, at: wrap, start: JSON.stringify((codes.list ?? []).map(tidy)), check: () => {
            const seen = new Set();
            for (const [i, item] of listNow().entries()) {
                const name = item.code || `Code ${i + 1}`;
                const focus = () => rows[i]?.code.focus();
                if (!/^[A-Z0-9][A-Z0-9_-]{1,29}$/.test(item.code)) return [`${item.code ? `${item.code}: a` : 'A'} code uses 2 to 30 letters or numbers, like WELCOME10.`, focus];
                if (seen.has(item.code)) return [`${item.code} is in the list twice. Give each code its own name.`, focus];
                seen.add(item.code);
                if (item.kind === 'percent' && !(item.value >= 1 && item.value <= 100)) return [`${name}: enter a percent from 1 to 100.`, focus];
                if (item.kind === 'amount' && !(item.value > 0)) return [`${name}: enter the amount off, like ${example(2000)}.`, focus];
                if (item.typedLimit && !(/^\d+$/.test(item.typedLimit) && Number(item.typedLimit) >= 1)) return [`${name}: enter how many orders can use it as a whole number, like 100, or leave it empty.`, focus];
            }

            return null;
        } });

        return wrap;
    }

    /*
     * A download (LIVE-EDIT-STRUCTURE.md, "A download sold on the page"): the file buyers get once they pay, attached
     * here beside the product with the editor's one upload box. Saved at once, no publish: the next buyer gets it.
     * Without a file the product cannot be bought, and the line says so where the owner is looking.
     */
    function downloadFile(product) {
        const wrap = el('div', 'le-shop-download');
        const said = el('p', 'le-hint le-shop-download-file');
        const sizeOf = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
        const show = (file) => {
            said.replaceChildren();
            if (file) {
                said.append('File buyers download: ', el('strong', '', file.name), ` (${sizeOf(file.size)})`);
            } else {
                said.textContent = 'No file yet. Add the file buyers download: until then nobody can pay for it.';
            }
        };
        show(product.file ?? null);
        wrap.append(said);
        // the only limit on its size: the room the website's storage leaves (its plan, its hosting or extra storage: the host's words, "300 MB")
        const room = config?.downloads?.room;
        if (attachFile) {
            const box = uploadWidget({
                compact: true,
                accept: config?.downloads?.accept || '*/*',
                title: product.file ? 'Replace the file' : 'Upload the file',
                // what it takes, and the figure that really applies (the host's words: the room, or a cap smaller than it)
                hint: `A picture, a video or a document such as a PDF${config?.downloads?.limit ? `. ${config.downloads.limit}` : (room ? `. This website has ${room} free` : '')}`,
                label: `Choose the file buyers of ${product.name} download`,
                onFile: async (file) => {
                    said.textContent = `Uploading ${file.name}…`;
                    try {
                        product.file = await attachFile(product, file, (part) => { said.textContent = `Uploading ${file.name}… ${Math.round(part * 100)}%`; });
                        show(product.file);
                        notify(downloadAttachedWords(product.name, product.file));
                    } catch (error) {
                        show(product.file ?? null);
                        notify(error.message);
                    }
                },
            });
            box.classList.add('le-shop-download-upload');
            wrap.append(box);
        }

        return wrap;
    }

    /* Shared by the Shop form and Ask AI, so both use import validation and the same catalogue/category writes. */
    async function addProduct({ name, price, sku = '', collections = [], photo = null, fromForm = false } = {}) {
        if (!catalogue?.key) throw new Error('This website has no product catalogue.');
        let known = [];
        try { known = await knownSkus(); } catch { known = []; }
        const chosen = (collections ?? []).map((value) => categories.find((category) => category.id === value || category.title === value)?.title).filter(Boolean);
        if (chosen.length !== (collections ?? []).length) throw new Error('Choose a category from this shop.');
        if (!chosen.length) {
            const main = mainShopCollection(categories);
            if (main) chosen.push(main.title);
        }
        const checked = readRows([['name', 'price', 'sku', 'categories'], [String(name ?? ''), String(price ?? ''), String(sku ?? '').trim(), chosen.join('|')]], {
            categories, likes: catalogue.likes, catalogue: own, taken, products: designed, known,
        });
        if (checked.problems.length) throw new Error(checked.problems[0].says.replace(/^Row 2(?: \([^)]*\))?: /, '').replace(/^./, (c) => c.toUpperCase()));
        const product = checked.ready[0];
        if (photo) product.photo = await upload(photo);
        await save(catalogue.key, JSON.stringify([...own, product]));
        const memberships = [];
        for (const category of categories) {
            const parent = categories.some((other) => other !== category && String(other.id).startsWith(`${category.id}/`));
            if (!category.productsKey || !Array.isArray(category.has) || category.has.includes(product.id)) continue;
            if (product.categories.includes(category.id) || parent) {
                const has = [...category.has, product.id];
                await save(category.productsKey, JSON.stringify(has));
                memberships.push({ category, has });
            }
        }
        own.push(product);
        memberships.forEach(({ category, has }) => {
            category.has.splice(0, category.has.length, ...has);
            category.chosen = [...has];
        });
        const pages = doc.defaultView?.liveEditPages;
        const base = pages?.editorBase;
        const like = String(product.like ?? '');
        const folder = like.split('/').filter(Boolean).slice(0, -1).join('/');
        const page = `${folder ? `${folder}/` : ''}${product.id}`;
        const href = base && like ? `${base}${page}` : null;
        // Products reads catalogue.items, while the Shop form owns its separate `own` array.
        // Keep the shared list in sync so the new row is visible in Edit > Products immediately.
        if (Array.isArray(catalogue.items) && !catalogue.items.some((item) => item.id === product.id)) {
            catalogue.items.push({ id: product.id, name: product.name, price: product.price, ...(product.sku ? { sku: product.sku } : {}) });
        }
        if (href && Array.isArray(catalogue.drawn) && !catalogue.drawn.some((one) => one.id === product.id)) {
            catalogue.drawn.push({ id: product.id, href });
        }
        if (href && Array.isArray(pages?.pages) && !pages.pages.some((one) => one.id === page)) {
            pages.pages.push({ id: page, title: product.name, href, kind: 'record', made: true, added: true });
        }
        const message = `${product.name} is added. Press Edit beside it to add its description and more photos.`;
        if (productAdded) productAdded(product, message, { fromForm });
        else done?.(message);
        return product;
    }

    /* Add a product: a name, a price, a photo and its categories. Checked and saved as one row of an import. */
    function addProductForm() {
        const form = el('form', 'le-shop-new-product');
        form.noValidate = true;
        const name = el('input', 'le-input');
        const price = el('input', 'le-input');
        name.id = 'le-shop-new-name';
        price.id = 'le-shop-new-price';
        name.type = price.type = 'text';
        // an example from this shop (it read "Ceramic coating kit" on a clothes shop)
        name.placeholder = designed[0]?.name ? `For example: ${designed[0].name}` : 'Product name';
        // the shop's own price as the example, in its own currency (Ann's Kitchen's CA$, not a naira figure)
        const sample = shopSample;
        price.placeholder = sample || example(15000);
        const labelled = (box, words, hint) => {
            const wrap = el('div', 'le-field');
            const tag = el('label', 'le-label', words);
            tag.htmlFor = box.id;
            wrap.append(tag, box);
            if (hint) wrap.append(el('p', 'le-hint', hint));
            return wrap;
        };
        const sku = el('input', 'le-input');
        sku.id = 'le-shop-new-sku';
        sku.type = 'text';
        sku.placeholder = 'OYK-1020';
        sku.autocapitalize = 'characters';
        form.append(labelled(name, 'Product name'), labelled(price, 'Price', sample ? `Type the amount: it is shown like your other prices, ${sample}.` : `With its figure, as customers read it: ${example(15000)}.`),
            labelled(sku, 'SKU (optional)', 'Your own code for it. Each product’s must be different.'));

        // The editor's one upload box (upload.js), as for every picture.
        let photo = null;
        if (upload) {
            const box = uploadWidget({ compact: true, label: 'Choose its photo', onFile: (file) => { photo = file; } });
            box.classList.add('le-shop-new-photo');
            const wrap = el('div', 'le-field');
            wrap.append(el('span', 'le-label', 'Photo (optional)'), box, el('p', 'le-hint', 'You can add more photos on its page afterwards.'));
            form.append(wrap);
        }

        const choosable = categories.filter((c) => c.productsKey && Array.isArray(c.has)
            && !categories.some((other) => other !== c && String(other.id).startsWith(`${c.id}/`)));
        const mainShop = mainShopCollection(categories);
        const ticks = [];
        if (choosable.length) {
            const box = el('fieldset', 'le-shop-new-categories');
            box.append(el('legend', 'le-label', 'Show it in these categories'));
            for (const category of choosable) {
                const tag = el('label', 'le-check');
                const tick = el('input');
                tick.type = 'checkbox';
                tick.value = category.title;
                tick.checked = category.id === mainShop?.id;
                ticks.push(tick);
                tag.append(tick, doc.createTextNode(` ${category.title}`));
                box.append(tag);
            }
            // named as the shop names it (it said "Shop" where Oxbow Hem's collection of everything is "All clothes")
            form.append(box, el('p', 'le-hint', `New products appear in ${mainShop?.title ? `“${mainShop.title}”` : 'your shop'} automatically. Choose any other categories here too.`));
        }

        const go = el('button', 'le-btn le-shop-new-go', 'Add this product');
        go.type = 'submit';
        form.append(go);
        cancelBeside(form, go);
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const chosen = ticks.filter((t) => t.checked).map((t) => t.value);
            /*
             * The same name twice is almost always the same product added again, because it did not show where the
             * owner looked (6 Dec 2026: a car wash's Shop tab listed two products twice). Asked first, as Shopify
             * warns of a duplicate; the owner can still add a second one.
             */
            const same = (one) => String(one ?? '').trim().toLowerCase() === name.value.trim().toLowerCase();
            const twin = [...own, ...designed].find((one) => same(one.name));
            if (twin && ask && !await ask({ title: `You already have “${twin.name}”`, subtitle: 'Your shop already has a product with this name. Add another one anyway?', yes: 'Add another', no: 'Cancel' })) return;
            go.disabled = true;
            go.textContent = 'Adding…';
            try {
                await addProduct({ name: name.value, price: price.value, sku: sku.value.trim(), collections: chosen, photo, fromForm: true });
            } catch (error) {
                notify(error.message);
                go.disabled = false;
                go.textContent = 'Add this product';
            }
        });

        return form;
    }

    /* Add a product to a shop of cards: its name, price and a line about it, in one of the page's groups of cards. */
    function addCardForm(groups, kinds = [], { everywhere = false } = {}) {
        const form = el('form', 'le-shop-new-product le-shop-new-card');
        form.noValidate = true;
        const labelled = (box, words, hint) => {
            const wrap = el('div', 'le-field');
            const tag = el('label', 'le-label', words);
            tag.htmlFor = box.id;
            wrap.append(tag, box);
            if (hint) wrap.append(el('p', 'le-hint', hint));
            return wrap;
        };
        const name = el('input', 'le-input');
        const price = el('input', 'le-input');
        const line = el('input', 'le-input');
        name.id = 'le-shop-card-name';
        price.id = 'le-shop-card-price';
        line.id = 'le-shop-card-line';
        name.type = price.type = line.type = 'text';
        name.placeholder = designed[0]?.name ? `For example: ${designed[0].name}` : 'Product name';
        // the shop's own price as the example, in its own currency (Ann's Kitchen's CA$, not a naira figure)
        const sample = shopSample;
        price.placeholder = sample || example(15000);
        line.maxLength = 200;
        const group = el('select', 'le-input le-shop-card-group');
        group.id = 'le-shop-card-group';
        // a full group is shown, not chosen: the first with room is (phone walk, 11 Dec 2026: Stillwater's "An hour")
        const optionFor = (one) => {
            const option = el('option', null, one.full ? `${one.label} (full: ${one.full} at most)` : one.label);
            option.value = one.key;
            option.disabled = Boolean(one.full);
            return option;
        };
        for (const one of groups) group.append(optionFor(one));
        let roomy = groups.find((one) => !one.full);
        if (roomy) group.value = roomy.key;
        const kind = el('select', 'le-input le-shop-card-kind');
        kind.id = 'le-shop-card-kind';
        for (const one of kinds) {
            const option = el('option', null, one.label);
            option.value = one.where;
            kind.append(option);
        }
        if (kinds.length) form.append(labelled(kind, 'What are you adding?', 'It is listed with the others of its kind, with a page of its own like theirs.'));
        const nameField = labelled(name, 'Product name');
        form.append(nameField, labelled(price, 'Price', sample ? `Type the amount: it is shown like your other prices, ${sample}.` : `With its figure, as customers read it: ${example(15000)}.`),
            labelled(line, 'Short description (optional)', 'A sentence customers see under its name.'));
        /*
         * A package is asked for as one, with its photo and what is in it, in this same form (owner, 16 Dec 2026: "it says
         * product name" "instead of package name"; "Packages needs a photos too"; "and items in the package").
         */
        const packFields = el('div', 'le-shop-pack-fields');
        packFields.hidden = true;
        let packPhoto = null;
        let uploading = false;
        if (upload) {
            const wrap = el('div', 'le-field le-shop-pack-photo');
            wrap.append(el('p', 'le-label', 'Photo'));
            const row = el('div', 'le-category-photo-row');
            const thumb = el('img', 'le-category-photo-thumb');
            thumb.alt = '';
            thumb.hidden = true;
            const choose = button('le-btn-outline le-shop-pack-photo-choose', '+ Add a photo');
            const box = el('input');
            box.type = 'file';
            box.accept = 'image/*';
            box.hidden = true;
            choose.addEventListener('click', () => box.click());
            box.addEventListener('change', async () => {
                const file = box.files?.[0];
                box.value = '';
                if (!file) return;
                uploading = true;
                choose.disabled = true;
                choose.textContent = 'Uploading the photo\u2026';
                try {
                    packPhoto = await upload(file);
                    thumb.src = packPhoto;
                    thumb.hidden = false;
                    choose.textContent = 'Change photo';
                } catch (error) {
                    notify(error?.message || 'That photo did not upload. Please try again.');
                    choose.textContent = packPhoto ? 'Change photo' : '+ Add a photo';
                } finally {
                    uploading = false;
                    choose.disabled = false;
                }
            });
            row.append(thumb, choose, box);
            wrap.append(row, el('p', 'le-hint', 'Shown on its card.'));
            packFields.append(wrap);
        }
        const has = el('textarea', 'le-input le-shop-pack-has');
        has.id = 'le-shop-card-has';
        has.rows = 4;
        has.placeholder = 'Jollof rice\nGrilled chicken\nA drink';
        packFields.append(labelled(has, 'What\u2019s in it', 'One thing on each line.'));
        form.append(packFields);
        let packing = false;
        const packMode = (on) => {
            packing = Boolean(on);
            packFields.hidden = !packing;
            nameField.querySelector('label').textContent = packing ? 'Package name' : 'Product name';
            name.placeholder = packing ? 'For example: Lunch combo' : (designed[0]?.name ? `For example: ${designed[0].name}` : 'Product name');
            form.querySelector('.le-shop-new-go')?.replaceChildren(packing ? 'Add this package' : 'Add this product');
        };
        /*
         * Not asked (owner, 15 Dec 2026: "anns kitchen is still asking for collection when you're creating a product";
         * chose "Don't ask, put it on the menu"): a new product goes in the first collection with room on the page that
         * shows most of the shop (Ann's Kitchen's menu), or in the collection whose + Add a product opened the form.
         */
        const goesIn = el('p', 'le-hint le-shop-card-goes-in');
        let picked = null;
        const win = doc.defaultView ?? window;
        const pathOf = (address) => { try { return new URL(address, win.location.href).pathname.replace(/\/+$/, ''); } catch { return null; } };
        const mainPath = (() => {
            const counted = new Map();
            const count = (at) => { if (at) counted.set(pathOf(at), (counted.get(pathOf(at)) ?? 0) + 1); };
            /*
             * The page that holds most of the shop's groups of products, from the design cards the host keeps for each
             * (Ann's Kitchen's menu: eight lists, against one on Packages). Not its products: an owner whose new products
             * had gone to Packages had more there than on the menu, so every next one went to Packages too (owner, 15 Dec
             * 2026: "still went and reload to packages and became a package").
             */
            for (const one of Object.values(config?.lists ?? {})) count(one?.shown);
            // a host that keeps no design cards: the page that shows most of the products
            if (!counted.size) for (const one of designed) if (one?.inAList !== false) count(one?.shown);
            return [...counted.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
        })();
        /*
         * Never a package unless its collection was chosen (owner, 15 Dec 2026: "the fact that a prdct redirects to
         * packages after save and become a package is the one to be completely eradicated"): a collection of kinds (a
         * kitchen's Meal packages, Promos) is never where a product goes by itself, from any page, whatever the shop
         * holds. Only its own + Add a product puts one there (form.chooseGroup).
         */
        const plain = (one) => !one.full && !one.kinds && !one.mirrors;
        const firstOnTheMenu = () => groups.find((one) => plain(one) && pathOf(one.where ?? win.location.href) === mainPath) ?? groups.find(plain);
        /*
         * Until every page's collections are read, nothing is offered and Add waits (owner, 16 Dec 2026): a product
         * pressed in before then went to the first list on the page, whatever it was.
         */
        let loading = everywhere;
        const sayWhere = () => {
            if (loading) {
                goesIn.textContent = 'Finding the categories on your menu\u2026';
                goesIn.hidden = false;
                goesIn.classList.remove('le-hint--warn');
                form.querySelector('.le-shop-new-go')?.toggleAttribute('disabled', true);

                return;
            }
            const one = groups.find((g) => g.key === group.value);
            packMode(one?.kinds);
            goesIn.textContent = one?.makesFirst ? `Your shop has no category yet, so it goes in a new one called \u201c${one.label}\u201d${one.page ? ` on ${one.page}` : ''}. Rename it any time under Categories.`
                : one ? `It goes in \u201c${one.label}\u201d${one.page ? ` on ${one.page}` : ''}.`
                : groups.length ? 'Your menu has no category to add it to. Add one under Categories on your menu page first, then add the product.' : '';
            goesIn.classList.toggle('le-hint--warn', !one && groups.length > 0);
            // nothing to say: no empty line between the last field and what follows (owner, 16 Dec 2026: "too much between")
            goesIn.hidden = !goesIn.textContent;
            if (everywhere) form.querySelector('.le-shop-new-go')?.toggleAttribute('disabled', !one);
        };
        form.chooseGroup = (key) => {
            // asked for before the collections are read (a collection's own + Add a product): kept, and checked once they are
            picked = key && (loading || groups.some((one) => one.key === key && !one.full)) ? key : null;
            group.value = picked ?? firstOnTheMenu()?.key ?? '';
            sayWhere();
        };
        if (everywhere) form.append(goesIn);
        else if (groups.length > 1) form.append(labelled(group, 'Category', 'The category it is listed in. Change it later in the product\u2019s form.'));
        const go = el('button', 'le-btn le-shop-new-go', 'Add this product');
        go.type = 'submit';
        /*
         * Every collection of the shop, each under the page it is on (`load()` answers [{ key, label, full?, where?,
         * page }]; `where` is another page's address). Asked once the form is drawn: other pages are read for theirs.
         */
        form.groupsLoaded = async (load) => {
            let every = [];
            try { every = await load(); } catch { every = []; }
            if (!Array.isArray(every) || !every.length) every = groups;
            every = every.filter((one) => !one.mirrors);
            loading = false;
            groups.splice(0, groups.length, ...every);
            const chosenBefore = group.value;
            group.replaceChildren();
            const pages = [];
            for (const one of every) if (!pages.includes(one.page ?? '')) pages.push(one.page ?? '');
            for (const page of pages) {
                const holder = page ? el('optgroup') : group;
                if (page) holder.label = page;
                for (const one of every.filter((g) => (g.page ?? '') === page)) holder.append(optionFor(one));
                if (page) group.append(holder);
            }
            roomy = every.find((one) => !one.full);
            group.value = every.some((one) => one.key === chosenBefore && !one.full) ? chosenBefore : (roomy?.key ?? '');
            if (everywhere) form.chooseGroup(picked);
            form.querySelector('.le-shop-groups-full')?.remove();
            form.querySelector('.le-shop-no-groups')?.remove();
            go.disabled = !roomy || (everywhere && !group.value);
            if (!every.length) form.insertBefore(el('p', 'le-hint le-hint--warn le-shop-no-groups', 'Your shop has no category to add a product to. Make one under Categories first.'), go.parentElement === form ? go : go.parentElement);
            else if (!roomy) form.insertBefore(el('p', 'le-hint le-hint--warn le-shop-groups-full', 'Every category is full. Delete a product from one first, then add yours.'), go.parentElement === form ? go : go.parentElement);
        };
        // every group full: said before the owner types, not after they press Add
        const allFull = groups.length > 0 && !roomy;
        if (allFull) {
            go.disabled = true;
            form.append(el('p', 'le-hint le-hint--warn le-shop-groups-full', groups.length > 1
                ? 'Every group on this page is full. Delete a product from one first, then add yours.'
                : `This list is full: it holds ${groups[0].full} at most. Delete a product from it first, then add yours.`));
        }
        form.append(go);
        cancelBeside(form, go);
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (loading) return notify('One moment: the categories on your menu are still being found.');
            if (!name.value.trim()) return notify(packing ? 'Give the package a name.' : 'Give the product a name.');
            if (uploading) return notify('One moment: the photo is still uploading.');
            if (!/\d/.test(price.value)) return notify(`Give it a price, with its figure: ${example(15000)}.`);
            const same = (one) => String(one ?? '').trim().toLowerCase() === name.value.trim().toLowerCase();
            const twin = designed.find((one) => same(one.name));
            if (twin && ask && !await ask({ title: `You already have “${twin.name}”`, subtitle: 'Your shop already has a product with this name. Add another one anyway?', yes: 'Add another', no: 'Cancel' })) return;
            if (kinds.length) {
                const chosenKind = kinds.find((one) => one.where === kind.value) ?? kinds[0];
                const spec = { name: name.value.trim(), price: price.value.trim(), line: line.value.trim(), where: chosenKind.where };
                const win = doc.defaultView ?? window;
                const here = (() => { try { return new URL(spec.where, win.location.href).pathname.replace(/\/+$/, '') === win.location.pathname.replace(/\/+$/, ''); } catch { return false; } })();
                go.disabled = true;
                go.textContent = 'Adding…';
                if (!here) {
                    // Added on the page that lists its kind, where it shows the moment it is made.
                    try {
                        win.sessionStorage.setItem('le-open-tab', 'Shop');
                        win.sessionStorage.setItem(ADD_CARD_OPEN, JSON.stringify(spec));
                    } catch { /* asked again there */ }
                    win.location.assign(spec.where);

                    return;
                }
                try {
                    await addCard({ name: spec.name, price: spec.price, line: spec.line, kind: spec.where });
                    done?.(`${spec.name} is added to ${chosenKind.label}. It has a page of its own: open it from the list to add its details.`);
                } catch (error) {
                    notify(error.message);
                    go.disabled = false;
                    go.textContent = 'Add this product';
                }

                return;
            }
            // where the form says it goes and nowhere else: with nothing said, nothing is added (never a package by default)
            const chosen = groups.find((one) => one.key === group.value) ?? (everywhere ? null : roomy ?? groups[0]);
            if (!chosen) return notify('Choose the category it goes in.');
            go.disabled = true;
            go.textContent = 'Adding…';
            // added where its collection is, from this page, and the tab drawn again with it: nothing reloads, nothing
            // leaves this page (owner, 16 Dec 2026: chose "Add without leaving")
            if (addsCardsAnywhere) {
                try {
                    const filled = packing ? { ...(packPhoto ? { photo: packPhoto } : {}), items: has.value.split('\n').map((one) => one.trim()).filter(Boolean) } : {};
                    const made = await addCard({ name: name.value.trim(), price: price.value.trim(), line: line.value.trim(), group: chosen.key, ...(chosen.where ? { where: chosen.where } : {}), ...(chosen.makesFirst ? { makesFirst: chosen.label } : {}), ...filled });
                    // its photo and lines not saved on its card: said, with where to add them, never lost without a word
                    const unsaid = made?.unfilled ? ' Its photo and what’s in it were not saved: press it on the page and add them in its form.' : '';
                    done?.(`${name.value.trim()} is added to ${chosen.label}${chosen.where && chosen.page ? ` on ${chosen.page}` : ''}.${unsaid}`, { inPlace: true, shopChanged: true });
                } catch (error) {
                    notify(error.message);
                    go.disabled = false;
                    go.textContent = packing ? 'Add this package' : 'Add this product';
                }

                return;
            }
            if (chosen.where) {
                // on another page: added there, where it shows the moment it is made
                const win = doc.defaultView ?? window;
                try {
                    win.sessionStorage.setItem('le-open-tab', 'Shop');
                    win.sessionStorage.setItem(ADD_CARD_THERE, JSON.stringify({ name: name.value.trim(), price: price.value.trim(), line: line.value.trim(), group: chosen.key, where: chosen.where, label: chosen.label }));
                } catch { /* asked again there */ }
                win.location.assign(chosen.where);

                return;
            }
            try {
                await addCard({ name: name.value.trim(), price: price.value.trim(), line: line.value.trim(), group: chosen.key });
                done?.(`${name.value.trim()} is added to ${chosen.label}.`);
            } catch (error) {
                notify(error.message);
                go.disabled = false;
                go.textContent = 'Add this product';
            }
        });

        return form;
    }

    /* Remove one of the owner's own products: out of the shop and out of every category that shows it. */
    async function removeProduct(product) {
        const win = doc.defaultView ?? window;
        if (!(ask ? await ask({ title: `Remove ${product.name} from your shop?`, subtitle: 'Its page and its place in your categories go too.', yes: 'Remove', no: 'Keep it' }) : win.confirm(`Remove ${product.name} from your shop? Its page and its place in your categories go too.`))) return;
        try {
            await save(catalogue.key, JSON.stringify(own.filter((p) => p.id !== product.id)));
            for (const category of categories) {
                if (category.productsKey && Array.isArray(category.has) && category.has.includes(product.id)) {
                    await save(category.productsKey, JSON.stringify(category.has.filter((id) => id !== product.id)));
                }
            }
            done?.(`${product.name} is removed from your shop.`);
        } catch (error) {
            notify(error.message);
        }
    }

    return { inputs, addProduct };
};
