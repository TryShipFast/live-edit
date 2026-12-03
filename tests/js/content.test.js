import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyContent, applyStyles, applyValue, defendContent, fetchContent, resolve, styleRules } from '../../resources/js/content.js';

describe('structural edits to repeated content', () => {
    it('adds the selected page-builder block instead of cloning the column starter block', () => {
        const root = page('<div data-edit-list="blocks">'
            + '<div data-edit-item="block1"><h2 data-edit="setting:base.heading">Add a heading</h2></div>'
            + '<template data-kit-block-prototype="card"><div data-item="block-card">'
            + '<article class="kit-layout__card"><h3 data-edit="setting:card.title">Card title</h3></article>'
            + '</div></template></div>');
        const id = 'nabc123_block-card';

        applyContent(root, { blocks: JSON.stringify(['block1', id]), [`card.title@${id}`]: 'A new card' });

        const added = root.querySelector(`[data-edit-item="${id}"]`);
        expect(added.querySelector('.kit-layout__card h3').textContent).toBe('A new card');
        expect(added.querySelector('h3').getAttribute('data-edit')).toBe(`setting:card.title@${id}`);
        expect(added.querySelector('h2')).toBeNull();
    });

    it('rebuilds editable items nested inside a page-builder block after adding the block', () => {
        const root = page('<div data-edit-list="blocks"><div data-edit-item="block1">Text</div>'
            + '<template data-kit-block-prototype="gallery"><div data-item="block-gallery">'
            + '<div class="gallery" data-edit-list="tpl:61c7f1208b4d" data-edit-list-label="Photos">'
            + '<figure data-edit-item="photo-1"><img data-edit-img="setting:photo.one" src="one.jpg"></figure>'
            + '<figure data-edit-item="photo-2"><img data-edit-img="setting:photo.two" src="two.jpg"></figure>'
            + '</div></div></template></div>');
        const blockId = 'nabc123_block-gallery';
        const photosKey = `tpl:61c7f1208b4d@${blockId}`;
        const addedPhoto = 'nxyz789';

        applyContent(root, {
            blocks: JSON.stringify(['block1', blockId]),
            [photosKey]: JSON.stringify(['photo-1', 'photo-2', addedPhoto]),
        });

        const added = root.querySelector(`[data-edit-item="${blockId}"] .gallery`);
        expect(added.getAttribute('data-edit-list')).toBe(photosKey);
        expect([...added.children].map((photo) => photo.dataset.editItem)).toEqual(['photo-1', 'photo-2', addedPhoto]);
        expect(added.querySelector(`[data-edit-item="${addedPhoto}"] img`).getAttribute('data-edit-img'))
            .toBe(`setting:photo.two@${blockId}@${addedPhoto}`);
    });

    it('gives a form block its own component instance when it is added', () => {
        const root = page('<div data-edit-list="blocks"><div data-edit-item="block1">Text</div>'
            + '<template data-kit-block-prototype="form"><div data-item="block-form">'
            + '<section data-component="form.contact" data-instance="form-prototype"><form><input name="email"></form></section>'
            + '</div></template></div>');
        const id = 'nabc123_block-form';

        applyContent(root, { blocks: JSON.stringify(['block1', id]) });

        expect(root.querySelector(`[data-edit-item="${id}"] [data-component="form.contact"]`).getAttribute('data-instance'))
            .toBe(`form-prototype.${id}`);
    });

    it('duplicates a repeated item with distinct content and element identities', () => {
        const root = page('<ul data-edit-list="cards"><li data-edit-item="one"><h2 id="title" data-edit="setting:cards.title">Original</h2><a href="#title" data-edit-href="cards.link">Read</a></li></ul>');

        applyContent(root, { cards: '["one","nabc"]' });

        const rows = root.querySelectorAll('[data-edit-item]');
        expect(rows).toHaveLength(2);
        expect(rows[1].querySelector('h2').getAttribute('data-edit')).toBe('setting:cards.title@nabc');
        expect(rows[1].querySelector('h2').id).toBe('title--nabc');
        expect(rows[1].querySelector('a').getAttribute('href')).toBe('#title--nabc');
        expect(rows[1].querySelector('a').getAttribute('data-edit-href')).toBe('cards.link@nabc');
    });

    it('can remove every item from a collection', () => {
        const root = page('<ul data-edit-list="cards"><li data-edit-item="one">One</li></ul>');

        applyContent(root, { cards: '[]' });

        expect(root.querySelectorAll('[data-edit-item]')).toHaveLength(0);
    });

    it('can add a fresh row after an empty collection reloads from its source markup', () => {
        const source = '<ul data-edit-list="cards"><li data-edit-item="seed"><img data-edit-img="setting:auto:photo" src="/starter.jpg"></li></ul>';
        const emptied = page(source);
        applyContent(emptied, { cards: '[]' });
        expect(emptied.querySelectorAll('[data-edit-item]')).toHaveLength(0);

        const rebuilt = page(source);
        applyContent(rebuilt, { cards: '["nfresh"]' });
        expect(rebuilt.querySelectorAll('[data-edit-item]')).toHaveLength(1);
        expect(rebuilt.querySelector('[data-edit-item]').getAttribute('data-edit-item')).toBe('nfresh');
    });

    it('keeps carousel captions on their slides and refreshes slide positions', () => {
        const root = page('<div data-slider="fade"><p data-cap-out>First</p><div data-edit-list="photos">'
            + '<div data-slide data-edit-item="one" data-edit-slide-caption="setting:auto:caption-one" data-cap="First" aria-label="1 of 2"></div>'
            + '<div data-slide data-edit-item="two" data-edit-slide-caption="setting:auto:caption-two" data-cap="Second" aria-label="2 of 2"></div>'
            + '</div></div>');

        applyContent(root, {
            photos: '["one","nfresh","two"]',
            'auto:caption-one@nfresh': 'Added photo',
        });

        const slides = root.querySelectorAll('[data-slide]');
        expect(slides).toHaveLength(3);
        expect(slides[1].getAttribute('data-edit-slide-caption')).toBe('setting:auto:caption-one@nfresh');
        expect(slides[1].getAttribute('data-cap')).toBe('Added photo');
        expect([...slides].map((slide) => slide.getAttribute('aria-label'))).toEqual(['1 of 3', '2 of 3', '3 of 3']);

        applyContent(root, { photos: '[]' });
        expect(root.querySelectorAll('[data-slide]')).toHaveLength(0);
    });
});

