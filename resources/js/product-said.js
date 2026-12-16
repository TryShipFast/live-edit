/*
 * A product's change, said in words.
 *
 * A product is saved under one key (`shop.product:<id>`) as one record: its name, price, SKU, description, photos,
 * options and the price of each choice. The Changes panel and History printed that record as it is stored, cut off:
 * `{"name":"Car wash","price":"3500","sku":"CAR-WASH","desc":"Tell your c…` (owner, 9 Dec 2026: "is not user
 * friendly"). This names the product and says only what changed, the way the form asks for it: "Price 3,000",
 * struck through, over "Price 3,500".
 */

import { plainWords } from './rich-desc.js';

const PRODUCT_KEY = /^shop\.product:/;

export const isAProductKey = (key) => PRODUCT_KEY.test(String(key ?? ''));

const recordOf = (value) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
    if (typeof value !== 'string' || value.trim() === '') return null;
    try {
        const read = JSON.parse(value);

        return read && typeof read === 'object' && !Array.isArray(read) ? read : null;
    } catch {
        return null;
    }
};

const words = (value, most = 50) => {
    const said = String(value ?? '').replace(/\s+/g, ' ').trim();
    if (said.length <= most) return said;
    const cut = said.slice(0, most);

    return `${cut.slice(0, cut.lastIndexOf(' ') > most * 0.6 ? cut.lastIndexOf(' ') : most).trim()}…`;
};

const few = (items, most = 3) => (items.length > most ? `${items.slice(0, most).join(', ')} and ${items.length - most} more` : items.join(', '));

/* Each part of a record as the form names it, or null where it has none. */
const PARTS = [
    ['Name', (record) => (record.name ? `“${words(record.name)}”` : null)],
    ['Price', (record) => (record.price ? String(record.price) : null)],
    ['SKU', (record) => (record.sku ? String(record.sku) : null)],
    ['Description', (record) => (record.desc ? `“${words(plainWords(record.desc))}”` : null)],
    ['Photos', (record) => {
        const photos = Array.isArray(record.photos) ? record.photos.filter(Boolean) : [];

        return photos.length ? `${photos.length} photo${photos.length === 1 ? '' : 's'}` : null;
    }],
    ['Choices', (record) => {
        const options = Array.isArray(record.options) ? record.options : [];
        const said = options.map((option) => `${option?.name ?? ''}: ${few((option?.values ?? []).map(String))}`).filter((one) => !one.startsWith(': '));

        return said.length ? said.join('; ') : null;
    }],
    ['Prices of choices', (record) => {
        const prices = record.prices && typeof record.prices === 'object' ? Object.entries(record.prices) : [];
        const said = prices.filter(([, set]) => set?.price).map(([choice, set]) => `${choice} ${set.price}`);

        return said.length ? few(said) : null;
    }],
];

/*
 * { label, before, after, lines } for a product's key, or null for any other key. `before` and `after` say the parts
 * that changed, old and new; `lines` says each change on its own ("Price: 3,000 → 3,500"), for History.
 */
export const productChangeSaid = (key, before, after) => {
    if (!isAProductKey(key)) return null;
    const was = recordOf(before);
    const now = recordOf(after);
    const name = words(now?.name || was?.name || 'A product', 40);
    const label = `Product: ${name}`;

    if (!now) {
        return { label, before: null, after: 'Deleted from your shop', lines: ['Deleted from your shop'] };
    }
    if (!was) {
        // its first save in the form: a design's product is not new to the shop (novice walk, 10 Dec 2026: a dish
        // renamed and repriced read "Added to your shop")
        const said = ['Saved in its form', now.price ? `at ${now.price}` : ''].filter(Boolean).join(' ');

        return { label, before: null, after: said, lines: [said] };
    }

    const changed = PARTS
        .map(([part, read]) => ({ part, old: read(was), new: read(now) }))
        .filter((one) => one.old !== one.new);
    if (!changed.length) return { label, before: null, after: 'Saved as it was', lines: ['Saved as it was'] };

    const side = (which) => changed.map((one) => `${one.part} ${one[which] ?? '(none)'}`).join(' · ');

    return {
        label,
        before: side('old'),
        after: side('new'),
        lines: changed.map((one) => (one.old === null ? `${one.part}: added ${one.new}`
            : one.new === null ? `${one.part}: removed`
                : `${one.part}: ${one.old} → ${one.new}`)),
    };
};
