import { describe, expect, it } from 'vitest';
import { combinationsOf, figureTyped, isOnePrice, priceSlip, productToSave, renderProductForm } from '../../resources/js/product-form.js';

/*
 * Owner, 11 Dec 2026: "is textbox the right control for range?"; "so a user will type 200 - 300?"; "does the 200 - 300
 * affects how price is calculated"; "i'm looking for the best UX/UI to avoid any complications". A range typed as a
 * price was kept, charged at its first figure (₦200) and compared as its digits run together (200300). Now a price
 * box takes one price: the currency stands before it, only a figure can be typed, a range is refused, a price far
 * below the others asks whether it meant thousands, and one price for many is a button, then Apply, then Undo.
 */
const options = [
    { name: 'Length', hint: '', values: ['14"', '18"'] },
    { name: 'Colour', hint: '', values: ['Black', 'Brown'] },
];
const wig = (prices = { '14" · Brown': { price: '₦120,000', sku: '' } }) => ({
    id: 'body-wave', key: 'shop.product:body-wave', saved: true, priced: true,
    record: { name: 'Body Wave', price: '₦100,000', sku: '', desc: '', photos: [], options: JSON.parse(JSON.stringify(options)), prices },
});
const by = (form, label) => [...form.querySelectorAll('[aria-label]')].find((one) => one.getAttribute('aria-label') === label);
const typed = (box, value) => {
    box.value = value;
    box.dispatchEvent(new Event('input', { bubbles: true }));
};
const press = (form, words) => [...form.querySelectorAll('button')].find((one) => one.textContent.trim() === words);
const flat = (node) => node.textContent.replace(/\s+/g, ' ').trim();

