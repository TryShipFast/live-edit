import { afterEach, describe, expect, it, vi } from 'vitest';
import { jsonObjectAt, renderShopPanel } from '../../resources/js/shop.js';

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

describe('the shop as the host hands it', () => {
    it('reads its object whole, braces in its words included', () => {
        const text = 'window.liveEditShop={"products":[{"name":"Rice {big} \\"pot\\""}],"lists":{}};window.liveEditPages={};';
        const json = jsonObjectAt(text, 'window.liveEditShop='.length);
        expect(JSON.parse(json)).toEqual({ products: [{ name: 'Rice {big} "pot"' }], lists: {} });
        expect(jsonObjectAt('window.liveEditShop=null;', 'window.liveEditShop='.length)).toBeNull();
    });
});
