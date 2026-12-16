import { describe, expect, it } from 'vitest';
import { copyOfItem } from '../../resources/js/content.js';
import { renderCardParts } from '../../resources/js/card-parts.js';

/*
 * A dish's extras and their prices set up in its own form, as food ordering apps let a restaurant do it (owner, 16 Dec
 * 2026: "still no way to add extras and prices"; "is there a way we can simplify this, this is difficult for novices";
 * "if there are certain ways a thing is done, we can copy it and improve it"): each group with a tick, its extras as rows
 * of a name and a price, + Add an extra and + New group, all kept by Save product.
 */
const declare = (choices) => JSON.stringify(choices).replace(/"/g, '&quot;');
const CHOICE = [{ attr: 'data-goes', label: 'Paid extras offered with it', many: true, from: '[data-extras]', named: '[data-extras-name]', value: 'id' }];
const extra = (item, [x, n, p]) => `<li data-edit-item="${x}" data-kit-product="extra-${x}">`
    + `<span data-kit-name data-edit="setting:groups.${item}.portions.${x}.name">${n}</span>`
    + `<span data-kit-price data-edit="setting:groups.${item}.portions.${x}.price">${p}</span></li>`;
const group = (id, item, name, extras) => `<section id="${id}" data-edit-item="${item}" data-extras="${id}" data-kit-collection="group">`
    + `<h3 data-extras-name data-edit="setting:groups.${item}.heading">${name}</h3>`
    + `<ul data-edit-list="groups.${item}.portions" data-edit-list-max="3">${extras.map((one) => extra(item, one)).join('')}</ul></section>`;
const DISHES = `<ul data-edit-list="dishes" data-edit-choices="${declare(CHOICE)}"><li data-edit-item="t1" data-kit-product="rice" data-goes="sides" data-edit-choice="setting:dishes.t1.choice">`
    + '<h3 data-kit-name data-edit="setting:dishes.t1.name">Rice</h3>'
    + '<p><b data-edit-label="Before the extras" data-edit="setting:dishes.t1.b">Goes with:</b> <span data-kit-computed="extras">Sides</span></p>'
    + '<span data-kit-price data-edit="setting:dishes.t1.price">CA$10.00</span></li></ul>';
const GROUPS = group('sides', 'g1', 'Sides', [['t1', 'Fried plantain', 'CA$4.00'], ['t2', 'Moi moi', 'CA$5.00']])
    + group('proteins', 'g2', 'Proteins', [['t1', 'Chicken', 'CA$5.00']]);
const MENU = `<main>${DISHES}<div data-edit-list="groups" data-edit-list-max="3" data-kit-collection-place="Extras on Build your plate">${GROUPS}</div></main>`;

const draw = () => {
    document.body.innerHTML = MENU;
    const card = document.querySelector('[data-kit-product="rice"]');
    const saved = [];
    const calls = [];
    const host = {
        sample: 'CA$4.00',
        priceLike: (typed) => (/^\d+$/.test(typed) ? `CA$${typed}.00` : typed),
        save: async (key, value) => { saved.push([key, value]); },
        mostGroupsFor: () => 3,
        removeExtras: async (choice, listKey, gone) => { calls.push(['remove', listKey, gone]); },
        addExtra: async (choice, one) => { calls.push(['add', one]); },
        newGroup: async (choice, title) => { calls.push(['group', title]); return { listKey: 'groups.n9.portions', value: 'sides--n9' }; },
        forget: () => { calls.push(['forget']); },
    };
    const form = renderCardParts({ card, save: async (key, value) => { saved.push([key, value]); }, copyOf: copyOfItem, newId: () => 'n1', extras: host });

    return { card, form, saved, calls };
};
const typeIn = (box, value) => { box.value = value; box.dispatchEvent(new Event('input')); };
const groupsIn = (form) => [...form.part.querySelectorAll('.le-extras-group')];

describe('a dish’s extras are set up in its form', () => {
    it('shows every group with its extras and prices, and a tick that says it offers the group with this dish', () => {
        const { form } = draw();
        const groups = groupsIn(form);
        expect(groups.map((one) => [one.querySelector('.le-extras-group-name').value, one.querySelector('.le-extras-tick').checked])).toEqual([['Sides', true], ['Proteins', false]]);
        expect([...groups[0].querySelectorAll('.le-extras-row')].map((row) => [row.querySelector('.le-extras-name').value, row.querySelector('.le-extras-price').value]))
            .toEqual([['Fried plantain', 'CA$4.00'], ['Moi moi', 'CA$5.00']]);
        // owner, 16 Dec 2026: "nothing helps novice to understand": a group this dish does not offer still shows what is
        // in it, the tick says in words what it does, and the hint says what extras are
        expect(groups[1].querySelectorAll('.le-extras-row').length).toBeGreaterThan(0);
        expect(groups.map((one) => one.querySelector('.le-extras-offer').textContent)).toEqual(['Offer Sides with this dish', 'Offer Proteins with this dish']);
        expect(form.part.querySelector('.le-extras > .le-hint').textContent).toBe('Things customers can add to this dish and pay for, like a side or a drink.');
        expect(groups[0].querySelector('.le-extras-shared').textContent).toBe('A change here shows on every dish that offers Sides.');
        expect(form.part.querySelector('.le-extras-new-group').textContent).toBe('+ Add a group of extras, like Drinks');
        expect(form.part.querySelector('.le-card-setting-boxes')).toBeNull();
        expect(form.isChanged()).toBe(false);
    });

    it('saves a price changed, an extra added, an extra taken out and a group ticked, by Save product', async () => {
        const { form, saved, calls } = draw();
        typeIn(groupsIn(form)[0].querySelector('.le-extras-price'), '6');
        groupsIn(form)[0].querySelectorAll('.le-extras-row .le-chip-x')[1].click();
        groupsIn(form)[0].querySelector('.le-extras-add').click();
        const rows = groupsIn(form)[0].querySelectorAll('.le-extras-row');
        typeIn(rows[1].querySelector('.le-extras-name'), 'Coleslaw');
        typeIn(rows[1].querySelector('.le-extras-price'), '3');
        const tick = groupsIn(form)[1].querySelector('.le-extras-tick');
        tick.checked = true;
        tick.dispatchEvent(new Event('change'));
        expect(form.isChanged()).toBe(true);
        expect(form.check()).toBe('');
        await form.save();
        expect(saved).toContainEqual(['groups.g1.portions.t1.price', 'CA$6.00']);
        expect(calls).toContainEqual(['remove', 'groups.g1.portions', ['t2']]);
        expect(calls).toContainEqual(['add', { group: 'groups.g1.portions', name: 'Coleslaw', price: '3' }]);
        expect(saved).toContainEqual(['dishes.t1.choice', JSON.stringify({ 'data-goes': 'sides proteins' })]);
        expect(calls).toContainEqual(['forget']);
    });

    it('makes a new group with its extras, ticked on this dish', async () => {
        const { form, saved, calls } = draw();
        form.part.querySelector('.le-extras-new-group').click();
        const fresh = groupsIn(form).pop();
        typeIn(fresh.querySelector('.le-extras-group-name'), 'Swallow');
        typeIn(fresh.querySelector('.le-extras-name'), 'Pounded yam');
        typeIn(fresh.querySelector('.le-extras-price'), '4');
        await form.save();
        expect(calls[0]).toEqual(['group', 'Swallow']);
        expect(calls).toContainEqual(['add', { group: 'groups.n9.portions', name: 'Pounded yam', price: '4' }]);
        expect(saved).toContainEqual(['dishes.t1.choice', JSON.stringify({ 'data-goes': 'sides sides--n9' })]);
    });

    it('renames a group where it is', async () => {
        const { form, saved } = draw();
        typeIn(groupsIn(form)[0].querySelector('.le-extras-group-name'), 'Sides and salads');
        await form.save();
        expect(saved).toContainEqual(['groups.g1.heading', 'Sides and salads']);
    });

    it('says what is missing before anything is saved', async () => {
        const { form, saved, calls } = draw();
        groupsIn(form)[0].querySelector('.le-extras-add').click();
        const row = [...groupsIn(form)[0].querySelectorAll('.le-extras-row')].pop();
        typeIn(row.querySelector('.le-extras-name'), 'Coleslaw');
        expect(form.check()).toBe('Give Coleslaw a price, like CA$4.00.');
        await expect(form.save()).rejects.toThrow('Give Coleslaw a price');
        expect(saved).toEqual([]);
        expect(calls).toEqual([]);
        typeIn(row.querySelector('.le-extras-price'), '3');
        form.part.querySelector('.le-extras-new-group').click();
        typeIn(groupsIn(form).pop().querySelector('.le-extras-name'), 'Eba');
        expect(form.check()).toBe('Give the new group of extras a name, like Proteins.');
    });

    it('stops at the most groups and extras the design holds', () => {
        const { form } = draw();
        form.part.querySelector('.le-extras-new-group').click();
        expect(form.part.querySelector('.le-extras-new-group').disabled).toBe(true);
        groupsIn(form)[0].querySelector('.le-extras-add').click();
        expect(groupsIn(form)[0].querySelector('.le-extras-add').disabled).toBe(true);
    });

    it('keeps the plain ticks where the form has no way to make extras', () => {
        document.body.innerHTML = MENU;
        const form = renderCardParts({ card: document.querySelector('[data-kit-product="rice"]'), save: async () => {}, copyOf: copyOfItem, newId: () => 'n1' });
        expect(form.part.querySelector('.le-extras')).toBeNull();
        expect([...form.part.querySelectorAll('.le-card-setting input[type=checkbox]')].map((one) => one.value)).toEqual(['sides', 'proteins']);
    });
});

describe('the extras heading reads plainly and sits close to its words', () => {
    // owner, 16 Dec 2026: "too much space between header and title"; "make sure it's in a layman terms and not AI jargons"
    it('uses the template’s own hint where it gives one', () => {
        const worded = [{ ...CHOICE[0], label: 'Extras', hint: 'Things customers can add to this dish and pay for.' }];
        document.body.innerHTML = MENU.replace(declare(CHOICE), declare(worded));
        const card = document.querySelector('[data-kit-product="rice"]');
        const form = renderCardParts({ card, save: async () => {}, copyOf: copyOfItem, newId: () => 'n1', extras: { sample: 'CA$4.00', priceLike: (t) => t, save: async () => {}, mostGroupsFor: () => 3 } });
        expect(form.part.querySelector('.le-extras > .le-label').textContent).toBe('Extras');
        expect(form.part.querySelector('.le-extras > .le-hint').textContent).toBe('Things customers can add to this dish and pay for.');
    });

    it('takes the page’s gap off a setting’s heading and its words', async () => {
        const { readFileSync } = await import('node:fs');
        const css = readFileSync('resources/js/chrome.js', 'utf8');
        expect(css).toContain('.le-card-setting > .le-label, .le-card-setting > .le-hint { margin: 0; }');
    });
});
