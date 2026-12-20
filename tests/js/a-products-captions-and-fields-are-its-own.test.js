import { describe, expect, it } from 'vitest';
import { productChanged, productToSave, renderProductForm } from '../../resources/js/product-form.js';
import { pageForTheChat } from '../../resources/js/chat-page.js';

/*
 * Store step 4c.2b (owner, 19 Dec 2026: "Yes, product fields"; "Templates are like clothes or skin"): the line under
 * each photo (Shopify's media alt text) and a theme's own fields (Shopify's metafields: a clothes shop's cloth and how
 * it is cut) are the product's, kept in its record, so any theme it wears shows them. Clicks, chat and voice are one.
 */
const jacket = () => ({
    name: 'Denim chore jacket', price: '₦92,000', sku: 'OXH-1003', desc: '', photos: ['door.jpg', 'worn.jpg'],
    options: [], prices: {},
    captions: { 'door.jpg': 'On a door, in Light wash' },
    fields: { cut: 'roomy', cloth: 'Denim' },
});
const declared = [
    { field: 'cut', label: 'How it is cut', choices: [{ value: 'close', label: 'Close to the body' }, { value: 'true', label: 'True to size' }, { value: 'roomy', label: 'Roomy' }] },
    { field: 'cloth', label: 'Cloth', choices: [{ value: 'Cotton', label: 'Cotton' }, { value: 'Denim', label: 'Denim' }] },
];
const by = (form, label) => [...form.querySelectorAll('[aria-label]')].find((one) => one.getAttribute('aria-label') === label);
const press = (form, words) => [...form.querySelectorAll('button')].find((one) => one.textContent.trim() === words);
const labelled = (form, words) => { const tag = [...form.querySelectorAll('label')].find((one) => one.textContent.trim() === words); return tag ? form.querySelector(`#${CSS.escape(tag.htmlFor)}`) : null; };

describe('a product\'s captions and its theme\'s fields', () => {
    it('are saved with it; a caption of a photo it no longer shows goes', () => {
        expect(productToSave(jacket()).record.captions).toEqual({ 'door.jpg': 'On a door, in Light wash' });
        expect(productToSave(jacket()).record.fields).toEqual({ cut: 'roomy', cloth: 'Denim' });
        expect(productToSave({ ...jacket(), photos: ['worn.jpg'] }).record.captions).toEqual({});
        const { captions, fields, ...old } = jacket();
        expect(Object.keys(productToSave(old).record)).not.toContain('captions');
        expect(Object.keys(productToSave(old).record)).not.toContain('fields');
        expect(productToSave({ ...jacket(), captions: { 'door.jpg': 'x'.repeat(201) } }).error).toMatch(/200 letters/);
    });

    it('are changed by chat as the form changes them, a caption staying with its photo', () => {
        const { record } = productChanged(jacket(), { captions: [{ photo: 2, caption: 'Worn by a model 180 cm tall' }], main_photo: 2, fields: [{ field: 'cut', value: 'close' }, { field: 'cloth', value: '' }] });
        expect(record.photos).toEqual(['worn.jpg', 'door.jpg']);
        expect(record.captions).toEqual({ 'door.jpg': 'On a door, in Light wash', 'worn.jpg': 'Worn by a model 180 cm tall' });
        expect(record.fields).toEqual({ cut: 'close' });
        expect(productChanged(jacket(), { captions: [{ photo: 3, caption: 'x' }] }).error).toMatch(/from 1 to 2/);
    });

    it('are told to Ask AI with the product', () => {
        document.body.innerHTML = '<main><article data-kit-product="denim-chore-jacket"><h1 data-kit-record="denim-chore-jacket">Denim chore jacket</h1></article></main>';
        window.liveEditPages = { categories: [] };
        window.liveEditShop = { records: '/x', recordsRead: { join: ' · ', products: [{ id: 'denim-chore-jacket', record: jacket(), fields: declared }] } };
        const [told] = pageForTheChat(document).products;
        expect(told.captions).toEqual([{ photo: 1, caption: 'On a door, in Light wash' }]);
        expect(told.fields[0]).toEqual({ field: 'cut', label: 'How it is cut', choices: declared[0].choices, value: 'roomy' });
        delete window.liveEditShop;
        delete window.liveEditPages;
    });

    it('are set in its form: the line under a photo and a field picked from its choices', async () => {
        const container = document.createElement('div');
        const saved = [];
        renderProductForm({ container, product: { id: 'denim-chore-jacket', key: 'shop.product:denim-chore-jacket', record: jacket(), priced: true, captioned: true, fields: declared },
            save: async (key, value) => saved.push([key, value]) });
        const second = by(container, 'Photo 2: the line under it');
        second.value = 'Worn by a model 168 cm tall';
        second.dispatchEvent(new Event('input', { bubbles: true }));
        const cut = labelled(container, 'How it is cut');
        expect([...cut.options].map((one) => one.textContent)).toEqual(['Not set', 'Close to the body', 'True to size', 'Roomy']);
        expect(cut.value).toBe('roomy');
        cut.value = 'true';
        cut.dispatchEvent(new Event('change', { bubbles: true }));

        press(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        const record = JSON.parse(saved[0][1]);
        expect(record.captions).toEqual({ 'door.jpg': 'On a door, in Light wash', 'worn.jpg': 'Worn by a model 168 cm tall' });
        expect(record.fields).toEqual({ cut: 'true', cloth: 'Denim' });
    });

    it('a product whose theme draws neither shows neither part', () => {
        const container = document.createElement('div');
        const { captions, fields, ...plain } = jacket();
        renderProductForm({ container, product: { id: 'x', key: 'shop.product:x', record: plain, priced: true }, save: async () => {} });
        expect(container.querySelector('.le-product-captions').hidden).toBe(true);
        expect(container.querySelector('.le-product-part-about')).toBeNull();
    });
});
