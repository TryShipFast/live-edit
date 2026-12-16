import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * Owner, 16 Dec 2026: "a shop is a shop irrespective of which page i'm on"; "the shop should allow the owner to setup
 * their shop". The Shop tab lists the shop's collections, with Rename, Delete and + Add a product, from a page that does
 * not draw them (Ann's Kitchen's home page: its courses are on the menu), read from the page they are on.
 */
const config = { products: [{ id: 'rice', name: 'Rice', price: 'CA$10.00' }], collectionsOn: ['/menu/'] };
const panel = (more = {}) => {
    const container = document.createElement('div');
    renderShopPanel({ container, config, save: async () => {}, notify: () => {}, groupCollectionActions: { rename: async () => {}, remove: () => {}, create: async () => {} }, ...more });

    return container;
};

describe('the Shop tab on a page that does not draw the collections', () => {
    it('says it is reading them while the page they are on is read', () => {
        const container = panel({ groupCollectionsReading: () => true });
        expect(container.textContent).toContain('Reading your collections');
        expect(container.querySelector('.le-open-collections')).toBeNull();
    });

    it('lists them once read, each changed here and opened on its own page', () => {
        const container = panel({
            groupCollections: () => [{ key: 'menu.courses.rice-meals', title: 'Rice meals', products: [{ name: 'Rice' }], headingKey: 'menu.courses.rice-meals.title', removable: true, place: 'Build your plate: the menu', where: '/menu/' }],
        });
        const row = container.querySelector('.le-shop-category');
        expect(row.textContent).toContain('Rice meals');
        expect(row.textContent).toContain('1 product: Rice');
        expect(row.querySelector('.le-category-rename')).not.toBeNull();
        expect(row.querySelector('.le-category-delete')).not.toBeNull();
        expect(row.querySelector('.le-category-open').textContent).toBe('Open its page');
        expect(container.querySelector('.le-open-collections')).toBeNull();
    });

    it('still offers the way to them when their page cannot be read', () => {
        const container = panel();
        expect(container.querySelector('.le-open-collections')).not.toBeNull();
    });
});
