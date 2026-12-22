import { describe, expect, it } from 'vitest';
import { renderCategoryProducts } from '../../resources/js/pages.js';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * A store theme's rows of products drawn from a collection with no page of its own (a gift guide's budgets, New in:
 * `data-kit-collection-products`), each filled with Choose products in the Shop tab, as Shopify's featured-collection
 * section is (owner, 22 Dec 2026, Sabi Store: "Keep the tabs"). The host hands them over as window.liveEditPages.rows.
 */
const rows = [
    { key: 'structure:products:rows/gifts-under-15000', handle: 'gifts-under-15000', title: 'Gifts under ₦15,000', has: ['satin-bonnet', 'washed-cap', 'mug'], chosen: null, shows: 2 },
    { key: 'structure:products:rows/new-in', handle: 'new-in', title: 'New in', has: ['washed-cap'], chosen: ['washed-cap'], shows: 4 },
];

describe('a row of products in the Shop tab', () => {
    it('lists each row with what it holds and only Choose products: no rename, delete, copy or open', () => {
        const container = document.createElement('div');
        const asked = [];
        renderShopPanel({ container, config: { products: [], fields: [] }, save: async () => {}, rows, categoryProducts: (row) => asked.push(row) });

        const listed = [...container.querySelectorAll('.le-shop-collection-row')];
        expect(listed.map((row) => [row.querySelector('.le-shop-name').textContent, row.querySelector('.le-shop-count').textContent])).toEqual([
            ['Gifts under ₦15,000', '3 products · shows the first 2'], ['New in', '1 product'],
        ]);
        expect(container.querySelector('.le-shop-rows').closest('.le-shop-section').textContent).toContain('Press Choose products to pick what each one shows.');
        for (const row of listed) {
            expect(row.querySelector('.le-category-rename, .le-category-delete, .le-category-duplicate, .le-category-open')).toBeNull();
        }
        listed[0].querySelector('.le-category-products').click();
        expect(asked[0]).toMatchObject({ title: 'Gifts under ₦15,000', productsKey: 'structure:products:rows/gifts-under-15000', has: ['satin-bonnet', 'washed-cap', 'mug'], row: true });
    });

    it('has no rows part without Choose products or without rows', () => {
        const container = document.createElement('div');
        renderShopPanel({ container, config: { products: [], fields: [] }, save: async () => {}, rows: [], categoryProducts: () => {} });
        expect(container.querySelector('.le-shop-rows')).toBeNull();
        renderShopPanel({ container, config: { products: [], fields: [] }, save: async () => {}, rows });
        expect(container.querySelector('.le-shop-rows')).toBeNull();
    });

    it('saves the products ticked for the row under its key, and says it is a row', async () => {
        const body = document.createElement('div');
        const foot = document.createElement('div');
        const said = {};
        const saved = [];
        const done = [];
        const ui = { body, foot, title: (t) => (said.title = t), subtitle: (t) => (said.subtitle = t) };
        const products = [{ id: 'satin-bonnet', name: 'Satin bonnet' }, { id: 'washed-cap', name: 'Washed cap' }, { id: 'mug', name: 'Mug' }];
        const picker = renderCategoryProducts({ ui, category: { ...rows[0], productsKey: rows[0].key, row: true }, products, save: async (key, value) => saved.push([key, value]), done: (m) => done.push(m), notify: () => {} });
        expect(said.subtitle).toBe('Tick the products this row shows. A product left out stays in your shop.');
        picker.set(['mug', 'satin-bonnet']);
        foot.querySelector('.le-save-products').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(saved).toEqual([['structure:products:rows/gifts-under-15000', JSON.stringify(['satin-bonnet', 'mug'])]]);
        expect(done).toEqual(['Gifts under ₦15,000 now shows 2 products.']);
    });
});

describe('a row of products by chat', () => {
    it('tells the chat each product\u2019s rows among its collections, by the row\u2019s name', async () => {
        const { pageForTheChat } = await import('../../resources/js/chat-page.js');
        const { rowCollections } = await import('../../resources/js/products.js');
        document.body.innerHTML = '<main><p>Home</p></main>';
        window.liveEditPages = { categories: [{ id: 'shop', title: 'Shop all', productsKey: 'p.shop', has: ['satin-bonnet', 'mug'] }], rows, catalogue: { key: 'structure:catalogue', items: [] } };
        window.liveEditShop = { records: '/x', recordsRead: { join: ' · ', products: [
            { id: 'satin-bonnet', record: { name: 'Satin-lined bonnet', price: '₦6,500', photos: [] } },
            { id: 'mug', record: { name: 'Ceramic mugs, pair', price: '₦9,000', photos: [] } },
        ] } };
        const { products, product_creation: creation } = pageForTheChat(document);
        // the server takes a row's name in change_product's collections from here (ChatAboutThePage)
        expect(creation.rows).toEqual([{ title: 'Gifts under ₦15,000' }, { title: 'New in' }]);
        expect(products.find((p) => p.id === 'satin-bonnet').collections).toEqual(['Shop all', 'Gifts under ₦15,000']);
        expect(products.find((p) => p.id === 'mug').collections).toEqual(['Shop all', 'Gifts under ₦15,000']);
        // change_product's collections are saved to a row under its own key, as Choose products saves it
        expect(rowCollections(rows).map((one) => [one.title, one.productsKey, one.row])).toEqual([
            ['Gifts under ₦15,000', 'structure:products:rows/gifts-under-15000', true], ['New in', 'structure:products:rows/new-in', true],
        ]);
        delete window.liveEditShop;
        delete window.liveEditPages;
    });
});
