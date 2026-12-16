import { describe, expect, it } from 'vitest';
import { copyOfItem } from '../../resources/js/content.js';
import { cardOf, cardSettingsChanged, cardSettingsOf, listsOf, partsOf, renderCardParts } from '../../resources/js/card-parts.js';

/*
 * A product sold by its card alone is set up in its form (owner, 14 Dec 2026, Ann's Kitchen: "for a package the only
 * thing on the drawer / Name and price"; "where are the items in the package"; "how can the shop owner setup packages
 * extras"): what it serves, what is in it and the extras it takes, each named, in the one form, saved by Save product.
 */
const declare = (choices) => JSON.stringify(choices).replace(/"/g, '&quot;');
const PACKS = `<main><ul data-edit-list="packs" data-edit-choices="${declare([{
    attr: 'data-goes', label: 'Paid extras offered with it', many: true,
    options: [{ value: 'sides', label: 'Sides' }, { value: 'swallow', label: 'Swallow' }, { value: 'drinks', label: 'Drinks' }],
}])}"><li data-edit-item="t1" data-kit-product="combo" data-goes="sides drinks" data-edit-choice="setting:packs.t1.choice">
  <img data-edit-img="setting:packs.t1.photo" alt="">
  <p data-edit-label="Type" data-edit="setting:packs.t1.kind">Meal packages</p>
  <h3 data-kit-name data-edit="setting:packs.t1.name">Jollof Lunch Combo</h3>
  <p data-edit-label="Serves" data-edit="setting:packs.t1.serves">Serves 1</p>
  <ul data-edit-list="packs.t1.has" data-edit-list-label="What's in it" data-edit-list-max="3">
    <li data-edit-item="t1" data-edit="setting:packs.t1.has.t1.item">Jollof rice</li>
    <li data-edit-item="t2" data-edit="setting:packs.t1.has.t2.item">Grilled chicken</li>
  </ul>
  <p><b data-edit-label="Before the extras" data-edit="setting:packs.t1.b">Add extras:</b> <span data-dish-goes data-kit-computed="extras">Sides, Drinks</span></p>
  <span data-kit-price data-edit="setting:packs.t1.price">CA$22.00</span>
  <span data-was data-edit-label="Price before the promo" data-edit="setting:packs.t1.was"></span>
  <button data-kit-action="commerce.add-to-bag" data-edit="setting:packs.t1.button">Add to basket</button>
</li></ul></main>`;

const draw = (options = {}) => {
    document.body.innerHTML = PACKS;
    const card = document.querySelector('[data-kit-product="combo"]');
    const saved = [];
    const form = renderCardParts({
        card,
        save: async (key, value) => { saved.push([key, value]); },
        copyOf: copyOfItem,
        newId: () => 'nabc_t1',
        ...options,
    });

    return { card, form, saved };
};

describe('a product sold by its card is set up in its form', () => {
    it('holds every part of the card the form does not, each by its own name', () => {
        document.body.innerHTML = PACKS;
        const card = document.querySelector('li[data-kit-product]');
        expect(partsOf(card).map((one) => one.name)).toEqual(['Type', 'Serves', 'Price before the promo']);
        expect(listsOf(card).map((one) => [one.label, one.items.map((row) => row.was)])).toEqual([["What's in it", ['Jollof rice', 'Grilled chicken']]]);
    });

    it('shows what is in it as lines, and the extras as ticks', () => {
        const { form } = draw();
        const text = form.part.textContent;
        expect(text).toContain("What's in it");
        expect([...form.part.querySelectorAll('.le-card-list-line')].map((box) => box.value)).toEqual(['Jollof rice', 'Grilled chicken']);
        const ticks = [...form.part.querySelectorAll('.le-card-setting input[type=checkbox]')];
        expect(ticks.map((tick) => [tick.value, tick.checked])).toEqual([['sides', true], ['swallow', false], ['drinks', true]]);
        expect(text).not.toMatch(/\bWords\b|\bParagraph\b/);
        expect(form.isChanged()).toBe(false);
    });

    it('saves a line added, a line taken out, a part retyped and the extras ticked, only when saved', async () => {
        const { card, form, saved } = draw();
        const part = form.part;
        part.querySelector('textarea').value = 'Family packages';
        part.querySelectorAll('.le-chip-x')[1].click();
        part.querySelector('.le-card-list-add').click();
        const lines = part.querySelectorAll('.le-card-list-line');
        lines[1].value = 'Fried plantain';
        lines[1].dispatchEvent(new Event('input'));
        const swallow = part.querySelector('input[value="swallow"]');
        swallow.checked = true;
        swallow.dispatchEvent(new Event('change'));
        expect(card.getAttribute('data-goes')).toBe('sides swallow drinks');
        expect(form.isChanged()).toBe(true);
        expect(saved).toEqual([]);
        await form.save();
        expect(saved).toEqual([
            ['packs.t1.kind', 'Family packages'],
            ['packs.t1.has.t1.item@nabc_t1', 'Fried plantain'],
            ['packs.t1.has', JSON.stringify(['t1', 'nabc_t1'])],
            ['packs.t1.choice', JSON.stringify({ 'data-goes': 'sides swallow drinks' })],
        ]);
    });

    it('puts the page back when the form is closed unsaved', () => {
        const { card, form } = draw();
        const tick = form.part.querySelector('input[value="sides"]');
        tick.checked = false;
        tick.dispatchEvent(new Event('change'));
        expect(card.getAttribute('data-goes')).toBe('drinks');
        form.restore();
        expect(card.getAttribute('data-goes')).toBe('sides drinks');
    });

    it('stops adding lines where the design holds no more', () => {
        const { form } = draw();
        form.part.querySelector('.le-card-list-add').click();
        expect(form.part.querySelector('.le-card-list-add').disabled).toBe(true);
    });

    it('puts the extras where the card says them, not at the foot of the form (16 Dec 2026)', () => {
        const { form } = draw();
        const order = [...form.part.querySelectorAll('.le-card-part, .le-card-setting')].map((node) => node.classList.contains('le-card-setting') ? 'ticks' : node.querySelector('.le-label').textContent);
        expect(order).toEqual(['Type', 'Serves', 'ticks', 'Price before the promo']);
        expect(form.part.textContent).not.toContain('Before the extras');
    });

    it('says how to make extras when the website has none left to tick', () => {
        const none = declare([{ attr: 'data-goes', label: 'Paid extras offered with it', many: true, from: '[data-extras]', named: '[data-extras-name]' }]);
        document.body.innerHTML = PACKS.replace(/data-edit-choices="[^"]*"/, `data-edit-choices="${none}"`);
        const form = renderCardParts({ card: document.querySelector('[data-kit-product]'), save: async () => {}, copyOf: copyOfItem, newId: () => 'n1' });
        expect(form.part.textContent).toContain('Paid extras offered with it');
        expect(form.part.textContent).toContain('Nothing to choose from yet');
    });

    it('offers the extras from the card’s own page when the form is opened on another', () => {
        const from = declare([{ attr: 'data-goes', label: 'Paid extras offered with it', many: true, from: '[data-extras]', named: '[data-extras-name]', value: 'id' }]);
        document.body.innerHTML = PACKS.replace(/data-edit-choices="[^"]*"/, `data-edit-choices="${from}"`);
        const away = new DOMParser().parseFromString('<main><section data-extras id="sides"><h3 data-extras-name>Sides</h3></section><section data-extras id="drinks"><h3 data-extras-name>Drinks</h3></section></main>', 'text/html');
        const form = renderCardParts({ card: document.querySelector('[data-kit-product]'), save: async () => {}, copyOf: copyOfItem, newId: () => 'n1', root: away });
        expect([...form.part.querySelectorAll('.le-card-setting input[type=checkbox]')].map((tick) => tick.nextSibling?.textContent ?? tick.parentNode.textContent)).toHaveLength(2);
    });

    it('says where a part drawn from another page is changed', () => {
        document.body.innerHTML = '<main><ul data-edit-list="home"><li data-edit-item="t1" data-kit-product="combo"><h3 data-kit-name data-edit="setting:h.name">Combo</h3><ul class="pack__has" data-kit-computed="from-page" data-kit-from-page="packages/"><li>Rice</li></ul></li></ul></main>';
        const form = renderCardParts({ card: document.querySelector('[data-kit-product]'), save: async () => {}, copyOf: copyOfItem, newId: () => 'n1', pageOf: () => 'Packages' });
        expect(form.part.textContent).toContain('set on your Packages page');
    });
});

describe('a card product’s settings by chat (clicks, chat and voice: one product)', () => {
    it('reads the settings the form ticks, and changes them by their words', () => {
        document.body.innerHTML = PACKS;
        const card = cardOf('combo');
        expect(cardSettingsOf(card).map((one) => [one.setting, one.many, one.chosen])).toEqual([['Paid extras offered with it', true, ['sides', 'drinks']]]);
        expect(cardSettingsChanged(card, [{ setting: 'Paid extras offered with it', values: ['Sides', 'swallow'] }])).toEqual({ key: 'packs.t1.choice', values: { 'data-goes': 'sides swallow' } });
        expect(cardSettingsChanged(card, [{ setting: 'Paid extras offered with it', values: [] }]).values).toEqual({ 'data-goes': '' });
    });

    it('refuses a setting or a choice the card does not have, saying what it has', () => {
        document.body.innerHTML = PACKS;
        const card = cardOf('combo');
        expect(cardSettingsChanged(card, [{ setting: 'Paid extras offered with it', values: ['Desserts'] }]).error).toBe('Paid extras offered with it has no choice called Desserts. Its choices are Sides, Swallow, Drinks.');
        expect(cardOf('nothing')).toBeNull();
        expect(cardSettingsOf(null)).toEqual([]);
    });
});
