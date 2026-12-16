/*
 * A page's lists brought up to date without reloading (owner, 16 Dec 2026: "nothing done on the drawer should reload for
 * better UX").
 *
 * Only a list the host draws from a collection's ticks (data-kit-ticked) is taken from the host's page: the host draws it
 * from the ticks, which the saved order cannot. Every other list is drawn in place from its saved order (content.js
 * applyOrder). 0.26.5 took every list from the host's page, and that page is the design before the owner's lists are
 * ordered: the categories they had deleted came back, a new category was hidden and the menu's search showed four
 * times (owner, 16 Dec 2026: "publish said it's added / but no where to be found"; "then old ones came back").
 */

const itemsOf = (list) => [...list.children].filter((child) => child.hasAttribute('data-edit-item'));
const idsOf = (list) => itemsOf(list).map((child) => child.getAttribute('data-edit-item')).join(' ');

/*
 * Every ticked list on `doc` whose items differ from the same list on `fresh` (the page as the host serves it now) takes
 * the host's items, where they stood. A list the design's own script fills (data-kit-computed) is left to it, and
 * nothing of the editor's own is touched. True when any was taken.
 */
export const takeTheHostsListsInto = (doc, fresh) => {
    const theirsByKey = new Map();
    for (const one of fresh.querySelectorAll('[data-edit-list][data-kit-ticked]')) {
        const key = one.getAttribute('data-edit-list');
        if (!theirsByKey.has(key)) theirsByKey.set(key, one);
    }
    let taken = false;
    for (const list of [...doc.querySelectorAll('[data-edit-list][data-kit-ticked]')]) {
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
