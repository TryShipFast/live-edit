import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';
import { describeStructure } from '../../resources/js/pages.js';

/*
 * Owner, 9 Dec 2026: "sample product are just for templates", "starting afresh a new product and collection from
 * ground up". The Shop tab offers to delete every product and collection in one go.
 */
const panel = (more = {}) => {
    const container = document.createElement('div');
    renderShopPanel({ container, config: { products: [{ id: 'wax', name: 'Wax', price: '₦24,000', href: '/edit/products/wax' }] }, save: async () => {}, notify: () => {}, newCategory: () => {}, categories: [], ...more });

    return container;
};

describe('starting with an empty shop', () => {
    it('is offered while the shop has products, and asks the editor', () => {
        let asked = 0;
        const button = panel({ startEmpty: () => { asked += 1; } }).querySelector('.le-shop-start-empty');

        expect(button.textContent).toBe('Start with an empty shop');
        button.click();
        expect(asked).toBe(1);
    });

    it('is not offered where the editor cannot do it, or with no products', () => {
        expect(panel().querySelector('.le-shop-start-empty')).toBeNull();
        expect(panel({ startEmpty: () => {}, config: { products: [] } }).querySelector('.le-shop-start-empty')).toBeNull();
    });

    it('names the pages it deletes in the Publish review', () => {
        const said = describeStructure('structure:removed', null, '["car-wax","interior"]', { pages: [{ id: 'car-wax', title: 'Car wax' }, { id: 'interior', title: 'Interior' }] });

        expect(said.after).toBe('Deleted the pages Car wax and Interior');
        expect(describeStructure('structure:removed', null, '["products/wheel-and-tyre-cleaner"]', { pages: [] }).after).toBe('Deleted the page Wheel and tyre cleaner');
    });
});
