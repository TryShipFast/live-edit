// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { namesItsPage, pageSharedByCards } from '../../resources/js/pages.js';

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

// Aurelia, 7 Dec 2026: every offer's "Request this offer" opens the one booking form; retyping it renamed
// Contact & reservations and the published contact page became "Page moved".
describe('a page several cards open', () => {
    const pages = [{ id: 'contact', title: 'Contact & reservations' }, { id: 'rooms/king', title: 'King room' }];
    const offers = (extra = '') => {
        document.body.innerHTML = `<ul data-edit-list="offers">
            <li data-edit-item="o1"><h3>Weekend escape</h3><a href="../contact/?offer=weekend">Request this offer</a></li>
            <li data-edit-item="o2"><h3>Family break</h3><a href="../contact/?offer=family">Request this offer</a></li>
            ${extra}</ul>`;
        return [...document.querySelectorAll('li')];
    };

    it('is no card\'s own page', () => {
        const [first] = offers();
        expect(pageSharedByCards(first, pages[0], pages, 'http://localhost/offers/')).toBe(true);
    });

    it('is still a card\'s own page when only that card opens it', () => {
        document.body.innerHTML = `<ul data-edit-list="rooms">
            <li data-edit-item="r1"><a href="../rooms/king/">King room</a></li>
            <li data-edit-item="r2"><a href="../rooms/twin/">Twin room</a></li></ul>`;
        const [king] = document.querySelectorAll('li');
        expect(pageSharedByCards(king, pages[1], pages, 'http://localhost/offers/')).toBe(false);
    });

    it('does not count a copy the owner made, which shares its original\'s page until it has its own', () => {
        document.body.innerHTML = `<ul data-edit-list="rooms">
            <li data-edit-item="r1"><a href="../rooms/king/">King room</a></li>
            <li data-edit-item="n3k9x"><a href="../rooms/king/">King room</a></li></ul>`;
        const [king, copy] = document.querySelectorAll('li');
        expect(pageSharedByCards(king, pages[1], pages, 'http://localhost/offers/')).toBe(false);
        expect(pageSharedByCards(copy, pages[1], pages, 'http://localhost/offers/')).toBe(false);
    });
});

// Aurelia, 7 Dec 2026: a room card's name and its "View room" button both open the room; retyping the button
// renamed the room's page to /rooms/view-room/.
describe('a card with two links to its page', () => {
    const card = () => {
        document.body.innerHTML = '<li><h3><a href="../deluxe-twin/"><span data-edit="t">Deluxe Twin Room</span></a></h3><p data-edit="t">Two beds</p><a href="../deluxe-twin/" data-edit="t">View room</a></li>';
        const [name, words, button] = document.querySelectorAll('[data-edit]');
        const links = [...document.querySelectorAll('a')];
        return { name, words, button, links, all: [name, words, button] };
    };
    const page = { id: 'rooms/deluxe-twin', title: 'Something renamed' };

    it('is renamed by the card\'s name, never by the button', () => {
        const { name, button, links, all } = card();
        expect(namesItsPage(button, links[1], all, page, links)).toBe(false);
        expect(namesItsPage(name, links[0], all, page, links)).toBe(true);
    });

    it('is renamed by the button\'s words when they are the page title', () => {
        const { name, button, links, all } = card();
        expect(namesItsPage(button, links[1], all, { ...page, title: 'View room' }, links)).toBe(true);
        expect(namesItsPage(name, links[0], all, { ...page, title: 'View room' }, links)).toBe(false);
    });
});