describe('a price box takes one price', () => {
    it('knows one price from a range, and groups a figure as it is typed', () => {
        expect(isOnePrice('₦150,000')).toBe(true);
        expect(isOnePrice('£4.50')).toBe(true);
        expect(isOnePrice('200 - 300')).toBe(false);
        expect(isOnePrice('₦190,000 – ₦250,000')).toBe(false);
        expect(figureTyped('150000')).toBe('150,000');
        expect(figureTyped('₦1500.5')).toBe('1,500.5');
        expect(figureTyped('-5000', { signed: true })).toBe('-5,000');
        expect(figureTyped('-5000')).toBe('5,000');
        expect(figureTyped('abc')).toBe('');
    });

    it('refuses a range when the product is saved, as its price or a combination’s', () => {
        const all = combinationsOf(options);
        expect(productToSave({ name: 'Body Wave', price: '200 - 300', options, prices: {} }).error).toBe('Give Body Wave one price, like ₦4,000, not a range.');
        const prices = { [all[0]]: { price: '₦190,000 – ₦250,000', sku: '' } };
        expect(productToSave({ name: 'Body Wave', price: '₦100,000', options, prices }).error).toBe(`Give ${all[0]} one price, like ₦4,000, not a range.`);
    });

    it('asks whether a price far below the others meant thousands', () => {
        expect(priceSlip(20000, [19000000, 25000000], '₦0')).toEqual({ said: '₦200 is much less than your other prices. Did you mean ₦200,000?', meant: 20000000 });
        expect(priceSlip(18000000, [19000000, 25000000], '₦0')).toBeNull();
        expect(priceSlip(20000, [], '₦0')).toBeNull();
    });

    it('shows the currency beside the box, groups what is typed, and saves it as the shop writes prices', async () => {
        const container = document.createElement('div');
        const saved = [];
        renderProductForm({ container, product: wig(), save: async (key, value) => saved.push([key, value]) });

        const price = by(container, 'Price');
        expect(price.value).toBe('100,000');
        expect(price.inputMode).toBe('decimal');
        expect(price.closest('.le-money').querySelector('.le-money-sign').textContent).toBe('₦');
        typed(price, '150000');
        expect(price.value).toBe('150,000');
        expect(flat(price.closest('.le-money-field').querySelector('.le-money-shown'))).toBe('Shoppers see ₦150,000');
        press(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(JSON.parse(saved[0][1]).price).toBe('₦150,000');
    });

    it('keeps what was there when a range is pasted, and says why', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: wig(), save: async () => {} });

        const price = by(container, 'Price of 14" · Brown');
        typed(price, '₦190,000 – ₦250,000');
        expect(price.value).toBe('120,000');
        expect(flat(price.closest('.le-money-field').querySelector('.le-money-note'))).toMatch(/^One price only, in numbers, like 150,000\./);
        typed(price, '200 - 300');
        expect(price.value).toBe('120,000');
    });

    it('keeps the first figure when a range is typed one key at a time, and its slip can still be pressed after the box is left', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: wig(), save: async () => {} });

        const price = by(container, 'Price of 14" · Brown');
        typed(price, '');
        for (const key of '200 - 300') typed(price, price.value + key);
        expect(price.value).toBe('200');
        const note = price.closest('.le-money-field').querySelector('.le-money-note');
        expect(flat(note)).toMatch(/^One price only, in numbers, like 150,000\. ₦200 is much less/);
        price.dispatchEvent(new Event('blur'));
        expect(flat(note)).toMatch(/^₦200 is much less than your other prices\. Did you mean ₦200,000\?/);
        expect([...note.querySelectorAll('button')].map((one) => one.textContent)).toEqual(['Use ₦200,000', 'Keep ₦200']);
        press(note, 'Use ₦200,000').click();
        expect(price.value).toBe('200,000');
    });

    it('offers the price it likely meant when one is typed far below the others', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: wig(), save: async () => {} });

        const price = by(container, 'Price of 14" · Brown');
        typed(price, '200');
        const note = price.closest('.le-money-field').querySelector('.le-money-note');
        expect(note.hidden).toBe(false);
        expect(flat(note)).toContain('₦200 is much less than your other prices. Did you mean ₦200,000?');
        press(note, 'Use ₦200,000').click();
        expect(price.value).toBe('200,000');
        expect(note.hidden).toBe(true);
    });

    it('says a choice’s prices in words, and sets one price for all only by a button, which can be undone', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: wig(), save: async () => {} });

        const choice = [...container.querySelectorAll('.le-product-value--priced')].find((one) => one.querySelector('.le-product-value-head > span').textContent === '14"');
        expect(flat(choice.querySelector('.le-product-value-range'))).toBe('2 prices · ₦100,000 – ₦120,000');
        expect(by(container, 'Price of every 14"')).toBeUndefined();
        press(choice, 'Set one price for all').click();
        typed(by(container, 'One price for every 14"'), '130000');
        press(choice, 'Apply').click();

        expect(by(container, 'Price of 14" · Black').value).toBe('130,000');
        expect(by(container, 'Price of 14" · Brown').value).toBe('130,000');
        const again = [...container.querySelectorAll('.le-product-value--priced')].find((one) => one.querySelector('.le-product-value-head > span').textContent === '14"');
        expect(flat(again.querySelector('.le-product-value-range'))).toBe('All 2 at ₦130,000');
        expect(flat(again.querySelector('.le-product-value-done'))).toBe('2 prices set to ₦130,000. Save product to keep them. Undo');
        // all the same now: the box is that price, and typing in it changes them all
        expect(by(container, 'Price of every 14"').value).toBe('130,000');

        press(again, 'Undo').click();
        expect(by(container, 'Price of 14" · Brown').value).toBe('120,000');
        expect(by(container, 'Price of 14" · Black').value).toBe('');
    });

    it('turns the box of a choice whose prices were the same into the button once one of them differs', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: wig({}), save: async () => {} });

        expect(by(container, 'Price of every 18"').value).toBe('');
        expect(by(container, 'Price of every 18"').placeholder).toBe('100,000');
        typed(by(container, 'Price of 18" · Brown'), '125000');
        expect(by(container, 'Price of every 18"')).toBeUndefined();
        expect(by(container, 'Set one price for every 18"')).toBeDefined();
    });

    it('asks a percentage in a box marked %, and an amount that a minus takes off', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: wig(), save: async () => {} });

        const how = by(container, 'How');
        how.value = 'percent';
        how.dispatchEvent(new Event('change', { bubbles: true }));
        const amount = by(container, 'Amount');
        expect(amount.closest('.le-money').querySelector('.le-money-sign--after').textContent).toBe('%');
        typed(amount, '-10');
        expect(amount.value).toBe('-10');
        press(container, 'Change prices').click();
        expect(by(container, 'Price of 14" · Brown').value).toBe('108,000');
    });

    it('keeps each length’s price when a colour is added', async () => {
        const container = document.createElement('div');
        const saved = [];
        const product = {
            id: 'new-wig', key: 'shop.product:new-wig', saved: true, priced: true,
            record: { name: 'New Wig', price: '₦150,000', sku: '', desc: '', photos: [], options: [], prices: {} },
        };
        renderProductForm({ container, product, save: async (key, value) => saved.push([key, value]) });
        press(container, '+ Add a size').click();
        press(container, '+ Add a size').click();
        typed(by(container, 'Size 1'), '12"');
        typed(by(container, 'Size 2'), '16"');
        typed(by(container, 'Price of size 2'), '180000');
        press(container, 'More choices, like colour').click();
        press(container, '+ Add an option, like Size').click();
        const name = [...container.querySelectorAll('.le-product-option')][1].querySelector('input');
        typed(name, 'Colour');
        const chip = [...container.querySelectorAll('.le-product-option')][1].querySelectorAll('input')[1];
        typed(chip, 'Black');
        chip.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        press(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        const record = JSON.parse(saved[0][1]);
        expect(record.options.map((one) => one.name)).toEqual(['Size', 'Colour']);
        expect(record.prices['16" · Black'].price).toBe('₦180,000');
    });
    it('writes a bare price, as + Add a product keeps it, in the shop\'s own currency (car-wash-auto, 18 Dec 2026)', () => {
        const container = document.createElement('div');
        const bare = { id: 'sealant', key: 'shop.product:sealant', saved: true, priced: true, record: { name: 'Ceramic spray sealant', price: '18000', sku: '', desc: '', photos: [], options: [], prices: {} } };
        renderProductForm({ container, product: bare, save: async () => {}, priceSample: '₦24,000' });
        expect(flat(container)).toContain('Shoppers see ₦18,000');
        expect(flat(container)).not.toContain('Shoppers see 18000');
    });
});
