import { describe, expect, it } from 'vitest';
import { productChanged, productToSave, renderProductForm } from '../../resources/js/product-form.js';

/*
 * A product made of other products (STANDARDS SH-28; Shopify Bundles' components; owner, 14 Dec 2026: "how will shopify
 * handles this", "that's our big question"): its form's Made from lists the shop's products it holds and how many of
 * each, saved in its record, so its stock is counted from theirs. Chat sets the same list.
 */
const combo = { name: 'Jollof Lunch Combo', price: 'CA$22.00', sku: '', desc: '', photos: [], options: [], prices: {} };
const shop = [{ id: 'jollof-lunch-combo', name: 'Jollof Lunch Combo' }, { id: 'jollof-rice', name: 'Jollof rice' }, { id: 'grilled-chicken', name: 'Grilled chicken' }];
const pressed = (container, text) => [...container.querySelectorAll('button')].find((one) => one.textContent.trim() === text);

describe('a bundle is made from other products', () => {
    it('saves what it holds, each once and from 1 to 99, and leaves it out when it holds nothing', () => {
        expect(productToSave({ ...combo, parts: [{ product: 'jollof-rice', quantity: 2 }] }).record.parts).toEqual([{ product: 'jollof-rice', quantity: 2 }]);
        expect(productToSave({ ...combo, parts: [] }).record).not.toHaveProperty('parts');
        expect(productToSave({ ...combo, parts: [{ product: 'jollof-rice', quantity: 0 }] }).error).toBe('Say how many of each product Jollof Lunch Combo holds, from 1 to 99.');
        expect(productToSave({ ...combo, parts: [{ product: 'jollof-rice', quantity: 1 }, { product: 'jollof-rice', quantity: 2 }] }).error).toContain('lists one product twice');
    });

    it('is set by chat as the whole list after the change', () => {
        const changed = productChanged({ ...combo, parts: [{ product: 'jollof-rice', quantity: 1 }] }, { parts: [{ product: 'jollof-rice', quantity: 1 }, { product: 'grilled-chicken', quantity: 1 }] });
        expect(changed.record.parts).toEqual([{ product: 'jollof-rice', quantity: 1 }, { product: 'grilled-chicken', quantity: 1 }]);
    });

    it('offers Made from with the shop’s other products, and saves the rows chosen', async () => {
        const container = document.createElement('div');
        document.body.append(container);
        const saved = [];
        renderProductForm({ container, product: { id: 'jollof-lunch-combo', key: 'shop.product:jollof-lunch-combo', record: { ...combo }, saved: true }, shopProducts: shop, save: async (key, value) => { saved.push([key, JSON.parse(value)]); } });
        const part = container.querySelector('.le-product-part-parts');
        expect(part.hidden).toBe(false);
        expect(part.textContent).toContain('Made from');
        pressed(part, '+ Add a product').click();
        pressed(part, '+ Add a product').click();
        const selects = [...part.querySelectorAll('select')];
        expect([...selects[0].options].map((o) => o.textContent)).toEqual(['Jollof rice', 'Grilled chicken']);
        expect(selects.map((one) => one.value)).toEqual(['jollof-rice', 'grilled-chicken']);
        const many = part.querySelector('.le-product-part-many');
        many.value = '2';
        many.dispatchEvent(new Event('input'));
        pressed(container, 'Save product').click();
        await new Promise((r) => setTimeout(r, 20));
        expect(saved.find(([key]) => key === 'shop.product:jollof-lunch-combo')[1].parts).toEqual([{ product: 'jollof-rice', quantity: 2 }, { product: 'grilled-chicken', quantity: 1 }]);
    });

    it('is not offered where the shop has no other product', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: { id: 'solo', key: 'shop.product:solo', record: { ...combo }, saved: true }, shopProducts: [{ id: 'solo', name: 'Solo' }], save: async () => {} });
        expect(container.querySelector('.le-product-part-parts').hidden).toBe(true);
    });
});
