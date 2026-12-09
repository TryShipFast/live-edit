import { describe, expect, it } from 'vitest';
import { applyOrder } from '../../resources/js/content.js';

/*
 * A shop's product list drawn from a collection's ticks (data-kit-ticked), 6 Dec 2026: on a bought Car Wash the
 * owner deleted two sample cards (which saves the list's order), then added products from the Shop tab. The server
 * drew their cards ("p-<id>"), and the saved order dropped them: they were in the Shop tab and Edit products, and
 * missing from the shop page.
 */
const list = (ticked) => {
    document.body.innerHTML = `<ul data-edit-list="tpl:grid" ${ticked ? 'data-kit-ticked="structure:products:shop"' : ''}>
        <li data-edit-item="t1">One</li><li data-edit-item="t2">Two</li><li data-edit-item="t3">Three</li>
        <li data-edit-item="p-foam-cannon">Foam cannon</li></ul>`;

    return document.querySelector('ul');
};
const ids = (ul) => [...ul.children].map((li) => li.getAttribute('data-edit-item'));

describe('a saved order on a ticked product list', () => {
    it('keeps a ticked product added after the order was saved, after the others', () => {
        const ul = list(true);
        applyOrder(document, { 'tpl:grid': JSON.stringify(['t3', 't1']) });
        expect(ids(ul)).toEqual(['t3', 't1', 'p-foam-cannon']);
    });

    it('still leaves out a design card the order left out', () => {
        const ul = list(true);
        applyOrder(document, { 'tpl:grid': JSON.stringify(['t3', 't1']) });
        expect(ids(ul)).not.toContain('t2');
    });

    it('drops what an ordinary list leaves out, as before', () => {
        const ul = list(false);
        applyOrder(document, { 'tpl:grid': JSON.stringify(['t3', 't1']) });
        expect(ids(ul)).toEqual(['t3', 't1']);
    });

    it('never copies a card for a product no longer ticked (9 Dec 2026: one product added showed twice)', () => {
        document.body.innerHTML = `<ul data-edit-list="tpl:grid" data-kit-ticked="structure:products:shop">
            <li data-edit-item="p-foam-cannon">Foam cannon</li></ul>`;
        const ul = document.querySelector('ul');
        applyOrder(document, { 'tpl:grid': JSON.stringify(['p-rain-shed-glass-treatment', 't2']) });
        expect(ids(ul)).toEqual(['p-foam-cannon']);
    });

    it('still copies a card the owner added in the list', () => {
        document.body.innerHTML = `<ul data-edit-list="tpl:grid" data-kit-ticked="structure:products:shop">
            <li data-edit-item="t1">One</li></ul>`;
        const ul = document.querySelector('ul');
        applyOrder(document, { 'tpl:grid': JSON.stringify(['t1', 'nk3x_t1']) });
        expect(ids(ul)).toEqual(['t1', 'nk3x_t1']);
    });
});
