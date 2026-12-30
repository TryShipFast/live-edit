import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OWN_START, renderNewPage, renderSectionBrowser } from '../../resources/js/pages.js';

const source = (path) => readFileSync(join(process.cwd(), path), 'utf8');
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/*
 * One Add panel (PAGE-BUILDER-REORGANISATION.md, direction A; owner, 29 Dec 2026: picked "A. One Add panel", then
 * "Let's go" for stage 2): + Section, the Page builder tab and New page became one panel in the drawer, with Blocks,
 * Sections, Pages and Site-wide.
 */

const library = [
    { from: 'kit.form.contact', label: 'Form: contact', page: 'Contact and forms', at: null, kind: 'form' },
    { from: 'kit.countdown', label: 'Countdown', page: 'Selling', at: null, kind: 'countdown' },
    { from: 'about.story', label: "Ann's story", page: 'About', at: null },
];

describe('the add window', () => {
    // owner, 29 Dec 2026, on the screenshots: opened from + Add a section it said "Add a form", a form already chosen
    it('opens with nothing chosen, for the owner to choose', async () => {
        const container = document.createElement('div');
        const looked = [];
        renderSectionBrowser({ container, library, add: () => {}, onLook: (section) => looked.push(section.from) });
        await tick();
        expect(looked).toEqual([]);
        expect(container.querySelector('.le-browser-name').textContent).toBe('Choose a section to see it');
        expect(container.querySelector('.le-browser-add').disabled).toBe(true);
    });

    it('opens on the section the Add panel asked for, in view', async () => {
        const container = document.createElement('div');
        const looked = [];
        renderSectionBrowser({ container, library, add: () => {}, chosen: 'kit.countdown', onLook: (section) => looked.push(section.from) });
        await tick();
        expect(looked).toEqual(['kit.countdown']);
        expect(container.querySelector('.le-library-item.is-looking').dataset.from).toBe('kit.countdown');
    });

    it('opens on the first of a group asked for, as + Form does', async () => {
        const container = document.createElement('div');
        const looked = [];
        renderSectionBrowser({ container, library, add: () => {}, only: 'Contact and forms', onLook: (section) => looked.push(section.from) });
        await tick();
        expect(looked).toEqual(['kit.form.contact']);
    });
});

describe('the add window\'s button', () => {
    it('names a widget as the website names it, and nothing it was not given', async () => {
        const { nounFor } = await import('../../resources/js/pages.js');
        expect(nounFor({ kind: 'countdown', noun: 'countdown' })).toBe('countdown');
        expect(nounFor({ kind: 'testimonials', noun: 'set of reviews' })).toBe('set of reviews');
        expect(nounFor({ kind: 'x', noun: '<b>x</b>' })).toBe('section');
        expect(nounFor({ kind: 'form', noun: 'thing' })).toBe('form');
    });
});

describe('New page from the Add panel', () => {
    const fakeModal = () => {
        const card = document.createElement('div');
        const body = document.createElement('div');
        const foot = document.createElement('div');
        card.append(body, foot);
        const said = {};

        return { card, body, foot, title: (t) => (said.title = t), subtitle: (t) => (said.subtitle = t), allowDismiss: () => {}, close: () => {}, said };
    };
    const config = {
        pagesKey: 'kit.pages',
        pages: [{ id: '', title: 'Home', href: '/edit/' }, { id: 'about', title: 'About', href: '/edit/about' }],
        taken: ['', 'about'],
        library: [{ from: 'about.story', label: "Ann's story", page: 'About', at: '/edit/about' }],
        starts: [{ id: 'about', title: 'About', sections: ['about.story'] }],
    };

    it('starts on naming a page like the one chosen', () => {
        const ui = fakeModal();
        renderNewPage({ ui, config, save: async () => {}, go: () => {}, notify: () => {}, start: 'about' });
        expect(ui.said.title).toBe('Name your page');
        expect(ui.said.subtitle).toContain('About');
    });

    it('starts on choosing its sections for "Build it from sections"', () => {
        const ui = fakeModal();
        renderNewPage({ ui, config, save: async () => {}, go: () => {}, notify: () => {}, start: OWN_START });
        expect(ui.said.title).toBe('Choose its sections');
    });

    it('starts on the kinds of page when none is chosen, as before', () => {
        const ui = fakeModal();
        renderNewPage({ ui, config, save: async () => {}, go: () => {}, notify: () => {} });
        expect(ui.said.title).not.toBe('Name your page');
        expect(ui.body.querySelectorAll('.le-start').length).toBe(1);
    });
});

