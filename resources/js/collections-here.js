/*
 * A shop's collections drawn on its page (data-kit-collection), as the Shop tab's Collections and Ask AI both read them
 * (shopCollectionsOnThePage, chat-page.js pageCollectionsOf): which of them the owner adds and deletes, and where each
 * shows, so + New collection asks "Show it on" when a page has more than one place (owner, 15 Dec 2026: "Ask when it is
 * made").
 *
 * A course is a page section of its own (data-kit-collection="course", alone in an item of the page's sections). A group
 * (data-kit-collection="group") is one the owner adds and deletes when it is itself an item of a list of groups (Ann's
 * Kitchen's extras: Sides, Swallow, Proteins, Drinks, and the owner's own); one drawn on its own is kept as drawn.
 */
export const collectionItemOf = (node) => {
    const kind = node?.dataset?.kitCollection;
    const item = node?.closest?.('[data-edit-item]');
    const list = item?.parentElement;
    if (!item || !list?.dataset?.editList) return null;
    if (kind === 'course') {
        return list.dataset.editListKind === 'sections' && [...item.querySelectorAll('[data-kit-collection]')].every((one) => one === node) ? item : null;
    }

    return kind === 'group' && item === node && list.dataset.editListKind !== 'sections' ? item : null;
};

/*
 * Where a collection shows, in the template's words (data-kit-collection-place on it, or on what holds it: "The menu",
 * "Extras on Build your plate", "Packages"), or the kind it is when the template names none.
 */
export const collectionPlaceOf = (node) => {
    const said = (node?.closest?.('[data-kit-collection-place]')?.getAttribute('data-kit-collection-place') ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (said) return said;
    const kind = node?.dataset?.kitCollection;

    return kind === 'group' ? 'Groups of extras' : kind === 'kinds' ? 'Kinds' : 'Collections';
};
