// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { namesItsPage } from '../../resources/js/pages.js';

// Hearthwell, 6 Dec 2026: a piece's link holds its name and its size; typing the size renamed the piece's page to
// /products/27-cm-across/. Only the words that name the page rename it.
describe('the words that rename a card\'s page', () => {
    const card = () => {
        document.body.innerHTML = '<li><a href="products/dinner-plate/"><span data-edit="t">Dinner plate</span><span data-edit="t">27 cm across</span></a><span data-edit="t">₦16,000</span></li>';
        const [name, size, price] = document.querySelectorAll('[data-edit]');
        return { link: document.querySelector('a'), name, size, price, words: [name, size, price] };
    };

    it('is the words that read as the page title', () => {
        const { link, name, size, words } = card();
        const page = { id: 'products/dinner-plate', title: 'Dinner plate' };
        expect(namesItsPage(name, link, words, page)).toBe(true);
        expect(namesItsPage(size, link, words, page)).toBe(false);
    });

    it('is the first words in the link when none reads as the title', () => {
        const { link, name, size, words } = card();
        expect(namesItsPage(name, link, words, { id: 'products/dinner-plate', title: '' })).toBe(true);
        expect(namesItsPage(size, link, words, { id: 'products/dinner-plate', title: 'Plates' })).toBe(false);
    });

    it('is never words outside the link', () => {
        const { link, price, words } = card();
        expect(namesItsPage(price, link, words, { id: 'products/dinner-plate', title: '₦16,000' })).toBe(false);
    });

    it('is the link itself when its words are all it holds', () => {
        document.body.innerHTML = '<a href="journal/glaze/" data-edit="t">Glaze batches</a>';
        const link = document.querySelector('a');
        expect(namesItsPage(link, link, [link], { id: 'journal/glaze', title: 'Something else' })).toBe(true);
    });
});
