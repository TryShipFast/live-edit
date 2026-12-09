import { describe, expect, it } from 'vitest';
import { describeStructure } from '../../resources/js/pages.js';
import { changeSaid } from '../../resources/js/history.js';

/*
 * Owner, 9 Dec 2026: the Changes panel showed a saved product as `{"name":"Car wash","price":"3500","sku":"CAR-WASH",
 * "desc":"Tell your c…` and "is not user friendly". A product's change names the product and says what changed.
 */
const wash = { name: 'Car wash', price: '3500', sku: 'CAR-WASH', desc: 'Tell your customers what it does.', photos: ['a.jpg'], options: [], prices: {} };
const saved = (record) => JSON.stringify(record);

describe('a product change in the Changes panel and History', () => {
    it('says the parts that changed, old and new, never the stored record', () => {
        const said = describeStructure('shop.product:car-wash', saved(wash), saved({ ...wash, price: '4000', name: 'Car wash deluxe' }), {});

        expect(said.label).toBe('Product: Car wash deluxe');
        expect(said.before).toBe('Name “Car wash” · Price 3500');
        expect(said.after).toBe('Name “Car wash deluxe” · Price 4000');
        expect(JSON.stringify(said)).not.toContain('{"name"');
    });

    it('says a product added, a product deleted, and sizes priced', () => {
        expect(describeStructure('shop.product:car-wash', '', saved(wash), {})).toMatchObject({ label: 'Product: Car wash', before: null, after: 'Added to your shop at 3500' });
        expect(describeStructure('shop.product:car-wash', saved(wash), '', {})).toMatchObject({ after: 'Deleted from your shop' });
        const sized = { ...wash, options: [{ name: 'Size', hint: '', values: ['1L', '2L'] }], prices: { '1L': { price: '', sku: '' }, '2L': { price: '₦9,000', sku: '' } } };
        expect(describeStructure('shop.product:car-wash', saved(wash), saved(sized), {}).after).toBe('Choices Size: 1L, 2L · Prices of choices 2L ₦9,000');
    });

    it('says it in History in one line', () => {
        const line = { key: 'shop.product:car-wash', kind: 'setting', before: saved(wash), after: saved({ ...wash, price: '4000', photos: ['a.jpg', 'b.jpg'] }) };

        expect(changeSaid(line)).toBe('Car wash: Price: 3500 → 4000; Photos: 1 photo → 2 photos');
    });

    it('leaves every other key as it was said', () => {
        expect(describeStructure('hero.title', 'Old', 'New', {})).toBeNull();
    });
});
