import { describe, expect, it } from 'vitest';
import { describeStructure } from '../../resources/js/pages.js';

// Owner, 14 Dec 2026: the Publish review read "Text {"status":"draft"}": "this is not plain english".
describe('a post’s status in the Publish review', () => {
    const pages = [{ id: 'writing/boring-tech-lagos', title: 'Why we run Ledgerline on boring tech' }];

    it('says a draft in words, under the post’s title', () => {
        expect(describeStructure('structure:post:writing/boring-tech-lagos', '', '{"status":"draft"}', { pages })).toEqual({
            label: 'Post “Why we run Ledgerline on boring tech”',
            before: 'Published: on your website',
            after: 'Draft: not on your website',
        });
    });

    it('says a scheduled day and time, and the date shown', () => {
        const said = describeStructure('structure:post:writing/uploads', '{"status":"draft"}', '{"status":"scheduled","at":"2026-12-20T14:30","date":"2026-12-20"}', {});
        expect(said.label).toBe('Post “Uploads”');
        expect(said.before).toBe('Draft: not on your website');
        expect(said.after).toBe('Scheduled: goes live on 20 Dec 2026 at 14:30 (Lagos time). Date shown: 20 Dec 2026');
    });
});
