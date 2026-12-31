import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderSeoPanel, answersOf } from '../../resources/js/seo.js';

/**
 * Ask AI writes a page's SEO, AEO and GEO (owner, 31 Dec 2026: "Next let AI write the SEO, AEO. GEO if the user want to
 * use some credit, show the preview" and "per page and make sure the context is well understood"): what it wrote fills
 * the SEO tab's boxes and previews, and is saved only by Save SEO, the summary and questions under the page's own key.
 */
const config = () => ({
    title: { key: 'pageTitle.x', title: 'Old title' },
    descriptionKey: 'pageDescription.x',
    description: 'Old description.',
    answersKey: 'pageAnswers.x',
    answers: { summary: '', faqs: [] },
});
const panel = (options = {}) => {
    document.head.innerHTML = '<title>Old title</title><meta name="description" content="Old description.">';
    const container = document.createElement('div');
    document.body.replaceChildren(container);
    const save = vi.fn(async () => {});
    const done = vi.fn();
    renderSeoPanel({ container, config: config(), save, done, notify: vi.fn(), ...options });

    return { container, save, done };
};

describe('Ask AI writes the SEO', () => {
    it('offers to write it, for a credit, where Ask AI is', () => {
        const writeWithAi = vi.fn();
        const { container } = panel({ writeWithAi });
        const button = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Write it with Ask AI');
        button.click();

        expect(writeWithAi).toHaveBeenCalledOnce();
        expect(container.textContent).toContain('Uses 1 AI credit. Nothing changes until you press Save SEO.');
        expect([...panel().container.querySelectorAll('button')].some((b) => /Ask AI/.test(b.textContent))).toBe(false);
    });

    it('shows what Ask AI wrote in the boxes and previews, and saves it only on Save SEO', async () => {
        const suggested = {
            title: 'Braids in Lekki | Adunni Hair',
            description: 'Knotless braids and wig installs in Lekki. Book today.',
            summary: 'Adunni Hair is a hair studio in Lekki, Lagos.',
            faqs: [{ q: 'How long do braids take?', a: 'About four hours.' }],
        };
        const { container, save, done } = panel({ suggested, writeWithAi: vi.fn() });

        expect(container.querySelector('.le-seo-suggested').textContent).toContain('Ask AI wrote these');
        expect(container.querySelector('.le-seo-preview-title').textContent).toBe('Braids in Lekki | Adunni Hair');
        expect(container.querySelector('.le-seo-answer-summary').textContent).toBe('Adunni Hair is a hair studio in Lekki, Lagos.');
        expect(container.querySelector('.le-seo-answer-faq').textContent).toContain('How long do braids take?');
        expect(save).not.toHaveBeenCalled();

        const saveButton = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Save SEO');
        expect(saveButton.disabled).toBe(false);
        saveButton.click();
        await vi.waitFor(() => expect(done).toHaveBeenCalled());

        expect(save.mock.calls.map(([key]) => key)).toEqual(['pageTitle.x', 'pageDescription.x', 'pageAnswers.x']);
        expect(JSON.parse(save.mock.calls[2][1])).toEqual({ summary: suggested.summary, faqs: suggested.faqs });
    });

    it('lets the owner add and remove questions by hand, at most eight', () => {
        const { container } = panel();
        const add = [...container.querySelectorAll('button')].find((b) => b.textContent === '+ Add a question');
        for (let n = 0; n < 8; n += 1) add.click();

        expect(container.querySelectorAll('.le-seo-faq')).toHaveLength(8);
        expect(add.hidden).toBe(true);
        container.querySelector('.le-seo-faq .le-link-btn').click();
        expect(container.querySelectorAll('.le-seo-faq')).toHaveLength(7);
    });

    it('reads saved answers safely', () => {
        expect(answersOf('{"summary":"Hi","faqs":[{"q":"A?","a":"B."}]}')).toEqual({ summary: 'Hi', faqs: [{ q: 'A?', a: 'B.' }] });
        expect(answersOf('nope')).toEqual({ summary: '', faqs: [] });
    });

    it('opens the SEO tab with what Ask AI wrote instead of saving it, and sends the page\'s answers to Ask AI', () => {
        const editor = readFileSync(join(process.cwd(), 'resources/js/live-edit.js'), 'utf8');
        const page = readFileSync(join(process.cwd(), 'resources/js/chat-page.js'), 'utf8');

        expect(editor).toContain("if (action.type === 'seo' && action.preview)");
        expect(editor).toContain("showTab('SEO')");
        expect(page).toContain('summary: cut(config.answers?.summary');
    });
});
