import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyContent } from '../../resources/js/content.js';
import { keptWithTheSavedOrder, takeTheHostsListsInto } from '../../resources/js/hosts-lists.js';

/*
 * Owner, 16 Dec 2026, on Ann's Kitchen: "when you create a category and add dish / the second one takes the name if
 * thefirst / then why are reloading happening / then it doesn't show up until publidsh". A category made in the Shop tab
 * was drawn on the page empty; a dish added to it had nothing on the page to be drawn from, so it showed only after
 * Publish; and the next dish added saved the category with itself alone, so the first dish was gone.
 * Then, on 0.26.5: "publish said it's added / but no where to be found"; "then old ones came back".
 */
const menu = `<main data-edit-list="page:menu/sections" data-edit-list-kind="sections">
<section data-edit-item="find"><input placeholder="Jollof, egusi, suya"></section>
<section data-edit-item="c1" data-kit-collection="course"><h2 data-edit="setting:title">Rice meals</h2>
<ul data-edit-list="page:menu/dishes"><li data-edit-item="t1" data-kit-product="jollof-rice"><h3 data-kit-name data-edit="setting:name">Jollof Rice</h3><span data-kit-price data-edit="setting:price">CA$14.00</span><button data-kit-action="commerce.add-to-bag">Build your plate</button></li></ul>
</section></main>`;
const page = () => new DOMParser().parseFromString(`<!doctype html><html><body>${menu}</body></html>`, 'text/html');
const dishesIn = (doc, section) => [...doc.querySelectorAll(`section[data-edit-item="${section}"] li[data-edit-item]`)]
    .map((li) => li.querySelector('[data-kit-name]').textContent);
const sectionsIn = (doc) => [...doc.querySelectorAll('main > section[data-edit-item]')].map((one) => one.dataset.editItem);

describe('a dish added to a category made a moment ago', () => {
    // what the Shop tab saves: the category, then its first dish
    const settings = {
        'page:menu/sections': JSON.stringify(['find', 'c1', 'nsoups']),
        'title@nsoups': 'Soups',
        'page:menu/dishes@nsoups': '[]',
    };
    const withADish = {
        ...settings,
        'page:menu/dishes@nsoups': JSON.stringify(['negusi_t1']),
        'name@negusi_t1@nsoups': 'Egusi',
        'price@negusi_t1@nsoups': 'CA$20.00',
    };

    it('is shown at once, drawn in place from its saved order', () => {
        const here = page();
        applyContent(here, settings);
        expect(dishesIn(here, 'nsoups')).toEqual([]);
        applyContent(here, withADish);

        expect(dishesIn(here, 'nsoups')).toEqual(['Egusi']);
        expect(here.querySelector('section[data-edit-item="nsoups"] [data-kit-price]').textContent).toBe('CA$20.00');
        expect(dishesIn(here, 'c1')).toEqual(['Jollof Rice']);
        expect(here.querySelector('section[data-edit-item="nsoups"] h2').textContent).toBe('Soups');
    });

    it('and the second dish is drawn beside the first', () => {
        const here = page();
        applyContent(here, settings);
        applyContent(here, withADish);
        applyContent(here, { ...withADish, 'page:menu/dishes@nsoups': JSON.stringify(['negusi_t1', 'npepper_t1']), 'name@npepper_t1@nsoups': 'Pepper soup' });

        expect(dishesIn(here, 'nsoups')).toEqual(['Egusi', 'Pepper soup']);
    });

    it('keeps the categories the owner deleted gone, with the new one shown', () => {
        const here = page();
        // every design category deleted, then Soups made
        const own = { 'page:menu/sections': JSON.stringify(['find', 'nsoups']), 'title@nsoups': 'Soups', 'page:menu/dishes@nsoups': '[]' };
        applyContent(here, own);
        // what the host's page holds before the owner's lists are ordered: the design's own
        const host = page();
        takeTheHostsListsInto(here, host);
        applyContent(here, own);

        expect(sectionsIn(here)).toEqual(['find', 'nsoups']);
        expect(here.querySelectorAll('input')).toHaveLength(1);
    });
});

