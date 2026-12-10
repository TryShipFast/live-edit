import { afterEach, describe, expect, it, vi } from 'vitest';
import { ADD_CARD_OPEN, renderShopPanel } from '../../resources/js/shop.js';
import { addressBeside } from '../../resources/js/card-page.js';

/*
 * A shop of several kinds, each listed on a page of several and each with a page of its own (Quillstack's classes on
 * the timetable, its courses, its coaches). Add a product asks which kind, its name and price, and adds it on the page
 * that lists that kind (owner, 10 Dec 2026).
 */
const here = () => window.location.pathname;
const products = (listed = '/edit/classes') => [
    { id: 'excel-to-sql', name: 'Excel to SQL', shown: '/edit/classes/excel-to-sql', listed, kind: 'Classes' },
    { id: 'data-analytics', name: 'Data Analytics', shown: '/edit/courses', listed: '/edit/courses', kind: 'Courses' },
    { id: 'halima-sani', name: 'Halima Sani', shown: '/edit/coaching', listed: '/edit/coaching', kind: 'Coaching' },
    { id: 'pack-5', name: '5 class credits', shown: '/edit/classes' },
];

describe('a product added with a page of its own', () => {
    afterEach(() => sessionStorage.clear());

    it('asks which kind it is, and adds it on this page when this page lists that kind', async () => {
        const container = document.createElement('div');
        const addCard = vi.fn(async () => {});
        const done = vi.fn();
        renderShopPanel({ container, config: { products: products(here()) }, save: async () => {}, addCard, done });

        const form = container.querySelector('form.le-shop-new-card');
        expect([...form.querySelectorAll('#le-shop-card-kind option')].map((o) => o.textContent)).toEqual(['Classes', 'Courses', 'Coaching']);
        form.querySelector('#le-shop-card-kind').value = here();
        form.querySelector('#le-shop-card-name').value = 'Excel for beginners';
        form.querySelector('#le-shop-card-price').value = '₦16,000';
        form.dispatchEvent(new Event('submit', { cancelable: true }));
        await vi.waitFor(() => expect(done).toHaveBeenCalled());

        expect(addCard).toHaveBeenCalledWith({ name: 'Excel for beginners', price: '₦16,000', line: '', kind: here() });
        expect(done.mock.calls[0][0]).toMatch(/^Excel for beginners is added to Classes\. It has a page of its own/);
    });

    it('adds it once the page that lists its kind is open', async () => {
        sessionStorage.setItem(ADD_CARD_OPEN, JSON.stringify({ name: 'Ada Obi', price: '₦21,000', line: '', where: here() }));
        const container = document.createElement('div');
        const addCard = vi.fn(async () => {});
        const done = vi.fn();
        renderShopPanel({ container, config: { products: products(here()) }, save: async () => {}, addCard, done });
        await vi.waitFor(() => expect(done).toHaveBeenCalled());

        expect(addCard).toHaveBeenCalledWith({ name: 'Ada Obi', price: '₦21,000', line: '', kind: here() });
        expect(sessionStorage.getItem(ADD_CARD_OPEN)).toBeNull();
    });

    it('puts its page beside the one it is copied from', () => {
        expect(addressBeside('classes/excel-to-sql', 'Excel for beginners', ['classes/excel-to-sql'])).toBe('classes/excel-for-beginners');
        expect(addressBeside('classes/excel-to-sql', 'Excel to SQL', ['classes/excel-to-sql'])).toBe('classes/excel-to-sql-2');
        expect(addressBeside('about', 'Our story', [])).toBe('our-story');
    });
});
