import { describe, expect, it } from 'vitest';
import { photoSwapped, renderProductForm } from '../../resources/js/product-form.js';
import { productChangeSaid } from '../../resources/js/chat.js';
import { apiRequestFor } from '../../resources/js/support.js';

/*
 * Remove background (STORE-THEMES 6c, the AI tools): a product's photo put on plain white by the site's AI, as
 * Shopify's, Canva's and Wix's own button does. Five credits, asked first; the new photo takes the old one's place in
 * the form, its caption and the choices it shows kept with it, saved only with the product; Undo puts it back.
 */
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const record = () => ({
    name: 'Ankara wrap dress', price: '₦18,000', photos: ['/m/front.jpg', '/m/back.jpg'], captions: { '/m/front.jpg': 'On a model 170 cm tall' },
    options: [{ name: 'Colour', values: ['Blue', 'Red'], looks: { Blue: { photos: ['/m/front.jpg'] } } }],
});
const form = (more = {}) => {
    const container = document.createElement('div');
    const saved = [];
    const ui = renderProductForm({ container, product: { key: 'shop.product:dress', record: record() }, save: async (key, value) => { saved.push([key, JSON.parse(value)]); }, upload: async () => '/m/new.jpg', ...more });

    return { container, saved, ui };
};

describe('Remove background on a product photo', () => {
    it('is offered on each photo only where the site can do it', () => {
        expect(form().container.querySelector('.le-product-photo-clean')).toBeNull();
        const { container } = form({ cleanPhoto: async () => '/m/white.png' });
        expect([...container.querySelectorAll('.le-product-photo-clean')].map((b) => b.textContent)).toEqual(['Remove background', 'Remove background']);
    });

    it('asks first, says what it costs, and changes nothing when cancelled', async () => {
        const asked = [];
        let called = 0;
        const { container } = form({ cleanPhoto: async () => { called += 1; return '/m/white.png'; }, ask: async (question) => { asked.push(question); return false; } });
        container.querySelector('.le-product-photo-clean').click();
        await tick();
        expect(asked[0].title).toBe('Remove the background of photo 1?');
        expect(asked[0].subtitle).toContain('5 AI credits');
        expect(called).toBe(0);
        expect(container.querySelector('.le-product-photo img').getAttribute('src')).toBe('/m/front.jpg');
    });

    it('puts the photo on white in its place, keeps its caption and choices, and saves it with the product', async () => {
        const sent = [];
        const { container, saved, ui } = form({ cleanPhoto: async (src) => { sent.push(src); return '/m/white.png'; }, ask: async () => true });
        container.querySelector('.le-product-photo-clean').click();
        await tick(); await tick();
        expect(sent).toEqual(['/m/front.jpg']);
        expect(container.querySelector('.le-product-photo img').getAttribute('src')).toBe('/m/white.png');
        expect(container.querySelector('.le-product-clean-note').textContent).toContain('Photo 1 is on white now. Save to keep it.');
        await ui.saveNow();
        const kept = saved.find(([key]) => key === 'shop.product:dress')[1];
        expect(kept.photos).toEqual(['/m/white.png', '/m/back.jpg']);
        expect(kept.captions).toEqual({ '/m/white.png': 'On a model 170 cm tall' });
        expect(kept.options[0].looks.Blue.photos).toEqual(['/m/white.png']);
    });

    it('puts the photo back as it was on Undo', async () => {
        const { container } = form({ cleanPhoto: async () => '/m/white.png', ask: async () => true });
        container.querySelector('.le-product-photo-clean').click();
        await tick(); await tick();
        container.querySelector('.le-product-clean-undo').click();
        expect(container.querySelector('.le-product-photo img').getAttribute('src')).toBe('/m/front.jpg');
        expect(container.querySelector('.le-product-clean-note').hidden).toBe(true);
    });

    it('says why in the owner\'s words when it cannot, and keeps the photo', async () => {
        const told = [];
        const { container } = form({ cleanPhoto: async () => { throw new Error('Not enough AI credits to remove a background (it uses 5). You can buy more from your account.'); }, ask: async () => true, notify: (message) => told.push(message) });
        container.querySelector('.le-product-photo-clean').click();
        await tick(); await tick();
        expect(told).toEqual(['Not enough AI credits to remove a background (it uses 5). You can buy more from your account.']);
        expect(container.querySelector('.le-product-photo img').getAttribute('src')).toBe('/m/front.jpg');
    });
});

describe('Remove background by chat and voice', () => {
    it('swaps one photo for another in a record, with its caption and the choices it shows', () => {
        const swapped = photoSwapped(record(), '/m/front.jpg', '/m/white.png');
        expect(swapped.photos).toEqual(['/m/white.png', '/m/back.jpg']);
        expect(swapped.captions).toEqual({ '/m/white.png': 'On a model 170 cm tall' });
        expect(swapped.options[0].looks.Blue.photos).toEqual(['/m/white.png']);
    });

    it('is said on the change card', () => {
        expect(productChangeSaid({ changes: { clean_photo: 2 } })).toBe('photo 2 on a white background');
    });

    it('is sent to the site\'s own address on a hosted site', () => {
        expect(JSON.stringify(apiRequestFor('/live-edit/clean-photo', { method: 'POST' }, { base: 'https://api.example.com/v1', site: 'sabi', token: 't' }))).toContain('https://api.example.com/v1/sabi/clean-photo');
    });
});
