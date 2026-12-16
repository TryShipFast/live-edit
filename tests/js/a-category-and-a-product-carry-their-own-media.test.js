import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderShopPanel } from '../../resources/js/shop.js';
import { isAProductVideo, productChanged, productToSave, renderProductForm, PRODUCT_VIDEO_BYTES } from '../../resources/js/product-form.js';
import { productChangeSaid } from '../../resources/js/chat.js';
import { apiRequestFor } from '../../resources/js/support.js';

/*
 * Owner, 16 Dec 2026: "still no way to upload cover art for category or little description". A category's name, its
 * short description and its photo are edited in one form under its name in the Shop tab, as a shop's collection is
 * edited everywhere people sell. Only what the design gives a category is shown, and nothing is saved until Save.
 */
const course = (more = {}) => ({ key: 'menu.dishes', title: 'Rice meals', kind: 'course', removable: true, headingKey: 'menu.rice.title', place: 'The menu',
    products: [], shopSection: 'Menu', thing: 'dish', groupWord: 'course', shopOrder: 1,
    about: { key: 'menu.rice.text', text: 'Cooked fresh every morning.' }, photo: { key: 'menu.rice.photo', src: 'dish-0.jpg', alt: '' }, ...more });
const panel = (collection, actions) => {
    const container = document.createElement('div');
    renderShopPanel({ container, config: { products: [] }, save: async () => {}, notify: () => {}, flashSale: () => {}, upload: async () => '/media/new.jpg',
        groupCollections: () => [collection], groupCollectionActions: { rename: async () => {}, remove: () => {}, create: async () => {}, photo: async () => {}, ...actions } });

    return container;
};
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('a category in the Shop tab', () => {
    it('opens Edit category with its name, description and photo', () => {
        const container = panel(course(), { save: async () => {} });
        const pencil = container.querySelector('.le-category-rename');
        expect(pencil.getAttribute('aria-label')).toBe('Edit Rice meals');
        pencil.click();
        const form = container.querySelector('.le-category-edit');
        expect([...form.querySelectorAll('.le-label')].map((label) => label.textContent)).toEqual(['Name', 'Description', 'Photo']);
        expect(form.querySelector('.le-category-about').value).toBe('Cooked fresh every morning.');
        expect(form.querySelector('.le-category-photo-thumb').getAttribute('src')).toBe('dish-0.jpg');
        expect(form.querySelector('.le-category-photo-choose').textContent).toBe('Change photo');
    });

    it('saves only on Save, with the description typed', async () => {
        const saved = [];
        const container = panel(course(), { save: async (collection, changes) => { saved.push([collection.key, changes]); } });
        container.querySelector('.le-category-rename').click();
        container.querySelector('.le-category-about').value = 'Smoky jollof, fried rice and coconut rice.';
        expect(saved).toEqual([]);
        container.querySelector('.le-category-rename-save').click();
        await tick();
        expect(saved).toEqual([['menu.dishes', { title: 'Rice meals', about: 'Smoky jollof, fried rice and coconut rice.', photo: null }]]);
    });

    it('puts the card back as it was on Cancel', () => {
        const container = panel(course(), { save: async () => {} });
        container.querySelector('.le-category-rename').click();
        [...container.querySelectorAll('.le-category-edit .le-link-btn')].find((one) => one.textContent === 'Cancel').click();
        expect(container.querySelector('.le-category-edit')).toBeNull();
        expect(container.querySelector('.le-category-rename')).not.toBeNull();
    });

    it('shows only the name where the design gives a category no description or photo', () => {
        const container = panel(course({ about: null, photo: null }), { save: async () => {} });
        container.querySelector('.le-category-rename').click();
        expect([...container.querySelectorAll('.le-category-edit .le-label')].map((label) => label.textContent)).toEqual(['Name']);
    });

    it('reads a category\'s description from its marker on the page', () => {
        const source = readFileSync('resources/js/live-edit.js', 'utf8');
        expect(source).toContain("node.querySelectorAll('[data-kit-collection-about]')");
        expect(source).toContain('about: aboutOfCollection(node, list),');
    });
});

/*
 * Owner, 16 Dec 2026: "also ability to add a video to the product"; earlier, "add photos should also accommodate max of
 * 5mb of video". One video a product, MP4 or WebM, up to 5 MB, from its form's Video part or Ask AI.
 */
describe('a product\'s video', () => {
    it('takes an MP4 or WebM address and nothing else', () => {
        expect(isAProductVideo('/media/site/pour.mp4')).toBe(true);
        expect(isAProductVideo('https://cdn.example.com/a.webm?v=2')).toBe(true);
        expect(isAProductVideo('/media/site/pour.mov')).toBe(false);
        expect(isAProductVideo('javascript:alert(1)//.mp4')).toBe(false);
        expect(PRODUCT_VIDEO_BYTES).toBe(5 * 1024 * 1024);
    });

    it('is kept in its record, changed and taken off as its form does', () => {
        const record = { name: 'Jollof', price: 'CA$14.00' };
        const added = productChanged(record, { video: '/media/site/pour.mp4' });
        expect(added.error).toBeUndefined();
        expect(added.record.video).toBe('/media/site/pour.mp4');
        const off = productChanged(added.record, { remove_video: true });
        expect(off.record.video).toBeUndefined();
        expect(productToSave({ name: 'Jollof', price: 'CA$14.00', video: '/media/site/a.avi' }).error).toBe('A product’s video is an MP4 or WebM file, up to 5 MB.');
    });

    it('has a Video part only where it can be shown', () => {
        const form = (more) => {
            const container = document.createElement('div');
            const { card, ...rest } = more;
            renderProductForm({ container, product: { record: { name: 'Jollof', price: 'CA$14.00' }, ...(card ? { card } : {}) }, save: async () => {}, ...rest });
            // offered: its own tab beside Photos, or shown alone where Photos is not offered
            return Boolean(container.querySelector('[data-media-tab="Video"]')) || container.querySelector('.le-product-part-video')?.hidden === false;
        };
        expect(form({ uploadVideo: async () => '/v.mp4' })).toBe(true);
        expect(form({})).toBe(false);
        expect(form({ uploadVideo: async () => '/v.mp4', card: { photo: true, video: false } })).toBe(false);
        expect(form({ uploadVideo: async () => '/v.mp4', card: { photo: true, video: true } })).toBe(true);
        expect(form({ uploadVideo: async () => '/v.mp4', card: { photo: false, video: true } })).toBe(true);
    });

    it('is uploaded to the site\'s media on a hosted site', () => {
        expect(JSON.stringify(apiRequestFor('/live-edit/upload-video', { method: 'POST' }, { base: 'https://api.example.com/v1', site: 'anns', token: 't' }))).toContain('https://api.example.com/v1/anns/media/video');
    });

    it('is said on the chat\'s change card', () => {
        expect(productChangeSaid({ attachment: 'v1', video: true, changes: {} })).toBe('your video on it');
        expect(productChangeSaid({ changes: { remove_video: true } })).toBe('its video taken off');
    });
});
