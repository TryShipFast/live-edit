import { describe, expect, it } from 'vitest';
import { priceLike, renderShopPanel } from '../../resources/js/shop.js';

/*
 * Owner, 15 Dec 2026: "then the price says 10 like a number no currency added like CAD 10 or so". A product added in
 * Ann's Kitchen with "10" typed as its price showed "10" beside "CA$14.00". A bare figure is now written the way the
 * shop's own prices are; a price the owner wrote with its sign or words is kept as typed.
 */
describe('a new product’s price has the shop’s currency', () => {
    it('writes a bare figure like the shop’s prices', () => {
        expect(priceLike('10', 'CA$14.00')).toBe('CA$10.00');
        expect(priceLike('4500', '₦15,000')).toBe('₦4,500');
        expect(priceLike('12.5', '$9.99')).toBe('$12.50');
        expect(priceLike('20', 'From CA$14.00')).toBe('CA$20.00');
        expect(priceLike('20', '14 €')).toBe('20 €');
        expect(priceLike('20', 'CA$ 14')).toBe('CA$ 20');
    });

    it('keeps a price the owner wrote with its sign or words', () => {
        expect(priceLike('CAD 10', 'CA$14.00')).toBe('CAD 10');
        expect(priceLike('₦10', 'CA$14.00')).toBe('₦10');
        expect(priceLike('Free', 'CA$14.00')).toBe('Free');
    });

    it('keeps the figure when the shop has no price to follow', () => {
        expect(priceLike('10', '')).toBe('10');
        expect(priceLike('10', '14')).toBe('10');
    });
});

describe('the Shop tab’s examples are in the shop’s currency', () => {
    const draw = (fields) => {
        const container = document.createElement('div');
        renderShopPanel({ container, config: { products: [], checkout: { modes: [] }, fields }, save: async () => {}, done: () => {} });

        return container.querySelector('[data-shop-part="delivery"]');
    };

    it('tells a CA$ shop its delivery choices in CA$, with no Lagos', () => {
        const part = draw([{ keys: ['r'], nameKeys: ['n'], name: 'Standard delivery', label: 'Standard delivery', kind: 'rate', value: 'CA$6.00' }]);
        expect(part.textContent).toContain('“In town, 1 to 2 days” CA$3.00');
        expect(part.textContent).not.toMatch(/Lagos|₦/);
    });

    it('tells a naira shop as before', () => {
        const part = draw([{ keys: ['r'], nameKeys: ['n'], name: 'Standard delivery', label: 'Standard delivery', kind: 'rate', value: '₦2,000' }]);
        expect(part.textContent).toContain('“Lagos, 1 to 2 days” ₦3,000');
    });
});
