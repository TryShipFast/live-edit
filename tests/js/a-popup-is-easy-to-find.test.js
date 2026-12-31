import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * Owner, 31 Dec 2026: "there's still a situation where one will be looking for where the popup is located", "it should
 * be easy to locate". While editing, each site-wide part the website marks unseen (a pop-up, seen only when it fires) is
 * a pill at the bottom left: on this page it goes to it and opens its settings, on another it opens that page, then it.
 * Walked in the real editor by the website's bin/templates/editor-walk/find-the-popup.mjs.
 */
const editor = readFileSync(join(process.cwd(), 'resources/js/live-edit.js'), 'utf8');
const chrome = readFileSync(join(process.cwd(), 'resources/js/chrome.js'), 'utf8');

describe('a pop-up is easy to find', () => {
    it('pins only what the website marks unseen, and only while editing', () => {
        expect(editor).toContain('sitewideRows().filter((row) => row?.sitewide?.unseen)');
        expect(editor).toContain("if (!ui.shadow || !document.body.classList.contains('editing')) return;");
        expect(editor).toContain('try { drawFinder(); }');
    });
    it('goes to it on this page, or opens the page it was added on, then it', () => {
        expect(editor).toContain("meta: 'On this page', press: () => showSitewideItem(item)");
        expect(editor).toContain("sessionStorage.setItem('le-show-from', section.from)");
        expect(editor).toContain("sessionStorage.getItem('le-show-from')");
    });
    it('sits above the editing bar, at the bottom left', () => {
        expect(chrome).toMatch(/\.le-finder \{ position: fixed; left: 16px; bottom: 84px;/);
    });
});
