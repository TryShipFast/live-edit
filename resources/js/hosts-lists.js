/*
 * A page's lists brought up to date with the host's, without reloading (owner, 16 Dec 2026: "nothing done on the drawer
 * should reload for better UX").
 *
 * A category made in the Shop tab is drawn on the page from its saved order, empty. A dish then added to it had nothing
 * on the page to be drawn from, so it did not show until Publish, and the next dish added saved the category with
 * itself alone: the first dish was gone (owner, 16 Dec 2026: "when you create a category and add dish / the second one
 * takes the name if thefirst"; "then it doesn't show up until publidsh"). The host draws every list from the design,
 * with each card's own record and product, so its page is the one to take them from.
 */

const itemsOf = (list) => [...list.children].filter((child) => child.hasAttribute('data-edit-item'));
const idsOf = (list) => itemsOf(list).map((child) => child.getAttribute('data-edit-item')).join(' ');

/*
 * Every list on `doc` whose items differ from the same list on `fresh` (the page as the host serves it now) takes the
 * host's items, where they stood. Outermost first: a category taken brings its dishes with it. A list the design's own
 * script fills (data-kit-computed) is left to it, and nothing of the editor's own is touched. True when any was taken.
 */
export const takeTheHostsListsInto = (doc, fresh) => {
    const theirsByKey = new Map();
    for (const one of fresh.querySelectorAll('[data-edit-list]')) {
        const key = one.getAttribute('data-edit-list');
        if (!theirsByKey.has(key)) theirsByKey.set(key, one);
    }
    let taken = false;
    for (const list of [...doc.querySelectorAll('[data-edit-list]')]) {
        // inside a list taken a moment ago: already the host's
        if (!list.isConnected || list.closest('[data-kit-computed], [data-live-edit-ui]')) continue;
        const theirs = theirsByKey.get(list.getAttribute('data-edit-list'));
        if (!theirs || theirs.closest('[data-kit-computed]') || idsOf(list) === idsOf(theirs)) continue;
        const items = itemsOf(theirs).map((child) => doc.importNode(child, true));
        // where the items stood among what is not one (a kept collection's template, a list's own heading)
        const anchor = doc.createComment('le-items');
        list.insertBefore(anchor, itemsOf(list)[0] ?? null);
        for (const child of itemsOf(list)) child.remove();
        for (const item of items) list.insertBefore(item, anchor);
        anchor.remove();
        taken = true;
    }

    return taken;
};

/*
 * A list's ids to keep when one is added to it: those the page shows (`shown`), and any of the order this editor saved
 * last (`saved`) that the page has not drawn yet, each after the one it followed. Never one dropped because the page
 * had not caught up.
 */
export const keptWithTheSavedOrder = (shown, saved = []) => {
    const kept = [...shown];
    (saved ?? []).forEach((id, at) => {
        if (kept.includes(id)) return;
        const before = saved.slice(0, at).reverse().find((one) => kept.includes(one));
        kept.splice(before ? kept.indexOf(before) + 1 : 0, 0, id);
    });

    return kept;
};
