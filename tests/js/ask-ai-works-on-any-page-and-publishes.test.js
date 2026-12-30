import { describe, expect, it, beforeEach, vi } from 'vitest';
import { createChat } from '../../resources/js/chat.js';

/*
 * Ask AI on a page that is not open, and publishing by chat (owner, 30 Dec 2026: "let's fix up", of "Change a page you
 * don't have open, or publish for you"). A request about another page goes there and is sent again on it, once; a
 * publish the owner said yes to is published once the answer is kept, as Publish now does.
 */
const answer = (body) => Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }));
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Ask AI on any page, and publishing', () => {
    let host;
    let calls;
    let deps;

    const chatWith = (replies, act = async () => ({ ok: true })) => {
        calls = [];
        deps = {
            request: vi.fn((url, options) => {
                calls.push({ url, body: typeof options.body === 'string' ? JSON.parse(options.body) : options.body });
                return replies.shift()();
            }),
            showSaved: vi.fn(async () => {}),
            openPhoto: vi.fn(),
            openPublish: vi.fn(),
            publishNow: vi.fn(async () => {}),
            act: vi.fn(act),
            snapshot: vi.fn(async () => ({ drafted: [], settings: {}, styles: {} })),
            undoPlan: vi.fn(() => ({ revert: [], restore: [] })),
            undo: vi.fn(async () => {}),
            busy: vi.fn(() => []),
        };
        const chat = createChat({ shadow: host, site: 'oxbow', ...deps });
        chat.open();

        return chat;
    };

    const type = async (text) => {
        const input = host.querySelector('textarea');
        input.value = text;
        host.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
        for (let i = 0; i < 6; i++) await flush();
    };

    beforeEach(() => {
        sessionStorage.clear();
        document.body.innerHTML = '<section data-edit-section="hero"><h1 data-edit="setting:tpl:h1">Hello</h1></section>';
        host = document.createElement('div');
        document.body.append(host);
    });

    it('keeps the request to send again on the page it goes to', async () => {
        const open = { type: 'open', what: 'page', page_id: 'about', carry: true, label: 'Going to About' };
        chatWith([() => answer({ reply: 'Going to About.', actions: [open], cards: [] })], async () => ({ ok: true, goTo: '/live-edit/oxbow/about', carry: true }));

        await type('Change the heading on my About page to Our story');

        const kept = JSON.parse(sessionStorage.getItem('le-chat:oxbow'));
        expect(kept.carry).toEqual({ text: 'Change the heading on my About page to Our story', to: '/live-edit/oxbow/about' });
        // going there is not a change of this page: no Keep and Undo, and no "could not"
        expect(host.querySelector('.le-chat-card')).toBeNull();
        expect(host.textContent).toContain('Going to About.');
    });

    it('sends a carried request once, on that page, marked carried, without saying it twice', async () => {
        history.replaceState(null, '', '/live-edit/oxbow/about');
        sessionStorage.setItem('le-chat:oxbow', JSON.stringify({
            log: [{ role: 'user', text: 'Change the heading on my About page', page: '/' }, { role: 'assistant', text: 'Going to About.', page: '/' }],
            open: true,
            carry: { text: 'Change the heading on my About page', to: '/live-edit/oxbow/about' },
        }));
        vi.useFakeTimers();
        chatWith([() => answer({ reply: 'Done.', actions: [], cards: [] })]);
        expect(JSON.parse(sessionStorage.getItem('le-chat:oxbow')).carry).toBeUndefined();
        await vi.advanceTimersByTimeAsync(400);
        vi.useRealTimers();
        for (let i = 0; i < 6; i++) await flush();

        expect(calls).toHaveLength(1);
        expect(calls[0].body).toMatchObject({ message: 'Change the heading on my About page', carried: true });
        expect([...host.querySelectorAll('.le-chat-msg.is-owner')].map((m) => m.textContent)).toEqual(['Change the heading on my About page']);
        history.replaceState(null, '', '/');
    });

    it('drops a carried request that reached another page', () => {
        sessionStorage.setItem('le-chat:oxbow', JSON.stringify({ log: [], open: true, carry: { text: 'x', to: '/live-edit/oxbow/contact' } }));
        chatWith([]);

        expect(JSON.parse(sessionStorage.getItem('le-chat:oxbow')).carry).toBeUndefined();
        expect(calls).toHaveLength(0);
    });

    it('publishes once the answer is kept, when the owner said yes', async () => {
        chatWith([() => answer({ reply: 'Publishing your changes now.', actions: [{ type: 'publish_now', label: 'Published your changes' }], cards: [] })], async () => ({ ok: true, goLive: true }));

        await type('yes');

        expect(deps.publishNow).toHaveBeenCalledTimes(1);
        expect(host.textContent).toContain('Publishing your changes now.');
        expect(host.querySelector('.le-chat-card')).toBeNull();
    });

    it('says why it could not publish, in the Publish button\'s own words', async () => {
        chatWith([() => answer({ reply: 'Publishing your changes now.', actions: [{ type: 'publish_now', label: 'Published your changes' }], cards: [] })],
            async () => ({ ok: false, error: 'Nothing is waiting to publish: your website already shows every change.' }));

        await type('yes');

        expect(deps.publishNow).not.toHaveBeenCalled();
        expect(host.textContent).toContain('Nothing is waiting to publish');
    });
});
