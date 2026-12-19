import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * A booking's deposit and a gift card's amounts are the shop's terms too (store step 2c): each is set in the Shop tab,
 * where a press on its words on the page opens it, as a delivery price is.
 */
const checkout = { href: '/edit/book', modes: [{ id: 'whatsapp', label: 'Continue on WhatsApp', needs: [] }] };

describe("a shop's deposit and gift cards", () => {
    it('sets the deposit in How customers pay, an amount or a percent, and refuses one without a figure', async () => {
        const container = document.body.appendChild(document.createElement('div'));
        const saved = [];
        const said = [];
        renderShopPanel({
            container,
            config: { checkout, fields: [{ keys: ['deposit'], label: 'Booking deposit', kind: 'text', value: '₦6,000' }] },
            save: async (key, value) => saved.push([key, value]),
            done: () => {},
            notify: (m) => said.push(m),
        });

        const box = container.querySelector('[data-shop-part="pay"] input[data-shop-keys="deposit"]');
        expect(box.value).toBe('₦6,000');
        expect(container.querySelector('[data-shop-part="pay"]').textContent).toContain('Deposit to book');

        box.value = 'half';
        container.querySelector('.le-row button.le-btn').click();
        await new Promise((r) => setTimeout(r, 0));
        expect(saved).toEqual([]);
        expect(said[0]).toContain('Write the deposit');

        box.value = '20%';
        container.querySelector('.le-row button.le-btn').click();
        await new Promise((r) => setTimeout(r, 0));
        expect(saved).toEqual([['deposit', '20%']]);
        container.remove();
    });

    it('changes, adds and removes a gift card amount the way Duplicate and Delete do on the page', async () => {
        const container = document.body.appendChild(document.createElement('div'));
        const saved = [];
        let finished = '';
        window.confirm = () => true;
        const giftCards = {
            href: '/edit/gift-cards', listKey: 'amts', ids: ['t1', 't2'], max: 3, copyOf: 't1', source: { priceKeys: ['p1'] },
            amounts: [{ id: 't1', price: '₦25,000', priceKeys: ['p1'] }, { id: 't2', price: '₦50,000', priceKeys: ['p2'] }],
        };
        renderShopPanel({ container, config: { fields: [], giftCards }, save: async (key, value) => saved.push([key, value]), done: (m) => { finished = m; } });

        const part = container.querySelector('[data-shop-part="gift-cards"]');
        expect([...part.querySelectorAll('input[data-shop-keys]')].map((i) => [i.dataset.shopKeys, i.value])).toEqual([['p1', '₦25,000'], ['p2', '₦50,000']]);
        expect(part.querySelector('a[href="/edit/gift-cards"]')).not.toBeNull();

        part.querySelector('.le-shop-add-gift').click();
        part.querySelector('#le-shop-new-gift-amount').value = '₦75,000';
        part.querySelector('.le-shop-new-gift .le-shop-new-go').click();
        await new Promise((r) => setTimeout(r, 0));
        const id = saved[0][0].split('@')[1];
        expect(id).toMatch(/^n[0-9a-z]+_t1$/);
        expect(saved).toEqual([[`p1@${id}`, '₦75,000'], ['amts', JSON.stringify(['t1', 't2', id])]]);
        expect(finished).toBe('₦75,000 is added to your gift cards.');

        saved.length = 0;
        part.querySelectorAll('.le-shop-remove-gift')[0].click();
        await new Promise((r) => setTimeout(r, 0));
        expect(saved).toEqual([['amts', JSON.stringify(['t2'])]]);

        saved.length = 0;
        part.querySelectorAll('input[data-shop-keys]')[1].value = '₦60,000';
        container.querySelector('.le-row button.le-btn').click();
        await new Promise((r) => setTimeout(r, 0));
        expect(saved).toEqual([['p2', '₦60,000']]);
        expect(giftCards.amounts[1].price).toBe('₦60,000');
        container.remove();
    });

    it('offers no more amounts than the list holds, and no remove for the last one', () => {
        const container = document.createElement('div');
        const giftCards = { listKey: 'amts', ids: ['t1'], max: 1, copyOf: 't1', source: { priceKeys: ['p1'] }, amounts: [{ id: 't1', price: '₦25,000', priceKeys: ['p1'] }] };
        renderShopPanel({ container, config: { fields: [], giftCards }, save: async () => {} });

        expect(container.querySelector('.le-shop-add-gift')).toBeNull();
        expect(container.querySelector('.le-shop-remove-gift')).toBeNull();
    });
});