const page = (html) => {
    document.body.innerHTML = html;
    return document;
};

describe('putting published content into a static page', () => {
    it("uses the saved business name for the site's share metadata", () => {
        const previousBrand = window.liveEditBrand;
        const previousSeo = window.liveEditSeo;
        window.liveEditBrand = { identity: { nameKey: 'brand.name' } };
        window.liveEditSeo = {};
        document.head.innerHTML = '<meta property="og:site_name" content="Tobi Adewale">';
        document.body.innerHTML = '<h1 data-edit="setting:brand.name">Tobi Adewale</h1>';

        try {
            applyContent(document, { 'brand.name': 'Northstar Learning' });

            expect(document.querySelector('meta[property="og:site_name"]').content).toBe('Northstar Learning');
            expect(document.querySelector('h1').textContent).toBe('Northstar Learning');
        } finally {
            if (previousBrand === undefined) delete window.liveEditBrand;
            else window.liveEditBrand = previousBrand;
            if (previousSeo === undefined) delete window.liveEditSeo;
            else window.liveEditSeo = previousSeo;
        }
    });

    it('edits syntax highlighted code as one text value without leaving old code behind', () => {
        const root = page('<pre data-code data-edit="setting:auto:code"><span class="cl"><span class="tok-kw">const</span> daniel = {</span><span class="cl">  name: <span class="tok-str">"Daniel"</span></span><span class="cl">}</span></pre>');
        const original = 'const daniel = {  name: "Daniel"}';

        expect(applyContent(root, { 'auto:code': original.replace('Daniel', 'Adewale') })).toBe(1);
        expect(root.querySelector('pre').textContent).toBe(original.replace('Daniel', 'Adewale'));
        expect(root.querySelector('pre').textContent).not.toContain('Daniel');

        const replacement = 'const daniel = {\n  name: "Temitope",\n  role: "developer"\n}';
        applyContent(root, { 'auto:code': replacement });
        expect(root.querySelector('pre').textContent).toBe(replacement);
    });

    it('replaces the words in a tagged element', () => {
        const root = page('<h1 data-edit="setting:auto:abc">Original</h1>');

        expect(applyContent(root, { 'auto:abc': 'Published' })).toBe(1);
        expect(root.querySelector('h1').textContent).toBe('Published');
    });

    it('leaves untagged elements alone', () => {
        const root = page('<h1 data-edit="setting:auto:abc">A</h1><p>Untouched</p>');

        applyContent(root, { 'auto:abc': 'B' });

        expect(root.querySelector('p').textContent).toBe('Untouched');
    });

    it('keeps the words in the file when the service has no value for a key', () => {
        const root = page('<h1 data-edit="setting:auto:abc">In the file</h1>');

        expect(applyContent(root, {})).toBe(0);
        expect(root.querySelector('h1').textContent).toBe('In the file');
    });

    it('treats a cleared value as an edit rather than as missing', () => {
        // Somebody deleted the heading. Springing back to the file's words
        // would look like the editor refusing to do as it was told.
        const root = page('<h1 data-edit="setting:auto:abc">In the file</h1>');

        applyContent(root, { 'auto:abc': '' });

        expect(root.querySelector('h1').textContent).toBe('');
    });

    it('sets a source on an image rather than its text', () => {
        const root = page('<img data-edit="setting:auto:img" src="/old.jpg" alt="">');

        applyContent(root, { 'auto:img': '/new.jpg' });

        expect(root.querySelector('img').getAttribute('src')).toBe('/new.jpg');
    });

    it('sets a link target from its own key', () => {
        const root = page('<a data-edit="setting:auto:t" data-edit-href="auto:h" href="/old">Book</a>');

        applyContent(root, { 'auto:t': 'Book now', 'auto:h': '/new' });

        expect(root.querySelector('a').textContent).toBe('Book now');
        expect(root.querySelector('a').getAttribute('href')).toBe('/new');
    });

    it('never writes markup from the network into the page', () => {
        // A content service that can put HTML into a page is a way to run
        // scripts in every visitor's browser.
        const root = page('<h1 data-edit="setting:auto:abc">Safe</h1>');

        applyValue(root.querySelector('h1'), '<img src=x onerror=alert(1)>');

        expect(root.querySelector('h1').querySelector('img')).toBeNull();
        expect(root.querySelector('h1').textContent).toContain('<img');
    });

    it('asks the content endpoint with the publishable key', async () => {
        globalThis.fetch = vi.fn(() => Promise.resolve({
            ok: true, status: 200, json: () => Promise.resolve({ settings: {} }),
        }));

        await fetchContent({ base: 'https://cms.test/api/v1/', site: 'acme', key: 'kbp_x' });

        const [url, init] = globalThis.fetch.mock.calls[0];
        expect(url).toBe('https://cms.test/api/v1/acme/content');
        expect(init.headers.Authorization).toBe('Bearer kbp_x');
    });

    it('says so rather than silently succeeding when the service refuses', async () => {
        globalThis.fetch = vi.fn(() => Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({}) }));

        await expect(fetchContent({ base: 'https://cms.test', site: 'a', key: 'k' })).rejects.toThrow('503');
    });
});

