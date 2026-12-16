/*
 * A product's saved photos shown on its cards straight away (owner, 17 Dec 2026: "while editing dish upload a photo
 * needs publush to show and always asking for reloading").
 *
 * The host draws a card's photo from the product's record when it serves the page (TheProductRecord::drawnAt): the
 * first two photos of the card, each the record's photo in that place or its first, with no srcset or sizes. Saved
 * words are applied in place (content.js), but a record is not a word on the page, so its photo stayed as it was until
 * a reload or Publish. This draws it the way the host does, on every card of that product on the page.
 */

import { photoShown } from './product-form.js';

// a choice's own picture (a colour swatch) is the choice's, not the product's
const OF_A_CHOICE = '[data-kit-variant], [data-variant-row]';

/**
 * Every card of product `id` in `doc` shows `photos` (the record as saved), each address read as the form reads it
 * (`photoBase` for a design's own photo). Nothing changes where the record has no photo: the host's own empty picture
 * comes with the next reload. Returns how many pictures changed.
 */
export const showTheSavedPhotos = (doc, id, photos, photoBase = '') => {
    const list = (photos ?? []).filter(Boolean);
    if (!id || !list.length) return 0;
    let changed = 0;
    const cards = [...doc.querySelectorAll(`[data-kit-product="${CSS.escape(String(id))}"]`)]
        .filter((card) => !card.closest('[data-live-edit-ui]') && card.closest('[data-item], [data-edit-item], li, tr, article, figure, dd'));
    for (const card of cards) {
        const pictures = [...card.querySelectorAll('img')].filter((img) => !img.closest(OF_A_CHOICE) && img.closest('[data-kit-product]') === card);
        pictures.slice(0, 2).forEach((img, n) => {
            const src = photoShown(list[n] ?? list[0], photoBase);
            if (img.getAttribute('src') === src && !img.hasAttribute('srcset')) return;
            img.setAttribute('src', src);
            img.removeAttribute('srcset');
            img.removeAttribute('sizes');
            // a <picture>'s own sources would keep the old photo in front of it
            img.closest('picture')?.querySelectorAll('source').forEach((source) => source.remove());
            changed++;
        });
    }

    return changed;
};
