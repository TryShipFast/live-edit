import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * Owner, 9 Dec 2026: "can i delete collections now?" then "no way to delete". Each collection in the Shop tab has
 * Rename and Delete, except the shop's own collection (the shop page, every product).
 */
const categories = () => [
    { id: 'shop', title: 'Car care shop', href: '/shop/', productsKey: 'shop.products', has: ['wax', 'soap'] },
    { id: 'shop/paint', title: 'Paint and trim', href: '/shop/paint/', productsKey: 'paint.products', has: ['wax'] },
];
const panel = (more = {}) => {
    const container = document.createElement('div');
    renderShopPanel({ container, config: { products: [{ id: 'wax', name: 'Wax', price: '₦24,000' }] }, save: async () => {}, notify: () => {}, newCategory: () => {}, categories: categories(), ...more });

    return container;
};

describe('a collection in the Shop tab', () => {
    it('offers Rename and Delete on each collection but the shop itself', () => {
        const container = panel({ renameCategory: async () => {}, deleteCategory: () => {} });
        const rows = [...container.querySelectorAll('.le-shop-category')];

        expect(rows[0].querySelector('.le-category-rename, .le-category-delete')).toBeNull();
        expect(rows[1].querySelector('.le-category-rename').getAttribute('aria-label')).toBe('Rename Paint and trim');
        expect(rows[1].querySelector('.le-category-delete').getAttribute('aria-label')).toBe('Delete Paint and trim');
    });

    it('asks the editor to delete it, and renames it with the name typed', async () => {
        const deleted = [];
        const renamed = [];
        const container = panel({ renameCategory: async (category, title) => { renamed.push([category.id, title]); }, deleteCategory: (category) => deleted.push(category.id) });
        const row = () => container.querySelectorAll('.le-shop-category')[1];

        row().querySelector('.le-category-delete').click();
        expect(deleted).toEqual(['shop/paint']);

        row().querySelector('.le-category-rename').click();
        row().querySelector('input').value = 'Paint & trim';
        row().querySelector('.le-category-rename-save').click();
        await new Promise((r) => setTimeout(r, 0));
        expect(renamed).toEqual([['shop/paint', 'Paint & trim']]);
    });

    it('offers neither where the editor cannot do them', () => {
        expect(panel().querySelector('.le-category-rename, .le-category-delete')).toBeNull();
    });
});