describe('where a static page gets its content from', () => {
    const snapshot = { snapshot: 'https://cdn.test/content/sites/acme/' };

    const answering = (map) => vi.fn((url) => {
        const body = map[url];

        return Promise.resolve(body === undefined
            ? { ok: false, status: 404, json: () => Promise.resolve({}) }
            : { ok: true, status: 200, json: () => Promise.resolve(body) });
    });

    it('reads the files, not the application', async () => {
        // The whole point of publishing to files: a busy site is served from
        // an edge and never reaches the application, so its traffic costs its
        // owner nothing and costs us nothing.
        globalThis.fetch = answering({
            'https://cdn.test/content/sites/acme/current.json': { version: 7 },
            'https://cdn.test/content/sites/acme/v7/en.json': { settings: { 'auto:abc': 'From the CDN' } },
        });

        const payload = await resolve(snapshot);

        expect(payload.settings['auto:abc']).toBe('From the CDN');
        expect(globalThis.fetch.mock.calls.map(([url]) => url)).toEqual([
            'https://cdn.test/content/sites/acme/current.json',
            'https://cdn.test/content/sites/acme/v7/en.json',
        ]);
    });

    it('sends no key to the CDN', async () => {
        // Published content is what every visitor is shown anyway, and a key
        // in a request to a cache is a key in somebody's cache.
        globalThis.fetch = answering({
            'https://cdn.test/content/sites/acme/current.json': { version: 1 },
            'https://cdn.test/content/sites/acme/v1/en.json': { settings: {} },
        });

        await resolve(snapshot);

        for (const [, init] of globalThis.fetch.mock.calls) {
            expect(init?.headers?.Authorization).toBeUndefined();
        }
    });

    it('asks for the locale it was given', async () => {
        globalThis.fetch = answering({
            'https://cdn.test/content/sites/acme/current.json': { version: 2 },
            'https://cdn.test/content/sites/acme/v2/fr.json': { settings: { 'auto:abc': 'Bonjour' } },
        });

        const payload = await resolve({ ...snapshot, locale: 'fr' });

        expect(payload.settings['auto:abc']).toBe('Bonjour');
    });

    it('falls back to the application when there are no files yet', async () => {
        // A site that has never published has no snapshot, and should not be
        // blank because of it.
        // Put back afterwards: a spy left on console.warn is the one the next
        // test's spyOn is handed, with this test's warning already in it.
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        globalThis.fetch = answering({
            'https://cms.test/api/v1/acme/content': { settings: { 'auto:abc': 'From the API' } },
        });

        const payload = await resolve({ ...snapshot, base: 'https://cms.test/api/v1', site: 'acme', key: 'kbp_x' });

        expect(payload.settings['auto:abc']).toBe('From the API');
        warn.mockRestore();
    });

    it('says so rather than pretending when there is nowhere to fall back to', async () => {
        globalThis.fetch = answering({});

        await expect(resolve(snapshot)).rejects.toThrow(/Pointer answered 404/);
    });

    it('does nothing at all when nothing is configured', async () => {
        globalThis.fetch = vi.fn();

        expect(await resolve({})).toBeNull();
        expect(globalThis.fetch).not.toHaveBeenCalled();
    });
});

