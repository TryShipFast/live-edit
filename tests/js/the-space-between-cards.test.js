// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { PUTS_BACK, stylePropsFor } from '../../resources/js/support.js';
import { itemNoun } from '../../resources/js/part-name.js';

/**
 * The space between a list's cards (owner, 7 Dec 2026: "the right drawer has no way to reset those margin and
 * padding"; "make sure live edit plug-in can edit them 100%"). A press lands on a card, never on the gap, so the gap
 * of a team grid, a timeline or a row of buttons could not be changed at all. A list whose design spaces its cards
 * declares "gap"; it is offered beside any card's Move and Delete, as "Space between the people".
 */
const page = (html) => {
    document.body.innerHTML = html;

    return document.body.firstElementChild;
};

describe('the space between cards', () => {
    it('is offered on a list that declares it, and nowhere else', () => {
        const list = page('<ul data-edit-list="tpl:a" data-edit-list-label="People" data-style="k" data-style-props="gap"><li data-edit-item="p1">A</li></ul>');
        expect(stylePropsFor(list, ['gap'])).toEqual(['gap']);

        const box = page('<div data-style="k2"></div>');
        expect(stylePropsFor(box, ['gap', 'paddingY'])).toEqual(['paddingY']);
        const card = page('<li data-edit-item="p1" data-style="k3">A</li>');
        expect(stylePropsFor(card, ['gap', 'paddingY'])).toEqual(['paddingY']);
    });

    it('goes back to the design\'s own space when cleared', () => {
        expect(PUTS_BACK.gap).toBe('gap');
    });

    it('names one of the people a person, not "a people"', () => {
        const list = page('<ul data-edit-list="tpl:a" data-edit-list-label="People"><li data-edit-item="p1">A</li></ul>');
        expect(itemNoun(list)).toBe('person');
        const steps = page('<ol data-edit-list="tpl:b" data-edit-list-label="Steps"><li data-edit-item="s1">A</li></ol>');
        expect(itemNoun(steps)).toBe('step');
    });
});
