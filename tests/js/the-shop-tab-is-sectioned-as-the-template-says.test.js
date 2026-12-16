import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';
import { offeredOnIn, shopGroupOf, shopSectionOf, shopThingOf, withArticle } from '../../resources/js/collections-here.js';
import { choicesOf } from '../../resources/js/choice.js';

/*
 * Owner, 16 Dec 2026, shown a Shop drawer of Menu, Packages, Extras and Promos: "this is more prefeerable"; before it,
 * "this is restuarant or food, so a novice should understand and very easy to setup shops", "can i add extras without
 * going through products", "is collection same as packages and how are paxkages created". Where the template names the
 * section each collection is listed under, the Shop tab shows one section at a time, chosen from chips, each with its
 * own add buttons in the template's words; extras say what offers them.
 */
const config = { products: [{ id: 'jollof', name: 'Jollof rice', price: 'CA$18.00' }] };
const menu = (more = {}) => ({ key: 'menu.dishes', title: 'Rice meals', kind: 'course', removable: true, headingKey: 'menu.rice.title', place: 'The menu',
    products: [{ id: 'jollof', name: 'Jollof rice', price: 'CA$18.00' }], shopSection: 'Menu', thing: 'dish', groupWord: 'course', shopOrder: 1, ...more });
const extras = (more = {}) => ({ key: 'menu.sides', title: 'Sides', kind: 'group', removable: true, headingKey: 'menu.sides.title', place: 'Extras on Build your plate',
    products: [{ id: 'extra-plantain', name: 'Fried plantain', price: 'CA$4.00' }], shopSection: 'Extras', thing: 'extra', groupWord: 'group of extras', shopOrder: 3,
    offeredOn: ['Jollof rice'], ...more });
const packs = (more = {}) => ({ key: 'packs#t1', title: 'Family packages', kind: 'kind', removable: true, headingKey: 'packs.t1', place: 'Packages', where: '/packages/',
    products: [{ id: 'feast', name: 'Family feast', price: 'CA$60.00' }], shopSection: 'Packages', thing: 'package', groupWord: 'collection of packages', shopOrder: 2, ...more });
const panel = (more = {}) => {
    const container = document.createElement('div');
    const made = [];
    renderShopPanel({
        container, config, save: async () => {}, notify: () => {},
        flashSale: () => {}, groupCollections: () => [menu(), extras(), packs()],
        groupCollectionActions: { rename: async () => {}, remove: () => {}, create: async (title, place) => { made.push({ title, place }); } },
        ...more,
    });

    return { container, made };
};
const shown = (container) => [...container.querySelectorAll('.le-shop-section')].filter((part) => !part.hidden).map((part) => part.querySelector('.le-shop-heading').textContent);

describe('a Shop tab the template sections', () => {
    it('has a chip for each section, in the template order, then Promos and Shop settings', () => {
        const { container } = panel();
        expect([...container.querySelectorAll('.le-shop-chip')].map((chip) => chip.textContent)).toEqual(['Menu', 'Packages', 'Extras', 'Promos', 'Shop settings']);
    });

    it('shows one section at a time, and the chip pressed shows its own', () => {
        const { container } = panel();
        container.querySelector('[data-shop-chip="Menu"]').click();
        expect(shown(container)).toEqual(['Menu']);
        container.querySelector('[data-shop-chip="Extras"]').click();
        expect(shown(container)).toEqual(['Extras']);
        container.querySelector('[data-shop-chip="Promos"]').click();
        expect(shown(container)).toContain('Sale and stock');
    });

    it('lists each dish with its price, in the words of the menu', () => {
        const { container } = panel();
        container.querySelector('[data-shop-chip="Menu"]').click();
        const part = container.querySelector('[data-shop-section="Menu"]');
        expect(part.querySelector('.le-shop-thing').textContent).toContain('Jollof rice');
        expect(part.querySelector('.le-shop-thing-price').textContent).toBe('CA$18.00');
        expect(part.querySelector('.le-new-category-btn').textContent).toBe('+ New course');
    });

    it('says which dishes offer a group of extras, and when none does', () => {
        const { container } = panel({ groupCollections: () => [menu(), extras(), extras({ key: 'menu.drinks', title: 'Drinks', offeredOn: [] })] });
        const part = container.querySelector('[data-shop-section="Extras"]');
        const [sides, drinks] = part.querySelectorAll('.le-shop-offered-on');
        expect(sides.textContent).toBe('Offered with: Jollof rice.');
        expect(drinks.textContent).toContain('Not offered with anything yet');
    });

    it('makes a new group of extras where extras show', async () => {
        const { container, made } = panel();
        const part = container.querySelector('[data-shop-section="Extras"]');
        part.querySelector('.le-new-category-btn').click();
        part.querySelector('.le-shop-new-collection input').value = 'Desserts';
        part.querySelector('.le-shop-new-collection').dispatchEvent(new Event('submit', { cancelable: true }));
        await Promise.resolve();
        expect(made).toEqual([{ title: 'Desserts', place: 'Extras on Build your plate' }]);
    });

    it('keeps a section whose every collection was deleted, to make one again', () => {
        const { container } = panel({ groupCollections: () => [menu()], keptSections: () => [{ place: 'Extras on Build your plate', shopSection: 'Extras', groupWord: 'group of extras', shopOrder: 3 }] });
        const part = container.querySelector('[data-shop-section="Extras"]');
        expect(part.textContent).toContain('Nothing here yet');
        expect(part.querySelector('.le-new-category-btn').textContent).toBe('+ New group of extras');
    });

    it('stays one Collections list where the template names no sections', () => {
        const plain = { ...menu(), shopSection: '' };
        const { container } = panel({ groupCollections: () => [plain] });
        expect(container.querySelector('.le-shop-chips')).toBeNull();
        expect(container.querySelector('[data-shop-part="categories"]')).not.toBeNull();
        expect(container.querySelector('.le-collection-add')).toBeNull();
    });
});