describe('rendering saved styles on a page nobody server-renders', () => {
    it('writes the rule a button needs to change colour', () => {
        // The gap this closes: a client changed a button's background, the
        // save worked, and nothing on the page rendered it.
        expect(styleRules('sabc', { background: '#4ade80' }))
            .toBe('[data-style="sabc"]{background:#4ade80 !important;}');
    });

    it('beats the theme own stylesheet', () => {
        // Without !important a saved colour loses to the class that set it,
        // which is the entire point of being able to restyle something.
        expect(styleRules('sabc', { background: 'red' })).toContain('!important');
    });

    it('maps every property the editor offers', () => {
        const css = styleRules('s1', {
            background: '#fff', textColor: '#000', fontSize: '18',
            radius: '6', paddingX: '20', paddingY: '12',
            columnGap: '24',
            marginX: '8', marginY: '16', pinColor: '#123456',
        });

        expect(css).toContain('background:#fff !important');
        expect(css).toContain('color:#000 !important');
        expect(css).toContain('font-size:18px !important');
        expect(css).toContain('border-radius:6px !important');
        expect(css).toContain('padding-left:20px !important');
        expect(css).toContain('padding-top:12px !important');
        expect(css).toContain('column-gap:24px !important');
        expect(css).toContain('margin-left:8px !important');
        expect(css).toContain('margin-top:16px !important');
        expect(css).toContain('fill:#123456 !important');
    });

    it('hides from visitors while leaving it visible, dimmed, to an editor', () => {
        const css = styleRules('s1', { hidden: '1' });

        expect(css).toContain('body:not(.editing) [data-style="s1"]{display:none !important}');
        expect(css).toContain('body.editing [data-style="s1"]{opacity:.45}');
    });

    it('takes a deleted part off the page while editing too, but keeps a hidden section in sight', () => {
        const css = styleRules('s1', { hidden: '1' });

        expect(css).toContain('body.editing [data-style="s1"]:not([data-edit-section]):not([data-edit-item]){display:none !important}');
    });

    it('skips properties that were cleared', () => {
        expect(styleRules('s1', { background: '', textColor: null })).toBe('');
    });

    it('puts the rules into the page', () => {
        document.head.innerHTML = '';
        document.body.innerHTML = '<a data-style="sbtn">Book</a>';

        applyStyles(document, { sbtn: { background: '#4ade80' } });

        const tag = document.getElementById('live-edit-styles');
        expect(tag).not.toBeNull();
        expect(tag.textContent).toContain('background:#4ade80');
    });

    it('reuses one tag rather than stacking sheets', () => {
        // Applying twice — a locale change, a refresh after publishing —
        // must not leave two stylesheets fighting.
        document.head.innerHTML = '';
        document.body.innerHTML = '<a data-style="sbtn">Book</a>';

        applyStyles(document, { sbtn: { background: '#111' } });
        applyStyles(document, { sbtn: { background: '#222' } });

        expect(document.querySelectorAll('#live-edit-styles')).toHaveLength(1);
        expect(document.getElementById('live-edit-styles').textContent).toContain('#222');
    });

    it('takes away the last style when nothing is left to apply', () => {
        // Unticking "Hide this section" when it was the page's only style left the
        // old sheet in place, so the section stayed dimmed until a reload.
        document.head.innerHTML = '';
        document.body.innerHTML = '<section data-style="ssec">Visit us</section>';

        applyStyles(document, { ssec: { background: '#111' } });
        applyStyles(document, {});

        expect(document.getElementById('live-edit-styles').textContent).toBe('');
    });
})

