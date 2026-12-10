import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * Novice walk, 10 Dec 2026, Ann's Kitchen: its dishes are cards on its menu page, with no page of their own. Their bin
 * deleted nothing; the pencil, which opens the menu, is where a card is deleted.
 */
describe('a product that is a card on a shared page', () => {
    it('has a pencil to its page and no bin; one with a page of its own has both', () => {
        const container = document.createElement('div');
        renderShopPanel({
            container,
            config: { products: [{ id: 'asun', name: 'Asun', shown: '/edit/menu' }, { id: 'wax', name: 'Wax', href: '/edit/products/wax' }] },
            save: async () => {},
            deleteListed: () => {},
        });
        const row = (name) => [...container.querySelectorAll('.le-shop-product')].find((one) => one.textContent.includes(name));

        expect(row('Asun').querySelector('.le-shop-edit')).not.toBeNull();
        expect(row('Asun').querySelector('.le-shop-delete-listed')).toBeNull();
        expect(row('Wax').querySelector('.le-shop-delete-listed')).not.toBeNull();
    });

    it('offers no Start with an empty shop where every product is a card on a shared page', () => {
        const only = (products) => {
            const container = document.createElement('div');
            renderShopPanel({ container, config: { products }, save: async () => {}, startEmpty: () => {} });

            return container.querySelector('.le-shop-start-empty');
        };
        expect(only([{ id: 'asun', name: 'Asun', shown: '/edit/menu' }])).toBeNull();
        expect(only([{ id: 'wax', name: 'Wax', href: '/edit/products/wax' }])).not.toBeNull();
    });
});
