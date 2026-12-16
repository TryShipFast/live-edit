import { describe, expect, it } from 'vitest';
import { renderProductForm } from '../../resources/js/product-form.js';

/*
 * Owner, 10 Dec 2026: "just like only on shop can products be edited". A product sold by its card alone (a dish, a
 * treatment, a voucher) is edited in the product form too, which offers only what its card shows.
 */
const dish = (card) => ({
    id: 'jollof-rice', key: 'shop.product:jollof-rice', saved: false, priced: false, card,
    record: { name: 'Jollof Rice', price: 'CA$14.00', sku: '', desc: 'Smoky party jollof.', photos: [], options: [], prices: {} },
});
const shown = (container) => [...container.querySelectorAll('.le-product-part')].filter((part) => !part.hidden).map((part) => part.querySelector('h3')?.textContent ?? part.getAttribute('aria-label'));
const labels = (container) => [...container.querySelectorAll('.le-product-part-words label')].map((one) => one.textContent.trim());

describe('a product sold by its card is edited in its form', () => {
    it('offers its name and price, and its description and photo only where its card shows them', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: dish({ photo: false, desc: true, sku: false }), save: async () => {} });
        expect(shown(container)).toEqual(['Name and price']);
        expect(labels(container)).toEqual(['Name', 'Price', 'Description']);

        const plain = document.createElement('div');
        renderProductForm({ container: plain, product: dish({ photo: true, desc: false, sku: false }), save: async () => {} });
        expect(shown(plain)).toEqual(['Photos', 'Name and price']);
        expect(labels(plain)).toEqual(['Name', 'Price']);
    });

    it('says its card and checkout show it once saved', async () => {
        const container = document.createElement('div');
        const saved = [];
        let said = '';
        const form = renderProductForm({ container, product: dish({ photo: false, desc: false, sku: false }), save: async (key, value) => { saved.push([key, JSON.parse(value)]); }, done: (message) => { said = message; } });
        await form.saveNow();
        expect(saved).toEqual([['shop.product:jollof-rice', expect.objectContaining({ name: 'Jollof Rice', price: 'CA$14.00', options: [] })]]);
        expect(said).toBe('Jollof Rice is saved: its card and checkout show it.');
    });
});
