/*
 * Where a card sold by its card alone sits in its list, said in its product form with the list's own moves (Ann's
 * Kitchen editor walk, 18 Dec 2026: a press anywhere on a dish opens its form, so its course's own Move was out of
 * reach and a dish could not be put earlier or later). The moves are the list's, drawn the way its cards are laid out.
 */
const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
};

export function placeOfCard(card, thing, moves) {
    if (card?.dataset?.editItem === undefined || !card.parentElement?.dataset?.editList || !moves.length) return null;
    const items = [...card.parentElement.children].filter((child) => child.hasAttribute('data-edit-item'));
    const named = String(card.querySelector('[data-kit-name]')?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const word = `${thing[0].toUpperCase()}${thing.slice(1)}`;
    const place = el('section', 'le-group le-product-place');
    const context = el('div', 'le-section-heading le-item-context', `${word} ${items.indexOf(card) + 1} of ${items.length}${named ? ` · ${named.slice(0, 40)}` : ''}`);
    place.setAttribute('aria-label', context.textContent);
    const row = el('div', 'le-row le-item-actions');
    row.append(...moves);
    place.append(context, row);

    return place;
}
