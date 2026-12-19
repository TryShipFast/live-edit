import { describe, expect, it } from 'vitest';
import { productChanged, productToSave, renderProductForm } from '../../resources/js/product-form.js';
import { detailsToSave, looksToSave } from '../../resources/js/product-details.js';
import { pageForTheChat } from '../../resources/js/chat-page.js';

/*
 * Owner, 19 Dec 2026: "Yes, product fields". A product's size chart, care, cloth and each colour's swatch and photos
 * are the product's, saved in its record, so they go to any theme it wears (Shopify's metafields and variant images).
 * Clicks, chat and voice are one product: the form and change_product make the same record.
 */
const jacket = () => ({
    name: 'Denim chore jacket', price: '₦92,000', sku: 'OXH-1003', desc: '', photos: ['door.jpg', 'worn.jpg'],
    options: [
        { name: 'Colour', hint: '', values: ['Light wash', 'Rinse'], looks: { 'Light wash': { swatch: '#8da3bf', photos: ['door.jpg'] } } },
        { name: 'Size', hint: 'Cut roomy.', values: ['S', 'M'] },
    ],
    prices: {},
    details: [
        { title: 'Cloth and cut', lead: '100% cotton denim', text: 'Twelve-ounce denim.' },
        { title: 'Garment measurements', table: [['Size', 'Chest'], ['S', '107'], ['M', '112']], note: 'Measured flat.' },
    ],
});
const by = (form, label) => [...form.querySelectorAll('[aria-label]')].find((one) => one.getAttribute('aria-label') === label);
const press = (form, words) => [...form.querySelectorAll('button')].find((one) => one.textContent.trim() === words);
const typed = (box, value) => { box.value = value; box.dispatchEvent(new Event('input', { bubbles: true })); };

describe('a product\'s details and colours', () => {
    it('are saved with it, and kept as they are', () => {
        const { record } = productToSave(jacket());
        expect(record.details).toEqual(jacket().details);
        expect(record.options[0].looks).toEqual({ 'Light wash': { swatch: '#8da3bf', photos: ['door.jpg'] } });
        expect(record.options[1].looks).toBeUndefined();
    });

    it('refuses what its page could not show, in the form\'s words', () => {
        expect(detailsToSave([{ title: '', text: 'Cold wash' }]).error).toMatch(/heading/);
        expect(detailsToSave([{ title: 'Care' }]).error).toMatch(/some words or a table/);
        expect(detailsToSave([{ title: 'Care <b>', text: 'x' }]).error).toMatch(/< or >/);
        expect(looksToSave({ values: ['Rinse'], looks: { Rinse: { swatch: 'navy' } } }).error).toMatch(/#2E3A55/);
        // a photo it no longer has is no longer the choice's; a choice taken out takes its look with it
        expect(looksToSave({ values: ['Rinse'], looks: { Rinse: { photos: ['gone.jpg'] }, Black: { swatch: '#000' } } }, ['door.jpg']).looks).toEqual({});
    });

    it('none is saved as none, and a record that never had them keeps none to send', () => {
        expect(productToSave({ ...jacket(), details: [] }).record.details).toEqual([]);
        const { details, ...old } = jacket();
        expect('details' in productToSave(old).record).toBe(false);
    });

    it('are changed by chat as the form changes them', () => {
        const { record } = productChanged(jacket(), {
            details: [{ title: 'Care', table: [['Machine wash', 'Yes, cold']] }],
            looks: [{ option: 'Colour', choice: 'Rinse', colour: '#2E3A55', photos: [2] }],
        });
        expect(record.details).toEqual([{ title: 'Care', table: [['Machine wash', 'Yes, cold']] }]);
        expect(record.options[0].looks.Rinse).toEqual({ swatch: '#2e3a55', photos: ['worn.jpg'] });
        expect(productChanged(jacket(), { looks: [{ choice: 'Black', colour: '#000000' }] }).error).toMatch(/no choice called Black/);
    });

    it('are told to Ask AI with the product, its photos by place', () => {
        document.body.innerHTML = '<main><article data-kit-product="denim-chore-jacket"><h1 data-kit-record="denim-chore-jacket">Denim chore jacket</h1></article></main>';
        window.liveEditPages = { categories: [] };
        window.liveEditShop = { records: '/x', recordsRead: { join: ' · ', products: [{ id: 'denim-chore-jacket', record: jacket() }] } };
        const [told] = pageForTheChat(document).products;
        expect(told.options[0].looks).toEqual({ 'Light wash': { colour: '#8da3bf', photos: [1] } });
        expect(told.details[1]).toEqual({ title: 'Garment measurements', table: [['Size', 'Chest'], ['S', '107'], ['M', '112']], note: 'Measured flat.' });
        delete window.liveEditShop;
        delete window.liveEditPages;
    });

    it('are set in its form: a choice\'s colour and photos, a detail added and a size chart', async () => {
        const container = document.createElement('div');
        const saved = [];
        renderProductForm({ container, product: { id: 'denim-chore-jacket', key: 'shop.product:denim-chore-jacket', record: jacket(), priced: true }, save: async (key, value) => saved.push([key, value]) });

        const colour = by(container, 'Rinse’s colour');
        colour.value = '#2e3a55';
        colour.dispatchEvent(new Event('input', { bubbles: true }));
        const shows = by(container, 'Photo 2 shows Rinse');
        shows.checked = true;
        shows.dispatchEvent(new Event('change', { bubbles: true }));

        press(container, '+ Add a detail, like its care').click();
        const headings = [...container.querySelectorAll('.le-product-detail')];
        expect(headings).toHaveLength(3);
        typed(headings[2].querySelector('input'), 'Made in');
        typed(by(container, 'Made in: what it says') ?? by(container, 'Detail: what it says'), 'Lagos');
        press(container, '+ Add a size chart').click();
        expect(by(container, 'Row 1, column 1').value).toBe('S');

        press(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        const record = JSON.parse(saved[0][1]);
        expect(record.options[0].looks.Rinse).toEqual({ swatch: '#2e3a55', photos: ['worn.jpg'] });
        expect(record.details.map((detail) => detail.title)).toEqual(['Cloth and cut', 'Garment measurements', 'Made in', 'Size chart']);
        expect(record.details[3].table).toEqual([['Size', 'Chest', 'Length'], ['S', '', ''], ['M', '', '']]);
        expect(record.details[2].text).toBe('Lagos');
    });
});
