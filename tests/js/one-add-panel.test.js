import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderSectionBrowser } from '../../resources/js/pages.js';

const source = (path) => readFileSync(join(process.cwd(), path), 'utf8');

/* The one Add panel (owner, 29 Dec 2026, direction A, "One Add panel": + Section, the Page builder and New page in one
 * drawer, tabs Blocks, Sections, Pages, Site-wide). */

describe('the Add panel', () => {
    it('is one drawer tab with Blocks, Sections, Pages and Site-wide', () => {
        const editor = source('resources/js/live-edit.js');
        expect(source('resources/js/chrome.js')).toContain("tabNames.push('Add')");
        expect(editor).toContain("if (name === 'Add') renderPageBuilder();");
        expect(editor).toMatch(/'Blocks',\s*\.\.\.\(.*\['Sections'\] : \[\]\),\s*\.\.\.\(window\.liveEditPages \? \['Pages'\] : \[\]\),\s*\.\.\.\(siteWideEntries\(\)\.length \? \['Site-wide'\] : \[\]\)/s);
    });

    it('opens at Sections from the bar\'s + Section, and at Blocks from a column\'s + Add a block', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toMatch(/ui\.sectionsButton\?\.addEventListener\('click', \(\) => \{[\s\S]*?addTab = 'Sections';[\s\S]*?showTab\('Add'\);/);
        expect(editor).toMatch(/selectedContainerList = list\?\.isConnected \? list : null;\s*addTab = 'Blocks';/);
    });

    it('keeps what shows site-wide (the host says siteWide) apart from the sections', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain('filter((section) => Boolean(section.siteWide) === siteWide)');
    });

    it('opens the add window on a section dropped between two, pointed there', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain('openSectionPicker({ list: at.list, after: at.after, start: section.from });');
        expect(source('resources/js/chrome.js')).toContain('.le-insert.is-drop-guide, .le-insert.is-drop-guide * { pointer-events: none !important; }');
    });
});

describe('a block dropped between two sections', () => {
    it('gets a single container made for it there, holding only that block', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain("if (!list) { await blockBetweenSections?.(palette, event); return; }");
        expect(editor).toContain("section.from === 'kit.layout.container'");
        expect(editor).toContain("void addContainerBlock(blockList, blockFor.source, String(blockFor.label || 'Block'), null, true);");
        expect(editor).toContain('const ids = alone ? [] : blockIdsIn(list);');
    });
});

describe('the add window, opened on one section', () => {
    it('shows that section first, not the first in the list', () => {
        const container = document.createElement('div');
        document.body.append(container);
        const library = [
            { from: 'kit.form.contact', label: 'Form: contact', page: 'Contact and forms', kind: 'form', preview: '<p>form</p>' },
            { from: 'kit.testimonials', label: 'Testimonials', page: 'Reviews', kind: 'testimonials', preview: '<p>reviews</p>' },
        ];
        renderSectionBrowser({ container, library, add: () => {}, start: 'kit.testimonials', fetchPage: () => Promise.resolve('') });
        expect(container.querySelector('.le-library-item.is-looking')?.dataset.from).toBe('kit.testimonials');
    });
});
