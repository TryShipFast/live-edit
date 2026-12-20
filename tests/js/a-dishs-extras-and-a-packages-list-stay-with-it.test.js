import { describe, expect, it } from 'vitest';
import { productChanged, productToSave, renderProductForm } from '../../resources/js/product-form.js';

/*
 * Store step 4d.3c (owner, 20 Dec 2026: "if i swap my theme or template, will i look my data ? so think about it."): a
 * dish's groups of extras (`takes`) and a package's What's in it (`has`) are its record's, so a theme change takes them
 * along. The form edits neither (its card's Extras and list do), so saving it, by click or by chat, keeps both as they
 * were, and the theme's other layout it is drawn in (`template`) too.
 */
const pack = () => ({
    name: 'Suya and Jollof Family Feast', price: 'CA$75.00', sku: '', desc: '', photos: ['dish-2.jpg'], options: [], prices: {},
    fields: { serves: 'Serves 4' },
    has: ['Suya for four', 'Jollof rice', 'Zobo'],
    takes: ['sides', 'drinks'],
});
const press = (form, words) => [...form.querySelectorAll('button')].find((one) => one.textContent.trim() === words);

describe('a dish\'s extras and a package\'s list', () => {
    it('are kept as they are when the record is saved or changed by chat', () => {
        expect(productToSave(pack()).record).toMatchObject({ has: ['Suya for four', 'Jollof rice', 'Zobo'], takes: ['sides', 'drinks'] });
        expect(productToSave({ ...pack(), template: 'one-size' }).record.template).toBe('one-size');
        const { has, takes, ...plain } = pack();
        expect(Object.keys(productToSave(plain).record)).not.toContain('has');
        expect(Object.keys(productToSave(plain).record)).not.toContain('takes');

        const { record } = productChanged(pack(), { price: 'CA$80.00' });
        expect(record.price).toBe('CA$80.00');
        expect(record.has).toEqual(['Suya for four', 'Jollof rice', 'Zobo']);
        expect(record.takes).toEqual(['sides', 'drinks']);
    });

    it('stay with it when its form is saved', async () => {
        const container = document.createElement('div');
        const saved = [];
        renderProductForm({ container, product: { id: 'suya-family-feast', key: 'shop.product:suya-family-feast', record: pack(), priced: true },
            save: async (key, value) => saved.push([key, value]) });
        const name = [...container.querySelectorAll('input')].find((one) => one.value === 'Suya and Jollof Family Feast');
        name.value = 'Family Feast';
        name.dispatchEvent(new Event('input', { bubbles: true }));

        press(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        const record = JSON.parse(saved[0][1]);
        expect(record.name).toBe('Family Feast');
        expect(record.has).toEqual(['Suya for four', 'Jollof rice', 'Zobo']);
        expect(record.takes).toEqual(['sides', 'drinks']);
    });
});
