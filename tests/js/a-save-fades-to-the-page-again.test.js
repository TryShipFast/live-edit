import { afterEach, describe, expect, it } from 'vitest';
import { createChrome } from '../../resources/js/chrome.js';

/*
 * Owner, 9 Dec 2026: "the reload is a bug" (chose a seamless reload). A saved product is drawn by the design's own
 * script, so the page is asked again; where the editor page asks for it (style[data-editor-fade]) the browser fades
 * across, the design's own named transitions kept off. Anywhere else page transitions stay off while editing.
 */
const pageCss = () => document.getElementById('live-edit-page-css')?.textContent ?? '';

afterEach(() => {
    document.head.replaceChildren();
    document.body.replaceChildren();
});

describe('a save that asks for the page again', () => {
    it('fades across where the editor page asks for it, and only the whole page', () => {
        const ask = document.createElement('style');
        ask.setAttribute('data-editor-fade', '');
        document.head.append(ask);
        createChrome();

        expect(pageCss()).toContain('@view-transition { navigation: auto; }');
        expect(pageCss()).toContain('view-transition-name: none !important');
        // after the rule that keeps them off, so it is the one the page follows
        expect(pageCss().lastIndexOf('navigation: auto')).toBeGreaterThan(pageCss().lastIndexOf('navigation: none'));
    });

    it('keeps page transitions off anywhere else', () => {
        createChrome();

        expect(pageCss()).toContain('@view-transition { navigation: none; }');
        expect(pageCss()).not.toContain('navigation: auto');
    });
});
