import { describe, expect, it } from 'vitest';
import { PAGE_CSS } from '../../resources/js/chrome.js';

// An empty field says "Click to add words" in a ::before, which a design may already style on that element (a pricing
// plan's tick is a 12px box turned 45 degrees): the placeholder drew in that shape, squeezed and on its side (found
// walking the page builder, 1 Jan 2027). Its rule puts the box back to plain words.
describe('the empty-words placeholder', () => {
    const rule = PAGE_CSS.slice(PAGE_CSS.indexOf("content: 'Click to add words'"));
    const body = rule.slice(0, rule.indexOf('}'));

    it('undoes the shape a design gives its ::before', () => {
        for (const reset of ['position: static', 'transform: none', 'width: auto', 'height: auto', 'border: 0', 'background: none', 'display: inline']) {
            expect(body).toContain(reset);
        }
    });
});
