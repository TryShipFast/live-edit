/**
 * Pieces of the editor that are pure enough to test on their own.
 *
 * Everything here was extracted after a bug shipped in it. The editor is one
 * long closure over the DOM, which is hard to get under test, and the faults
 * that reached a client were not in the DOM parts at all: a key parsed wrongly,
 * headers dropped, a response believed. Those are plain functions, so they live
 * here where a test can reach them.
 */

/**
 * Split a data-edit value into what it addresses.
 *
 * The value is "<kind>:<rest>", and rest may itself contain colons:
 * "setting:auto:1a2b3c" is an auto key called "auto:1a2b3c", not "auto".
 * Keeping only the first piece saved every edit on an auto-keyed theme against
 * a key named "auto", and the client's words went nowhere.
 */
export const parseEditKey = (value) => {
    const [kind, ...parts] = String(value ?? '').split(':');

    return { kind, key: parts.join(':'), parts };
};

/**
 * Build the options for a request to the editor's endpoints.
 *
 * The caller's options are spread FIRST so its headers cannot replace these
 * wholesale: a call that set Content-Type used to take the CSRF token and the
 * Accept header out with it. Without Accept, Laravel answers a validation
 * failure with a redirect to a page rather than a 422.
 */
/**
 * How long a save is allowed to hang before it is called a failure.
 *
 * fetch waits forever by default, and forever is not a state a person can act
 * on. Seen on a live site: the button said "Saving…" and went on saying it,
 * with the drawer open and the work still in it. Nothing had failed, so no
 * message was shown; nothing had succeeded either. The only way out was a
 * reload, which is the one action guaranteed to lose the change.
 *
 * Long enough to cover a slow connection carrying a photograph, short enough
 * that somebody is not left looking at a lie.
 */
export const WAITS_AT_MOST = 30000;

export const givesUpAfter = (ms = WAITS_AT_MOST) => {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        return AbortSignal.timeout(ms);
    }

    // Safari before 16 and Firefox before 100. Older still has no AbortController
    // at all, and a request with no timeout is what we had before this.
    if (typeof AbortController === 'undefined') {
        return undefined;
    }

    const controller = new AbortController();
    setTimeout(() => controller.abort(), ms);

    return controller.signal;
};

/** Whether a thrown error is this timeout rather than something the server said. */
export const ranOutOfTime = (error) =>
    error?.name === 'TimeoutError' || error?.name === 'AbortError';

export const requestInit = (csrf, options = {}) => ({
    ...options,
    headers: {
        'X-CSRF-TOKEN': csrf,
        Accept: 'application/json',
        ...(options.headers ?? {}),
    },
});

/**
 * Whether a response is the JSON the endpoints promise.
 *
 * A redirect followed to a page still arrives as 200. Believing that is worse
 * than failing outright: the editor says "Saved", reloads, and the words are
 * gone.
 */
export const isJsonResponse = (response) =>
    (response?.headers?.get?.('content-type') ?? '').includes('json');

const ICON_NAME =
    /\.((?:fa|fas|far|fab|fal|fad|bi|ti|icon|flaticon|glyphicon|ion|mdi)-[a-z0-9][a-z0-9-]*)::?before/gi;

/**
 * The icon names a stylesheet defines glyphs for, with the glyph itself.
 *
 * Only rules that actually set a `content` count: a name class with no glyph
 * behind it is a layout helper, and offering it would hand the client an empty
 * square.
 */
