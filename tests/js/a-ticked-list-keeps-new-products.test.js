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

/*
 * A blog's posts list (data-kit-newest-first), 12 Dec 2026: the owner wrote posts after the list's order was saved
 * (a post deleted saves it). The host draws each post they made as "p-<slug>", newest first; the editor showed them
 * at the bottom.
 */
describe('a saved order on a posts list', () => {
    it('puts posts written after the order was saved first, in the order the host drew them', () => {
        document.body.innerHTML = `<ol data-edit-list="tpl:posts" data-kit-ticked="posts" data-kit-newest-first>
            <li data-edit-item="p-newest">Newest</li><li data-edit-item="p-older">Older</li>
            <li data-edit-item="t1">One</li><li data-edit-item="t2">Two</li></ol>`;
        const ol = document.querySelector('ol');
        applyOrder(document, { 'tpl:posts': JSON.stringify(['t2']) });
        expect(ids(ol)).toEqual(['p-newest', 'p-older', 't2']);
    });

    it('shows a new post when every design post was deleted', () => {
        document.body.innerHTML = `<ol data-edit-list="tpl:posts" data-kit-ticked="posts" data-kit-newest-first>
            <li data-edit-item="p-mine">Mine</li><li data-edit-item="t1">One</li></ol>`;
        const ol = document.querySelector('ol');
        applyOrder(document, { 'tpl:posts': JSON.stringify([]) });
        expect(ids(ol)).toEqual(['p-mine']);
    });
});
