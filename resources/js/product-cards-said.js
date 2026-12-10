/*
 * A list of product cards (Ann's Kitchen's "Rice meals") said by its products: "Added “Ofada rice”", not "4 rice
 * meals" (owner's open list, 10 Dec 2026). Each card named by its product's name on the page; null where the
 * list holds no products or its order cannot be read, and it is counted as before.
 */
export const productCardsSaid = (list, change) => {
    const order = (value) => {
        try { const parsed = JSON.parse(String(value ?? '')); return Array.isArray(parsed) ? parsed.map(String) : null; } catch { return null; }
    };
    const now = order(change.value);
    if (now === null) return null;
    const was = order(change.before) ?? [...list.dataset.editListDesigned?.split(' ').filter(Boolean) ?? []];
    const cardOf = (id) => [...list.children].find((child) => child.dataset?.editItem === id);
    const nameOf = (id) => {
        const card = cardOf(id);
        const named = card?.querySelector('[data-kit-name]') ?? (card?.matches?.('[data-kit-product]') || card?.querySelector('[data-kit-product]') ? card.querySelector('h1, h2, h3, h4, h5, h6, strong, b') : null);
        return named ? named.textContent.replace(/\s+/g, ' ').trim() : null;
    };
    if (![...list.children].some((child) => child.dataset?.editItem && (child.matches('[data-kit-product]') || child.querySelector('[data-kit-product]')))) return null;
    const quoted = (ids) => ids.map((id) => nameOf(id)).filter(Boolean).map((one) => `“${one}”`).join(', ');
    const added = quoted(now.filter((id) => !was.includes(id)));
    const gone = was.length ? quoted(was.filter((id) => !now.includes(id))) : '';
    const said = [added ? `Added ${added}` : '', gone ? `Took out ${gone}` : ''].filter(Boolean).join('. ');

    return said || (was.length && now.join() !== was.join() ? 'The order changed' : null);
};
