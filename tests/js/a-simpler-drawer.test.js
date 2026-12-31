import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createChrome } from '../../resources/js/chrome.js';

/**
 * The simpler drawer (owner, 31 Dec 2026, on a card: "Build the whole mock", after "the drawer is still very
 * confusing, and several unneeded spaces e.g margins"): three tabs, the site-wide panels under one Site menu, one
 * header with the part's own actions, settings in short rows.
 */
const chrome = () => {
    document.body.innerHTML = '';

    return createChrome({ api: {}, links: [] });
};
const editor = readFileSync(join(process.cwd(), 'resources/js/live-edit.js'), 'utf8');

describe('a simpler drawer', () => {
    afterEach(() => {
        delete window.liveEditBrand;
        delete window.liveEditSeo;
        delete window.liveEditCollections;
    });

    it('shows three tabs, with Brand, SEO and Search under Site', () => {
        window.liveEditBrand = { tokens: [{ key: 'brand.ink' }] };
        window.liveEditSeo = { title: { key: 'seo.title' } };
        window.liveEditCollections = {};
        const ui = chrome();
        const head = ui.shadow.querySelector('.le-drawer-head');
        const tabs = [...head.querySelectorAll('.le-tabs > .le-tab, .le-site-tabs > .le-site-button')].map((t) => t.textContent);
        expect(tabs).toEqual(['Edit', 'Changes', 'Site']);
        const menu = head.querySelector('.le-site-menu');
        expect(menu.classList.contains('le-hidden')).toBe(true);
        head.querySelector('.le-site-button').click();
        expect(menu.classList.contains('le-hidden')).toBe(false);
        expect([...menu.querySelectorAll('.le-site-item')].map((t) => t.dataset.tab)).toEqual(['Brand', 'SEO', 'Search']);
        ui.siteTabShown('Brand');
        expect(head.querySelector('.le-site-button').textContent).toBe('Site: Brand');
        ui.siteTabShown('Edit');
        expect(head.querySelector('.le-site-button').textContent).toBe('Site');
    });

    it('keeps no Site menu where the website has no site-wide panel', () => {
        const ui = chrome();
        expect(ui.shadow.querySelector('.le-site-tabs')).toBeNull();
        expect([...ui.shadow.querySelectorAll('.le-tabs > .le-tab')].map((t) => t.textContent)).toEqual(['Edit', 'Changes']);
    });

    it('has a header for the part, with room for its own actions', () => {
        const ui = chrome();
        expect(ui.drawerSubjectActions.parentElement.classList.contains('le-title-row')).toBe(true);
        expect(ui.drawerTitle.parentElement).toBe(ui.drawerSubjectActions.parentElement);
    });

    it('presses the panel\'s own buttons from the header, and hides what cannot be used', () => {
        expect(editor).toContain('button.addEventListener(\'click\', () => original.click());');
        expect(editor).toContain("drawerFields.querySelectorAll('.le-item-actions button:disabled').forEach((b) => b.classList.add('le-proxied'));");
    });

    it('groups settings as Look, Space, and Motion and screens, with the rest of spacing behind More spacing', () => {
        expect(editor).toContain("part('moves', 'Motion and screens')");
        expect(editor).toContain("part('look', 'Look')");
        expect(editor).toContain("more.textContent = 'More spacing';");
        expect(editor).toContain("if (said) said.textContent = 'Height';");
    });

    it('offers short choices as a row of buttons over the select that is saved', () => {
        expect(editor).toContain("if (['weight', 'align', 'screens'].includes(type)) wrap.append(asButtons(input));");
        expect(editor).toContain("select.dispatchEvent(new Event('change', { bubbles: true }));");
    });
});