export const iconNamesIn = (css) => {
    const found = [];

    for (const block of String(css ?? '').split('}')) {
        const brace = block.indexOf('{');
        if (brace === -1) continue;

        const declared = block.slice(brace + 1).match(/content\s*:\s*(["'])(.*?)\1/);
        if (!declared) continue;

        // A codepoint may arrive escaped ("\f3a5") or already decoded,
        // depending on whether it was parsed or fetched as text.
        const escaped = declared[2].match(/^\\([0-9a-f]{1,6})\s*$/i);
        const glyph = escaped ? String.fromCodePoint(parseInt(escaped[1], 16)) : declared[2];
        if ([...glyph].length !== 1) continue;

        for (const match of block.slice(0, brace).matchAll(ICON_NAME)) {
            found.push({ name: match[1], glyph });
        }
    }

    return found;
};

/**
 * The class list that puts an icon name on an element using another variant's
 * face: the element's own face classes give way to theirs, and everything the
 * theme used for decoration stays.
 *
 * Which classes choose the face is decided by the caller, because answering
 * that needs a browser; arranging them is just a list operation.
 */
export const classListWith = (classes, name, replacing, ownFaceClasses, otherFaceClasses) => {
    const kept = classes.filter((cls) => cls !== replacing && !ownFaceClasses.includes(cls));

    otherFaceClasses.forEach((cls) => kept.includes(cls) || kept.push(cls));
    kept.push(name);

    return kept.join(' ');
};

/**
 * What the panel shows for a piece of editable text.
 *
 * Three sources, in order. A recorded value wins: a counter's words are a
 * placeholder ("00") that the theme's script replaces, so the markup cannot be
 * asked. Otherwise the element's own words, which is what keeps replacing them
 * from swallowing a nested link or button. And if it has none of its own — a
 * button written as "<a data-edit><span>Request a Quote</span></a>" — the words
 * it wraps, because there is nothing else in there to swallow.
 */
export const displayedValue = ({ editValue, ownText, fullText }) => {
    if ((editValue ?? '') !== '') return editValue;
    if ((ownText ?? '').trim() !== '') return ownText;

    return fullText ?? '';
};

/**
 * The words an element contributes itself, ignoring its children.
 *
 * Joined with nothing, not with a space. A sentence broken by a bold phrase
 * is two runs of text, and putting a space between them added one the page
 * never had — visible as a gap before the comma in "the , not for a
 * photograph". It also meant the string the editor showed was not quite the
 * string the page held, so writing it back could not be exact.
 */
/*
 * An element's OWN words: its direct text, never a descendant's.
 *
 * Reading through to a single child was tried on 2026-09-29, to reach a
 * heading whose text sits inside a router link - which is how every React app
 * writes a card title, and the one shape the list work still cannot tag.
 *
 * It cannot be done from the DOM alone, and the case that proves it is
 * ordinary: a client who CLEARS a sentence leaves `<p><strong>the
 * phrase</strong></p>`, which is structurally identical to a wrapper whose
 * words live in its child. Reading through makes the cleared words reappear,
 * so the editor shows text the page no longer has and the next save writes it
 * back. A test caught it immediately.
 *
 * Both shapes have one element child and whitespace-only text of their own.
 * Nothing in the markup tells them apart, so any fix has to be told rather
 * than deduced - which means an attribute written by whatever tagged the
 * element, and both halves landing together.
 *
 * Worth knowing: the applier DOES write through this shape, recursing into a
 * single childless element. So reading and writing disagree for a pure
 * wrapper. That is narrow and long-standing, and it is not worth trading a
 * correct clear for.
 */
export const ownTextOf = (element) => {
    if (element.hasAttribute('data-code')) return element.textContent;

    return element.children.length
        ? [...element.childNodes]
            .filter((node) => node.nodeType === 3)
            .map((node) => node.textContent)
            .join('')
        : element.textContent;
};

/**
 * One ordered list of icons from the faces a theme uses.
 *
 * Groups are given in preference order, the element's own face first, so a name
 * it can already draw needs no change of classes. The result is ordered by
 * name, not by face: collected face by face it came out in blocks — every
 * regular icon, then every solid one, then the brands — so a screenful was a
 * wall of one style and the last face never appeared at all.
 */
export const orderedIcons = (groups) => {
    const seen = new Set();
    const merged = [];

    for (const group of groups) {
        for (const icon of group.icons) {
            if (seen.has(icon.name)) continue;
            seen.add(icon.name);
            merged.push({ ...icon, face: group.face, variant: group.variant });
        }
    }

    return merged.sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Which style controls an element asks for.
 *
 * "data-style-props" narrows the set; leaving it off used to mean none at all,
 * so a section tagged as styleable opened a panel with nothing in it. An author
 * who tagged the element meant it to be styleable, so the absence of a
 * narrowing means everything the site offers.
 */
export const declaredStyleProps = (attribute, configured) => {
    const offered = Object.keys(configured ?? {});
    const declared = String(attribute ?? '')
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean);

    if (declared.length === 0) {
        return offered;
    }

    // Nothing known about what the site supports. That is not the same as
    // "it supports none of these", and treating it that way emptied the panel
    // on every site that does not publish its vocabulary — no controls at all,
    // which is a worse answer than a control that might not apply.
    if (offered.length === 0) {
        return declared;
    }

    // Narrowed to what the site actually supports. An element can name a prop
    // the site does not offer — markup outlives a config, and a theme marks up
    // everything it might ever allow — and the panel drew a control for it
    // anyway. The server drops a prop it does not recognise, so that control
    // did nothing at all: the client picked a background image, saved, was
    // told it saved, and nothing changed, with no way to tell why. Better not
    // to offer it.
    return declared.filter((name) => offered.includes(name));
};

/**
 * Where a save should go when the editor is not running inside the site.
 *
 * On a Laravel page the overlay posts to same-origin routes and the session
 * cookie carries who you are. A React or WordPress page has neither: it is a
 * different origin and there is no session, so the same action becomes a call
 * to the content API with a bearer key.
 *
 * Only the endpoints the API actually has are mapped. An unmapped one throws
 * by name rather than quietly posting to a URL that does not exist and
 * reporting success.
 */
export const apiRequestFor = (url, options = {}, api) => {
    const base = String(api?.base ?? '').replace(/\/$/, '');

    // A search carries its terms in the address, so the name of the route and
    // the address asked for are not the same string. Looked up by path and
    // handed back with the query still attached: matching the whole thing
    // meant every search missed the map and was reported as an endpoint the
    // API does not have.
    const [path, query] = String(url).split('?');

    const routes = {
        '/live-edit/setting': `${base}/${api?.site}/content`,
        '/live-edit/style': `${base}/${api?.site}/styles`,
        '/live-edit/publish': `${base}/${api?.site}/publish`,
        '/live-edit/image': `${base}/${api?.site}/media`,
        '/live-edit/upload': `${base}/${api?.site}/media`,
        // the website's uploads, to use one again, and one no page uses deleted (TheSitesUploads)
        '/live-edit/uploads': `${base}/${api?.site}/media`,
        '/live-edit/uploads/forget': `${base}/${api?.site}/media/forget`,
        // a product's video, up to 5 MB (product-form.js)
        '/live-edit/upload-video': `${base}/${api?.site}/media/video`,
        '/live-edit/changes': `${base}/${api?.site}/changes`,
        '/live-edit/versions': `${base}/${api?.site}/versions`,
        '/live-edit/content': `${base}/${api?.site}/content`,
        '/live-edit/translations': `${base}/${api?.site}/translations`,
        '/live-edit/credits': `${base}/${api?.site}/credits`,
        '/live-edit/assist': `${base}/${api?.site}/assist`,
        '/live-edit/photos': `${base}/${api?.site}/photos`,
        '/live-edit/photos/used': `${base}/${api?.site}/photos/used`,
        '/live-edit/imagine': `${base}/${api?.site}/imagine`,
        // a product photo put on plain white (Remove background); read back as /live-edit/imagine/{id}
        '/live-edit/clean-photo': `${base}/${api?.site}/clean-photo`,
        // A video from YouTube or Vimeo: its title and cover, read from its link (embeds.js).
        '/live-edit/video': `${base}/${api?.site}/video`,
        // Ask AI, the chat beside the page (chat.js): a message, and undoing what an answer changed.
        '/live-edit/assistant/chat': `${base}/${api?.site}/assistant/chat`,
        '/live-edit/assistant/voice': `${base}/${api?.site}/assistant/voice`,
        '/live-edit/assistant/chat/undo': `${base}/${api?.site}/assistant/chat/undo`,
        // The shop's stock, beside its sale (sale.js): the host's, never a draft.
        '/live-edit/stock': `${base}/${api?.site}/stock`,
        // Team editing: one person per section (team.js).
        '/live-edit/team': `${base}/${api?.site}/team`,
        '/live-edit/team/claim': `${base}/${api?.site}/team/claim`,
        '/live-edit/team/heartbeat': `${base}/${api?.site}/team/heartbeat`,
        '/live-edit/team/release': `${base}/${api?.site}/team/release`,
        '/live-edit/team/take-over': `${base}/${api?.site}/team/take-over`,
        '/live-edit/team/discard-left': `${base}/${api?.site}/team/discard-left`,
        '/live-edit/team/discard': `${base}/${api?.site}/team/discard`,
    };

    /*
     * A route the host has claimed for itself.
     *
     * Publishing was the first: it decides what the public sees, so the
     * content API asks for a secret key, which a browser must never hold. A
     * host with its own idea of who may publish — WordPress knows, from its
     * own users — points it at one of its own routes and publishes from its
     * server, where the secret already lives.
     *
     * The same door is how a host takes ownership of its content. WordPress
     * keeps its customers' words in their own database, so it claims the
     * routes that read and write them, and the content API never sees them.
     * Anything it does not claim still goes to the service: the licence, the
     * sign-in, the AI, the stock photos. Those are services, not the
     * customer's content.
     *
     * Same origin, so the host's own session says who this is.
     */
    const generationMatch = path.match(/^\/live-edit\/imagine\/([0-9a-f-]{36})$/i);
    const mediaOperation = path.match(/^\/live-edit\/media\/([0-9a-f-]{36})$/i);
    const undoMatch = path.match(/^\/live-edit\/versions\/(\d+)\/undo$/);
    // the answer to an Ask AI message, collected once the host's queue has it
    const chatAnswer = path.match(/^\/live-edit\/assistant\/chat\/([0-9a-f-]{36})$/i);
    const claimed = api?.routes?.[path] ?? (path === '/live-edit/publish' ? api?.publishUrl : null);

    if (claimed) {
        return {
            url: query ? `${claimed}?${query}` : claimed,
            init: {
                ...options,
                headers: { ...(options.headers ?? {}), ...(api.routeHeaders ?? api.publishHeaders ?? {}), Accept: 'application/json' },
                credentials: 'same-origin',
            },
        };
    }

    const target = routes[path]
        ?? (generationMatch ? `${base}/${api?.site}/imagine/${generationMatch[1]}` : null)
        ?? (mediaOperation ? `${base}/${api?.site}/media/${mediaOperation[1]}` : null)
        ?? (undoMatch ? `${base}/${api?.site}/versions/${undoMatch[1]}/undo` : null)
        ?? (chatAnswer ? `${base}/${api?.site}/assistant/chat/${chatAnswer[1]}` : null);

    if (!base || !api?.site || !api?.token) {
        throw new Error('The content API is not configured on this page.');
    }

    if (!target) {
        throw new Error(`Editing that is not available over the content API yet (${path}).`);
    }

    return {
        url: query ? `${target}?${query}` : target,
        init: {
            ...options,
            headers: {
                // Ours last, so a caller cannot drop the key and turn the save
                // into an anonymous request.
                ...(options.headers ?? {}),
                Authorization: `Bearer ${api.token}`,
                Accept: 'application/json',
            },
            // An upload is FormData, and setting Content-Type by hand strips
            // the boundary the browser generated — the server then reads an
            // empty body and the picture silently never arrives.
        },
    };
};

/**
 * What an element says for one of its attributes, preferring the page over a
 * host's bookkeeping.
 *
 * A Blade host renders the stored value into a data attribute; nothing else
 * does, so reading only that opened every field empty on every other kind of
 * site — and an empty field is sent on save, which quietly wiped whatever was
 * there. The attribute itself is what the picture actually says, including the
 * empty string, which for alt is a real answer rather than a missing one.
 */
export const attributeOf = (element, attribute, datasetKey) => {
    if (element.hasAttribute(attribute)) {
        return element.getAttribute(attribute);
    }

    return element.dataset?.[datasetKey] ?? '';
};

/**
 * Whether a stored value is a picture rather than something to read.
 *
 * The list of pending changes renders every value as text, which for a picture
 * is a hundred-character address truncated to seventy. A customer asked how to
 * undo replacing a picture and the honest answer was that the row was there,
 * it just could not be recognised - two unreadable URLs, one struck through.
 *
 * Asked of the value rather than guessed from the key, because keys are
 * `auto:4d90041f39e2` and say nothing. The page is the better authority when
 * the element is on it and the caller checks that first; this is for a change
 * made on a page somebody has since navigated away from, where the value is
 * all that is left.
 *
 * Extensions are not enough on their own: stored pictures are served from a
 * media path with a generated name and often no extension at all, and a data
 * URI has neither. So three ways, any of which is good enough.
 */
export const looksLikeAPicture = (value) => {
    const said = String(value ?? '').trim();

    if (said === '') {
        return false;
    }

    if (/^data:image\//i.test(said)) {
        return true;
    }

    // A path this runtime itself stores pictures under.
    if (/\/live-edit\/(sites|media)\//i.test(said)) {
        return true;
    }

    // An ordinary picture address, ignoring any query string hung off it.
    return /\.(jpe?g|png|gif|webp|avif|svg)(\?|#|$)/i.test(said);
};

/**
 * Ask again, because the first answer was probably not the real one.
 *
 * A single failed request shows the theme's own words for that page view. To
 * anybody reading it that is indistinguishable from their work having been
 * lost — and the first thing a person does about lost work is type it again,
 * which is how one dropped connection turns into a client who no longer
 * believes the product keeps anything.
 *
 * Only what is worth asking again about. A 401 or a 403 is a wrong key and a
 * 404 is a wrong address: neither improves by being asked twice, and hammering
 * a rejected key is how a site gets itself throttled. A dropped connection, a
 * server error, a rate limit and a gateway timeout are all conditions that
 * pass.
 *
 * Short waits, because somebody is looking at the page while this happens. Two
 * retries at a fifth and half a second cost less than a second in the worst
 * case and cover the overwhelming majority of blips.
 */
export const worthAskingAgain = (error, status) => {
    if (status === undefined || status === null) {
        // No status at all is a connection that never arrived.
        return true;
    }

    return status === 408 || status === 425 || status === 429 || status >= 500;
};

export const retrying = async (attempt, { tries = 3, waits = [200, 500], sleep = null } = {}) => {
    const wait = sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    let last = null;

    for (let i = 0; i < tries; i++) {
        try {
            return await attempt();
        } catch (error) {
            last = error;

            const isLast = i === tries - 1;

            if (isLast || !worthAskingAgain(error, error.status)) {
                throw error;
            }

            await wait(waits[Math.min(i, waits.length - 1)]);
        }
    }

    throw last;
};

/**
 * The picture an element is showing as its background, or was.
 *
 * Three sources, in the order they deserve to be believed.
 *
 * An author's own attribute first - data-background and its spellings are a
 * builder saying outright what the picture is, and it does not go stale.
 *
 * Then what the browser is drawing now, which is the only way to see a
 * background that lives in a stylesheet.
 *
 * Then what we wrote down when we last looked. That last one is the fix: a
 * builder applies a background when a section arrives and takes it away again
 * when it leaves, so asking the computed style later is not the same question
 * as asking it then. The panel asked late, got "none", and told somebody "No
 * image set" about a section they could plainly see had a picture - reported
 * exactly that way, as discovering the background and never showing it.
 *
 * A data: URI is not a picture anybody replaces, and it is megabytes of markup
 * if it is sent anywhere, so it is not offered as one.
 */
export const backgroundImageOf = (element, view = null) => {
    if (!element) {
        return '';
    }

    const declared = element.dataset?.background
        || element.dataset?.bg
        || element.dataset?.backgroundImage;

    if (declared) {
        return declared;
    }

    const styles = view ?? element.ownerDocument?.defaultView ?? (typeof window === 'undefined' ? null : window);
    const computed = styles?.getComputedStyle ? (styles.getComputedStyle(element).backgroundImage || '') : '';
    const match = computed.match(/url\((['"]?)(.*?)\1\)/);

    if (match && !match[2].startsWith('data:')) {
        return match[2];
    }

    const recorded = element.dataset?.kbBg || '';

    return recorded.startsWith('data:') ? '' : recorded;
};

/**
 * The words as the panel should show them, without merging across a gap.
 *
 * Theme markup is full of tabs and newlines, so what the panel shows has
 * always been collapsed to single spaces. That is right inside a run of text
 * and wrong across the boundary between two, because the gap between runs is
 * where an inline element sits - and collapsing it loses the space that keeps
 * the words apart from it.
 *
 * Measured on a live hero, written the way React writes one:
 *
 *   text    "Get Your Music"
 *   comment " "
 *   text    " "                  <- the {" "} separator
 *   span    Heard
 *   text    " "                  <- the {" "} separator
 *   comment " "
 *   text    "by the People Who Matter"
 *
 * Four runs, and the panel showed their join with one space in the middle
 * instead of two. So the applier compared that against the page, correctly
 * concluded a space had been deleted, and deleted it - from the separator run.
 * The hero then read "Get Your Music Heardby the People Who Matter" the moment
 * anybody typed a character.
 *
 * Collapsed run by run instead, which leaves the gaps exactly as they were and
 * still tidies the tabs a theme leaves inside a sentence.
 */
export const shownWords = (element, raw) => {
    if (element?.hasAttribute('data-code')) return String(raw ?? '');

    const runs = [...(element?.childNodes ?? [])].filter((node) => node.nodeType === 3);

    if (runs.length < 2) {
        return String(raw ?? '').replace(/\s+/g, ' ').trim();
    }

    return runs.map((node) => (node.nodeValue ?? '').replace(/\s+/g, ' ')).join('').trim();
};

/** Which CSS property each style control puts back when it is cleared. */
export const PUTS_BACK = {
    background: 'background',
    textColor: 'color',
    fontSize: 'font-size',
    radius: 'border-radius',
    columnGap: 'column-gap',
    gap: 'gap',
    columnRatio: 'grid-template-columns',
    contentWidth: 'max-width',
    contentAlign: 'margin-left',
    pinColor: 'fill',
    backgroundImage: 'background-image',
    motion: '--le-motion',
    shownOn: 'display',
};

/**
 * Whether clearing this property should write a revert at all.
 *
 * A revert exists to take a property BACK to the design, and a property nobody
 * ever set is already there. Sent anyway it does the opposite of its name: the
 * rule is `revert-layer !important`, so it rolls the value back past the
 * site's own utility layer and throws that away too.
 *
 * Reported with steps, which is the only reason it was found: click the hero
 * text, add a full stop in the drawer, watch the hero. Every keystroke re-runs
 * the preview, TEXT COLOUR sits on "use default" and is therefore empty, and
 * so every keystroke emitted
 *
 *     [data-style="s…"]{ color: revert-layer !important }
 *
 * which discarded Tailwind's text-white and left the heading near-black on a
 * dark hero. Unreadable, on the element being edited, while the words
 * underneath were perfectly safe and no save was ever involved.
 *
 * Undo what was set; leave everything else alone.
 */
export const worthReverting = (prop, value, stored = {}) => {
    if (value) {
        return false;
    }

    // Hidden is ours either way: it is drawn only while editing, so there is
    // no host styling underneath it to protect.
    if (prop === 'hidden') {
        return true;
    }

    return Boolean(stored[prop]);
};

/**
 * The words in this element that are edited somewhere else, named.
 *
 * A heading whose middle is a coloured span opens with that span's words cut
 * out of the box - "Get Your Music  by the People Who Matter", gap and all,
 * measured on a live hero. The panel said only that "some words" were edited
 * separately, which does not tell anybody which, or where they went.
 *
 * So somebody does the obvious thing and types the missing word back, and the
 * page then reads "Get Your Music Heard Heard by the People Who Matter". The
 * save is not at fault: writing the box back leaves child elements alone,
 * exactly as intended, so the word the span already held is still there.
 *
 * Naming them removes the reason to retype anything. Long ones are shortened,
 * because this goes in a hint and a hint is not a place to reprint a sentence.
 */
/**
 * The styled parts of a heading that opens whole (live-edit.js editHeadline): "Hair you can wear on a
 * <em>Tuesday.</em>", where the heading and its styled word are each a part of their own. Every child holding
 * words must be such a part (`isPart`) with no words in further markup of its own (a flourish drawn beside them
 * is fine) and none is a link or a button. Anything else (the lines an animation wraps a heading in, a link inside it) is
 * not this shape: [].
 */
export const styledWordsIn = (outer, isPart) => {
    if (!outer || !isPart(outer)) return [];
    const holders = [...outer.children].filter((child) => child.textContent.trim() !== '');
    const wordsBelow = (node) => [...node.children].some((child) => child.textContent.trim() !== '');
    // a link or a button in the sentence is not a styled part: its panel says where it goes ("Prices are from.
    // <a>Booking policies</a>" lost its address when the sentence opened whole)
    const linkLike = (node) => node.matches('a[href], button') || node.hasAttribute('data-edit-href') || Boolean(node.querySelector('a[href], button'));
    if (!holders.length || !holders.every((child) => isPart(child) && !wordsBelow(child) && !linkLike(child))) return [];

    return holders;
};

/**
 * A website's own cookie or consent note, floating over the page (live-edit.js keepsConsentNotesInPlace): fixed in
 * place, not the header or a menu, a short note about cookies, consent, tracking or privacy with a button to answer
 * it, and not a full-screen wall. While editing it covered the page's corner and could not be closed, every press
 * being the editor's (first-time owner walk on Maren Salon, 4 Dec 2026).
 */
export const looksLikeAConsentNote = (node, { position, height, viewportHeight }) => {
    if (position !== 'fixed' || !node || node.closest('header, nav, [role="banner"], [role="navigation"], #live-edit-ui')) return false;
    const words = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!words || words.length > 600 || !/cookie|consent|tracking|privacy/i.test(words)) return false;
    if (!node.querySelector('button, [role="button"], input[type="button"], input[type="submit"], a')) return false;

    return height > 0 && height < viewportHeight * 0.6;
};

/**
 * The name over a box of a card's words when the design gives it none (live-edit.js editItemWords): the panel used to
 * quote the words themselves, “₦26,000” over a box holding ₦26,000 (first-time owner walk on Maren Salon, 4 Dec 2026).
 * A name the design gives, or one that is not a quote of the words, is kept.
 */
export const nameForWords = (name, words, node = null) => {
    if (!/^“[\s\S]*”$/.test(String(name ?? '').trim())) return name;
    const said = String(words ?? '').replace(/\s+/g, ' ').trim();
    if (/^(?:[\p{Sc}]\s?\d|\d[\d.,\s]*\s?[\p{Sc}])/u.test(said) || /^(?:NGN|USD|GBP|EUR|KES|GHS|ZAR)\s?\d/i.test(said)) return 'Price';
    if (/^\d+(?:[.,]\d+)?\s?(?:min|mins|minutes|hr|hrs|hour|hours|h|days?|weeks?)\b/i.test(said)) return 'Time';
    // a date written in parts, inside its <time> (a school calendar's "7", "Sep", "Mon" were three boxes called Words)
    const inADate = Boolean(node?.closest?.('time'));
    if (inADate && /^(?:[1-9]|[12]\d|3[01])$/.test(said)) return 'Day';
    if (inADate && /^(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?$/i.test(said)) return 'Month';
    if (inADate && /^(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)[a-z]*\.?$/i.test(said)) return 'Weekday';
    if (inADate) return 'Date';

    return 'Words';
};

/*
 * A date said again in another style: each box of a calendar card that says the old date (its "7", its "Sep", its
 * "Mon", its "Mon 7 Sep 2026") written for the new one, in the style it already has (owner, 6 Dec 2026: an owner moved a
 * date in four places; one picker now moves them all). Words that are not about this date are left as they are.
 */
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const partsOf = (iso) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    const day = new Date(Date.UTC(y, m - 1, d));

    return { y, m, d, w: day.getUTCDay() };
};
const sameCase = (was, word) => (was === was.toUpperCase() ? word.toUpperCase() : was === was.toLowerCase() ? word.toLowerCase() : word);

/** The day a date's own words say ("8 Sep Tue", "14 Mon Sep 2026"), the rest from `fallback` (YYYY-MM-DD); null if none. */
export const dateShownIn = (words, fallback) => {
    const base = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(fallback ?? ''));
    if (!base) return null;
    let [y, m, d] = [Number(base[1]), Number(base[2]), Number(base[3])];
    const said = String(words ?? '');
    const month = said.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/i);
    if (month) m = MONTHS_LONG.findIndex((name) => name.slice(0, 3).toLowerCase() === month[1].toLowerCase()) + 1;
    const year = said.match(/\b(\d{4})\b/);
    if (year) y = Number(year[1]);
    const day = said.match(/(?<!\d)([12]?\d|3[01])(?!\d)/);
    if (day) d = Number(day[1]);
    const real = new Date(Date.UTC(y, m - 1, d));

    return real.getUTCMonth() === m - 1 && real.getUTCDate() === d ? `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : null;
};

/** `text` with the date `from` (YYYY-MM-DD) said as `to`, in the words' own style; `alone`: the box is inside the date itself. */
export const withAnotherDate = (text, from, to, { alone = false } = {}) => {
    const a = partsOf(from);
    const b = partsOf(to);
    if (![a.y, a.m, a.d, b.y, b.m, b.d].every(Number.isFinite)) return text;
    const said = String(text ?? '');
    const longM = MONTHS_LONG[a.m - 1];
    const monthRe = new RegExp(`\\b(${longM}|${longM.slice(0, 3)}\\.?|${longM.slice(0, 4)}\\.?)(?![a-z])`, 'i');
    const longW = DAYS_LONG[a.w];
    const weekdayRe = new RegExp(`\\b(${longW}|${longW.slice(0, 3)}\\.?|${longW.slice(0, 4)}\\.?)(?![a-z])`, 'i');
    const hasMonth = monthRe.test(said);
    // only words about this date: inside the date itself, or naming its month (a sentence "Mon 7 Sep 2026")
    if (!alone && !hasMonth) return said;
    const newMonth = (was) => {
        const long = MONTHS_LONG[b.m - 1];
        const word = /^[a-z]+$/i.test(was) && was.length > 4 ? long : was.replace(/\.$/, '').length === 4 ? long.slice(0, 4) : long.slice(0, 3);
        return sameCase(was.replace(/\.$/, ''), word) + (was.endsWith('.') ? '.' : '');
    };
    const newWeekday = (was) => {
        const long = DAYS_LONG[b.w];
        const bare = was.replace(/\.$/, '');
        const word = bare.length > 4 ? long : bare.length === 4 ? long.slice(0, 4) : long.slice(0, 3);
        return sameCase(bare, word) + (was.endsWith('.') ? '.' : '');
    };
    let out = said.replace(monthRe, (was) => newMonth(was)).replace(weekdayRe, (was) => newWeekday(was));
    // the day: the box is the day ("7"), or the day beside its month ("7 Sep", "Sep 7")
    const dayNear = new RegExp(`(^|[^\\d])${a.d}(?=(?:st|nd|rd|th)?\\s+${newMonth(MONTHS_LONG[a.m - 1].slice(0, 3)).slice(0, 3)}|(?:st|nd|rd|th)?\\s+${MONTHS_LONG[b.m - 1].slice(0, 3)})|(${MONTHS_LONG[b.m - 1].slice(0, 3)}[a-z]*\\.?\\s+)${a.d}(?![\\d])`, 'i');
    if (alone && /^\s*\d{1,2}\s*$/.test(out) && Number(out) === a.d) out = out.replace(String(a.d), String(b.d));
    else out = out.replace(dayNear, (all, before = '', month = '') => (month ? `${month}${b.d}` : `${before}${b.d}`));
    if (a.y !== b.y) out = out.replace(new RegExp(`(^|[^\\d])${a.y}(?![\\d])`), `$1${b.y}`);

    return out;
};

export const wordsEditedElsewhere = (element, longest = 24) =>
    [...(element?.children ?? [])]
        .map((child) => (child.textContent ?? '').replace(/\s+/g, ' ').trim())
        .filter((words) => words !== '')
        .map((words) => (words.length > longest ? `${words.slice(0, longest - 1).trimEnd()}…` : words));

/**
 * Controls that reveal something rather than navigate somewhere.
 *
 * Editing swallows every click - it has to, or clicking a heading inside a
 * card would follow the card's link instead of opening the heading. The cost
 * is that whatever a control would have revealed can never be reached, so the
 * panel offers to run the control explicitly.
 *
 * This used to list only the ways a menu announces itself: aria-controls,
 * aria-expanded, data-toggle, role=button. A testimonial slider announces
 * nothing - it is a plain <button aria-label="Next testimonial"> - so no offer
 * was made, the click was eaten, and four of the five testimonials could not
 * be brought on screen at all, let alone edited. Reported as "it can't detect
 * testimonials on slides", and detection was never the problem.
 *
 * A plain button almost always acts on the page it is in. The exception is one
 * that submits a form, which does not reveal anything - it posts somebody's
 * half-filled sign-in and leaves.
 */
export const interactiveTarget = (element) => {
    const control = element?.closest?.(
        'a[href^="#"], [aria-controls], [aria-expanded], [data-toggle], [role="button"], [role="tab"], summary, button'
    ) ?? null;

    if (!control) {
        return null;
    }

    if (control.tagName === 'BUTTON' && control.form) {
        const kind = (control.getAttribute('type') || 'submit').toLowerCase();

        if (kind !== 'button') {
            return null;
        }
    }

    return control;
};

/**
 * What to call the button that runs a control.
 *
 * "Open this menu" over a carousel arrow is a small lie, and somebody who
 * cannot predict what a button does does not press it. The control already
 * says what it is, for the same reason a screen reader needs it to.
 */
export const nameOfControl = (control) => {
    const said = (
        control?.getAttribute?.('aria-label')
        || control?.getAttribute?.('title')
        || control?.textContent
        || ''
    ).replace(/\s+/g, ' ').trim();

    /*
     * Past this it is prose, not a label - a role=button on a whole card
     * carries the card. Quoting it back is worse than saying nothing.
     */
    if (said === '' || said.length > 80) {
        return '';
    }

    // An FAQ question is a sentence and still the best name this control has.
    // Shortened rather than discarded: "Run this control" over the one that
    // opens the answer somebody is looking for says less than three quarters
    // of the question does.
    return said.length > 32 ? `${said.slice(0, 31).trimEnd()}…` : said;
};

/**
 * Which style controls suit the thing that was clicked.
 *
 * A heading does not need padding and a corner radius; a section does not need
 * a font size. A panel offering every property to every element is a panel
 * nobody reads.
 */
export const stylePropsFor = (element, declared) => {
    const tag = element.tagName;
    let allowed;

    if (element.matches('.kit-layout__settings--container')) {
        allowed = ['contentWidth', 'contentAlign', 'paddingX', 'paddingY', 'marginX', 'marginY', 'background', 'radius', 'textColor', 'motion'];
    } else if (element.matches('.kit-layout__settings--columns')) {
        allowed = ['columnGap', 'columnRatio'];
        if (Number(element.closest('.kit-layout')?.querySelector('.kit-layout__columns')?.style.getPropertyValue('--kit-layout-count') || 0) !== 2) allowed = allowed.filter((name) => name !== 'columnRatio');
    } else if (element.matches('.kit-layout__settings')) {
        allowed = ['columnGap', 'columnRatio', 'contentWidth', 'contentAlign'];
        if (Number(element.parentElement?.querySelector('.kit-layout__columns')?.style.getPropertyValue('--kit-layout-count') || 0) !== 2) allowed = allowed.filter((name) => name !== 'columnRatio');
    } else if (tag === 'IMG') {
        allowed = ['contentWidth', 'contentAlign', 'marginX', 'marginY', 'radius', 'hidden', 'motion'];
    } else if (tag === 'A' || tag === 'BUTTON') {
        allowed = ['background', 'textColor', 'fontSize', 'fontWeight', 'paddingX', 'paddingY', 'marginX', 'marginY', 'radius', 'hidden', 'motion'];
    } else if (/^(H[1-6]|P|SPAN|LI|BLOCKQUOTE|FIGCAPTION|DT|DD|TD|TH|CAPTION|CITE|Q|LABEL|STRONG|EM)$/.test(tag)) {
        allowed = ['textColor', 'fontSize', 'fontWeight', 'lineHeight', 'textAlign', 'background', 'paddingX', 'paddingY', 'marginX', 'marginY', 'radius', 'hidden', 'motion'];
    } else {
        allowed = ['background', 'backgroundImage', 'paddingY', 'paddingX', 'radius', 'hidden', 'motion'];
        if (element.matches('.kit-layout__block')) allowed = ['background', 'textColor', 'fontSize', 'fontWeight', 'lineHeight', 'textAlign', 'paddingX', 'paddingY', 'marginX', 'marginY', 'radius', 'hidden', 'motion'];
        if (element.matches('.kit-layout__columns')) {
            allowed.push('columnGap');
            if (Number(element.style.getPropertyValue('--kit-layout-count') || 0) === 2) allowed.push('columnRatio');
        }
        if (element.matches('.kit-map__pin')) allowed.push('pinColor');
        /*
         * A section Ask AI built (the host's data-kit-built): its own Style is its background and text colour, the
         * space inside it, its content's width and how it comes in, as a layout's Container style offers them (owner,
         * 31 Dec 2026: "lets see how each section takes bg colors and others"; "tell it about the width container size").
         */
        if (element.matches('section[data-kit-built]')) allowed = ['background', 'textColor', 'paddingY', 'contentWidth', 'motion'];
        /*
         * The space between a list's cards (owner, 7 Dec 2026: "the right drawer has no way to reset those margin and
         * padding"; "make sure live edit plug-in can edit them 100%"): a grid of cards or a row of buttons whose design
         * spaces them declares "gap", and its "As designed" is that space.
         */
        if (element.hasAttribute('data-edit-list')) allowed.push('gap');
        if (element.matches('.kit-layout, .kit-layout__column')) allowed.push('marginX', 'marginY');
    }

    /*
     * Replace background, offered about a background that is there.
     *
     * Two faults, one control. On a section keyed for its background the panel
     * already carries a Background image editor of its own - preview, credit,
     * Remove - so this was a second "Replace background" button in the same
     * panel, and not the same button either: this one writes an !important
     * override that outranks whatever the editor above stores. Use them in
     * that order and the picture does not change, with nothing on screen
     * saying why.
     *
     * And on a group with no background at all it offered to replace nothing,
     * under the heading BACKGROUND IMAGE, above the words "No image set". A
     * panel that asks about things that do not exist is a panel somebody stops
     * reading.
     *
     * So: only where there is a picture to change, and only where nothing
     * better is already changing it.
     */
    const hasOne = backgroundImageOf(element) !== '';
    const ownEditor = element.hasAttribute?.('data-edit-bg') === true;

    if (!hasOne || ownEditor) {
        allowed = allowed.filter((name) => name !== 'backgroundImage');
    }

    const offered = declared.filter((name) => allowed.includes(name.trim()));
    /*
     * Which screens show it (owner, 31 Dec 2026: per-screen settings; Wix's "Hide on mobile"): offered wherever an
     * animation is, whatever the element declared, so every part a press can style can also be kept to computers or
     * to phones. A container's settings, its columns and a map's pin have no animation, so none.
     */
    if (offered.includes('motion') && !offered.includes('shownOn')) offered.push('shownOn');

    return offered;
};

/**
 * Words only a screen reader hears (", home" beside a logo, "(opens in a new tab)"): the usual
 * hiding classes, or drawn clipped to a pixel. While editing they stay hidden from the page, where a
 * stray ", home" under the logo read as a mistake on the website (CONVENTIONS.md, "Found on the way"),
 * and are offered in the panel of what they belong to instead.
 */
// a page's "Skip to content" too: shown only to a keyboard, and off-screen for everyone else, it could not be pressed
// (first-time owner walk on Maren Salon, 5 Dec 2026; every template has one). Offered in the header's panels.
export const SCREEN_READER_ONLY = '.visually-hidden, .visuallyhidden, .sr-only, .screen-reader-text, .screen-reader-only, .u-hidden-visually, .skip-link';

export const heardNotSeen = (element) => Boolean(element?.matches?.(SCREEN_READER_ONLY));
