import { describe, expect, it } from 'vitest';
import { overIt } from '../../resources/js/clear-of-the-bar.js';

describe('what sits over a fixed thing', () => {
    it('is the bar and the Ask AI box above it, as one', () => {
        const bar = { top: 780, bottom: 840, left: 0, right: 390, width: 390, height: 60 };
        const box = { top: 720, bottom: 770, left: 8, right: 382, width: 374, height: 50 };
        expect(overIt({ top: 790, bottom: 830, left: 0, right: 390 }, [bar, box])).toMatchObject({ top: 720, bottom: 840 });
    });
});