describe('the markers that are not data-edit', () => {
    it('replaces a picture marked with data-edit-img', () => {
        // The scanner marks an image differently from words, because replacing
        // one means setting a source rather than writing text. Missing it meant
        // a client could change an image, publish, and see the old one.
        document.body.innerHTML = '<img data-edit-img="setting:auto:pic" src="/old.png" alt="">';

        applyContent(document, { 'auto:pic': '/new.png' });

        expect(document.querySelector('img').getAttribute('src')).toBe('/new.png');
    });

    it('describes a picture for the people who cannot see it', () => {
        // The drawer asks for alt text and the API stores it. Nothing applied
        // it, so on a static site the description was written down, kept, and
        // never reached a screen reader or a search engine.
        document.body.innerHTML = '<img data-edit-img="setting:auto:pic" src="/old.png" alt="Old">';

        applyContent(document, { 'auto:pic': '/new.png', 'auto:picAlt': 'A beach at dawn', 'auto:picTitle': 'Dawn' });

        const img = document.querySelector('img');
        expect(img.getAttribute('alt')).toBe('A beach at dawn');
        expect(img.getAttribute('title')).toBe('Dawn');
    });

    it('lets a picture be marked decorative but does not leave an empty tooltip', () => {
        // alt="" is a real answer: it tells a screen reader to skip the
        // image. An empty title is not — it is a tooltip nobody asked for.
        document.body.innerHTML = '<img data-edit-img="setting:auto:pic" src="/a.png" alt="Old" title="Old">';

        applyContent(document, { 'auto:picAlt': '', 'auto:picTitle': '' });

        const img = document.querySelector('img');
        expect(img.getAttribute('alt')).toBe('');
        expect(img.hasAttribute('title')).toBe(false);
    });

    it('gives a replacement its own source list, after clearing the theme\'s', () => {
        // Order is the whole test. Setting src takes the theme's list away,
        // because a source list outranks src and the theme's points at the
        // photograph being replaced; this then puts back the one belonging to
        // the picture that replaced it. The same two steps, in the same order,
        // as the applier that runs on the server.
        document.body.innerHTML =
            '<img data-edit-img="setting:auto:pic" src="/theme.png" srcset="/theme-800.png 800w">';

        applyContent(document, {
            'auto:pic': '/fitted-1600.png',
            'auto:picSrcset': '/fitted-800.png 1x, /fitted-1600.png 2x',
        });

        const img = document.querySelector('img');
        expect(img.getAttribute('src')).toBe('/fitted-1600.png');
        expect(img.getAttribute('srcset')).toBe('/fitted-800.png 1x, /fitted-1600.png 2x');
    });

    it('leaves no source list when the replacement has no sizes of its own', () => {
        // A pasted address is a file we did not make and know no sizes for.
        // srcset="" is a source list saying nothing, which is not the same as
        // having none, so the attribute has to go rather than be emptied.
        document.body.innerHTML =
            '<img data-edit-img="setting:auto:pic" src="/theme.png" srcset="/theme-800.png 800w">';

        applyContent(document, { 'auto:pic': 'https://example.com/theirs.png', 'auto:picSrcset': '' });

        expect(document.querySelector('img').hasAttribute('srcset')).toBe(false);
    });

    it('leaves a picture alone when nothing was published for it', () => {
        document.body.innerHTML = '<img data-edit-img="setting:auto:pic" src="/old.png" alt="">';

        applyContent(document, {});

        expect(document.querySelector('img').getAttribute('src')).toBe('/old.png');
    });

    it('changes where a link goes', () => {
        document.body.innerHTML = '<a data-edit="setting:auto:t" data-edit-href="auto:h" href="/old">Book</a>';

        applyContent(document, { 'auto:t': 'Book now', 'auto:h': 'https://booking.test' });

        const link = document.querySelector('a');
        expect(link.textContent).toBe('Book now');
        expect(link.getAttribute('href')).toBe('https://booking.test');
    });
})

describe('a site that has published nothing yet', () => {
    it('is not an error, and leaves the words in the file', async () => {
        // A newly bought template has a pointer saying "nothing published".
        // Treating that as a failure put a 404 in every new customer console.
        globalThis.fetch = vi.fn(() => Promise.resolve({
            ok: true, status: 200, json: () => Promise.resolve({ version: 0, locales: [] }),
        }));

        const payload = await resolve({ snapshot: 'https://cdn.test/sites/acme' });

        expect(payload).toEqual({ settings: {}, styles: {} });
        expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    });
})

describe('icons and backgrounds, which are not words', () => {
    it('swaps one icon class and leaves the theme own classes alone', () => {
        document.body.innerHTML =
            '<span class="icon brands fa-twitter" data-edit-icon="setting:auto:i" data-edit-icon-current="fa-twitter"></span>';

        applyContent(document, { 'auto:i': 'fa-mastodon' });

        const el = document.querySelector('span');
        expect(el.className).toBe('icon brands fa-mastodon');
        expect(el.getAttribute('data-edit-icon-current')).toBe('fa-mastodon');
    });

    it('takes the whole class list when the editor moved to another variant', () => {
        // Several names mean a different variant of the theme's own set, which
        // takes a different list.
        document.body.innerHTML =
            '<span class="icon brands fa-twitter" data-edit-icon="setting:auto:i" data-edit-icon-current="fa-twitter"></span>';

        applyContent(document, { 'auto:i': 'icon solid fa-envelope' });

        expect(document.querySelector('span').className).toBe('icon solid fa-envelope');
    });

    it('lets nothing but class names into the attribute', () => {
        // These land in a class attribute, so what matters is that nothing can
        // close it and start another — quotes, equals, parentheses. A word
        // like "onloadalert1" surviving as a class name is inert.
        document.body.innerHTML =
            '<span class="icon fa-twitter" data-edit-icon="setting:auto:i" data-edit-icon-current="fa-twitter"></span>';

        applyContent(document, { 'auto:i': 'fa-x" onload="alert(1)' });

        const el = document.querySelector('span');

        expect(el.className).toMatch(/^[A-Za-z0-9_\- ]*$/);
        expect(el.getAttribute('onload')).toBeNull();
        expect(el.outerHTML).not.toContain('onload=');
    });

    it('leaves an icon alone when there is nothing to swap from', () => {
        document.body.innerHTML = '<span class="icon" data-edit-icon="setting:auto:i"></span>';

        applyContent(document, { 'auto:i': 'fa-twitter' });

        expect(document.querySelector('span').className).toBe('icon');
    });

    it('points a background at a new picture', () => {
        document.body.innerHTML = '<section data-edit-bg="setting:auto:b" style="color:red"></section>';

        applyContent(document, { 'auto:b': '/new.jpg' });

        const style = document.querySelector('section').getAttribute('style');
        expect(style).toContain("background-image:url('/new.jpg')");
        expect(style).toContain('color:red');
    });

    it('replaces an old background rather than stacking one on it', () => {
        document.body.innerHTML =
            '<section data-edit-bg="setting:auto:b" style="background-image:url(\'/old.jpg\');color:red"></section>';

        applyContent(document, { 'auto:b': '/new.jpg' });

        const style = document.querySelector('section').getAttribute('style');
        expect(style).toContain('/new.jpg');
        expect(style).not.toContain('/old.jpg');
    });

    it('updates the attributes a lazy-loading theme reads', () => {
        // A theme that reads one of these on load would otherwise put the old
        // picture back over ours.
        document.body.innerHTML = '<section data-edit-bg="setting:auto:b" data-background="/old.jpg"></section>';

        applyContent(document, { 'auto:b': '/new.jpg' });

        expect(document.querySelector('section').getAttribute('data-background')).toBe('/new.jpg');
    });
})

