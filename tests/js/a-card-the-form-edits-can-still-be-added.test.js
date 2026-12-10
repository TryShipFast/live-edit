import { describe, expect, it } from 'vitest';
import { copyOfItem } from '../../resources/js/content.js';

/*
 * A card the product form edits has no data-edit on its name and price in the editor: the host keeps where they are
 * saved in data-kit-record-edit (TheProductRecord::drawnAt). The Shop tab's Add a product copies such a card and names
 * the copy there (novice walk, 10 Dec 2026: Arch Lash's Add a product said "cannot be named from here").
 */
describe('a card the form edits, copied by Add a product', () => {
    it('keeps where its name and price are saved, under the copy’s own keys', () => {
        const holder = document.createElement('div');
        holder.innerHTML = '<label data-edit-item="t4" data-kit-product="brow-tint"><span data-kit-name data-kit-record="brow-tint" data-kit-record-edit="setting:book.pickrows.t4.text">Brow tint</span>'
            + '<span data-kit-price data-kit-record="brow-tint" data-kit-record-edit="setting:book.pickrows.t4.p">₦6,000</span></label>';
        const copy = copyOfItem(holder.firstElementChild, 'nabc_t4');

        const name = copy.querySelector('[data-kit-name]').getAttribute('data-kit-record-edit');
        const price = copy.querySelector('[data-kit-price]').getAttribute('data-kit-record-edit');
        expect(name).toMatch(/^setting:/);
        expect(name).not.toBe('setting:book.pickrows.t4.text');
        expect(name).toContain('nabc_t4');
        expect(price).toContain('nabc_t4');
    });
});
