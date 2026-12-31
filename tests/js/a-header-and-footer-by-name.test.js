// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { partSettingsOf } from '../../resources/js/chat-page.js';

/**
 * Ask AI reads a website's header and footer by those names (owner, 31 Dec 2026: "replace my footer"): the Blank
 * starter's footer opens with a big call to action, "Ready when you are.", which named the whole footer to the model.
 */
const choices = JSON.stringify([{ attr: 'data-footer-look', label: 'Layout', options: [{ value: 'columns', label: 'Three columns' }, { value: 'big', label: 'A big call to action' }] }]);

describe('a part\'s name for Ask AI', () => {
    it('is Header or Footer for a website\'s header and footer, whatever heading is inside', () => {
        document.body.innerHTML = `<footer data-label="Footer" data-edit-choice="setting:site.footer" data-edit-choices='${choices}' data-footer-look="columns"><h2>Ready when you are.</h2></footer>`;
        expect(partSettingsOf(document, document.body).map((p) => p.name)).toEqual(['Footer']);
    });

    it('is still a section part\'s own heading', () => {
        document.body.innerHTML = `<section data-label="Cards" data-edit-choice="setting:home.cards" data-edit-choices='${choices}' data-footer-look="columns"><h2>Our menu</h2></section>`;
        expect(partSettingsOf(document, document.body).map((p) => p.name)).toEqual(['Our menu']);
    });
});