describe('putting a list in the order somebody chose', () => {
    const list = () => {
        document.body.innerHTML =
            '<ul data-edit-list="auto:l">' +
            '<li data-edit-item="i0">Twitter</li>' +
            '<li data-edit-item="i1">Facebook</li>' +
            '<li data-edit-item="i2">Instagram</li>' +
            '</ul>';
        return document;
    };

    const order = (doc) => [...doc.querySelector('ul').children].map((c) => c.textContent);

    it('reorders the items', () => {
        const doc = list();

        applyContent(doc, { 'auto:l': JSON.stringify(['i2', 'i0', 'i1']) });

        expect(order(doc)).toEqual(['Instagram', 'Twitter', 'Facebook']);
    });

    it('leaves a list alone when nothing was published for it', () => {
        const doc = list();

        applyContent(doc, {});

        expect(order(doc)).toEqual(['Twitter', 'Facebook', 'Instagram']);
    });

    it('drops an item that was removed in the editor', () => {
        const doc = list();

        applyContent(doc, { 'auto:l': JSON.stringify(['i0', 'i2']) });

        expect(order(doc)).toEqual(['Twitter', 'Instagram']);
    });

    it('copies the first item for one that was added', () => {
        // The page's markup only ever had the originals, so an item added in
        // the editor has to come from somewhere.
        const doc = list();

        applyContent(doc, { 'auto:l': JSON.stringify(['i0', 'i1', 'i2', 'i3']) });

        expect(order(doc)).toHaveLength(4);
        expect(doc.querySelector('[data-edit-item="i3"]')).not.toBeNull();
    });

    it('ignores an order that is not a list of items', () => {
        const doc = list();

        applyContent(doc, { 'auto:l': 'not json at all' });

        expect(order(doc)).toEqual(['Twitter', 'Facebook', 'Instagram']);
    });

    it('orders before filling in, so moved items keep their own words', () => {
        document.body.innerHTML =
            '<ul data-edit-list="auto:l">' +
            '<li data-edit-item="i0" data-edit="setting:auto:a">One</li>' +
            '<li data-edit-item="i1" data-edit="setting:auto:b">Two</li>' +
            '</ul>';

        applyContent(document, {
            'auto:l': JSON.stringify(['i1', 'i0']),
            'auto:a': 'First, moved second',
            'auto:b': 'Second, moved first',
        });

        expect(order(document)).toEqual(['Second, moved first', 'First, moved second']);
    });
})

describe('what editing mode does to the page it is a guest on', () => {
    // The marker means two things. A hand-written host lays a panel over a
    // picture and marks the panel; a scanned page has no panel, so the marker
    // lands on the <img>. One rule served both, and whichever way it was
    // written, one of the two broke.
    const hidingSelectorsIn = (css) => css
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('}')
        .filter((block) => /opacity:\s*0\s*[;}]?/.test(block))
        .flatMap((block) => block.split('{')[0].split(',').map((s) => s.trim()))
        .filter(Boolean);

    const hides = (css, html) => {
        document.body.className = 'editing';
        document.body.innerHTML = html;
        const target = document.body.firstElementChild;

        return hidingSelectorsIn(css).some((selector) => {
            try {
                return target.matches(selector.replace(/^body\.editing\s+/, ''));
            } catch {
                return false;
            }
        });
    };

    it('never hides a picture that is the picture', async () => {
        const { PAGE_CSS } = await import('../../resources/js/chrome.js');

        expect(hides(PAGE_CSS, '<img data-edit-img="setting:auto:p" src="/a.jpg">')).toBe(false);
    });

    it('still hides a panel laid over a picture until it is wanted', async () => {
        // The host keeps it hidden and the editor reveals it on hover. Showing
        // it always would leave "Replace image" sitting on the picture.
        const { PAGE_CSS } = await import('../../resources/js/chrome.js');

        expect(hides(PAGE_CSS, '<div data-edit-img="gallery:1">Replace image</div>')).toBe(true);
    });

    it('never hides a section because of its background', async () => {
        // The element carrying a background IS the section. Hiding it would
        // take the section's contents with it.
        const { PAGE_CSS } = await import('../../resources/js/chrome.js');

        expect(hides(PAGE_CSS, '<section data-edit-bg="setting:auto:b">Words</section>')).toBe(false);
    });
});

