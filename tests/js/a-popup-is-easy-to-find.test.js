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

describe('a site-wide pop-up opens where you are', () => {
    it('pins what the page marks data-edit-unseen, and opens it over the page with its settings', () => {
        expect(editor).toContain("document.querySelectorAll('[data-edit-unseen]')");
        expect(editor).toContain("part.setAttribute('data-le-located', '')");
        expect(editor).toContain("part.querySelector('[data-edit-choices][data-edit-choice]')");
    });
    it('puts it away when the panel closes or something else is pressed', () => {
        expect(editor).toContain("document.querySelectorAll('[data-le-located]').forEach((shown) => shown.removeAttribute('data-le-located'));");
        expect(editor).toContain("if (!shown.contains(node)) shown.removeAttribute('data-le-located');");
    });
    it('opens the settings of a part drawn to wait on another page', () => {
        expect(editor).toContain("element.closest('[data-edit-item], [data-edit-unseen]')");
    });
});

describe('the Ask AI box covers nothing while a panel is open', () => {
    it('folds to a round button that opens the conversation', () => {
        expect(chrome).toContain(':host(.le-drawer-open) .le-ask-dock { width: 48px; height: 48px;');
        expect(chrome).toContain(':host(.le-drawer-open) .le-ask-dock-input, :host(.le-drawer-open) .le-ask-dock-mic { display: none; }');
        expect(editor).toContain("if (ui.root.classList.contains('le-drawer-open') && !event.target.closest?.('input, button')) fromTheBox();");
    });
});

describe('the cart and the notices wait for their moment too', () => {
    it('folds several pills into one that says how many, and names a cart once', () => {
        expect(editor).toContain('`Pop-ups and panels (${found.length})`');
        expect(editor).toContain("toggle.addEventListener('click', () => { finderOpen = !finderOpen; drawFinder(); });");
        expect(editor).toContain('if (!head || head.toLowerCase() === kind.toLowerCase()) return kind;');
        expect(chrome).toContain('.le-finder.is-many:not(.is-expanded) .le-finder-pill { display: none; }');
    });
});

describe('on a phone, the pills can be pressed and keep out of the way (Safari and phones walk, 1 Jan 2027)', () => {
    const chat = readFileSync(join(process.cwd(), 'resources/js/chat.js'), 'utf8');
    it('sit above the Ask AI box, which spans a phone over the bar', () => {
        expect(chrome).toContain('.le-ask-dock:not([hidden]) ~ .le-finder { bottom: 146px; }');
    });
    it('step aside while a panel is open as a sheet', () => {
        expect(chrome).toContain(':host(.le-drawer-open) .le-finder { display: none; }');
    });
    it('fold once one is picked', () => {
        expect(editor).toContain('finderOpen = false;\n                    entry.press();');
    });
    it('the More sheet goes over the Ask AI conversation', () => {
        expect(chat).toContain(':host(.le-sheet-open) .le-chat { display: none; }');
    });
});
