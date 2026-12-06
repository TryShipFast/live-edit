import { describe, expect, it } from 'vitest';
import { withAnotherDate } from '../../resources/js/support.js';

/* A calendar card's date moved once, every box following in its own style (owner, 6 Dec 2026). */
describe('a date said again for another day', () => {
    const from = '2026-09-07'; // Mon 7 Sep 2026
    const to = '2026-09-08'; // Tue 8 Sep 2026

    it('moves the parts of the date itself', () => {
        expect(withAnotherDate('7', from, to, { alone: true })).toBe('8');
        expect(withAnotherDate('Sep', from, to, { alone: true })).toBe('Sep');
        expect(withAnotherDate('Mon', from, to, { alone: true })).toBe('Tue');
        expect(withAnotherDate('Sep 2026', from, '2027-01-11', { alone: true })).toBe('Jan 2027');
    });

    it('moves the date in a sentence, in its own style', () => {
        expect(withAnotherDate('Mon 7 Sep 2026', from, to)).toBe('Tue 8 Sep 2026');
        expect(withAnotherDate('Monday 7 September 2026', from, '2026-10-12')).toBe('Monday 12 October 2026');
        expect(withAnotherDate('Opens Mon 7 Sep at 8am', from, '2026-09-14')).toBe('Opens Mon 14 Sep at 8am');
    });

    it('leaves words that are not about the date', () => {
        expect(withAnotherDate('Everyone', from, to)).toBe('Everyone');
        expect(withAnotherDate('7 classes start', from, to)).toBe('7 classes start');
        expect(withAnotherDate('First Term starts', from, to, { alone: false })).toBe('First Term starts');
    });
});

import { dateShownIn } from '../../resources/js/support.js';

describe('the day a date says', () => {
    it('reads its words before the machine date', () => {
        expect(dateShownIn('8 Sep Tue', '2026-09-07')).toBe('2026-09-08');
        expect(dateShownIn('14 Mon Sep 2026', '2025-01-01')).toBe('2026-09-14');
        expect(dateShownIn('29 Thu', '2026-10-29')).toBe('2026-10-29');
        expect(dateShownIn('31 Feb', '2026-02-01')).toBe(null);
    });
});
