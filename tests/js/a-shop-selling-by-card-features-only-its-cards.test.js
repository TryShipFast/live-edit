// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { COL, gridRows, productsPlan, rowCells } from '../../resources/js/products.js';
import { renderProductForm } from '../../resources/js/product-form.js';

/*
 * Featured on a shop that sells by card (Ann's Kitchen: dishes and packages with no page of their own). The site sends
 * `featured.can`, the products with a card to show on the home page; an extra, only ever added to a dish, has none. A
 * tick on it is refused in the Products grid, saying why, and the product form does not offer it
 * (LIVE-EDIT-STRUCTURE.md, "The Products grid", Featured).
 */

const products = () => [
    { id: 'jollof-rice', name: 'Jollof Rice', read: { name: { words: 'Jollof Rice' }, price: { words: 'CA$12.00' }, sku: { words: '' }, sizes: [] } },
    { id: 'extra-beef', name: 'Beef', read: { name: { words: 'Beef' }, price: { words: 'CA$4.00' }, sku: { words: '' }, sizes: [] } },
];
const featured = { key: 'structure:products:home', has: ['suya-family-feast'], title: 'Featured', can: ['jollof-rice', 'suya-family-feast'] };

describe('Featured on a shop that sells by card', () => {
    it('ticks a dish onto the home page', () => {
        const list = products();
        const rows = gridRows(list);
        const cells = rows.map((row) => rowCells(row, list, { featured }));
        cells[0][COL.featured] = '1';
        const plan = productsPlan(list, rows, cells, { featured });
        expect(plan.refused).toEqual([]);
        expect(plan.lists).toEqual([{ key: 'structure:products:home', value: JSON.stringify(['suya-family-feast', 'jollof-rice']), title: 'Featured', count: 2 }]);
    });

    it('refuses an extra, saying why, and saves nothing', () => {
        const list = products();
        const rows = gridRows(list);
        const cells = rows.map((row) => rowCells(row, list, { featured }));
        cells[0][COL.featured] = '1';
        cells[1][COL.featured] = '1';
        const plan = productsPlan(list, rows, cells, { featured });
        expect(plan.refused).toEqual(["Beef can't go on your home page: it is only sold with another product. Untick it under Featured."]);
        expect(plan.lists).toEqual([]);
    });

    it('lets every product be ticked when the site sends no list (a shop of product pages)', () => {
        const list = products();
        const rows = gridRows(list);
        const open = { ...featured, can: undefined };
        const cells = rows.map((row) => rowCells(row, list, { featured: open }));
        cells[1][COL.featured] = '1';
        expect(productsPlan(list, rows, cells, { featured: open }).refused).toEqual([]);
    });

    it('offers "Show it on your home page" in the product form only for a product with a card there', () => {
        const formFor = (id) => {
            const container = document.createElement('div');
            const record = { name: id, price: 'CA$4.00', photos: [], options: [] };
            renderProductForm({ container, product: { id, key: `shop.product:${id}`, record, saved: true }, collections: [], featured, save: async () => {}, done: () => {} });

            return Boolean(container.querySelector('.le-product-featured input'));
        };
        expect(formFor('jollof-rice')).toBe(true);
        expect(formFor('extra-beef')).toBe(false);
    });
});
