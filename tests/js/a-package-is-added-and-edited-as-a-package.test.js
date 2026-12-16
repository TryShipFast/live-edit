import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * Ann's Kitchen's packages (owner, 16 Dec 2026): "it says product name" "instead of package name"; "Packages needs a
 * photos too"; "and items in the package"; "there must be a way to edit packae"; "right now it has no delete or edit";
 * "A line about it (optional) what do you mean? make ut dead simple to understand".
 */
const config = { products: [{ id: 'jollof-lunch-combo', name: 'Jollof Lunch Combo', price: 'CA$22.00', href: '/edit/packages', shown: '/edit/packages' }] };
const menu = { key: 'menu.dishes', title: 'Rice meals', kind: 'course', removable: true, headingKey: 'menu.rice.title', place: 'The menu',
    products: [], shopSection: 'Menu', thing: 'dish', groupWord: 'course', shopOrder: 1 };
const packs = { key: 'packs#t1', title: 'Meal packages', kind: 'kind', removable: true, headingKey: 'packs.t1', place: 'Packages', where: '/edit/packages',
    products: [{ id: 'jollof-lunch-combo', name: 'Jollof Lunch Combo', price: 'CA$22.00', item: 't1' }], shopSection: 'Packages', thing: 'package', groupWord: 'collection of packages', shopOrder: 2 };
const groups = [
    { key: 'menu.dishes', label: 'Rice meals', where: '/edit/menu', page: 'The menu' },
    { key: 'packs', label: 'Packages', kinds: true, kindless: true, where: '/edit/packages', page: 'Packages' },
];
const panel = (more = {}) => {
    const container = document.createElement('div');
    document.body.append(container);
    const addCard = vi.fn(async () => ({ id: 'n1_t1', list: 'packs' }));
    const done = vi.fn();
    const openProduct = vi.fn();
    const deleteListed = vi.fn();
    renderShopPanel({
        container, config, save: async () => {}, notify: () => {}, flashSale: () => {},
        groupCollections: () => [menu, packs],
        groupCollectionActions: { rename: async () => {}, remove: () => {}, create: async () => {} },
        addCard, addsCardsAnywhere: true, cardGroupsEverywhere: async () => groups, done, openProduct, deleteListed,
        upload: async () => 'https://files.example/pack.jpg',
        ...more,
    });

    return { container, addCard, done, openProduct, deleteListed, form: container.querySelector('form.le-shop-new-card') };
};

describe('a package is added and edited as a package', () => {
    afterEach(() => { sessionStorage.clear(); document.body.replaceChildren(); });

    it('lists each package with Edit and Delete', () => {
        const { container, openProduct, deleteListed } = panel();
        const row = container.querySelector('[data-shop-section="Packages"] .le-shop-thing');
        row.querySelector('.le-shop-thing-edit').click();
        expect(openProduct).toHaveBeenCalledWith('jollof-lunch-combo');
        row.querySelector('.le-shop-thing-delete').click();
        expect(deleteListed).toHaveBeenCalledWith(expect.objectContaining({ id: 'jollof-lunch-combo', name: 'Jollof Lunch Combo' }));
    });

    it('asks for a package name, its photo and what is in it, and adds them', async () => {
        const { form, addCard, done } = panel();
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).not.toContain('Finding'));
        expect(form.querySelector('.le-shop-pack-fields').hidden).toBe(true);
        form.chooseGroup('packs');
        expect(form.querySelector('label[for="le-shop-card-name"]').textContent).toBe('Package name');
        expect(form.querySelector('.le-shop-pack-fields').hidden).toBe(false);
        expect(form.querySelector('.le-shop-new-go').textContent).toBe('Add this package');
        form.querySelector('#le-shop-card-name').value = 'Weekend tray';
        form.querySelector('#le-shop-card-price').value = '40';
        form.querySelector('#le-shop-card-has').value = 'Jollof rice\n\nGrilled chicken\n A drink ';
        const box = form.querySelector('.le-shop-pack-photo input[type="file"]');
        Object.defineProperty(box, 'files', { configurable: true, value: [new File(['x'], 'tray.jpg', { type: 'image/jpeg' })] });
        box.dispatchEvent(new Event('change'));
        await vi.waitFor(() => expect(form.querySelector('.le-shop-pack-photo-choose').textContent).toBe('Change photo'));
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await vi.waitFor(() => expect(done).toHaveBeenCalled());
        expect(addCard).toHaveBeenCalledWith({ name: 'Weekend tray', price: '40', line: '', group: 'packs', where: '/edit/packages',
            photo: 'https://files.example/pack.jpg', items: ['Jollof rice', 'Grilled chicken', 'A drink'] });
    });

    it('keeps a dish a product, with no package fields', async () => {
        const { form } = panel();
        await vi.waitFor(() => expect(form.querySelector('.le-shop-card-goes-in').textContent).not.toContain('Finding'));
        form.chooseGroup('menu.dishes');
        expect(form.querySelector('label[for="le-shop-card-name"]').textContent).toBe('Product name');
        expect(form.querySelector('.le-shop-pack-fields').hidden).toBe(true);
    });

    it('calls the line under the name a short description', () => {
        const { form } = panel();
        expect(form.querySelector('label[for="le-shop-card-line"]').textContent).toBe('Short description (optional)');
        expect(form.textContent).toContain('A sentence customers see under its name.');
    });
});