describe('the Add panel', () => {
    const editor = source('resources/js/live-edit.js');
    const chrome = source('resources/js/chrome.js');

    it('is one drawer tab, Add, with Blocks, Sections, Pages and Site-wide', () => {
        expect(chrome).toContain("tabNames.push('Add')");
        expect(chrome).not.toContain("tabNames.push('Page builder')");
        expect(editor).toContain("const ADD_PANES = [['blocks', 'Blocks'], ['sections', 'Sections'], ['pages', 'Pages'], ['site', 'Site-wide']];");
        expect(editor).toContain("if (name === 'Add') renderAdd();");
    });

    it('is opened by + Add on the bar, which + Section folds into', () => {
        expect(chrome).toContain("el('button', 'le-bar-btn le-when-roomy', '+ Add')");
        expect(editor).toContain('if (ui.sectionsButton) ui.sectionsButton.hidden = true;');
        expect(editor).toContain("addPane = 'sections';");
        expect(editor).toContain('add_section: ui.pageBuilderButton,');
    });

    it('opens the add window on a section pressed in Sections, and keeps containers in Blocks and site-wide parts in Site-wide', () => {
        expect(editor).toContain("section.kind !== 'layout' && !section.sitewide");
        expect(editor).toContain('openSectionPicker({ list: endList(), after: null, chosen: section.from })');
        expect(editor).toContain('library: (builder.library ?? []).filter((section) => !section.sitewide || section.from === chosen),');
    });

    it('says where a site-wide part is: on this page, on another, or not yet added', () => {
        expect(editor).toContain("'On · added on this page · press to change it'");
        expect(editor).toContain('`On · added on ${elsewhere.title || \'another page\'} · press to change it there`');
        expect(editor).toContain("'Off · press to add it'");
    });

    it('starts New page on the page chosen in Pages', () => {
        expect(editor).toContain("openNewPage(null, OWN_START)");
        expect(editor).toContain('openNewPage(null, kind.id)');
    });

    it('finds across what it lists, hiding a group with nothing found', () => {
        expect(editor).toContain("drawerFields.querySelectorAll('[data-le-add-item]')");
        expect(editor).toContain("if (title?.matches?.('[data-le-add-title]')) title.hidden = !shown;");
        expect(chrome).toContain('.le-add-panes {');
    });

    // the design's canvas: "Drag a widget between sections to make a new container"; first built in PR #78
    it('opens the add window pointed between two sections when a section is dragged there', () => {
        expect(editor).toContain("row.title = 'Press to see it, or drag it between two sections';");
        expect(editor).toContain('draggedPaletteSection = section;');
        expect(editor).toContain('openSectionPicker({ list: at.list, after: at.after, chosen: section.from });');
        expect(chrome).toContain('.le-insert.is-drop-guide, .le-insert.is-drop-guide * { pointer-events: none !important; }');
    });

    it('makes a container for a block dropped between two sections, the block alone in it', () => {
        expect(editor).toContain('if (!list) { await blockBetweenSections?.(palette, event); return; }');
        expect(editor).toContain("(window.liveEditPages?.library ?? []).find((section) => section.from === 'kit.layout.container')");
        expect(editor).toContain("sessionStorage.setItem('le-block-for-container'");
        expect(editor).toContain("void addContainerBlock(blockList, blockFor.source, String(blockFor.label || 'Block'), null, true);");
        expect(editor).toContain('const ids = alone ? [] : blockIdsIn(list);');
    });
});
