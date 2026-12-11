import { describe, expect, it } from 'vitest';
import { combinationsOf, combinationsWith, pricesChangedAtOnce, productToSave, renderProductForm } from '../../resources/js/product-form.js';

/*
 * Owner, 11 Dec 2026: "what matters is how flexible it is and how shopify or woo commerce would have handle mutiple
 * variants"; "our commerce should be complex and easy to understand especially for novices". Every combination has
 * its own price and SKU (a Shopify variant); many change at once by any choice (Shopify's bulk editor, WooCommerce's
 * "Set regular prices" and "Increase prices by"); and a combination the shop does not sell is ticked off (a variant
 * deleted in Shopify), so its page leaves it out and checkout cannot charge it.
 */
const options = [
    { name: 'Length', hint: '', values: ['14"', '18"'] },
    { name: 'Lace', hint: '', values: ['Closure', 'Frontal'] },
    { name: 'Colour', hint: '', values: ['Black', 'Brown'] },
];
const all = combinationsOf(options);
const wig = () => ({
    id: 'body-wave', key: 'shop.product:body-wave', saved: true, priced: true,
    record: { name: 'Body Wave', price: '₦100,000', sku: '', desc: '', photos: [], options: JSON.parse(JSON.stringify(options)), prices: { '18" · Frontal · Black': { price: '₦150,000', sku: 'BW-18-F-B' } } },
});
const by = (form, label) => [...form.querySelectorAll("[aria-label]")].find((one) => one.getAttribute("aria-label") === label);
const pick = (select, value) => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
};
const typed = (box, value) => {
    box.value = value;
    box.dispatchEvent(new Event('input', { bubbles: true }));
};
const press = (form, words) => [...form.querySelectorAll('button')].find((one) => one.textContent.trim() === words);

describe('many prices change at once, and a combination can be left unsold', () => {
    it('finds every combination a choice is in, of any option', () => {
        expect(combinationsWith(all, { option: 2, value: 'Brown' })).toEqual(['14" · Closure · Brown', '14" · Frontal · Brown', '18" · Closure · Brown', '18" · Frontal · Brown']);
        expect(combinationsWith(all, null)).toHaveLength(8);
    });

    it('sets, adds an amount, adds a percentage, takes off, and starts an unpriced one from the product price', () => {
        const prices = { '18" · Frontal · Brown': { price: '₦150,000', sku: 'X' } };
        const brown = combinationsWith(all, { option: 2, value: 'Brown' });

        const add = pricesChangedAtOnce(prices, brown, { how: 'add', amount: '₦10,000', base: '₦100,000' });
        expect(add.changed).toBe(4);
        expect(add.prices['14" · Closure · Brown']).toEqual({ price: '₦110,000', sku: '' });
        expect(add.prices['18" · Frontal · Brown']).toEqual({ price: '₦160,000', sku: 'X' });
        expect(prices['18" · Frontal · Brown'].price).toBe('₦150,000'); // the one given is not touched

        expect(pricesChangedAtOnce(prices, brown, { how: 'add', amount: '-₦5,000', base: '₦100,000' }).prices['14" · Closure · Brown'].price).toBe('₦95,000');
        expect(pricesChangedAtOnce(prices, brown, { how: 'percent', amount: '15', base: '₦100,000' }).prices['18" · Frontal · Brown'].price).toBe('₦172,500');
        expect(pricesChangedAtOnce(prices, brown, { how: 'percent', amount: '-10%', base: '₦100,000' }).prices['14" · Closure · Brown'].price).toBe('₦90,000');
        expect(pricesChangedAtOnce(prices, brown, { how: 'set', amount: '120000', base: '₦100,000' }).prices['14" · Frontal · Brown'].price).toBe('₦120,000');
        expect(pricesChangedAtOnce(prices, brown, { how: 'set', amount: '₦120,000', base: '₦100,000' }).prices['18" · Frontal · Brown']).toEqual({ price: '₦120,000', sku: 'X' });
    });

    it('says what is wrong in words instead of changing anything', () => {
        const brown = combinationsWith(all, { option: 2, value: 'Brown' });
        expect(pricesChangedAtOnce({}, brown, { how: 'add', amount: '', base: '₦100,000' }).error).toMatch(/Type an amount/);
        expect(pricesChangedAtOnce({}, brown, { how: 'set', amount: 'free', base: '₦100,000' }).error).toMatch(/Type the new price/);
        expect(pricesChangedAtOnce({}, brown, { how: 'add', amount: '-₦200,000', base: '₦100,000' }).error).toMatch(/cost nothing/);
    });

    it('stops selling a combination and sells it again, and will not save a product with nothing to sell', () => {
        const off = pricesChangedAtOnce({}, combinationsWith(all, { option: 0, value: '18"' }), { how: 'off' });
        expect(off.changed).toBe(4);
        expect(off.prices['18" · Closure · Black']).toEqual({ price: '', sku: '', off: true });
        const saved = productToSave({ name: 'Body Wave', price: '₦100,000', options, prices: off.prices });
        expect(saved.record.prices['18" · Closure · Black']).toEqual({ price: '', sku: '', off: true });
        const again = pricesChangedAtOnce(off.prices, combinationsWith(all, { option: 1, value: 'Closure' }), { how: 'on' });
        expect(again.changed).toBe(2);
        expect(again.prices['18" · Closure · Black']).toEqual({ price: '', sku: '' });
        const none = pricesChangedAtOnce({}, all, { how: 'off' });
        expect(productToSave({ name: 'Body Wave', price: '₦100,000', options, prices: none.prices }).error).toMatch(/Sell at least one/);
    });

    it('offers it in the form: pick a colour, add to its prices, see it said, then save it', async () => {
        const container = document.createElement('div');
        const saved = [];
        renderProductForm({ container, product: wig(), save: async (key, value) => saved.push([key, value]) });

        const which = by(container, 'Which prices');
        expect([...which.querySelectorAll('optgroup')].map((group) => group.label)).toEqual(['Length', 'Lace', 'Colour']);
        pick(which, '2\u0000Brown');
        pick(by(container, 'How'), 'add');
        typed(by(container, 'Amount'), '₦10,000');
        press(container, 'Change prices').click();

        expect(container.querySelector('.le-product-bulk-said').textContent).toBe('4 prices changed (every Brown). Save product to keep them.');
        expect(by(container, 'Price of 14" · Closure · Brown').value).toBe('₦110,000');
        expect(by(container, 'Price of 14" · Closure · Black').value).toBe('');

        pick(by(container, 'Which prices'), '1\u0000Frontal');
        pick(by(container, 'How'), 'off');
        press(container, 'Change prices').click();
        expect(container.querySelector('.le-product-bulk-said').textContent).toBe('4 prices changed (every Frontal). Save product to keep them.');
        expect(by(container, 'Sell 18" · Frontal · Black').checked).toBe(false);
        expect(by(container, 'Price of 18" · Frontal · Black').disabled).toBe(true);

        const tick = by(container, 'Sell 18" · Frontal · Black');
        tick.checked = true;
        tick.dispatchEvent(new Event('change', { bubbles: true }));
        expect(by(container, 'Price of 18" · Frontal · Black').disabled).toBe(false);

        press(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        const said = JSON.parse(saved[0][1]);
        expect(said.prices['14" · Closure · Brown']).toEqual({ price: '₦110,000', sku: '' });
        expect(said.prices['14" · Frontal · Black']).toEqual({ price: '', sku: '', off: true });
        expect(said.prices['18" · Frontal · Black']).toEqual({ price: '₦150,000', sku: 'BW-18-F-B' });
    });
});
