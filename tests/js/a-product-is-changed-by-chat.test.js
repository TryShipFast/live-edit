import { describe, expect, it } from 'vitest';
import { productChanged } from '../../resources/js/product-form.js';
import { pageForTheChat } from '../../resources/js/chat-page.js';

/*
 * Clicks, chat and voice are one product (owner, 13 Nov 2026). A product's record is changed in its form; Ask AI is
 * told every product as its form holds it and changes one with change_product, which the editor applies through
 * productChanged: the record Save product would write for the same change, refused in the form's own words.
 */
const record = {
    name: 'Chrome and trim polish', price: '₦14,000', sku: 'CWA-1002', desc: 'Brings back the shine.', photos: ['a.jpg', 'b.jpg'],
    options: [{ name: 'Bottle', hint: '', values: ['250 ml', '500 ml'] }],
    prices: { '250 ml': { price: '', sku: 'CWA-1002-250ML' }, '500 ml': { price: '₦22,000', sku: 'CWA-1002-500ML' } },
};

describe('a product changed by chat', () => {
    it('changes its price, and the choices priced as it follow', () => {
        const { record: now } = productChanged(record, { price: '₦15,000' });
        expect(now.price).toBe('₦15,000');
        expect(now.prices['250 ml']).toEqual({ price: '', sku: 'CWA-1002-250ML' });
        expect(now.prices['500 ml'].price).toBe('₦22,000');
    });

    it('prices a choice, adds one and takes one out', () => {
        const { record: now } = productChanged(record, {
            choices: [{ choice: '500 ml', price: '₦25,000' }],
            add_choices: [{ option: 'bottle', values: ['1 litre'] }],
            remove_choices: [{ option: 'Bottle', values: ['250 ML'] }],
        });
        expect(now.options).toEqual([{ name: 'Bottle', hint: '', values: ['500 ml', '1 litre'] }]);
        expect(now.prices['500 ml']).toEqual({ price: '₦25,000', sku: 'CWA-1002-500ML' });
        expect(now.prices['250 ml']).toBeUndefined();
    });

    it('stops selling a choice, and adds an option it did not have', () => {
        const { record: now } = productChanged(record, { choices: [{ choice: '250 ml', sell: false }], add_choices: [{ option: 'Scent', values: ['Lime'] }] });
        expect(now.options.map((option) => option.name)).toEqual(['Bottle', 'Scent']);
        // a choice named by one value is every combination that has it, the one just added too
        expect(now.prices['250 ml · Lime'].off).toBe(true);
        expect(now.prices['500 ml · Lime']).toBeUndefined();
    });

    /* Owner, 13 Dec 2026: "there's a space for attaching multiple images to a product". */
    it('adds a photo after the others, takes photos out and makes one the main photo, as the form\'s Photos part does', () => {
        expect(productChanged(record, { photo: '/storage/c.jpg', photo_as: 'added' }).record.photos).toEqual(['a.jpg', 'b.jpg', '/storage/c.jpg']);
        expect(productChanged(record, { main_photo: 2 }).record.photos).toEqual(['b.jpg', 'a.jpg']);
        expect(productChanged(record, { remove_photos: [1] }).record.photos).toEqual(['b.jpg']);
        expect(productChanged(record, { remove_photos: [3] }).error).toBe('Chrome and trim polish has 2 photos: say a photo from 1 to 2.');
        expect(productChanged(record, { main_photo: 1, remove_photos: [1] }).error).toBe('A photo taken out cannot be the main one too.');
        const full = { ...record, photos: Array.from({ length: 12 }, (x, i) => `${i}.jpg`) };
        expect(productChanged(full, { photo: 'new.jpg', photo_as: 'added' }).error).toBe('That is the most photos a product can have (12). Take one out to add another.');
    });

    it('puts a new photo first, on its cards', () => {
        expect(productChanged(record, { photo: '/storage/new.jpg' }).record.photos).toEqual(['/storage/new.jpg', 'a.jpg', 'b.jpg']);
    });

    it('refuses in the form’s own words', () => {
        expect(productChanged(record, { choices: [{ choice: '2 litre', price: '₦1' }] }).error).toBe('Chrome and trim polish has no choice called 2 litre.');
        expect(productChanged(record, { price: '₦10,000 to ₦12,000' }).error).toContain('one price');
        expect(productChanged(record, { name: '' }).error).toBe('Give the product a name.');
    });

    it('tells the chat every product as its form holds it, this page’s first', () => {
        document.body.innerHTML = '<main><article data-kit-product="wax"><h1 data-kit-record="wax">Wax</h1></article></main>';
        window.liveEditPages = {
            categories: [{ id: 'shop', title: 'Car care shop', productsKey: 'p.shop', has: ['polish', 'wax'] }, { id: 'paint', title: 'Paint and trim', productsKey: 'p.paint', has: ['polish'] }],
            featured: { key: 'f', has: ['wax'] },
        };
        window.liveEditShop = { records: '/x', recordsRead: { join: ' · ', products: [
            { id: 'polish', record },
            { id: 'wax', record: { name: 'Wax', price: '₦24,000', desc: 'Soft.', photos: [] } },
        ] } };
        const { products } = pageForTheChat(document);
        expect(products.map((product) => product.id)).toEqual(['wax', 'polish']);
        expect(products[0]).toMatchObject({ name: 'Wax', here: true, on_home_page: true, collections: ['Car care shop'] });
        expect(products[1].choices).toEqual([
            { choice: '250 ml', price: '₦14,000', sku: 'CWA-1002-250ML' },
            { choice: '500 ml', price: '₦22,000', sku: 'CWA-1002-500ML' },
        ]);
        expect(products[1].collections).toEqual(['Car care shop', 'Paint and trim']);
        delete window.liveEditShop;
        delete window.liveEditPages;
    });

    it('puts the product whose own page this is first, before the cards for others on it', () => {
        window.history.replaceState(null, '', '/sites/demo/edit/products/polish/');
        document.body.innerHTML = '<main><h1 data-kit-record="polish">Polish</h1><aside><a data-kit-product="wax">Wax</a></aside></main>';
        window.liveEditShop = { records: '/x', recordsRead: { join: ' · ', products: [
            { id: 'wax', href: '/sites/demo/edit/products/wax.html', record: { name: 'Wax', price: '₦24,000' } },
            { id: 'polish', href: '/sites/demo/edit/products/polish.html', record },
        ] } };
        const { products } = pageForTheChat(document);
        expect(products.map((product) => [product.id, product.here, product.its_page])).toEqual([['polish', true, true], ['wax', true, undefined]]);
        delete window.liveEditShop;
    });
});