describe('a new category, every design category deleted', () => {
    // Owner, 16 Dec 2026: "why is new category not adding"; the search box above the menu showed once per category.
    const kinds = (doc) => [...doc.querySelectorAll('main > section[data-edit-item]')]
        .map((one) => (one.querySelector('input') ? 'search box' : one.querySelector('h2')?.textContent ?? one.textContent.trim()));
    const drawnTwice = (settings) => {
        const here = page();
        applyContent(here, settings);
        // drawn again in place, as after the Shop tab saves: the design's category is now only kept out of sight
        applyContent(here, settings);

        return here;
    };

    it('is drawn as a category when its id names the category it was copied from', () => {
        const here = page();
        // the design's category deleted: it is kept out of sight, and the new one is copied from it
        applyContent(here, { 'page:menu/sections': JSON.stringify(['find']) });
        applyContent(here, { 'page:menu/sections': JSON.stringify(['find', 'nsoups_c1']), 'title@nsoups_c1': 'Soups', 'page:menu/dishes@nsoups_c1': '[]' });

        expect(kinds(here)).toEqual(['search box', 'Soups']);
    });

    it('is drawn as a category when it was made before its id named anything', () => {
        const here = drawnTwice({ 'page:menu/sections': JSON.stringify(['find', 'nsoups', 'npepper']), 'title@nsoups': 'Soups', 'title@npepper': 'Peppersoup' });

        expect(kinds(here)).toEqual(['search box', 'Soups', 'Peppersoup']);
    });

    it('leaves a copied section that is not a category as the section it copied', () => {
        const withAllergens = menu.replace('</main>', '<section data-edit-item="allergens"><p>Allergens</p></section></main>');
        for (const order of [['find', 'c1', 'allergens', 'ncopy'], ['find', 'allergens', 'ncopy']]) {
            const here = new DOMParser().parseFromString(`<body>${withAllergens}</body>`, 'text/html');
            applyContent(here, { 'page:menu/sections': JSON.stringify(order) });

            expect(kinds(here).at(-1)).toBe('Allergens');
        }
    });

    it('is given an id that names what it was copied from', () => {
        const source = readFileSync('resources/js/live-edit.js', 'utf8');

        expect(source).toContain("const suffix = named && /^[A-Za-z0-9-]+$/.test(named) ? `_${named}` : '';");
    });
});

describe('the lists taken from the host\'s page', () => {
    const ticked = (ids) => new DOMParser().parseFromString(`<body><ul data-edit-list="shop" data-kit-ticked>${ids.map((id) => `<li data-edit-item="${id}">${id}</li>`).join('')}</ul><ul data-edit-list="menu">${ids.map((id) => `<li data-edit-item="${id}">${id}</li>`).join('')}</ul></body>`, 'text/html');

    it('are only those the host draws from ticks', () => {
        const here = ticked(['a']);

        expect(takeTheHostsListsInto(here, ticked(['a', 'b']))).toBe(true);
        expect([...here.querySelectorAll('[data-edit-list="shop"] li')].map((li) => li.textContent)).toEqual(['a', 'b']);
        expect([...here.querySelectorAll('[data-edit-list="menu"] li')].map((li) => li.textContent)).toEqual(['a']);
    });

    it('take nothing where the page already shows what the host has', () => {
        expect(takeTheHostsListsInto(ticked(['a']), ticked(['a']))).toBe(false);
    });

    it('leave a list the design\'s own script fills alone', () => {
        const doc = (ids) => new DOMParser().parseFromString(`<body><div data-kit-computed="from-page"><ul data-edit-list="tiles" data-kit-ticked>${ids.map((id) => `<li data-edit-item="${id}">${id}</li>`).join('')}</ul></div></body>`, 'text/html');
        const here = doc(['a']);

        expect(takeTheHostsListsInto(here, doc(['a', 'b']))).toBe(false);
        expect(here.querySelectorAll('li')).toHaveLength(1);
    });
});

describe('the next dish added', () => {
    it('keeps the dishes saved that the page has not drawn yet', () => {
        expect(keptWithTheSavedOrder([], ['negusi_t1'])).toEqual(['negusi_t1']);
        expect(keptWithTheSavedOrder(['t1', 't2'], ['t1', 'nnew_t1', 't2'])).toEqual(['t1', 'nnew_t1', 't2']);
        expect(keptWithTheSavedOrder(['t1', 't2'], ['nfirst_t1', 't1', 't2'])).toEqual(['nfirst_t1', 't1', 't2']);
        // nothing saved here: what the page shows
        expect(keptWithTheSavedOrder(['t1', 't2'], undefined)).toEqual(['t1', 't2']);
    });
});

describe('the editor', () => {
    const source = readFileSync('resources/js/live-edit.js', 'utf8');

    it('takes only ticked lists from the host and keeps what it saved when adding', () => {
        expect(source).toContain('const takeTheHostsLists = (fresh) => takeTheHostsListsInto(document, fresh);');
        expect(source).toContain('await saveListOrder(list, [...keep, id]');
    });
});
