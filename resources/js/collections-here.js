import { choiceKey, choicesOf, optionsFor } from './choice.js';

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

    return kind === 'group' ? 'Groups of extras' : kind === 'kinds' ? 'Kinds' : 'Categories';
};

/*
 * The design's collection a page keeps once the owner has deleted every one of its kind (MarkupScanner
 * keepTheDesignsCollection: <template data-le-kept-collection>), so + New collection still makes the first: where it
 * shows, the item to draw the new one from, and the list it goes in, at the place it stood.
 */
export const keptCollectionsIn = (root = document) => [...root.querySelectorAll('main template[data-le-kept-collection]')].map((template) => {
    const item = template.content?.firstElementChild ?? null;
    const node = item?.matches?.('[data-kit-collection]') ? item : item?.querySelector?.('[data-kit-collection]');
    if (!item || !node || !template.parentElement?.dataset?.editList) return null;
    const own = (node.closest('[data-kit-collection-place]')?.getAttribute('data-kit-collection-place') ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const place = own || collectionPlaceOf(template) || collectionPlaceOf(node);

    return { template, item, list: template.parentElement, place: place === 'Categories' && node.dataset.kitCollection === 'group' ? 'Groups of extras' : place, kind: node.dataset.kitCollection === 'course' ? 'course' : 'group' };
}).filter(Boolean);

/*
 * The name of the first collection a product makes (live-edit.js, Add a product in a shop with none): where the design's
 * kept course shows, as a collection is called (Ann's Kitchen's “The menu” makes “Menu”), never the page's whole
 * title (owner's try, 16 Dec 2026: “Build your plate: the menu”). Renamed any time under Collections.
 */
export const firstCollectionNameIn = (root = document) => {
    const place = (keptCollectionsIn(root).find((one) => one.kind === 'course')?.place ?? '').replace(/^the\s+/i, '').trim();
    const plain = place && !/^(collections?|categor(y|ies)|groups of extras)$/i.test(place) ? place : 'Products';

    return plain.charAt(0).toUpperCase() + plain.slice(1);
};

/*
 * What a new collection starts with (owner, 15 Dec 2026: "a new group has no business with copying any old group, a new
 * group is a new group"): drawn like the one it is copied from, with nothing the owner put on that one. Its name is the
 * one typed; its other words start empty (ready to type on the page; a button or link keeps its label); it holds no products; its settings start fresh,
 * each at its first choice and a number (most portions on a plate) at its highest. The saves, as [key, value].
 */
const keyOf = (node) => {
    const value = node?.getAttribute('data-edit') ?? node?.getAttribute('data-kit-record-edit') ?? '';

    return value.startsWith('setting:') ? value.slice('setting:'.length) : '';
};
export const freshCollection = (copy, { title, headingKey = '', listKey = '' }, doc = document) => {
    const writes = [];
    if (headingKey) writes.push([headingKey, title]);
    const products = listKey ? [...copy.querySelectorAll('[data-edit-list]')].find((list) => list.dataset.editList === listKey) : null;
    if (listKey) writes.push([listKey, '[]']);
    const words = [...copy.querySelectorAll('[data-edit], [data-kit-record-edit]')].filter((node) => !products?.contains(node) && !node.closest('a, button')).map(keyOf);
    for (const key of new Set(words)) if (key && key !== headingKey) writes.push([key, '']);
    // no photo of the one it is drawn from: a new category starts with none (data-kit-collection-photo), its own added
    // from the Shop tab
    for (const picture of copy.querySelectorAll('img[data-kit-collection-photo][data-edit-img]')) {
        if (products?.contains(picture)) continue;
        const key = (picture.getAttribute('data-edit-img') ?? '').replace(/^setting:/, '');
        if (key) writes.push([key, ''], [`${key}Alt`, '']);
    }
    const part = copy.matches('[data-edit-choices][data-edit-choice]') ? copy : copy.querySelector('[data-edit-choices][data-edit-choice]:not([data-edit-item])');
    const ruleKey = choiceKey(part);
    if (ruleKey) {
        const fresh = Object.fromEntries(choicesOf(part).map((choice) => {
            const options = optionsFor(choice, doc).map((one) => String(one.value));
            const numbers = options.length > 0 && options.every((value) => /^\d+$/.test(value));

            return [choice.attr, numbers ? String(Math.max(...options.map(Number))) : (options[0] ?? '')];
        }).filter(([, value]) => value !== ''));
        if (Object.keys(fresh).length) writes.push([ruleKey, JSON.stringify(fresh)]);
    }

    return writes;
};

/*
 * The Shop tab's section a collection is listed under, and the template's words for what is in it (owner, 16 Dec 2026,
 * choosing the drawer drawn as Menu, Packages, Extras and Promos: "this is more prefeerable"; "this is restuarant or
 * food, so a novice should understand and very easy to setup shops"). The template says them where its collections
 * are placed: data-kit-shop-section ("Menu", "Extras", "Packages"), data-kit-shop-thing (one product there: "dish",
 * "extra", "package"), data-kit-shop-group (one collection there: "course", "group of extras"), and, optionally,
 * data-kit-shop-hint (a line under the section's heading) and data-kit-shop-order (1, 2, 3: where it comes in the tab).
 * A template that says none keeps the Shop tab as it was.
 */
const saidOn = (node, attr, most = 40) => (node?.closest?.(`[${attr}]`)?.getAttribute(attr) ?? '').replace(/\s+/g, ' ').trim().slice(0, most);
export const shopSectionOf = (node) => saidOn(node, 'data-kit-shop-section');
export const shopThingOf = (node) => saidOn(node, 'data-kit-shop-thing') || 'product';
/*
 * The word for one collection: the store contract marks a list of collections once, data-kit-collections="category"
 * (on a menu's courses, its groups of extras, a row of chips; briefs/STORE-THEME.md 3.5), where a template before it
 * said data-kit-shop-group. A row of chips inside the collection's section says it for the section.
 */
export const shopGroupOf = (node) => saidOn(node, 'data-kit-collections') || saidOn(node, 'data-kit-shop-group')
    || (node?.querySelector?.('[data-kit-collections]')?.getAttribute('data-kit-collections') ?? '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'category';
/** A row of chips that are a page's collections (a kitchen's kinds of package), marked either way. */
export const COLLECTION_CHIPS = '[data-kit-collections], [data-kit-collection-chips]';
/** A line under the section's heading, in the template's words (data-kit-shop-hint), and where it comes in the tab (data-kit-shop-order). */
export const shopHintOf = (node) => saidOn(node, 'data-kit-shop-hint', 160);
export const shopOrderOf = (node) => {
    const n = parseInt(saidOn(node, 'data-kit-shop-order'), 10);

    return Number.isFinite(n) ? n : 99;
};
/*
 * What a new one is, under its name box (owner, 16 Dec 2026, of "+ New course / Course name": "nothing tells them what it
 * means"): in the template's words (data-kit-shop-new-hint), or else said from its two words.
 */
export const shopNewHintOf = (node) => saidOn(node, 'data-kit-shop-new-hint', 160);
/** "dishes", "extras": a thing's word for many. */
export const many = (word) => (/(s|sh|ch|x|z)$/i.test(word) ? `${word}es` : /[^aeiou]y$/i.test(word) ? `${word.slice(0, -1)}ies` : `${word}s`);
export const whatANewOneIs = ({ group = 'category', thing = 'product', said = '' } = {}) => said || `A ${group} puts ${many(thing)} together under one name customers see, like a heading in your shop.`;
/** "a dish", "an extra": the word with its article, for + Add a dish. */
export const withArticle = (word) => `${/^[aeiou]/i.test(word) && !/^(one|uni|use|eu)/i.test(word) ? 'an' : 'a'} ${word}`;

/*
 * Which dishes and packages offer a group of extras: the items of every list whose data-kit-choices takes its options
 * from the group (Ann's Kitchen's dishes: data-goes="sides drinks"), read on each page given, by name (data-kit-name).
 * `choicesOf` is choice.js's, which reads a list's settings.
 */
export const offeredOnIn = (node, roots, choicesOf) => {
    const names = [];
    const words = (one) => (one?.textContent ?? '').replace(/\s+/g, ' ').trim();
    for (const root of roots) {
        for (const holder of root.querySelectorAll('[data-edit-choices]')) {
            for (const choice of choicesOf(holder)) {
                let isFrom = false;
                try { isFrom = Boolean(choice.from) && node.matches(choice.from); } catch { isFrom = false; }
                if (!isFrom) continue;
                const value = choice.value === 'id' ? node.id : node.getAttribute(choice.value);
                if (!value) continue;
                const list = holder.matches('[data-edit-list]') ? holder : holder.querySelector('[data-edit-list]');
                for (const item of [...(list?.children ?? [])].filter((child) => child.dataset?.editItem)) {
                    const carrier = item.hasAttribute(choice.attr) ? item : item.querySelector(`[${choice.attr}]`);
                    if (!(carrier?.getAttribute(choice.attr) ?? '').split(/\s+/).includes(value)) continue;
                    const name = words(item.querySelector('[data-kit-name]'));
                    if (name && !names.includes(name)) names.push(name);
                }
            }
        }
    }

    return names;
};
