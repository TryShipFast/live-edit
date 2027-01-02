import { describe, expect, it, beforeEach, vi } from 'vitest';
import { createChat } from '../../resources/js/chat.js';

/*
 * A website of several pages from one description (owner, 30 Dec 2026: "they buy tokens to build website with AI just
 * like they do with lovable and base64"; "3 credits a page"). After this page is built, each other page is made from
 * the design's page it starts like (or gone to, when it is there) and its own request is sent there, one after another;
 * which were built and which could not be is said at the end.
 */
const answer = (body) => Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }));
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Ask AI builds a website of several pages', () => {
    let host;
    let deps;

    const chatWith = (replies, act) => {
        deps = {
            request: vi.fn(() => replies.shift()()),
            showSaved: vi.fn(async () => {}),
            openPhoto: vi.fn(),
            openPublish: vi.fn(),
            act: vi.fn(act),
            snapshot: vi.fn(async () => ({ drafted: [], settings: {}, styles: {} })),
            undoPlan: vi.fn(() => ({ revert: [], restore: [] })),
            undo: vi.fn(async () => {}),
            busy: vi.fn(() => []),
        };
        const chat = createChat({ shadow: host, site: 'crumb', ...deps });
        chat.open();

        return chat;
    };
    const type = async (text) => {
        host.querySelector('textarea').value = text;
        host.querySelector('form').dispatchEvent(new Event('submit', { cancelable: true }));
        for (let i = 0; i < 10; i++) await flush();
    };
    const kept = () => JSON.parse(sessionStorage.getItem('le-chat:crumb'));

    beforeEach(() => {
        sessionStorage.clear();
        delete window.liveEditPages;
        document.body.innerHTML = '<section data-edit-section="hero"><h1 data-edit="setting:tpl:h1">Hello</h1></section>';
        host = document.createElement('div');
        document.body.append(host);
    });

    it('builds this page, then makes the next page and carries its own request there', async () => {
        const section = { type: 'add_section', name: 'What we bake', label: 'Layout: What we bake' };
        const pages = { type: 'build_pages', label: 'The other pages: About, Menu', pages: [
            { title: 'About', kind: 'Home', ask: 'Build my About page. Our story.' },
            { title: 'Menu', kind: 'Home', ask: 'Build my Menu page. Sourdough.' },
        ] };
        chatWith([() => answer({ reply: 'Done: I added the “Layout: What we bake” section.', actions: [section, pages], cards: [] })],
            async (action) => (action.type === 'page' ? { ok: true, goTo: '/live-edit/crumb/about' } : { ok: true, reload: true }));

        await type('yes');

        // this page's section, then the About page made like the design's Home page; Build is never sent to the editor
        expect(deps.act.mock.calls.map(([a]) => a.type)).toEqual(['add_section', 'page']);
        expect(deps.act.mock.calls[1][0]).toMatchObject({ do: 'add', kind: 'Home', title: 'About' });
        expect(kept().carry).toEqual({ text: 'Build my About page. Our story.', to: '/live-edit/crumb/about', build: 'About' });
        expect(kept().building.pages.map((one) => one.title)).toEqual(['Menu']);
        expect(host.textContent).toContain('Building your About page…');
        expect(host.textContent).not.toContain('could not');
    });

    it('makes a page as a copy of the home page when the design has none like the kind asked', async () => {
        const pages = { type: 'build_pages', label: 'x', pages: [{ title: 'Menu', kind: 'Menu', ask: 'Build my Menu page.' }] };
        chatWith([() => answer({ reply: 'Building.', actions: [pages], cards: [] })],
            async (action) => (action.like === '' ? { ok: true, goTo: '/live-edit/crumb/menu' } : { ok: false, error: 'This design has no page like Menu' }));

        await type('yes');

        expect(deps.act.mock.calls.map(([a]) => a.kind ?? `like:${a.like}`)).toEqual(['Menu', 'like:']);
        expect(kept().carry.to).toBe('/live-edit/crumb/menu');
    });

    it('sends the carried request on the page it reached, notes the page built, and says so at the end', async () => {
        sessionStorage.setItem('le-chat:crumb', JSON.stringify({ log: [], open: true, carry: { text: 'Build my Menu page.', to: location.pathname, build: 'Menu' }, building: { pages: [], built: ['About'], missed: [] } }));
        const section = { type: 'add_section', name: 'Our breads', label: 'Layout: Our breads' };
        chatWith([() => answer({ reply: 'Done.', actions: [section], cards: [] })], async () => ({ ok: true, reload: true }));
        await new Promise((resolve) => setTimeout(resolve, 400));
        for (let i = 0; i < 10; i++) await flush();

        expect(deps.request.mock.calls[0][1].body).toContain('"carried":true');
        expect(host.textContent).toContain('Your website is built: About and Menu are done.');
        expect(kept().building).toBeUndefined();
        expect(deps.showSaved).toHaveBeenCalledWith('Saved ✓', { reload: true });
    });

    it('stops when the credits run out, and names the pages it could not build', async () => {
        sessionStorage.setItem('le-chat:crumb', JSON.stringify({ log: [], open: true, carry: { text: 'Build my Menu page.', to: location.pathname, build: 'Menu' }, building: { pages: [{ title: 'Contact', kind: 'Home', ask: 'x' }], built: ['About'], missed: [] } }));
        window.liveEditChat = { buy: { pay: () => {}, packs: async () => ({ packs: [] }) } };
        // the editor's request refuses a 402 with the host's words (live-edit.js request)
        const refused = Object.assign(new Error('Building a whole page uses 3 AI credits, and this website has 1.'), { status: 402 });
        chatWith([() => Promise.reject(refused)], async () => ({ ok: true }));
        await new Promise((resolve) => setTimeout(resolve, 400));
        for (let i = 0; i < 10; i++) await flush();

        expect(deps.act).not.toHaveBeenCalled();
        expect(host.textContent).toContain('Menu and Contact are still to build: the AI credits ran out. Add credits with the button above, and I will build them from here.');
        delete window.liveEditChat;
    });
});