describe('a theme that puts its own words back', () => {
    const settle = () => new Promise((r) => setTimeout(r, 200));

    // An earlier case in this file leaves the page in editing mode, and the
    // defence deliberately does nothing while somebody is editing — so
    // without this these would all pass for the wrong reason.
    beforeEach(() => document.body.classList.remove('editing'));

    it('puts the client\'s headline back when a typing effect overwrites it', async () => {
        // The commonest reason a saved edit does not stick on a bought theme:
        // the client's sentence appears, then a script rewrites it a second
        // later and the page settles on the words they thought they changed.
        const doc = page('<h1 data-edit="setting:auto:hero">Theme headline</h1>');
        const settings = { 'auto:hero': 'Their headline' };

        applyContent(doc, settings);
        defendContent(doc);
        expect(doc.querySelector('h1').textContent).toBe('Their headline');

        // The theme's own script, a moment later.
        doc.querySelector('h1').textContent = 'Theme headline';
        await settle();

        expect(doc.querySelector('h1').textContent).toBe('Their headline');
    });

    it('leaves a price to the shop that prints it', async () => {
        // A product page follows the size chosen: the shop reprints its price, and putting the
        // first size's price back showed £24 beside a bag charging £38.
        const doc = page('<p data-kit-price data-edit="setting:auto:price">£24</p><h1 data-edit="setting:auto:title">Wax</h1>');
        applyContent(doc, { 'auto:price': '£24', 'auto:title': 'Wax' });
        defendContent(doc);

        doc.querySelector('p').textContent = '£38';
        doc.querySelector('h1').textContent = 'Theme';
        await settle();

        expect(doc.querySelector('p').textContent).toBe('£38');
        expect(doc.querySelector('h1').textContent).toBe('Wax');
    });

    it('puts the client\'s picture back when a slider swaps the source', async () => {
        const doc = page('<img data-edit-img="setting:auto:pic" src="/theme.jpg">');
        const settings = { 'auto:pic': '/theirs.jpg' };

        applyContent(doc, settings);
        defendContent(doc);

        doc.querySelector('img').setAttribute('src', '/theme.jpg');
        await settle();

        expect(doc.querySelector('img').getAttribute('src')).toBe('/theirs.jpg');
    });

    it('stops rather than fighting a page forever', async () => {
        // A slider rewriting its caption on every rotation would otherwise be
        // fought for as long as the page is open, at a cost every visitor
        // pays. Said out loud, because "we gave up" is a thing somebody needs
        // to be able to find out.
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const doc = page('<h1 data-edit="setting:auto:hero">Theme</h1>');
        const settings = { 'auto:hero': 'Theirs' };

        applyContent(doc, settings);
        defendContent(doc, { limit: 3, debounce: 5 });

        for (let i = 0; i < 8; i++) {
            doc.querySelector('h1').textContent = 'Theme';
            await new Promise((r) => setTimeout(r, 30));
        }

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('left alone'));
        expect(warn.mock.calls[0][0]).toContain('put back 3 times');
        warn.mockRestore();
    });

    it('never writes over a sentence somebody is typing', async () => {
        // The value being defended is the published one; the value in the page
        // is the one they are writing. Putting the published one back over
        // their own sentence would be far worse than the problem this solves.
        const doc = page('<h1 data-edit="setting:auto:hero">Theme</h1>');
        const settings = { 'auto:hero': 'Published words' };

        applyContent(doc, settings);
        defendContent(doc, { debounce: 5 });
        doc.body.classList.add('editing');

        doc.querySelector('h1').textContent = 'What they are typing now';
        await settle();

        expect(doc.querySelector('h1').textContent).toBe('What they are typing now');
        doc.body.classList.remove('editing');
    });

    it('does not mistake its own repair for the theme writing again', async () => {
        // Without this the first repair triggers the next, and the page spends
        // its life applying content to itself — reaching the cap and giving up
        // on a page that only ever rewrote itself once.
        //
        // Measured by the cap, because that is the observable consequence: one
        // foreign rewrite with a cap of three must never exhaust it.
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const doc = page('<h1 data-edit="setting:auto:hero">Theme</h1>');
        const settings = { 'auto:hero': 'Theirs' };

        applyContent(doc, settings);
        defendContent(doc, { limit: 3, debounce: 5 });

        doc.querySelector('h1').textContent = 'Theme';
        await new Promise((r) => setTimeout(r, 400));

        expect(doc.querySelector('h1').textContent).toBe('Theirs');
        expect(warn, 'one rewrite used up the whole repair budget').not.toHaveBeenCalled();

        // And it is still watching, because it never spent its budget.
        doc.querySelector('h1').textContent = 'Theme';
        await settle();
        expect(doc.querySelector('h1').textContent).toBe('Theirs');

        warn.mockRestore();
    });

    it('ignores the classes and styles a theme changes all day', async () => {
        // Scroll reveals and animations rewrite those constantly. Treating it
        // as damage would mean repairing the page all the way down a scroll.
        const doc = page('<h1 data-edit="setting:auto:hero">Theme</h1>');
        const settings = { 'auto:hero': 'Theirs' };

        applyContent(doc, settings);
        const observer = defendContent(doc, { limit: 2, debounce: 5 });

        for (let i = 0; i < 6; i++) {
            doc.querySelector('h1').classList.toggle('revealed');
            doc.querySelector('h1').style.opacity = String(i / 6);
            await new Promise((r) => setTimeout(r, 20));
        }

        // Still watching: none of that counted as damage.
        doc.querySelector('h1').textContent = 'Theme';
        await settle();

        expect(doc.querySelector('h1').textContent).toBe('Theirs');
        observer?.disconnect();
    });

    it('does nothing at all on a page with no content of its own', () => {
        expect(defendContent(page('<h1>Nothing tagged</h1>'))).toBeNull();
    });
});

