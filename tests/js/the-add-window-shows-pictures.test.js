import { describe, expect, it } from 'vitest';
import { SECTION_KINDS, blankStart, kindOfSection, renderNewPage, renderSectionBrowser } from '../../resources/js/pages.js';

/*
 * Owner, 1 Jan 2027: "the most ugly part of the live edit is add section or add page"; the redesign drawn as pictures
 * and approved ("Build it as drawn"). Add a section opens on every section as a picture, grouped by what it is for, each
 * added in one press; New page starts with Blank page and Build from sections.
 */
describe('the add window shows every section as a picture', () => {
    const library = [
        { from: 'kit.layout.two', label: 'Two columns', page: 'Layout', kind: 'layout' },
        { from: 'kit.form.contact', label: 'Form: contact', page: 'Contact and forms', kind: 'form' },
        { from: 'about.intro', label: 'Page heading', page: 'About', at: null },
        { from: 'about.team', label: 'Leadership team', page: 'About', at: null },
        { from: 'menu.prices', label: 'Prices', page: 'Menu', at: null },
    ];

    it('says what each section is for', () => {
        expect(kindOfSection(library[0])).toBe('Start from blank');
        expect(kindOfSection(library[1])).toBe('Forms');
        expect(kindOfSection(library[2], '<section><h1>About the kitchen</h1></section>')).toBe('Page headings');
        expect(kindOfSection(library[4], '<section><p>Jollof tray ₦25,000</p><p>Party tray ₦60,000</p></section>')).toBe('Products and prices');
        expect(kindOfSection(library[3], '<section><form></form></section>')).toBe('Forms');
        // one price in its words (a delivery fee) is not a section of prices
        expect(kindOfSection(library[3], '<section><p>Delivery is free over CA$60.00.</p></section>')).toBe('Words and details');
        expect(kindOfSection(library[4], '<section><p>Trays from CA$120</p><p>from CA$95</p></section>')).toBe('Products and prices');
        expect(kindOfSection(library[3], '<section><p>Ann has cooked for twenty years.</p></section>')).toBe('Words and details');
        expect(SECTION_KINDS[0]).toBe('Start from blank');
    });

    it('opens on the gallery when nothing is chosen, and on the large view when one is', () => {
        const container = document.createElement('div');
        const add = [];
        const shown = renderSectionBrowser({ container, library, add: (section, at) => add.push([section.from, at]), places: [] });
        const wrap = container.querySelector('.le-browser');
        expect(wrap.classList.contains('is-gallery')).toBe(true);
        expect(container.querySelectorAll('.le-gallery-card')).toHaveLength(library.length);
        expect([...container.querySelectorAll('.le-gallery-kind')][0].textContent).toMatch(/^All sections\s*5/);

        container.querySelector('.le-gallery-card .le-gallery-large').click();
        expect(wrap.classList.contains('is-gallery')).toBe(false);
        container.querySelector('.le-gallery-back').click();
        expect(wrap.classList.contains('is-gallery')).toBe(true);
        expect(typeof shown.gallery).toBe('function');
        // a row pressed while the gallery shows (Ask AI presses one as the owner would) opens its large view
        container.querySelector('.le-library-item[data-from="about.team"]').click();
        expect(wrap.classList.contains('is-gallery')).toBe(false);
        expect(container.querySelector('.le-browser-name')?.textContent).toBe('Leadership team');

        const chosen = document.createElement('div');
        renderSectionBrowser({ container: chosen, library, chosen: 'about.team', add: () => {}, places: [] });
        expect(chosen.querySelector('.le-browser').classList.contains('is-gallery')).toBe(false);
    });

    it('offers a blank page with only the design\'s page heading', () => {
        expect(blankStart(library)?.from).toBe('about.intro');
        expect(blankStart([{ from: 'kit.form.contact', label: 'Page heading', kind: 'form' }])).toBeNull();

        const body = document.createElement('div');
        const foot = document.createElement('div');
        const said = {};
        const ui = { card: document.createElement('div'), body, foot, title: (t) => (said.title = t), subtitle: (t) => (said.subtitle = t), allowDismiss: () => {}, close: () => {}, said };
        renderNewPage({
            ui,
            config: { page: 'about', pagesKey: 'structure:pages', made: [], editorBase: '/e/', taken: ['', 'about'], pages: [{ id: 'about', title: 'About', href: '/e/about' }], library, starts: [{ id: 'about', title: 'About', sections: ['about.intro', 'about.team'] }] },
            save: async () => {}, go: () => {}, notify: () => {},
        });
        const first = [...body.querySelectorAll('.le-starts > *')].slice(0, 2).map((c) => c.querySelector('.le-start-name')?.textContent);
        expect(first).toEqual(['Blank page', 'Build it from sections']);
        body.querySelector('.le-start-blank').click();
        expect(said.title).toBe('Name your page');
        expect(said.subtitle).toMatch(/starts blank/);
    });
});
