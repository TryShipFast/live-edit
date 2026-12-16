import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyContent } from '../../resources/js/content.js';
import { freshCollection } from '../../resources/js/collections-here.js';

/*
 * Owner, 16 Dec 2026, on Ann's Kitchen 0.26.7: "add a new dish under it and it dissapears and takes ages to add the
 * product"; "sides also have the dissapearance until you publish". A copied card's name and price are marked
 * data-kit-record-edit (the product's own record), not data-edit. The page drew only data-edit at once, so a new side or
 * dish showed the words of the card it was copied from until Publish, when the server drew both.
 */
const menu = `<main>
<section data-edit-item="c1" data-kit-collection="course"><h2 data-edit="setting:title">Rice meals</h2>
<ul data-edit-list="page:menu/dishes"><li data-edit-item="t1" data-kit-product="jollof-rice"><h3 data-kit-name data-kit-record-edit="setting:name">Jollof Rice</h3><span data-kit-price data-kit-record-edit="setting:price">CA$14.00</span></li></ul>
</section>
<section data-kit-collection="extras"><h2>Sides</h2>
<ul data-edit-list="page:menu/sides"><li data-edit-item="s1" data-kit-product="plantain"><span data-kit-name data-kit-record-edit="setting:side">Fried plantain</span></li></ul>
</section></main>`;
const page = () => new DOMParser().parseFromString(`<!doctype html><html><body>${menu}</body></html>`, 'text/html');
const words = (doc, list) => [...doc.querySelector(`[data-edit-list="${list}"]`).children].map((one) => one.querySelector('[data-kit-name]').textContent);

describe('a card added in the Shop tab', () => {
    it('shows a new side under its own name at once', () => {
        const here = page();
        applyContent(here, { 'page:menu/sides': JSON.stringify(['s1', 'ndodo_s1']), 'side@ndodo_s1': 'Dodo' });

        expect(words(here, 'page:menu/sides')).toEqual(['Fried plantain', 'Dodo']);
    });

    it('shows a new dish under its own name and price at once', () => {
        const here = page();
        applyContent(here, { 'page:menu/dishes': JSON.stringify(['t1', 'negusi_t1']), 'name@negusi_t1': 'Egusi', 'price@negusi_t1': 'CA$12.00' });

        expect(words(here, 'page:menu/dishes')).toEqual(['Jollof Rice', 'Egusi']);
        expect(here.querySelectorAll('[data-kit-price]')[1].textContent).toBe('CA$12.00');
    });

    it('leaves a card already on the page as it is, since its form may have changed it since', () => {
        const here = page();
        here.querySelector('[data-kit-name]').textContent = 'Jollof (typed a moment ago)';
        applyContent(here, { 'page:menu/dishes': JSON.stringify(['t1']), name: 'Jollof Rice' });

        expect(words(here, 'page:menu/dishes')).toEqual(['Jollof (typed a moment ago)']);
    });
});

describe('adding is not slowed by saving one part at a time', () => {
    const source = readFileSync('resources/js/live-edit.js', 'utf8');

    it('saves a new card\'s parts a few at a time', () => {
        expect(source).toContain('const fewAtATime = (most = 4) =>');
        expect(source).toContain('await Promise.all(saving);');
    });
});

describe('a category\'s photo', () => {
    const category = () => new DOMParser().parseFromString(`<body><section data-kit-collection="course"><div class="head"><img src="dish-0.jpg" alt="Jollof" data-kit-collection-photo data-edit-img="setting:photo@nsoups"><h2 data-edit="setting:title@nsoups">Rice meals</h2></div>
<ul data-edit-list="page:menu/dishes@nsoups"><li data-edit-item="t1"><img src="dish-1.jpg" alt="" data-kit-collection-photo data-edit-img="setting:dish@nsoups"></li></ul></section></body>`, 'text/html').querySelector('section');

    it('starts empty on a new category, the photo of the one it was drawn from left behind', () => {
        const writes = Object.fromEntries(freshCollection(category(), { title: 'Soups', headingKey: 'title@nsoups', listKey: 'page:menu/dishes@nsoups' }));

        expect(writes['photo@nsoups']).toBe('');
        expect(writes['photo@nsoupsAlt']).toBe('');
        expect(writes).not.toHaveProperty('dish@nsoups');
        expect(writes['title@nsoups']).toBe('Soups');
    });

    it('is offered in the Shop tab beside the category\'s name', () => {
        const shop = readFileSync('resources/js/shop.js', 'utf8');

        expect(shop).toContain('le-category-photo');
        expect(shop).toContain('await groupCollectionActions.photo(collection, await upload(file));');
    });
});
