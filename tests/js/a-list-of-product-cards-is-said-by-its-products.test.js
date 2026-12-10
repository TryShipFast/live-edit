import { describe, expect, it } from 'vitest';
import { productCardsSaid } from '../../resources/js/product-cards-said.js';

/*
 * The Publish review said a dish added to Ann's Kitchen's "Rice meals" as "Rice meals · 4 rice meals" (owner's open
 * list, 10 Dec 2026). A list of product cards is said by its products, as the Shop tab's lists are.
 */
const riceMeals = () => {
    const list = document.createElement('ul');
    list.dataset.editList = 'tpl:rice';
    list.dataset.editListDesigned = 't1 t2 t3';
    for (const [id, name] of [['t1', 'Jollof Rice'], ['t2', 'Fried Rice'], ['t3', 'Ofada Rice and Ayamase'], ['n1abc_t1', 'Ofada rice']]) {
        const item = document.createElement('li');
        item.dataset.editItem = id;
        item.dataset.kitProduct = id;
        item.innerHTML = `<h3 data-kit-name>${name}</h3><span data-kit-price>₦6,500</span>`;
        list.append(item);
    }

    return list;
};

describe('a list of product cards is said by its products', () => {
    it('names the dish added, against the design’s list when nothing was published', () => {
        expect(productCardsSaid(riceMeals(), { value: '["t1","t2","t3","n1abc_t1"]', before: null })).toBe('Added “Ofada rice”');
    });

    it('names what was taken out while it is still on the page, and says a new order', () => {
        const list = riceMeals();
        expect(productCardsSaid(list, { value: '["t1","t3"]', before: '["t1","t2","t3"]' })).toBe('Took out “Fried Rice”');
        expect(productCardsSaid(list, { value: '["t3","t1","t2"]', before: '["t1","t2","t3"]' })).toBe('The order changed');
    });

    it('leaves a list of anything else, or an order it cannot read, to be counted', () => {
        const rows = document.createElement('ul');
        rows.innerHTML = '<li data-edit-item="r1">Row</li>';
        expect(productCardsSaid(rows, { value: '["r1"]' })).toBeNull();
        expect(productCardsSaid(riceMeals(), { value: 'A list of 4 items' })).toBeNull();
    });
});
