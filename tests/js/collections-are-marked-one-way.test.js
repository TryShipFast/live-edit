import { describe, expect, it } from 'vitest';
import { shopGroupOf } from '../../resources/js/collections-here.js';

/*
 * Store step 4d.3 (briefs/STORE-THEME.md 3.5): a list of collections is marked one way, data-kit-collections, its value
 * the word for one ("category"), on a menu's courses, its groups of extras and a row of chips. A template marked the
 * old ways (data-kit-shop-group, data-kit-collection-chips) reads the same, so no website moving up loses its shop.
 */
const packages = (marked) => `<main>
    <section data-kit-collection="kinds" data-kit-shop-section="Packages" data-kit-shop-thing="package" ${marked === 'old' ? 'data-kit-shop-group="category"' : ''}>
      <ul class="chips" ${marked === 'old' ? 'data-kit-collection-chips' : 'data-kit-collections="category"'} data-edit-list="chips">
        <li data-edit-item="t1"><button data-kit-all>All</button></li>
        <li data-edit-item="t2"><button data-kind-chip="Meal packages" data-edit="setting:tpl:aaaaaaaaaaaa">Meal packages</button></li>
        <li data-edit-item="t3"><button data-kind-chip="Family packages" data-edit="setting:tpl:bbbbbbbbbbbb">Family packages</button></li>
      </ul>
      <ul data-edit-list="packs">
        <li data-edit-item="t1"><article data-kit-product="egusi-deal"><h3 data-kit-name>Egusi deal</h3><span data-kit-collection-name>Meal packages</span></article></li>
        <li data-edit-item="t2"><article data-kit-product="feast"><h3 data-kit-name>Feast</h3><span data-kit-collection-name>Family packages</span></article></li>
      </ul>
    </section></main>`;
const menu = (marked) => `<main>
    <section id="rice" data-kit-collection="course" data-kit-shop-section="Menu" data-kit-shop-thing="dish" ${marked === 'old' ? 'data-kit-shop-group' : 'data-kit-collections'}="category"><h2>Rice meals</h2>
      <ul data-edit-list="rice"><li data-edit-item="r1"><article data-kit-product="jollof"><h3 data-kit-name>Jollof rice</h3></article></li></ul></section>
    <div data-kit-shop-section="Extras" data-kit-shop-thing="extra" ${marked === 'old' ? 'data-kit-shop-group' : 'data-kit-collections'}="group of extras"><section id="sides" data-kit-collection="group" data-extras="sides"></section></div></main>`;

describe('collections marked one way', () => {
    it('say the word for one collection on a course, a group of extras and a row of chips', () => {
        for (const marked of ['new', 'old']) {
            document.body.innerHTML = menu(marked);
            expect(shopGroupOf(document.getElementById('rice'))).toBe('category');
            expect(shopGroupOf(document.getElementById('sides'))).toBe('group of extras');
            document.body.innerHTML = packages(marked);
            expect(shopGroupOf(document.querySelector('[data-kit-collection="kinds"]'))).toBe('category');
        }
    });

    it('give Ask AI the same collections, marked either way', async () => {
        const { pageCollectionsOf } = await import('../../resources/js/chat-page.js');
        const read = (html) => { document.body.innerHTML = html; return pageCollectionsOf(document).map(({ name, products, section, thing, group_word }) => ({ name, products, section, thing, group_word })); };

        const kinds = read(packages('new'));
        expect(kinds.map((one) => one.name)).toEqual(['Meal packages', 'Family packages']);
        expect(kinds[0]).toMatchObject({ section: 'Packages', thing: 'package', group_word: 'category' });
        expect(read(packages('old'))).toEqual(kinds);

        const courses = read(menu('new'));
        expect(courses[0]).toMatchObject({ name: 'Rice meals', section: 'Menu', thing: 'dish', group_word: 'category' });
        expect(read(menu('old'))).toEqual(courses);
    });
});
