import { describe, expect, it } from 'vitest';
import { placeOfCard } from '../../resources/js/card-place.js';

/*
 * A press anywhere on a dish opens its form, so its course's own Move was out of reach (Ann's Kitchen editor walk,
 * 18 Dec 2026). The form says where the dish sits and carries the course's moves.
 */
const COURSE = `<ul data-edit-list="dishes">
  <li data-edit-item="t1"><h3 data-kit-name>Jollof Rice</h3></li>
  <li data-edit-item="t2"><h3 data-kit-name>  Fried
     Rice </h3></li>
  <li data-edit-item="t3"><h3 data-kit-name>Ofada Rice</h3></li>
</ul>`;
const move = (label) => {
    const button = document.createElement('button');
    button.dataset.act = 'move';
    button.textContent = label;
    return button;
};

describe("a dish's form moves it earlier or later in its course", () => {
    it('says where it sits and carries the moves the list gave', () => {
        document.body.innerHTML = COURSE;
        const card = document.querySelector('[data-edit-item="t2"]');
        const place = placeOfCard(card, 'dish', [move('Move left'), move('Move right')]);
        expect(place.querySelector('.le-item-context').textContent).toBe('Dish 2 of 3 · Fried Rice');
        expect(place.getAttribute('aria-label')).toBe('Dish 2 of 3 · Fried Rice');
        expect([...place.querySelectorAll('.le-item-actions button')].map((one) => one.textContent)).toEqual(['Move left', 'Move right']);
    });

    it('shows nothing for a card with no moves or not in a list', () => {
        document.body.innerHTML = COURSE;
        expect(placeOfCard(document.querySelector('[data-edit-item="t1"]'), 'dish', [])).toBeNull();
        document.body.innerHTML = '<div><article data-edit-item="t1"></article></div>';
        expect(placeOfCard(document.querySelector('article'), 'dish', [move('Move right')])).toBeNull();
    });
});
