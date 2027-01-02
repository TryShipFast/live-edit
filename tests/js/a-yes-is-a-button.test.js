import { describe, expect, it, beforeEach, vi } from 'vitest';
import { createChat } from '../../resources/js/chat.js';

/*
 * A question that waits for a yes has its button (owner, 2 Jan 2027: "If you expect them to type yes. Give me CTA button
 * let them click instead of tying yes"): the host sends `replies` with the answer, each with its words and what it
 * sends; pressed, it sends them as if typed, and it shows under the last answer only.
 */
const answer = (body) => Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }));
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('A yes is a button', () => {
    let host;
    let sent;

    const chatWith = (replies) => {
        sent = [];
        const request = vi.fn((url, options) => {
            if (options?.body) sent.push(JSON.parse(options.body));
            return replies.shift()();
        });
        createChat({ shadow: host, site: 'crumb', request, showSaved: vi.fn(async () => {}), openPhoto: vi.fn(), openPublish: vi.fn(),
            act: vi.fn(async () => ({ ok: true })), snapshot: vi.fn(async () => ({ drafted: [], settings: {}, styles: {} })),
            undoPlan: vi.fn(() => ({ revert: [], restore: [] })), undo: vi.fn(async () => {}), busy: vi.fn(() => []) }).open();
    };
    const settle = async () => { for (let i = 0; i < 10; i++) await flush(); };
    const type = async (text) => {
        host.querySelector('textarea').value = text;
        host.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
        await settle();
    };
    const buttons = () => [...host.querySelectorAll('.le-chat-replies button')].map((b) => b.textContent);

    beforeEach(() => {
        sessionStorage.clear();
        document.body.innerHTML = '<section data-edit-section="hero"><h1 data-edit="setting:tpl:h1">Hello</h1></section>';
        host = document.createElement('div');
        document.body.append(host);
    });

    it('shows the yes under the question, sends it when pressed, and is gone once answered', async () => {
        chatWith([
            () => answer({ reply: 'I will put Bread at ₦2,500 in it. Say yes and I will add your shop.', replies: [{ label: 'Yes, add my shop', says: 'Yes' }], actions: [], cards: [] }),
            () => answer({ reply: 'Your shop is added.', actions: [], cards: [] }),
        ]);

        await type('We bake bread at ₦2,500');
        expect(buttons()).toEqual(['Yes, add my shop']);

        host.querySelector('.le-chat-replies button').click();
        await settle();

        expect(sent.at(-1).message).toBe('Yes');
        expect([...host.querySelectorAll('.le-chat-msg.is-owner')].at(-1).textContent).toBe('Yes');
        expect(host.textContent).toContain('Your shop is added.');
        expect(buttons()).toEqual([]);
    });

    it('is not shown for an answer that asks no yes, nor kept under an older answer once the owner types', async () => {
        chatWith([
            () => answer({ reply: 'Publish your changes now? Say yes and I will publish them.', replies: [{ label: 'Yes, publish', says: 'Yes' }], actions: [], cards: [] }),
            () => answer({ reply: 'Done: I changed the heading.', actions: [], cards: [] }),
        ]);

        await type('publish');
        expect(buttons()).toEqual(['Yes, publish']);
        await type('change the heading instead');
        expect(buttons()).toEqual([]);
    });
});
