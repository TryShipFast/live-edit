import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * The Shop tab's examples are written in the shop's own currency (owner, 15 Dec 2026, on Ann's Kitchen in CAD: "With
 * its figure, as customers read it: ₦15,000" "for a shop in CAD"), at an amount that reads right in it.
 */
const currency = (value) => ({ key: 'shop.currency', value, options: [{ value: 'NGN', label: 'Naira (₦)' }, { value: 'CAD', label: 'Canadian dollar (CA$)' }] });
const panel = (value) => {
    const container = document.createElement('div');
    renderShopPanel({ container, config: { products: [{ id: 'jollof', name: 'Jollof', shown: '/' }], currency: currency(value) },
        save: async () => {}, done: () => {}, addCard: async () => {}, cardGroups: () => [{ key: 'tpl:rice', label: 'Rice' }] });
    return container;
};

describe('a shop\'s examples are in its currency', () => {
    it('writes a Canadian shop\'s price example in Canadian dollars', () => {
        const form = panel('CAD').querySelector('form.le-shop-new-card');

        expect(form.textContent).toContain('With its figure, as customers read it: CA$15.');
        expect(form.textContent).not.toContain('₦');
        expect(form.querySelector('#le-shop-card-price').placeholder).toBe('CA$15');
    });

    it('keeps naira for a shop in naira', () => {
        expect(panel('NGN').querySelector('form.le-shop-new-card').textContent).toContain('as customers read it: ₦15,000.');
    });
});
