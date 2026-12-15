import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { itemNoun } from '../../resources/js/part-name.js';
import { applyOrder } from '../../resources/js/content.js';

const source = readFileSync(join(process.cwd(), 'resources/js/live-edit.js'), 'utf8');

// Ann's Kitchen's catering "Kind of event" (owner, 14 Dec 2026: "Kind of event can remove or add to the lists")
describe('a dropdown whose choices are a list', () => {
    const dropdown = () => {
        const holder = document.createElement('div');
        holder.innerHTML = '<select data-edit-list="kinds" data-edit-list-label="Kind of event">'
            + ['Birthday', 'Wedding', 'Something else'].map((words, i) => `<option data-edit-item="t${i + 1}" data-edit="setting:tpl:k${i + 1}">${words}</option>`).join('')
            + '</select>';

        return holder;
    };

    it('calls its items choices, whatever the list is labelled', () => {
        expect(itemNoun(dropdown().querySelector('select'))).toBe('choice');
    });

    it('keeps a choice added after the last one when that one is deleted', () => {
        // + Add a choice names the item it copies (n…_t3), so deleting t3 leaves it a copy of t3, keyed as before
        const page = dropdown();
        applyOrder(page, { kinds: JSON.stringify(['t1', 't2', 'nabc_t3']) });
        const added = page.querySelector('[data-edit-item="nabc_t3"]');
        expect([...page.querySelectorAll('option')].map((one) => one.dataset.editItem)).toEqual(['t1', 't2', 'nabc_t3']);
        expect(added.dataset.edit).toBe("setting:tpl:k3@nabc_t3");
    });

    it('mints a list-level add from the item it copies, and opens a new choice ready to type over', () => {
        expect(source).toContain("const made = ids.length ? copyId(ids[at]) : 'n' + Date.now().toString(36);");
        // any other list's new item starts empty (blankTheAddedItem); a dropdown's choice opens ready to type over
        expect(source).toContain("if (list.tagName !== 'SELECT') {");
        expect(source).toContain('await blankTheAddedItem(copyOfItem(source, made), source, list)');
    });
});
