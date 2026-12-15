// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { collectionItemOf, collectionPlaceOf, freshCollection } from '../../resources/js/collections-here.js';
import { choicesOf, optionsFor } from '../../resources/js/choice.js';

/*
 * Ann's Kitchen's groups of extras are collections the owner adds and deletes (owner, 15 Dec 2026: "+ Add a side / + Add
 * a swallow … how do i add more?"), each saying where it shows so + New collection asks "Show it on", and a dish offers
 * the groups as they are, the owner's own among them.
 */
const page = () => {
    document.body.innerHTML = `<main>
      <div data-edit-list="tpl:s" data-edit-list-kind="sections">
        <div data-edit-item="s-c1"><section data-kit-collection="course" data-kit-collection-place="The menu"><h2>Rice meals</h2>
          <ul data-edit-list="tpl:d" data-edit-choices='[{"attr":"data-goes","many":true,"from":"[data-extras]","value":"id","named":"[data-extras-name]","page":"menu/","options":[{"value":"sides","label":"Sides"}]}]'>
            <li data-edit-item="t1" data-kit-product="jollof" data-goes="sides"></li></ul></section></div>
        <div data-edit-item="s-x"><section>
          <div data-edit-list="tpl:g" data-kit-collection-place="Extras on Build your plate">
            <section id="sides" data-edit-item="g1" data-extras="sides" data-kit-collection="group"><h3 data-extras-name>Sides</h3><p>Add as many as you like.</p></section>
            <section id="drinks--n1_g4" data-edit-item="n1_g4" data-extras="drinks" data-kit-collection="group"><h3 data-extras-name>Soups</h3></section>
          </div>
          <section data-kit-collection="group"><h3>Kept as drawn</h3></section></section></div>
      </div></main>`;
};

describe('a group of extras is a collection', () => {
    it('is added and deleted as an item of its list, and a course as a page section', () => {
        page();
        const [course, sides, soups, kept] = document.querySelectorAll('[data-kit-collection]');
        expect(collectionItemOf(course)?.dataset.editItem).toBe('s-c1');
        expect(collectionItemOf(sides)).toBe(sides);
        expect(collectionItemOf(soups)).toBe(soups);
        expect(collectionItemOf(kept)).toBeNull();
    });

    it('says where it shows', () => {
        page();
        const [course, sides, , kept] = document.querySelectorAll('[data-kit-collection]');
        expect(collectionPlaceOf(course)).toBe('The menu');
        expect(collectionPlaceOf(sides)).toBe('Extras on Build your plate');
        expect(collectionPlaceOf(kept)).toBe('Groups of extras');
    });

    it('offers a dish the groups as they are, by their own id and heading', () => {
        page();
        const [choice] = choicesOf(document.querySelector('[data-edit-choices]'));
        expect(optionsFor(choice, document)).toEqual([{ value: 'sides', label: 'Sides' }, { value: 'drinks--n1_g4', label: 'Soups' }]);
        // on a page with no groups, the design's own
        document.querySelectorAll('[data-extras]').forEach((g) => g.remove());
        expect(optionsFor(choice, document)).toEqual([{ value: 'sides', label: 'Sides' }]);
    });

    it('starts a new group with only its name: no words, products or rule of the one it is drawn from', () => {
        document.body.innerHTML = '<main></main>';
        const copy = document.createElement('div');
        copy.innerHTML = `<section id="drinks--n2_g4" data-edit-item="n2_g4" data-extras="drinks" data-kit-collection="group"
            data-extras-need="required" data-extras-most="2" data-edit-choice="setting:tpl:g.n2_g4.part"
            data-edit-choices='[{"attr":"data-extras-need","label":"Must","options":[{"value":"optional","label":"Optional"},{"value":"required","label":"Required"}]},{"attr":"data-extras-most","label":"Most","options":[{"value":"1","label":"1"},{"value":"5","label":"5"},{"value":"10","label":"10"}]}]'>
            <h3 data-edit="setting:tpl:g.n2_g4.heading">Drinks</h3><p data-edit="setting:tpl:g.n2_g4.text-2">Also sold on their own.</p>
            <a href="#plate" data-edit="setting:tpl:g.n2_g4.link">Build your plate</a>
            <ul data-edit-list="tpl:g.n2_g4.portions"><li data-edit-item="t1"><span data-edit="setting:tpl:g.n2_g4.t1.name">Water</span></li></ul></section>`;
        const writes = Object.fromEntries(freshCollection(copy.firstElementChild, { title: 'Soups', headingKey: 'tpl:g.n2_g4.heading', listKey: 'tpl:g.n2_g4.portions' }));
        expect(writes).toEqual({
            'tpl:g.n2_g4.heading': 'Soups',
            'tpl:g.n2_g4.portions': '[]',
            'tpl:g.n2_g4.text-2': '',
            'tpl:g.n2_g4.part': JSON.stringify({ 'data-extras-need': 'optional', 'data-extras-most': '10' }),
        });
    });
});