describe('a product changed by chat, on its answer’s card', () => {
    it('says what changed, as the owner sees it', async () => {
        const { productChangeSaid } = await import('../../resources/js/chat.js');
        expect(productChangeSaid({ changes: { price: '₦15,000', choices: [{ choice: '500 ml', price: '₦23,000' }], add_choices: [{ option: 'Bottle', values: ['1 litre'] }] } }))
            .toBe('price ₦15,000, 1 litre added, 500 ml ₦23,000');
        expect(productChangeSaid({ changes: { choices: [{ choice: '1 litre', sell: false }], on_home_page: true } })).toBe('1 litre no longer sold, on your home page');
        // a photo set (the walk by chat, 14 Dec 2026: its card said only "changed")
        expect(productChangeSaid({ attachment: 'p1', changes: { photo_as: 'added' } })).toBe('your photo added after the others');
        expect(productChangeSaid({ changes: { main_photo: 2, remove_photos: [3] } })).toBe('photo 2 now first, on its cards, photo 3 taken out');
        const { saleSaid } = await import('../../resources/js/chat.js');
        expect(saleSaid({ on: true, price: '₦133,000', from: '2026-12-18', until: '2026-12-20' })).toBe('on sale at ₦133,000, 18 Dec 2026 to 20 Dec 2026');
        expect(saleSaid({ on: true, percent: 20 })).toBe('20% off');
        expect(saleSaid({ on: false })).toBe('sale ended');
        expect(productChangeSaid({ delete: true, changes: {} })).toBe('deleted from your shop');
        expect(productChangeSaid({ changes: { name: 'Chrome polish', collections: ['Our picks'] } })).toBe('renamed “Chrome polish”, in Our picks');
    });
});
