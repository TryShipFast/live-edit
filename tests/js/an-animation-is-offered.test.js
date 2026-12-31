// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { PUTS_BACK, stylePropsFor } from '../../resources/js/support.js';

/**
 * An animation for what the owner builds (owner, 30 Dec 2026: "I will like to build a website myself with animations
 * and different cards"). Style offers Animation on a container, a block, a heading, a button, a photo and a section
 * that declare it (or declare nothing), written as --le-motion for the host's GSAP script to play.
 */
const page = (html) => {
    document.body.innerHTML = html;

    return document.body.firstElementChild;
};

describe('an animation', () => {
    it('is offered on a container, a block, words, a button, a photo and a section', () => {
        const container = page('<button class="kit-layout__settings kit-layout__settings--container" data-style-edit="k"></button>');
        expect(stylePropsFor(container, ['paddingY', 'motion'])).toContain('motion');
        expect(stylePropsFor(page('<div class="kit-layout__block" data-style="b"></div>'), ['motion'])).toContain('motion');
        expect(stylePropsFor(page('<h2 data-style="h">Hi</h2>'), ['motion'])).toContain('motion');
        expect(stylePropsFor(page('<a data-style="a" href="#">Go</a>'), ['motion'])).toContain('motion');
        expect(stylePropsFor(page('<img data-style="i" src="x.jpg" alt="">'), ['motion'])).toContain('motion');
        expect(stylePropsFor(page('<section data-style="s"></section>'), ['motion'])).toContain('motion');
    });

    it('is not offered on the column layout strip, which only sets the columns', () => {
        expect(stylePropsFor(page('<button class="kit-layout__settings kit-layout__settings--columns" data-style-edit="c"></button>'), ['columnGap', 'motion'])).toEqual(['columnGap']);
    });

    it('goes back to the design when cleared', () => {
        expect(PUTS_BACK.motion).toBe('--le-motion');
    });
});
