import { afterEach, describe, expect, it, vi } from 'vitest';
import { ADD_CARD_THERE, renderShopPanel } from '../../resources/js/shop.js';

/*
 * A shop is a shop on every page (owner, 15 Dec 2026: "shop shouldn't concern itself with whatever page they are on";
 * "shop is shop no matter what page you're on"). Rice added on the Packages page was made a package, as Add a product
 * offered only that page's collections. Now the form is the same on every page and offers every collection, each under
 * the page it is on; one on another page is added there. Then (owner, 15 Dec 2026: "anns kitchen is still asking for
 * collection when you're creating a product"; chose "Don't ask, put it on the menu") the form asks no collection: a new
 * product goes in the first collection with room on the page that shows most of the shop, or in the collection whose
 * + Add a product opened the form.
 */
const here = () => window.location.pathname;
const products = [{ id: 'jollof-rice', name: 'Jollof Rice', shown: '/edit/menu/', inAList: true }, { id: 'combo', name: 'Lunch Combo', shown: here(), inAList: true }];
const onThisPage = [{ key: 'packs#t2', label: 'Promos' }];
const everywhere = async () => [
    { key: 'packs#t2', label: 'Promos', where: null, page: 'Packages' },
    { key: 'dishes', label: 'Rice meals', where: '/edit/menu/', page: 'The menu' },
    { key: 'dishes-2', label: 'Grills', where: '/edit/menu/', page: 'The menu' },
];
const draw = (extra = {}) => {
    const container = document.createElement('div');
    document.body.append(container);
    const addCard = vi.fn(async () => {});
    const done = vi.fn();
    renderShopPanel({ container, config: { products }, save: async () => {}, addCard, done, cardGroups: () => onThisPage, cardGroupsEverywhere: everywhere, ...extra });

    return { container, addCard, done, form: container.querySelector('form.le-shop-new-card') };
};

describe('a shop is a shop on every page', () => {
    afterEach(() => { sessionStorage.clear(); document.body.replaceChildren(); });

    it('asks no collection: says it goes in the menu’s first course', async () => {
        const { form } = draw();
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toBe('It goes in “Rice meals” on The menu.'));
        expect(form.querySelector('select')).toBeNull();
        expect(form.textContent).not.toContain('Collection');
    });

    it('adds rice to the menu from the Packages page: it goes there, never made a package', async () => {
        const { form, addCard } = draw();
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toContain('Rice meals'));
        const assign = vi.fn();
        const location = window.location;
        Object.defineProperty(window, 'location', { configurable: true, value: { ...location, href: location.href, pathname: location.pathname, assign } });
        try {
            form.querySelector('#le-shop-card-name').value = 'Ofada rice';
            form.querySelector('#le-shop-card-price').value = 'CA$15.00';
            form.dispatchEvent(new Event('submit', { cancelable: true }));
            await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('/edit/menu/'));
        } finally {
            Object.defineProperty(window, 'location', { configurable: true, value: location });
        }
        expect(addCard).not.toHaveBeenCalled();
        expect(JSON.parse(sessionStorage.getItem(ADD_CARD_THERE))).toMatchObject({ name: 'Ofada rice', price: 'CA$15.00', group: 'dishes', label: 'Rice meals' });
    });

    it('adds it on arrival, in the collection chosen', async () => {
        sessionStorage.setItem(ADD_CARD_THERE, JSON.stringify({ name: 'Ofada rice', price: 'CA$15.00', line: '', group: 'dishes', where: here(), label: 'Rice meals' }));
        const { addCard, done } = draw();
        await vi.waitFor(() => expect(done).toHaveBeenCalledWith('Ofada rice is added to Rice meals.'));
        expect(addCard).toHaveBeenCalledWith({ name: 'Ofada rice', price: 'CA$15.00', line: '', group: 'dishes' });
        expect(sessionStorage.getItem(ADD_CARD_THERE)).toBeNull();
    });

    it('adds one in the collection whose + Add a product opened the form, here', async () => {
        const { form, addCard, done } = draw();
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toContain('Rice meals'));
        form.chooseGroup('packs#t2');
        expect(form.querySelector('.le-shop-card-goes-in').textContent).toBe('It goes in “Promos” on Packages.');
        form.querySelector('#le-shop-card-name').value = 'Rice party pack';
        form.querySelector('#le-shop-card-price').value = 'CA$40.00';
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await vi.waitFor(() => expect(done).toHaveBeenCalledWith('Rice party pack is added to Promos.'));
        expect(addCard).toHaveBeenCalledWith({ name: 'Rice party pack', price: 'CA$40.00', line: '', group: 'packs#t2' });
    });

    it('in a shop emptied of its products, still goes in the menu’s first course, not this page’s', async () => {
        const { form } = draw({ config: { products: [], lists: { packs: { shown: here() }, dishes: { shown: '/edit/menu/' }, 'dishes-2': { shown: '/edit/menu/' } } } });
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toBe('It goes in “Rice meals” on The menu.'));
    });

    it('goes on the menu even when the owner’s products so far are mostly packages', async () => {
        const packs = [1, 2, 3].map((n) => ({ id: `p${n}`, name: `Pack ${n}`, shown: here(), inAList: true }));
        const { form } = draw({ config: { products: packs, lists: { packs: { shown: here() }, dishes: { shown: '/edit/menu/' }, 'dishes-2': { shown: '/edit/menu/' } } } });
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).toBe('It goes in “Rice meals” on The menu.'));
    });
});
