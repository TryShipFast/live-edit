import { afterEach, describe, expect, it, vi } from 'vitest';
import { jsonObjectAt, renderShopPanel } from '../../resources/js/shop.js';
import { firstCollectionNameIn, keptCollectionsIn } from '../../resources/js/collections-here.js';

/*
 * Rice added on Ann's Kitchen's home page still became a package after 0.25.4 (owner, 16 Dec 2026: "it still find a way
 * to internal redirect and create it as a package"; "where the hell is Meal packages added when i only created
 * product"). The home page's "Packages and this week's promos" copies its cards from Packages, and it was the first
 * collection the form offered there until every page's collections were read. Now it is never offered, and Add waits
 * for the collections. Then (owner chose "Add without leaving") the product is added from where the owner is, with
 * nothing reloaded.
 */
const products = [{ id: 'jollof-rice', name: 'Jollof Rice', shown: '/edit/menu/', inAList: true }];
const homePacks = { key: 'packs', label: 'Packages and this week’s promos', mirrors: true };
const menu = [
    { key: 'dishes', label: 'Rice meals', where: '/edit/menu/', page: 'The menu' },
    { key: 'dishes-2', label: 'Grills', where: '/edit/menu/', page: 'The menu' },
];
const draw = (extra = {}) => {
    const container = document.createElement('div');
    document.body.append(container);
    const addCard = vi.fn(async () => {});
    const done = vi.fn();
    const notify = vi.fn();
    renderShopPanel({ container, config: { products }, save: async () => {}, addCard, done, notify, cardGroups: () => [homePacks], ...extra });

    return { container, addCard, done, notify, form: container.querySelector('form.le-shop-new-card') };
};
const fill = (form) => {
    form.querySelector('#le-shop-card-name').value = 'Rice';
    form.querySelector('#le-shop-card-price').value = '10';
};

describe('a product is never a package by default', () => {
    afterEach(() => { sessionStorage.clear(); document.body.replaceChildren(); });

    it('waits for the collections, and adds nothing pressed in before then', async () => {
        let answer;
        const { form, addCard, notify } = draw({ cardGroupsEverywhere: () => new Promise((resolve) => { answer = resolve; }) });
        expect(form.querySelector('.le-shop-card-goes-in').textContent).toBe('Finding the collections on your menu…');
        expect(form.querySelector('.le-shop-new-go').disabled).toBe(true);
        fill(form);
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        expect(addCard).not.toHaveBeenCalled();
        expect(notify).toHaveBeenCalledWith('One moment: the collections on your menu are still being found.');
        answer([{ ...homePacks, where: null, page: 'Home' }, ...menu]);
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toBe('It goes in “Rice meals” on The menu.'));
        expect(form.querySelector('.le-shop-new-go').disabled).toBe(false);
    });

    it('never offers the home page’s packages, even when no other page could be read', async () => {
        const { form, addCard } = draw({ cardGroupsEverywhere: async () => { throw new Error('offline'); } });
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).not.toContain('Finding'));
        expect(form.textContent).not.toContain('Packages and this week');
        fill(form);
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(addCard).not.toHaveBeenCalled();
    });

    it('adds rice to the menu from the home page without leaving it', async () => {
        const assign = vi.fn();
        const location = window.location;
        Object.defineProperty(window, 'location', { configurable: true, value: { ...location, href: location.href, pathname: location.pathname, assign } });
        try {
            const { form, addCard, done } = draw({ addsCardsAnywhere: true, cardGroupsEverywhere: async () => [{ ...homePacks, where: null, page: 'Home' }, ...menu] });
            await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toContain('Rice meals'));
            fill(form);
            form.dispatchEvent(new Event('submit', { cancelable: true }));
            await vi.waitFor(() => expect(done).toHaveBeenCalledWith('Rice is added to Rice meals on The menu.', { inPlace: true, shopChanged: true }));
            expect(addCard).toHaveBeenCalledWith({ name: 'Rice', price: '10', line: '', group: 'dishes', where: '/edit/menu/' });
            expect(assign).not.toHaveBeenCalled();
        } finally {
            Object.defineProperty(window, 'location', { configurable: true, value: location });
        }
    });
});

