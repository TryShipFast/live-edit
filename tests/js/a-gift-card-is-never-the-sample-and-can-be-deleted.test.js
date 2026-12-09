import { describe, expect, it } from 'vitest';
import { readRows } from '../../resources/js/catalogue.js';
import { renderProductsList } from '../../resources/js/product-form.js';

/*
 * Owner, 9 Dec 2026 (Car Wash Auto): the samples deleted one by one, the two gift cards stayed, as Your products never
 * listed them; and a product added then was drawn as a gift card, the only sample left in the shop.
 */
const categories = [{ id: 'shop', title: 'Car care shop', has: ['gift-card-25'], productsKey: 'shop.products' }];
const likes = [
    { id: 'products/carnauba-paste-wax', product: 'carnauba-paste-wax', title: 'Carnauba paste wax', price: '₦24,000' },
    { id: 'products/gift-card-25', product: 'gift-card-25', title: 'Car care gift card', price: '₦25,000', gift: true },
];

describe('a gift card', () => {
    it('is never the sample a new product is made like, unless the row asks for it', () => {
        const made = (looksLike = '') => readRows([['name', 'price', 'categories', 'looks like'], ['Scratch out', '₦5,000', 'Car care shop', looksLike]], { categories, likes }).ready[0];

        expect(made().like).toBe('products/carnauba-paste-wax');
        expect(made('Car care gift card').like).toBe('products/gift-card-25');
    });

    it('is listed in Your products, opening its page, with Delete', () => {
        const container = document.createElement('div');
        const opened = [];
        const deleted = [];
        renderProductsList({ container, products: [], open: (one) => opened.push(one.id), giftCards: [{ id: 'gift-card-25', name: 'Car care gift card, ₦25,000', gift: true }], removeGift: (one) => deleted.push(one.id) });

        const row = container.querySelector('.le-products-list-gift');
        expect(row.textContent).toContain('Car care gift card, ₦25,000');
        expect(container.textContent).not.toContain('No products yet.');
        row.querySelector('.le-products-list-open').click();
        row.querySelector('.le-products-list-delete').click();
        expect(opened).toEqual(['gift-card-25']);
        expect(deleted).toEqual(['gift-card-25']);
    });
});
