import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderChoice } from '../../resources/js/choice.js';

/*
 * Owner, 15 Dec 2026, on a new package in Ann's Kitchen: "Sides Swallow Proteins Drinks are automatically added"; "i
 * didn't add any extras, they have been deleted before". A package offers the groups of extras on the menu page, read
 * from there. Its panel opened the moment the package was added, before the menu was read, and offered the design's
 * four groups meanwhile. Now it waits for the menu, offers only the groups left there, and none when none are left.
 */
const choices = JSON.stringify([{ attr: 'data-goes', label: 'Paid extras offered with it', many: true, options: [
    { value: 'sides', label: 'Sides' }, { value: 'swallow', label: 'Swallow' }, { value: 'proteins', label: 'Proteins' }, { value: 'drinks', label: 'Drinks' },
], from: '[data-extras]', value: 'id', named: '[data-extras-name]', page: 'menu/' }]);
const packagePage = () => {
    document.body.innerHTML = `<ul data-edit-list="packs" data-edit-choices='${choices}'><li data-edit-item="t1" data-edit-choice="setting:c.t1" data-goes=""></li></ul>`;

    return document.querySelector('li');
};
const menuWith = (groups) => `<main>${groups.map((id) => `<section data-extras id="${id}"><h3 data-extras-name>${id[0].toUpperCase()}${id.slice(1)}</h3></section>`).join('')}</main>`;

describe('a package offers only the extras left on the menu', () => {
    afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

    it('waits for the menu, then offers only the groups left there', async () => {
        const { renderChoice: fresh } = await import('../../resources/js/choice.js?left');
        vi.stubGlobal('fetch', vi.fn(async () => new Response(menuWith(['sides']), { status: 200 })));
        const item = packagePage();
        const panel = fresh({ item, list: item.parentElement, save: async () => {} });
        expect(panel.textContent).not.toMatch(/Swallow|Proteins|Drinks/);
        await vi.waitFor(() => expect([...panel.querySelectorAll('input')].map((box) => box.value)).toEqual(['sides']));
        expect(panel.querySelector('input').checked).toBe(false);
    });

    it('offers none when every group was deleted', async () => {
        const { renderChoice: fresh } = await import('../../resources/js/choice.js?none');
        vi.stubGlobal('fetch', vi.fn(async () => new Response(menuWith([]), { status: 200 })));
        const item = packagePage();
        const panel = fresh({ item, list: item.parentElement, save: async () => {} });
        await new Promise((r) => setTimeout(r, 20));
        expect(panel.querySelectorAll('input')).toHaveLength(0);
        expect(panel.textContent).not.toMatch(/Sides|Swallow|Proteins|Drinks/);
    });

    it('offers the design’s groups when the menu cannot be read', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })));
        const item = packagePage();
        const panel = renderChoice({ item, list: item.parentElement, save: async () => {} });
        await vi.waitFor(() => expect(panel.querySelectorAll('input')).toHaveLength(4));
    });
});
