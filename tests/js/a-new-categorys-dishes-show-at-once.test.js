import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyContent } from '../../resources/js/content.js';
import { keptWithTheSavedOrder, takeTheHostsListsInto } from '../../resources/js/hosts-lists.js';

/*
 * Owner, 16 Dec 2026, on Ann's Kitchen: "when you create a category and add dish / the second one takes the name if
 * thefirst / then why are reloading happening / then it doesn't show up until publidsh". A category made in the Shop tab
 * was drawn on the page empty; a dish added to it had nothing on the page to be drawn from, so it showed only after
 * Publish; and the next dish added saved the category with itself alone, so the first dish was gone.
 */
const menu = `<main data-edit-list="page:menu/sections" data-edit-list-kind="sections">
<section data-edit-item="c1" data-kit-collection="course"><h2 data-edit="setting:title">Rice meals</h2>
<ul data-edit-list="page:menu/dishes"><li data-edit-item="t1" data-kit-product="jollof-rice"><h3 data-kit-name data-edit="setting:name">Jollof Rice</h3><span data-kit-price data-edit="setting:price">CA$14.00</span><button data-kit-action="commerce.add-to-bag">Build your plate</button></li></ul>
</section></main>`;
const page = () => new DOMParser().parseFromString(`<!doctype html><html><body>${menu}</body></html>`, 'text/html');
const dishesIn = (doc, section) => [...doc.querySelectorAll(`section[data-edit-item="${section}"] li[data-edit-item]`)]
    .map((li) => li.querySelector('[data-kit-name]').textContent);

describe('a dish added to a category made a moment ago', () => {
    // what the Shop tab saves: the category, then its first dish
    const settings = {
        'page:menu/sections': JSON.stringify(['c1', 'nsoups']),
        'title@nsoups': 'Soups',
        'page:menu/dishes@nsoups': '[]',
    };
    const withADish = {
        ...settings,
        'page:menu/dishes@nsoups': JSON.stringify(['negusi_t1']),
        'name@negusi_t1@nsoups': 'Egusi',
        'price@negusi_t1@nsoups': 'CA$20.00',
    };

    it('could not be drawn from the saved order alone (why it showed only after Publish)', () => {
        const here = page();
        applyContent(here, settings);
        applyContent(here, withADish);

        expect(dishesIn(here, 'nsoups')).toEqual([]);
    });

    it('is shown at once, taken from the page as the host draws it', () => {
        const here = page();
        applyContent(here, settings);
        // the host draws every list from the design, the new dish in it
        const host = page();
        applyContent(host, withADish);

        expect(takeTheHostsListsInto(here, host)).toBe(true);
        applyContent(here, withADish);
        expect(dishesIn(here, 'nsoups')).toEqual(['Egusi']);
        // the category the dish was added to, and the one beside it, as they were
        expect(dishesIn(here, 'c1')).toEqual(['Jollof Rice']);
        expect(here.querySelector('section[data-edit-item="nsoups"] h2').textContent).toBe('Soups');
    });

    it('takes nothing where the page already shows what the host has', () => {
        const here = page();
        const host = page();

        expect(takeTheHostsListsInto(here, host)).toBe(false);
    });

    it('leaves a list the design\'s own script fills alone', () => {
        const doc = (ids) => new DOMParser().parseFromString(`<body><div data-kit-computed="from-page"><ul data-edit-list="tiles">${ids.map((id) => `<li data-edit-item="${id}">${id}</li>`).join('')}</ul></div></body>`, 'text/html');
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

    it('is saved after them, and the page is brought up to date with the host\'s lists without reloading', () => {
        const editor = readFileSync('resources/js/live-edit.js', 'utf8');
        expect(editor.match(/await saveListOrder\(list, \[\.\.\.keep, id\]/g)).toHaveLength(2);
        expect(editor).toContain("savedOrders.set(list.dataset.editList, ids.map(String));");
        // the Shop tab's add takes the host's cards; a page that could not be read is still refreshed, not reloaded
        expect(editor).toMatch(/const shopAsTheHostHasItNow = async \(\) => \{\s*const fresh = await pageAsTheHostHasItNow\(\);\s*if \(!fresh\) return false;\s*\/\/[^\n]*\n\s*takeTheHostsLists\(fresh\);/);
        expect(editor).not.toMatch(/const fresh = await pageAsTheHostHasItNow\(\);\s*if \(!fresh\) return false;\s*takeTheHostsLists\(fresh\);\s*\/\/ the shop's facts/);
    });
});
