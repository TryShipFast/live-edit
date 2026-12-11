import { afterEach, describe, expect, it, vi } from 'vitest';
import { ADD_CARD_OPEN, renderShopPanel } from '../../resources/js/shop.js';

/*
 * A shop whose products are cards with no page of their own (Ann's Kitchen's dishes on its menu). A novice could only
 * add one by clicking a card, Duplicate, then Give it its own page (owner, 10 Dec 2026). Add a product now asks its
 * name, price, a line about it and the group it is listed in, on the page that shows most of the shop's products.
 */
const here = () => window.location.pathname;
const dishes = (shown = here()) => [
    { id: 'jollof-rice', name: 'Jollof Rice', shown },
    { id: 'asun', name: 'Asun', shown },
    { id: 'promo', name: 'Lunch Combo', shown: '/edit/' },
];
const groups = [{ key: 'tpl:rice', label: 'Rice meals' }, { key: 'tpl:grills', label: 'Grills' }];

describe('a product added to a shop of cards', () => {
    afterEach(() => sessionStorage.clear());

    it('asks its name, price, line and group, and adds it there', async () => {
        const container = document.createElement('div');
        document.body.append(container);
        const addCard = vi.fn(async () => {});
        const done = vi.fn();
        renderShopPanel({ container, config: { products: dishes() }, save: async () => {}, addCard, cardGroups: () => groups, done });

        const add = container.querySelector('.le-shop-add-card');
        expect(add?.textContent).toBe('+ Add a product');
        expect(container.textContent).not.toContain('press Duplicate');
        const form = container.querySelector('form.le-shop-new-card');
        expect(form.hidden).toBe(true);
        add.click();
        expect(form.hidden).toBe(false);
        expect([...form.querySelectorAll('#le-shop-card-group option')].map((o) => o.textContent)).toEqual(['Rice meals', 'Grills']);

        form.querySelector('#le-shop-card-name').value = 'Ofada rice';
        form.querySelector('#le-shop-card-price').value = '₦6,500';
        form.querySelector('#le-shop-card-line').value = 'With ayamase stew.';
        form.querySelector('#le-shop-card-group').value = 'tpl:grills';
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await vi.waitFor(() => expect(done).toHaveBeenCalled());

        expect(addCard).toHaveBeenCalledWith({ name: 'Ofada rice', price: '₦6,500', line: 'With ayamase stew.', group: 'tpl:grills' });
        expect(done).toHaveBeenCalledWith('Ofada rice is added to Grills.');
        container.remove();
    });

    // phone walk, 11 Dec 2026: Stillwater's first group held its 3, and Add this product was refused after typing
    it('picks a group with room, and shows a full one as full', async () => {
        const container = document.createElement('div');
        const addCard = vi.fn(async () => {});
        renderShopPanel({ container, config: { products: dishes() }, save: async () => {}, addCard, done: () => {},
            cardGroups: () => [{ key: 'tpl:hour', label: 'An hour', full: 3 }, { key: 'tpl:ritual', label: 'A ritual' }] });
        const form = container.querySelector('form.le-shop-new-card');
        const options = [...form.querySelectorAll('#le-shop-card-group option')];

        expect(options.map((o) => [o.textContent, o.disabled])).toEqual([['An hour (full: 3 at most)', true], ['A ritual', false]]);
        expect(form.querySelector('#le-shop-card-group').value).toBe('tpl:ritual');
        form.querySelector('#le-shop-card-name').value = 'Walk ritual';
        form.querySelector('#le-shop-card-price').value = '₦21,000';
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await vi.waitFor(() => expect(addCard).toHaveBeenCalled());
        expect(addCard.mock.calls[0][0].group).toBe('tpl:ritual');
    });

    it('says so before any typing when every group is full', () => {
        const container = document.createElement('div');
        renderShopPanel({ container, config: { products: dishes() }, save: async () => {}, addCard: async () => {},
            cardGroups: () => [{ key: 'tpl:hour', label: 'An hour', full: 3 }, { key: 'tpl:ritual', label: 'A ritual', full: 3 }] });
        const form = container.querySelector('form.le-shop-new-card');

        expect(form.querySelector('.le-shop-new-go').disabled).toBe(true);
        expect(form.querySelector('.le-shop-groups-full')?.textContent).toBe('Every group on this page is full. Delete a product from one first, then add yours.');
    });

    it('is refused without a price, in words', async () => {
        const container = document.createElement('div');
        const addCard = vi.fn(async () => {});
        const notify = vi.fn();
        renderShopPanel({ container, config: { products: dishes() }, save: async () => {}, addCard, cardGroups: () => groups, notify });
        const form = container.querySelector('form.le-shop-new-card');
        form.querySelector('#le-shop-card-name').value = 'Ofada rice';
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await Promise.resolve();

        expect(addCard).not.toHaveBeenCalled();
        expect(notify.mock.calls[0][0]).toMatch(/price/);
    });

    it('opens its form at once on the page Add a product went to', () => {
        sessionStorage.setItem(ADD_CARD_OPEN, '1');
        const container = document.createElement('div');
        renderShopPanel({ container, config: { products: dishes() }, save: async () => {}, addCard: async () => {}, cardGroups: () => groups });

        expect(container.querySelector('form.le-shop-new-card').hidden).toBe(false);
        expect(sessionStorage.getItem(ADD_CARD_OPEN)).toBeNull();
    });

    it('elsewhere, is offered and draws no groups (it goes to the menu, where most products are)', () => {
        const container = document.createElement('div');
        const cardGroups = vi.fn(() => groups);
        renderShopPanel({ container, config: { products: dishes('/edit/menu') }, save: async () => {}, addCard: async () => {}, cardGroups });

        expect(container.querySelector('.le-shop-add-card')).not.toBeNull();
        expect(container.querySelector('form.le-shop-new-card')).toBeNull();
        expect(cardGroups).not.toHaveBeenCalled();
    });

    it('is not offered where there is nothing to add one to, and says why', () => {
        // a clinic's one gift voucher, on the page the editor shows: no list of cards there
        const here1 = document.createElement('div');
        renderShopPanel({ container: here1, config: { products: [{ id: 'gift-voucher', name: 'Gift vouchers', shown: here() }] }, save: async () => {}, addCard: async () => {}, cardGroups: () => [] });
        expect(here1.querySelector('.le-shop-add-card')).toBeNull();
        expect(here1.querySelector('.le-shop-no-add')?.textContent).toMatch(/Press a product/);

        // and from any other page: the voucher's card is in no list, so nothing leads there
        const home = document.createElement('div');
        renderShopPanel({ container: home, config: { products: [{ id: 'gift-voucher', name: 'Gift vouchers', shown: '/edit/gift-vouchers', inAList: false }] }, save: async () => {}, addCard: async () => {}, cardGroups: () => [] });
        expect(home.querySelector('.le-shop-add-card')).toBeNull();
        expect(home.querySelector('.le-shop-no-add')).not.toBeNull();

        // a blog's e-book with a page of its own: no page shows the shop's cards
        const none = document.createElement('div');
        renderShopPanel({ container: none, config: { products: [{ id: 'ebook', name: 'The e-cookbook', href: '/edit/cookbook' }] }, save: async () => {}, addCard: async () => {}, cardGroups: () => [] });
        expect(none.querySelector('.le-shop-add-card')).toBeNull();
        expect(none.querySelector('.le-shop-no-add')).not.toBeNull();
    });

    it('gives a card the owner added a bin; the design’s own cards have none', () => {
        const container = document.createElement('div');
        renderShopPanel({
            container,
            config: { products: [...dishes(), { id: 'jollof-rice--n1_t1', name: 'Ofada rice', shown: here(), copy: true, list: 'tpl:rice', item: 'n1_t1', order: ['t1', 'n1_t1'] }] },
            save: async () => {},
            deleteListed: () => {},
            addCard: async () => {},
            cardGroups: () => groups,
        });
        const row = (name) => [...container.querySelectorAll('.le-shop-product')].find((one) => one.textContent.includes(name));

        expect(row('Ofada rice').querySelector('.le-shop-delete-listed')).not.toBeNull();
        expect(row('Asun').querySelector('.le-shop-delete-listed')).toBeNull();
    });
});
