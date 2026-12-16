import { describe, expect, it } from 'vitest';
import { renderProductForm } from '../../resources/js/product-form.js';

/*
 * Owner, 16 Dec 2026: "save space / tab". A product's Photos and its Video are two tabs in one place, one shown at a
 * time, Photos first. Where only one is offered, it shows alone with its heading and no tabs.
 */
const form = (more = {}) => {
    const container = document.createElement('div');
    document.body.append(container);
    const { card, ...rest } = more;
    renderProductForm({ container, product: { id: 'p1', record: { name: 'Jollof', price: 'CA$14.00' }, ...(card ? { card } : {}) }, save: async () => {}, upload: async () => '/p.jpg', ...rest });

    return container;
};

describe('a product\'s photos and video', () => {
    it('are two tabs, Photos shown first', () => {
        const container = form({ uploadVideo: async () => '/v.mp4', card: { photo: true, video: true } });
        const tabs = [...container.querySelectorAll('.le-product-media-tabs [role="tab"]')];
        expect(tabs.map((tab) => tab.textContent)).toEqual(['Photos', 'Video']);
        expect(tabs[0].getAttribute('aria-selected')).toBe('true');
        expect(container.querySelector('.le-product-part-photos').hidden).toBe(false);
        expect(container.querySelector('.le-product-part-video').hidden).toBe(true);
        expect(container.querySelector('.le-product-part-photos > h3').hidden).toBe(true);
    });

    it('show the video and hide the photos when Video is pressed', () => {
        const container = form({ uploadVideo: async () => '/v.mp4' });
        container.querySelector('[data-media-tab="Video"]').click();
        expect(container.querySelector('.le-product-part-video').hidden).toBe(false);
        expect(container.querySelector('.le-product-part-photos').hidden).toBe(true);
        expect(container.querySelector('[data-media-tab="Video"]').getAttribute('aria-selected')).toBe('true');
        expect(container.querySelector('.le-product-video-add').textContent).toBe('+ Add a video');
    });

    it('move with the arrow keys, as tabs do', () => {
        const container = form({ uploadVideo: async () => '/v.mp4' });
        const photos = container.querySelector('[data-media-tab="Photos"]');
        photos.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        expect(container.querySelector('.le-product-part-video').hidden).toBe(false);
    });

    it('show Photos alone, with its heading, when no video can be added', () => {
        const container = form({ card: { photo: true, video: false } });
        expect(container.querySelector('.le-product-media-tabs')).toBeNull();
        expect(container.querySelector('.le-product-part-photos').hidden).toBe(false);
        expect(container.querySelector('.le-product-part-photos > h3').hidden).toBe(false);
    });
});
