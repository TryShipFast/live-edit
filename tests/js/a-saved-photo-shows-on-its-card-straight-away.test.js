import { describe, expect, it } from 'vitest';
import { showTheSavedPhotos } from '../../resources/js/saved-photos.js';

/*
 * A photo added in the dish form shows on its card as soon as it is saved, with no Publish and no reload (owner, 17 Dec
 * 2026: "while editing dish upload a photo needs publush to show and always asking for reloading"). The host draws a
 * card's photo from the record when it serves the page; the editor draws it the same way in place.
 */
const page = () => {
    document.body.innerHTML = `
        <main>
            <ul data-edit-list="menu.rice">
                <li data-edit-item="jollof" data-kit-product="jollof" class="dish">
                    <span class="dish__photo"><img src="../assets/images/old.jpg" srcset="../assets/images/old-480.jpg 480w" sizes="33vw" alt="Jollof"></span>
                    <span data-kit-name>Jollof rice</span>
                    <label data-kit-variant><img src="swatch.png" alt=""></label>
                </li>
                <li data-edit-item="egusi" data-kit-product="egusi" class="dish">
                    <span class="dish__photo"><img src="../assets/images/egusi.jpg" alt="Egusi"></span>
                </li>
            </ul>
        </main>
        <div data-live-edit-ui><div data-kit-product="jollof"><img src="drawer.jpg"></div></div>`;
};

describe('a saved photo shows on its card straight away', () => {
    it('draws the first saved photo on every card of that dish, with no old srcset left in front of it', () => {
        page();
        const changed = showTheSavedPhotos(document, 'jollof', ['https://cdn.example.com/new.jpg']);
        const img = document.querySelector('[data-kit-product="jollof"] .dish__photo img');
        expect(changed).toBe(1);
        expect(img.getAttribute('src')).toBe('https://cdn.example.com/new.jpg');
        expect(img.hasAttribute('srcset')).toBe(false);
        expect(img.hasAttribute('sizes')).toBe(false);
    });

    it('leaves other dishes, a choice\'s own picture and the editor\'s own drawer alone', () => {
        page();
        showTheSavedPhotos(document, 'jollof', ['/media/new.jpg']);
        expect(document.querySelector('[data-kit-product="egusi"] img').getAttribute('src')).toBe('../assets/images/egusi.jpg');
        expect(document.querySelector('[data-kit-variant] img').getAttribute('src')).toBe('swatch.png');
        expect(document.querySelector('[data-live-edit-ui] img').getAttribute('src')).toBe('drawer.jpg');
    });

    it('reads a design\'s own photo from the page\'s base, as the form shows it', () => {
        page();
        showTheSavedPhotos(document, 'jollof', ['assets/images/rice.jpg'], '../');
        expect(document.querySelector('[data-kit-product="jollof"] .dish__photo img').getAttribute('src')).toBe('../assets/images/rice.jpg');
    });

    it('changes nothing where the dish has no photo saved', () => {
        page();
        expect(showTheSavedPhotos(document, 'jollof', [])).toBe(0);
        expect(document.querySelector('[data-kit-product="jollof"] .dish__photo img').getAttribute('src')).toBe('../assets/images/old.jpg');
    });
});
