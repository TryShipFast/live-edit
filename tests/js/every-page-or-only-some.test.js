import { describe, expect, it } from 'vitest';
import { renderChoice } from '../../resources/js/choice.js';

/*
 * Owner, 31 Dec 2026: "Yes" to turning a pop-up's long list of page boxes into "Every page" or a short picker, and to
 * moving its layout to the Design tab. A setting of several pages with a value meaning all of them is one choice first,
 * "Every page" or "Only some pages", the boxes only after "Only some pages"; a setting marked as look says so.
 */
const choices = JSON.stringify([
    { attr: 'data-popup-pages', label: 'Pages it shows on', many: true, all: 'all', options: [
        { value: 'all', label: 'Every page' }, { value: 'p-home', label: 'Home' }, { value: 'p-about', label: 'About' },
    ] },
    { attr: 'data-popup-size', label: 'Size', look: true, options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }] },
]);
const popup = (pages) => {
    document.body.innerHTML = `<div data-edit-choices='${choices}' data-edit-choice="setting:c.p" data-popup-pages="${pages}" data-popup-size="medium"></div>`;

    return document.querySelector('div');
};
const draw = (pages) => {
    const item = popup(pages);
    const saved = [];
    const panel = renderChoice({ item, list: item, save: async (key, value) => saved.push(JSON.parse(value)) });

    return { item, panel, saved, pick: panel.querySelector('select'), boxes: panel.querySelector('.le-card-setting-boxes') };
};

describe('every page, or only some', () => {
    it('starts on Every page with the boxes hidden', () => {
        const { pick, boxes } = draw('all');
        expect([...pick.options].map((o) => o.textContent)).toEqual(['Every page', 'Only some pages']);
        expect(pick.value).toBe('all');
        expect(boxes.hidden).toBe(true);
        expect([...boxes.querySelectorAll('input')].map((b) => b.value)).toEqual(['p-home', 'p-about']);
    });

    it('shows the pages saved, ticked, under Only some pages', () => {
        const { pick, boxes } = draw('p-about');
        expect(pick.value).toBe('some');
        expect(boxes.hidden).toBe(false);
        expect([...boxes.querySelectorAll('input:checked')].map((b) => b.value)).toEqual(['p-about']);
    });

    it('saves the pages ticked, and every page again when none is', async () => {
        const { item, pick, boxes, saved } = draw('all');
        pick.value = 'some';
        pick.dispatchEvent(new Event('change'));
        expect(boxes.hidden).toBe(false);
        const home = boxes.querySelector('input[value="p-home"]');
        home.checked = true;
        home.dispatchEvent(new Event('change'));
        await new Promise((r) => setTimeout(r, 0));
        expect(item.getAttribute('data-popup-pages')).toBe('p-home');
        home.checked = false;
        home.dispatchEvent(new Event('change'));
        await new Promise((r) => setTimeout(r, 0));
        expect(item.getAttribute('data-popup-pages')).toBe('all');
        expect(saved.at(-1)['data-popup-pages']).toBe('all');
    });

    it('goes back to Every page, the boxes cleared and hidden', async () => {
        const { item, pick, boxes } = draw('p-home p-about');
        pick.value = 'all';
        pick.dispatchEvent(new Event('change'));
        await new Promise((r) => setTimeout(r, 0));
        expect(boxes.hidden).toBe(true);
        expect(boxes.querySelectorAll('input:checked')).toHaveLength(0);
        expect(item.getAttribute('data-popup-pages')).toBe('all');
    });

    it('marks a setting about how it looks, and every setting as saving itself', () => {
        const { panel } = draw('all');
        const fields = [...panel.querySelectorAll('.le-card-setting')];
        expect(fields.map((f) => 'leLook' in f.dataset)).toEqual([false, true]);
        expect(fields.every((f) => 'leSavesItself' in f.dataset)).toBe(true);
    });
});