describe('defending a page the server already baked', () => {
    // WordPress never fetches content: the plugin sends its page to the
    // service and serves back what it gets, with the client's words already
    // in it. There are no settings on that side at all — which is why the
    // guard remembers the page as delivered rather than what it applied.
    beforeEach(() => document.body.classList.remove('editing'));

    it('puts back words it was never told the value of', async () => {
        const doc = page('<h1 data-edit="setting:auto:hero">Words the server baked in</h1>');

        defendContent(doc, { debounce: 5 });

        doc.querySelector('h1').textContent = 'The theme had other ideas';
        await new Promise((r) => setTimeout(r, 200));

        expect(doc.querySelector('h1').textContent).toBe('Words the server baked in');
    });

    it('clears a responsive source list when it puts a picture back', async () => {
        // srcset outranks src, so a picture restored without clearing it snaps
        // straight back to the theme's — the repair would run and change
        // nothing visible, which is the worst of both.
        const doc = page('<img data-edit-img="setting:auto:pic" src="/theirs.jpg">');

        defendContent(doc, { debounce: 5 });

        const img = doc.querySelector('img');
        img.setAttribute('src', '/theme.jpg');
        img.setAttribute('srcset', '/theme-800.jpg 800w, /theme-1600.jpg 1600w');
        await new Promise((r) => setTimeout(r, 200));

        expect(img.getAttribute('src')).toBe('/theirs.jpg');
        expect(img.hasAttribute('srcset')).toBe(false);
    });

    it('keeps the markup inside a sentence it repairs', async () => {
        // A paragraph's own words are editable and the tag inside it is not,
        // so putting the words back must not take the tag with them.
        const doc = page('<p data-edit="setting:auto:p">Use <code>wp-config.php</code> here.</p>');

        defendContent(doc, { debounce: 5 });

        doc.querySelector('p').childNodes[0].nodeValue = 'Theme text ';
        await new Promise((r) => setTimeout(r, 200));

        expect(doc.querySelector('p code')).not.toBeNull();
        expect(doc.querySelector('p code').textContent).toBe('wp-config.php');
    });
});

describe('the drawer must not show a picture that has been replaced', () => {
    /*
     * Reported from a real site: replace an image, see the new one on the
     * page, open the drawer again to write its description, and be shown the
     * picture you have just got rid of.
     *
     * `data-edit-preview` is written by the mapper from the element's source
     * at the moment the page was tagged, and nothing ever updated it. It reads
     * as a save that did not take, and the natural response is to replace the
     * picture again, and again.
     *
     * The attribute has a job - a lazily-loaded image's own `src` can be a
     * placeholder when somebody clicks - so it stays, and is kept in step.
     */
    it('moves the preview on when the picture changes', () => {
        document.body.innerHTML =
            '<img data-edit-img="setting:auto:abc" data-edit-preview="/theme/old.jpg" src="/theme/old.jpg">';

        applyContent(document, { 'auto:abc': 'https://images.example.com/new.jpg' });

        const img = document.querySelector('img');

        expect(img.getAttribute('src')).toBe('https://images.example.com/new.jpg');
        expect(img.dataset.editPreview).toBe('https://images.example.com/new.jpg');
    });

    it('clears it when the picture is removed, rather than leaving a ghost', () => {
        document.body.innerHTML =
            '<img data-edit-img="setting:auto:abc" data-edit-preview="/theme/old.jpg" src="/theme/old.jpg">';

        applyContent(document, { 'auto:abc': '' });

        expect(document.querySelector('img').dataset.editPreview).toBeUndefined();
    });

    it('leaves the tagged preview alone when nothing was stored for that picture', () => {
        // The ordinary case, and the reason the attribute exists: no edit, so
        // what the mapper captured is still the truth.
        document.body.innerHTML =
            '<img data-edit-img="setting:auto:abc" data-edit-preview="/theme/old.jpg" src="/theme/old.jpg">';

        applyContent(document, { 'auto:other': 'https://images.example.com/new.jpg' });

        expect(document.querySelector('img').dataset.editPreview).toBe('/theme/old.jpg');
    });
});
