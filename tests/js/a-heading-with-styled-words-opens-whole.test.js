import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { styledWordsIn } from '../../resources/js/support.js';

const source = (path) => readFileSync(join(process.cwd(), path), 'utf8');

/*
 * A heading with styled words in it opens whole (first-time owner walk on Maren Salon, 4 Dec 2026): a press on
 * "Tuesday." in "Hair you can wear on a <em>Tuesday.</em>" opened that word alone, and a new headline typed there
 * read "Hair you can wear on a Hair that suits your Tuesday.". Both parts are now boxes in one panel.
 */
const html = (markup) => {
    const holder = document.createElement('div');
    holder.innerHTML = markup;

    return holder.firstElementChild;
};
const isPart = (node) => String(node.dataset?.edit ?? '').startsWith('setting:');

describe('the parts of a heading that opens whole', () => {
    it('are its styled words, each a part of its own', () => {
        const h1 = html('<h1 data-edit="setting:a">Hair you can wear on a <em data-edit="setting:b">Tuesday.</em></h1>');
        expect(styledWordsIn(h1, isPart).map((node) => node.textContent)).toEqual(['Tuesday.']);
    });

    it('may be on both sides of its own words, and several', () => {
        const h2 = html('<h2 data-edit="setting:a"><span data-edit="setting:b">Get</span> your music <span data-edit="setting:c">heard</span> today</h2>');
        expect(styledWordsIn(h2, isPart)).toHaveLength(2);
    });

    it('keep a flourish drawn beside their words', () => {
        const h1 = html('<h1 data-edit="setting:a">Get your music <span data-edit="setting:b">Heard<svg></svg></span></h1>');
        expect(styledWordsIn(h1, isPart)).toHaveLength(1);
    });

    it('are none when a child holding words is not a part of its own', () => {
        expect(styledWordsIn(html('<h1 data-edit="setting:a">Hair <em>Tuesday.</em></h1>'), isPart)).toEqual([]);
        // the lines an animation wraps a heading in
        expect(styledWordsIn(html('<h1 data-edit="setting:a"><div>Hair you can</div><div>wear</div></h1>'), isPart)).toEqual([]);
    });

    it('are none when the words around hold a link, which keeps its own panel and its address', () => {
        const note = html('<p data-edit="setting:a">Prices are from. <a href="policies/" data-edit="setting:b" data-edit-href="setting:c">Booking policies</a></p>');
        expect(styledWordsIn(note, isPart)).toEqual([]);
        expect(styledWordsIn(html('<h1 data-edit="setting:a">Book <button data-edit="setting:b">now</button></h1>'), isPart)).toEqual([]);
    });

    it('are none when a styled part holds words in markup of its own', () => {
        const h1 = html('<h1 data-edit="setting:a">Hair <em data-edit="setting:b">on <b>Tuesday</b></em></h1>');
        expect(styledWordsIn(h1, isPart)).toEqual([]);
    });

    it('are none for a heading that is not a part, or has no styled words', () => {
        expect(styledWordsIn(html('<h1>Hair <em data-edit="setting:b">Tuesday.</em></h1>'), isPart)).toEqual([]);
        expect(styledWordsIn(html('<h1 data-edit="setting:a">Hair you can wear</h1>'), isPart)).toEqual([]);
    });
});

describe('the panel', () => {
    const editor = source('resources/js/live-edit.js');

    it('opens whole from a press, while Ask AI still changes each part by its own key', () => {
        expect(editor).toContain('const headline = asWords ? null : headlineOf(element);');
    });

    it('writes each part that changed under its own key, with one Save', () => {
        expect(editor).toMatch(/current\.kind === 'headline'\) \{[\s\S]{0,200}await current\.saveWords\(\)/);
    });
});
