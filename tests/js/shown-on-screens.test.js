// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { stylePropsFor } from '../../resources/js/support.js';
import { styleRules } from '../../resources/js/content.js';

/**
 * Which screens show a part (owner, 31 Dec 2026, on a card: "Show or hide per screen"), as Wix's Hide on mobile:
 * Style offers Show on wherever it offers an animation, and the page leaves the part out on the other screens.
 */
const page = (html) => {
    document.body.innerHTML = html;

    return document.body.firstElementChild;
};

describe('show on', () => {
    it('is offered wherever an animation is, and nowhere else', () => {
        expect(stylePropsFor(page('<h2 data-style="h">Hi</h2>'), ['textColor', 'motion'])).toEqual(['textColor', 'motion', 'shownOn']);
        expect(stylePropsFor(page('<section data-kit-built data-style="s"></section>'), ['background', 'motion'])).toContain('shownOn');
        expect(stylePropsFor(page('<button class="kit-layout__settings kit-layout__settings--columns" data-style-edit="c"></button>'), ['columnGap', 'motion'])).toEqual(['columnGap']);
        expect(stylePropsFor(page('<h2 data-style="h">Hi</h2>'), ['textColor'])).toEqual(['textColor']);
    });

    it('leaves the part out for visitors on the other screens, and only fades it while editing', () => {
        const phones = styleRules('k', { shownOn: 'phones' });
        expect(phones).toContain('@media(min-width:761px){body:not(.editing) [data-style="k"]{display:none !important}');
        expect(phones).toContain('body.editing [data-style="k"]{opacity:.45}');
        expect(styleRules('k', { shownOn: 'computers' })).toContain('@media(max-width:760px)');
        expect(styleRules('k', { shownOn: 'tablets' })).toBe('');
    });
});
