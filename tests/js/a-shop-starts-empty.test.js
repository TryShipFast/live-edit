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
    it('is offered first while the shop has the template\'s samples, and asks the editor', () => {
        // owner, 15 Dec 2026: "give them a link to start afresh and that removes sample data"
        let asked = 0;
        const tab = panel({ startEmpty: () => { asked += 1; } });
        const button = tab.querySelector('.le-shop-start-empty');

        expect(button.textContent).toBe('Start afresh');
        expect(tab.firstElementChild.dataset.shopPart).toBe('afresh');
        // owner, 16 Dec 2026: "make sure it's in a layman terms and not AI jargons"
        expect(tab.querySelector('.le-shop-afresh-say').textContent).toBe('These products and categories are samples that show the design. Swap them for your own.');
        expect(tab.querySelector('.le-shop-afresh .le-hint').textContent).toBe('Clears all the samples so you can add your own. Anything you added stays.');
        button.click();
        expect(asked).toBe(1);
    });

    it('is not offered once only the owner\'s own are left', () => {
        const own = panel({ startEmpty: () => {}, config: { products: [{ id: 'n1_rice', name: 'Rice', price: '₦2,000', copy: true, list: 'menu', item: 'n1_rice' }] } });

        expect(own.querySelector('.le-shop-start-empty')).toBeNull();
        expect(panel({ startEmpty: () => {}, categories: [{ id: 'mine', title: 'Mine', made: true }] , config: { products: [] } }).querySelector('.le-shop-start-empty')).toBeNull();
    });

    it('is not offered where the editor cannot do it, or with no products', () => {
        expect(panel().querySelector('.le-shop-start-empty')).toBeNull();
        expect(panel({ startEmpty: () => {}, config: { products: [] } }).querySelector('.le-shop-start-empty')).toBeNull();
    });

    it('takes the design\'s own code off the page with its line, its code and its discount', async () => {
        // owner, 15 Dec 2026: "you added a sample delivery and discount no one can delete"
        const container = document.createElement('div');
        const saved = [];
        renderShopPanel({
            container,
            config: {
                products: [],
                fields: [
                    { label: 'Promo code', kind: 'text', value: 'FIRSTPLATE', keys: ['code'], lineKeys: ['line'] },
                    { label: 'Promo discount', kind: 'text', value: '10%', keys: ['percent'], lineKeys: ['line'] },
                ],
                offers: { key: 'shop.offers', list: [], used: {} },
            },
            save: async (key, value) => { saved.push([key, value]); },
            done: () => {},
            ask: async () => true,
        });
        container.querySelector('.le-shop-remove-page-code').click();
        await new Promise((r) => setTimeout(r, 0));

        expect(saved).toEqual([['line', ''], ['code', ''], ['percent', '']]);
    });

    it('names the pages it deletes in the Publish review', () => {
        const said = describeStructure('structure:removed', null, '["car-wax","interior"]', { pages: [{ id: 'car-wax', title: 'Car wax' }, { id: 'interior', title: 'Interior' }] });

        expect(said.after).toBe('Deleted the pages Car wax and Interior');
        expect(describeStructure('structure:removed', null, '["products/wheel-and-tyre-cleaner"]', { pages: [] }).after).toBe('Deleted the page Wheel and tyre cleaner');
    });
});
