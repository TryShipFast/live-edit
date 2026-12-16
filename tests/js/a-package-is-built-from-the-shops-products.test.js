import { describe, expect, it } from 'vitest';
import { copyOfItem } from '../../resources/js/content.js';
import { renderCardParts } from '../../resources/js/card-parts.js';
import { boughtSeparately, lineForPart, rowsFrom, sumSaid } from '../../resources/js/made-from.js';
import { renderProductForm } from '../../resources/js/product-form.js';

/*
 * A package is built from the shop's own products (owner, 16 Dec 2026: "how can the current form build packages"; "i
 * should be able to type whats in a package"; "a general shop that would work for all ecommerce"; "anns kitchen is like
 * uber easts, chowdeck"): its card's "What's in it" is one list in its form, each line one of the shop's products with
 * how many, or words the owner types, with what the products cost bought separately beside its price.
 */
const PACK = `<main><ul data-edit-list="packs"><li data-edit-item="t1" data-kit-product="feast">
  <h3 data-kit-name data-edit="setting:packs.t1.name">Family Feast</h3>
  <ul data-kit-made-from data-edit-list="packs.t1.has" data-edit-list-label="What's in it" data-edit-list-max="8">
    <li data-edit-item="t1" data-edit="setting:packs.t1.has.t1.item">4 × Jollof Rice</li>
    <li data-edit-item="t2" data-edit="setting:packs.t1.has.t2.item">4 drinks</li>
  </ul>
  <span data-kit-price data-edit="setting:packs.t1.price">CA$45.00</span>
  <button data-kit-action="commerce.add-to-bag" data-edit="setting:packs.t1.button">Add to cart</button>
</li></ul></main>`;
const shop = [
    { id: 'feast', name: 'Family Feast', price: 'CA$45.00' },
    { id: 'jollof-rice', name: 'Jollof Rice', price: 'CA$10.00' },
    { id: 'chicken', name: 'Chicken', price: 'CA$4.50' },
];
const record = { name: 'Family Feast', price: 'CA$45.00', sku: '', desc: '', photos: [], options: [], prices: {}, parts: [{ product: 'jollof-rice', quantity: 4 }] };
const pressed = (root, text) => [...root.querySelectorAll('button')].find((one) => one.textContent.trim() === text);

const open = () => {
    document.body.innerHTML = PACK;
    const card = document.querySelector('[data-kit-product="feast"]');
    const saved = [];
    const save = async (key, value) => { saved.push([key, value]); };
    const more = renderCardParts({ card, save, copyOf: copyOfItem, newId: (() => { let n = 2; return () => `nabc_t${++n}`; })(), record: { photo: false, desc: false, sku: false } });
    const container = document.createElement('div');
    document.body.append(container);
    const form = renderProductForm({ container, product: { id: 'feast', key: 'shop.product:feast', record: { ...record }, saved: true, card: { photo: false, desc: false, sku: false } }, more, shopProducts: shop, save, done: () => {} });

    return { container, form, saved };
};

describe('a package is built from the shop’s products', () => {
    it('reads a line that says one of its products as that product, and every other line as typed words', () => {
        expect(rowsFrom([{ product: 'jollof-rice', quantity: 4 }], ['4 × Jollof Rice', '4 drinks'], shop)).toEqual([{ product: 'jollof-rice', quantity: 4 }, { words: '4 drinks' }]);
        expect(rowsFrom([{ product: 'jollof-rice', quantity: 4 }], ['4 x jollof rice'], shop)).toEqual([{ product: 'jollof-rice', quantity: 4 }]);
        // a product no line says yet comes last
        expect(rowsFrom([{ product: 'chicken', quantity: 2 }], ['4 drinks'], shop)).toEqual([{ words: '4 drinks' }, { product: 'chicken', quantity: 2 }]);
        expect(lineForPart({ product: 'chicken', quantity: 2 }, shop)).toBe('2 × Chicken');
    });

    it('adds up what its products cost bought separately, and what its price saves', () => {
        const rows = [{ product: 'jollof-rice', quantity: 4 }, { product: 'chicken', quantity: 2 }, { words: '4 drinks' }];
        expect(boughtSeparately(rows, shop)).toBe(4900);
        expect(sumSaid(rows, shop, 'CA$45.00')).toBe('Bought separately: CA$49.00. Your price saves CA$4.00.');
        expect(sumSaid(rows, shop, 'CA$52.00')).toBe('Bought separately: CA$49.00. Your price is CA$3.00 more.');
        expect(sumSaid([{ words: 'Puff puff' }], shop, 'CA$45.00')).toBe('');
    });

    it('shows its card’s What’s in it as one list of products and typed lines, with no second Made from', () => {
        const { container } = open();
        const list = container.querySelector('.le-made-from');
        expect(list.querySelector('.le-label').textContent).toBe("What's in it");
        expect(container.querySelector('.le-product-part-parts').hidden).toBe(true);
        expect(container.querySelectorAll('.le-card-list-line')).toHaveLength(0);
        expect(list.querySelector('.le-made-from-pick').value).toBe('jollof-rice');
        expect(list.querySelector('.le-made-from-many').value).toBe('4');
        expect([...list.querySelectorAll('.le-made-from-words')].map((box) => box.value)).toEqual(['4 drinks']);
        expect(list.querySelector('.le-made-from-sum').textContent).toBe('Bought separately: CA$40.00. Your price is CA$5.00 more.');
    });

    it('saves the products picked in its record and writes its card’s lines from them, keeping the typed ones', async () => {
        const { container, form, saved } = open();
        const list = container.querySelector('.le-made-from');
        pressed(list, '+ Add a product').click();
        const picks = list.querySelectorAll('.le-made-from-pick');
        picks[1].value = 'chicken';
        picks[1].dispatchEvent(new Event('change'));
        pressed(container.querySelector('.le-made-from'), '+').click();
        pressed(container.querySelector('.le-made-from'), '+ Type a line').click();
        const words = [...container.querySelectorAll('.le-made-from-words')].at(-1);
        words.value = 'A drink of your choice';
        words.dispatchEvent(new Event('input'));
        expect(form.isChanged()).toBe(true);
        await form.saveNow();
        const kept = Object.fromEntries(saved.map(([key, value]) => [key, value]));
        expect(JSON.parse(kept['shop.product:feast']).parts).toEqual([{ product: 'jollof-rice', quantity: 5 }, { product: 'chicken', quantity: 1 }]);
        expect(kept['packs.t1.has.t1.item']).toBe('5 × Jollof Rice');
        // the typed line already there stays as it was; the new product and the new typed line are added after it
        expect(kept['packs.t1.has.t2.item']).toBeUndefined();
        expect(JSON.parse(kept['packs.t1.has'])).toEqual(['t1', 't2', 'nabc_t3', 'nabc_t4']);
        expect([kept['packs.t1.has.t1.item@nabc_t3'], kept['packs.t1.has.t1.item@nabc_t4']]).toEqual(['1 × Chicken', 'A drink of your choice']);
    });

    it('asks for a whole number of each product, and a product once', async () => {
        const { container, form } = open();
        const many = container.querySelector('.le-made-from-many');
        many.value = '0';
        many.dispatchEvent(new Event('input'));
        expect(await form.saveNow()).toBe(false);
        expect(container.textContent).toContain('Say how many Jollof Rice it holds, from 1 to 99.');
    });
});
