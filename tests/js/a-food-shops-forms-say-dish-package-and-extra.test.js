import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { copyOfItem } from '../../resources/js/content.js';
import { renderCardParts } from '../../resources/js/card-parts.js';
import { renderMadeFrom } from '../../resources/js/made-from.js';
import { productToSave, renderProductForm } from '../../resources/js/product-form.js';

/*
 * Owner, 16 Dec 2026, on a new package's form in Ann's Kitchen: "package edit should say package edit"; "not product";
 * "same as extras"; "dish is the language here not product"; "product can be good for others but it's not a food
 * language"; "where are the lines"; "a package is made of up lines that can be added to the package"; "everty form field
 * must be explained to let the owner understand what they do".
 */
const PACK = `<main><section data-kit-shop-thing="package"><ul data-edit-list="packs"><li data-edit-item="t1" data-kit-product="feast">
  <h3 data-kit-name data-edit="setting:packs.t1.name">Testing package</h3>
  <p data-edit-label="Serves" data-edit-hint="How many people it feeds, like Serves 2." data-edit="setting:packs.t1.serves"></p>
  <p data-edit-label="Note" data-edit="setting:packs.t1.note">Hot</p>
  <ul data-kit-made-from data-edit-list="packs.t1.has" data-edit-list-label="What's in it" data-edit-list-max="8">
    <li data-edit-item="t1" data-edit="setting:packs.t1.has.t1.item"></li>
  </ul>
  <span data-kit-price data-edit="setting:packs.t1.price">CA$30.00</span>
</li></ul></section></main>`;
const shop = [{ id: 'feast', name: 'Testing package', price: 'CA$30.00' }, { id: 'jollof', name: 'Jollof Rice', price: 'CA$10.00' }];
const buttons = (root) => [...root.querySelectorAll('button')].map((one) => one.textContent.trim());

const open = (thing, partThing) => {
    document.body.innerHTML = PACK;
    const card = document.querySelector('[data-kit-product="feast"]');
    const saved = [];
    const save = async (key, value) => { saved.push([key, value]); };
    let n = 0;
    const more = renderCardParts({ card, save, copyOf: copyOfItem, newId: (source) => `nl${++n}_${source}`, record: { photo: false, desc: false, sku: false }, thing });
    const container = document.createElement('div');
    document.body.append(container);
    const form = renderProductForm({ container, product: { id: 'feast', key: 'shop.product:feast', record: { name: 'Testing package', price: 'CA$30.00', photos: [], options: [], prices: {} }, saved: true, card: { photo: false, desc: false, sku: false } }, more, shopProducts: shop, save, done: () => {}, remove: async () => {}, thing, partThing });

    return { container, form, saved };
};

describe('a food shop’s forms speak its words', () => {
    it('says Package, and Dish for what a package holds, never Product', () => {
        const { container } = open('package', 'dish');
        const said = buttons(container);
        expect(said).toContain('Save package');
        expect(said).toContain('Delete package');
        expect(said).toContain('+ Add a dish');
        expect(said).not.toContain('Save product');
        expect(container.textContent).toContain('What its card says. Save package to keep it.');
        expect(container.textContent).not.toMatch(/\bproducts?\b/i);
        expect(productToSave({ name: '' }, { thing: 'package' }).error).toBe('Give the package a name.');
    });

    it('keeps Product where the shop says no word of its own', () => {
        const { container } = open(undefined, undefined);
        expect(buttons(container)).toContain('Save product');
    });
});

describe('what a package holds is a list of lines', () => {
    it('starts with one line ready to type in, never saved while empty', async () => {
        const { container, form, saved } = open('package', 'dish');
        const lines = container.querySelectorAll('.le-made-from-words');
        expect(lines).toHaveLength(1);
        expect(form.isChanged()).toBe(false);
        lines[0].value = 'Jollof rice';
        lines[0].dispatchEvent(new Event('input'));
        expect(form.isChanged()).toBe(true);
        expect(await form.saveNow()).toBe(true);
        expect(saved).toContainEqual(['packs.t1.has.t1.item', 'Jollof rice']);
    });

    it('draws the empty line only where lines can be typed', () => {
        const { field } = renderMadeFrom({ products: shop, parts: [], lines: null });
        expect(field.querySelectorAll('.le-made-from-row')).toHaveLength(0);
    });
});

describe('every box in the form says what it does', () => {
    it('shows the template’s line under a box, else where its words show', () => {
        const { container } = open('package', 'dish');
        const hints = [...container.querySelectorAll('.le-card-part')].map((one) => one.querySelector('.le-hint')?.textContent);
        expect(hints).toEqual(['How many people it feeds, like Serves 2.', 'Shown on its card as Note.']);
        const fields = [...container.querySelectorAll('.le-product-part-words .le-field')];
        expect(fields.map((one) => one.querySelector('.le-hint')?.textContent)).toEqual(expect.arrayContaining(['What customers call this package, on its card and at checkout.']));
    });

    it('reads the shop’s word from the card in the editor, and tells the owner when a new package’s lines were not saved', () => {
        const editor = readFileSync('resources/js/live-edit.js', 'utf8');
        expect(editor).toContain('const thing = cardHere ? shopThingOf(cardHere) : \'product\';');
        expect(editor).toContain('if (!filled) made.unfilled = true;');
        expect(readFileSync('resources/js/shop.js', 'utf8')).toContain('Its photo and what’s in it were not saved');
    });
});