/*
 * A menu with no collection left (owner, 16 Dec 2026: "Your shop has no collection to add a product to"; "even though i
 * don't need a collection"; "so a product won't create"; Start with an empty shop had deleted every course): the
 * product makes the shop's first collection, named after its page, and nothing waits on the owner making one.
 */
describe('a product added to a shop with no collection', () => {
    afterEach(() => { sessionStorage.clear(); document.body.replaceChildren(); });
    const first = { key: 'le:first-collection', label: 'Menu', makesFirst: true, where: '/edit/menu/', page: 'Menu' };

    it('says it makes the first collection, and Add works', async () => {
        const { form } = draw({ addsCardsAnywhere: true, cardGroupsEverywhere: async () => [first] });
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toBe('Your shop has no collection yet, so it goes in a new one called “Menu” on Menu. Rename it any time under Collections.'));
        expect(form.querySelector('.le-shop-new-go').disabled).toBe(false);
        expect(form.querySelector('.le-shop-no-groups')).toBeNull();
    });

    it('adds rice, asking for that first collection by its name', async () => {
        const { form, addCard, done } = draw({ addsCardsAnywhere: true, cardGroupsEverywhere: async () => [first] });
        await vi.waitFor(() => expect(form.querySelector('.le-shop-new-go').disabled).toBe(false));
        fill(form);
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await vi.waitFor(() => expect(addCard).toHaveBeenCalledWith({ name: 'Rice', price: '10', line: '', group: 'le:first-collection', where: '/edit/menu/', makesFirst: 'Menu' }));
        expect(done).toHaveBeenCalledWith('Rice is added to Menu on Menu.', { inPlace: true, shopChanged: true });
    });

    it('finds the design’s kept course on another page read as the editor draws it', () => {
        const doc = new DOMParser().parseFromString(`<main><div data-edit-list="tpl:s" data-edit-list-kind="sections"><div data-edit-item="s-x"><section><div data-edit-list="tpl:g"></div></section></div>
            <template data-le-kept-collection><div data-edit-item="s-c1"><section data-kit-collection="course" data-kit-collection-place="The menu"><h2>Rice meals</h2><ul data-edit-list="tpl:d"></ul></section></div></template></div></main>`, 'text/html');
        expect(keptCollectionsIn(doc).map((one) => [one.kind, one.place, one.list.dataset.editList])).toEqual([['course', 'The menu', 'tpl:s']]);
    });

    it('names the first collection by where it shows, never by the page’s whole title', () => {
        const kept = (place) => new DOMParser().parseFromString(`<html><head><title>Build your plate: the menu | Ann's Kitchen</title></head><body><main><div data-edit-list="tpl:s">
            <template data-le-kept-collection><div data-edit-item="s-c1"><section data-kit-collection="course" ${place === null ? '' : `data-kit-collection-place="${place}"`}><ul data-edit-list="tpl:d"></ul></section></div></template></div></main></body></html>`, 'text/html');
        expect(firstCollectionNameIn(kept('The menu'))).toBe('Menu');
        expect(firstCollectionNameIn(kept('shop'))).toBe('Shop');
        expect(firstCollectionNameIn(kept(null))).toBe('Products');
    });

    it('leaves no empty line under the last field when it has nothing to say', async () => {
        const { form } = draw({ cardGroupsEverywhere: async () => [] });
        await vi.waitFor(() => expect(form.querySelector('.le-shop-no-groups')).not.toBeNull());
        expect(form.querySelector('.le-shop-card-goes-in').hidden).toBe(true);
    });
});

describe('the shop as the host hands it', () => {
    it('reads its object whole, braces in its words included', () => {
        const text = 'window.liveEditShop={"products":[{"name":"Rice {big} \\"pot\\""}],"lists":{}};window.liveEditPages={};';
        const json = jsonObjectAt(text, 'window.liveEditShop='.length);
        expect(JSON.parse(json)).toEqual({ products: [{ name: 'Rice {big} "pot"' }], lists: {} });
        expect(jsonObjectAt('window.liveEditShop=null;', 'window.liveEditShop='.length)).toBeNull();
    });
});