describe('the words a template gives its Shop tab', () => {
    it('are read where the collections are placed, with plain defaults', () => {
        document.body.innerHTML = '<main><div data-kit-shop-section="Extras" data-kit-shop-thing="extra" data-kit-shop-group="group of extras"><section id="sides" data-extras="sides"></section></div><section id="plain"></section></main>';
        expect(shopSectionOf(document.getElementById('sides'))).toBe('Extras');
        expect(shopThingOf(document.getElementById('sides'))).toBe('extra');
        expect(shopGroupOf(document.getElementById('sides'))).toBe('group of extras');
        expect(shopSectionOf(document.getElementById('plain'))).toBe('');
        expect(shopThingOf(document.getElementById('plain'))).toBe('product');
        expect(withArticle('extra')).toBe('an extra');
        expect(withArticle('dish')).toBe('a dish');
    });

    it('find the dishes that offer a group of extras', () => {
        const settings = JSON.stringify([{ attr: 'data-goes', label: 'Extras', many: true, from: '[data-extras]', value: 'id', named: '[data-extras-name]' }]).replace(/"/g, '&quot;');
        document.body.innerHTML = `<main><section id="sides" data-extras="sides"></section>
            <ul data-edit-list="dishes" data-edit-choices="${settings}">
              <li data-edit-item="d1" data-goes="sides drinks"><span data-kit-name>Jollof rice</span></li>
              <li data-edit-item="d2" data-goes="drinks"><span data-kit-name>Egusi</span></li>
            </ul></main>`;
        expect(offeredOnIn(document.getElementById('sides'), [document], choicesOf)).toEqual(['Jollof rice']);
    });
});

describe('what Ask AI reads of a sectioned shop', () => {
    it('names the section and the template words beside each collection', async () => {
        const { pageCollectionsOf } = await import('../../resources/js/chat-page.js');
        document.body.innerHTML = `<main>
            <section data-kit-collection data-kit-shop-section="Menu" data-kit-shop-thing="dish" data-kit-shop-group="course"><h2>Rice meals</h2>
              <ul data-edit-list="rice"><li data-edit-item="r1"><article data-kit-product="jollof"><h3 data-kit-name>Jollof rice</h3></article></li></ul></section>
            <section data-kit-collection><h2>Plain</h2><ul data-edit-list="plain"></ul></section></main>`;
        const [menuOne, plain] = pageCollectionsOf(document);
        expect(menuOne).toMatchObject({ name: 'Rice meals', section: 'Menu', thing: 'dish', group_word: 'course' });
        expect(plain.section).toBeUndefined();
    });
});

describe('a sectioned Shop tab with fields drawn as groups', () => {
    // Owner's console on Ann's Kitchen 1.7.0, 16 Dec 2026: "Failed to execute 'contains' on 'Node'" at the Shop tab,
    // from the layouts and the discount codes, whose saved value is not a box on the page
    const full = {
        ...config,
        layouts: { key: 'shop.layout', value: 'top', options: [{ id: 'top', label: 'Filters on top', plan: 'all' }, { id: 'side', label: 'Filters at the side', plan: 'all' }] },
        offers: { key: 'shop.offers', list: [{ code: 'WELCOME10', kind: 'percent', value: '10', on: true }], used: {}, kinds: [{ value: 'percent', label: '% off' }] },
    };

    it('opens, and shows Save shop details only where there is something it saves', () => {
        const { container } = panel({ config: full });
        const save = [...container.querySelectorAll('.le-row')].find((row) => row.textContent.includes('Save shop details'));
        container.querySelector('[data-shop-chip="Menu"]').click();
        expect(save.hidden).toBe(true);
        container.querySelector('[data-shop-chip="Promos"]').click();
        expect(save.hidden).toBe(false);
        container.querySelector('[data-shop-chip="Shop settings"]').click();
        expect(save.hidden).toBe(false);
    });

    // owner, 16 Dec 2026, of the chips: "i prefer segments or proper tab"
    it('is a tab bar: arrow keys move between the parts, and only the chosen tab is in the Tab order', () => {
        const { container } = panel();
        const tab = (name) => container.querySelector(`[data-shop-chip="${name}"]`);
        tab('Menu').click();
        expect([...container.querySelectorAll('.le-shop-chip')].map((one) => one.tabIndex)).toEqual([0, -1, -1, -1, -1]);
        tab('Menu').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        expect(shown(container)).toEqual(['Packages']);
        expect(tab('Packages').getAttribute('aria-selected')).toBe('true');
        tab('Packages').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
        expect(tab('Shop settings').tabIndex).toBe(0);
        tab('Shop settings').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        expect(shown(container)).toEqual(['Menu']);
    });

    // owner, 16 Dec 2026, of "+ New course / Course name": "nothing tells them what it means"
    it("says under a new one's name box what it is, in the template's words or from its own two words", () => {
        const { container } = panel({ groupCollections: () => [menu({ newHint: 'A heading on your menu that groups dishes, like Rice meals or Soups.' }), extras(), packs()] });
        const means = (section) => container.querySelector(`[data-shop-section="${section}"] .le-shop-new-collection .le-hint`);
        expect(means('Menu').textContent).toBe('A heading on your menu that groups dishes, like Rice meals or Soups.');
        expect(means('Extras').textContent).toBe('A group of extras puts extras together under one name customers see, like a heading in your shop.');
        const box = container.querySelector('[data-shop-section="Menu"] .le-shop-new-collection input');
        expect(box.getAttribute('aria-describedby')).toBe(means('Menu').id);
    });

    // owner, 16 Dec 2026, on an emptied packages page: "no page controls the shop, the shop controls what shows on the
    // menu and packages"; "because there's no entry to create packages"
    it('keeps Packages when every package and kind is gone, with + Add a package', () => {
        const node = document.createElement('section');
        const { container } = panel({
            groupCollections: () => [menu(), extras()],
            keptSections: () => [{ shopSection: 'Packages', thing: 'package', groupWord: 'group of packages', shopOrder: 2, place: 'Packages',
                whole: { key: 'packs', title: 'Packages', products: [], node, where: '/packages/' } }],
            addCard: async () => {}, cardGroupsEverywhere: async () => [{ key: 'packs', label: 'Packages', kinds: true, kindless: true, where: '/packages/', page: 'Packages' }],
        });
        expect([...container.querySelectorAll('.le-shop-chip')].map((chip) => chip.textContent)).toEqual(['Menu', 'Packages', 'Extras', 'Promos', 'Shop settings']);
        const part = container.querySelector('[data-shop-section="Packages"]');
        expect(part.querySelector('.le-collection-add').textContent).toBe('+ Add a package');
        expect(part.textContent).toContain('Nothing in Packages yet');
        expect(part.querySelector('.le-new-category-btn')).toBeNull();
    });

    // owner, 16 Dec 2026: "everry form must have a way to close it"; "add product, i changed my mind, cancel should close it"
    it('closes a form with its Cancel', () => {
        const { container } = panel();
        const part = container.querySelector('[data-shop-section="Menu"]');
        const open = part.querySelector('.le-new-category-btn');
        open.click();
        const form = part.querySelector('.le-shop-new-collection');
        expect(form.hidden).toBe(false);
        form.querySelector('.le-shop-form-cancel').click();
        expect(form.hidden).toBe(true);
        expect(open.getAttribute('aria-expanded')).toBe('false');
    });
});

/* Owner, 16 Dec 2026: "people are familiar with category in ecommerce than course"; asked whether the engine's own
   word should be category too: "yes please". A template that names no word gets category, not collection. */
describe('the engine says category where a template names no word', () => {
    it('defaults the word for one group to category, and explains it', async () => {
        const { shopGroupOf, whatANewOneIs } = await import('../../resources/js/collections-here.js');
        const node = document.createElement('section');
        expect(shopGroupOf(node)).toBe('category');
        node.setAttribute('data-kit-shop-group', 'group of extras');
        expect(shopGroupOf(node)).toBe('group of extras');
        expect(whatANewOneIs()).toBe('A category puts products together under one name customers see, like a heading in your shop.');
    });
});
