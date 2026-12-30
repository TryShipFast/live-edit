import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { looksLikeAConsentNote, nameForWords } from '../../resources/js/support.js';

const source = (path) => readFileSync(join(process.cwd(), path), 'utf8');
const html = (markup) => {
    const holder = document.createElement('div');
    holder.innerHTML = markup;
    document.body.append(holder);

    return holder.firstElementChild;
};

/* A first-time owner's walk on Maren Salon (4 Dec 2026): what it found, kept from coming back. */

describe('a card word with no name of its own', () => {
    it('is named by what it is, not by quoting itself', () => {
        expect(nameForWords('“₦26,000”', '₦26,000')).toBe('Price');
        expect(nameForWords('“$118”', '$118')).toBe('Price');
        expect(nameForWords('“NGN 5,000”', 'NGN 5,000')).toBe('Price');
        expect(nameForWords('“75 min”', '75 min')).toBe('Time');
        expect(nameForWords('“Restyle”', 'Restyle')).toBe('Words');
    });

    it('keeps a name the design or the page gives', () => {
        expect(nameForWords('Heading', 'Stylist')).toBe('Heading');
        expect(nameForWords('Paragraph', 'Three years or more')).toBe('Paragraph');
    });
});

describe("the website's own cookie note", () => {
    const view = { position: 'fixed', height: 90, viewportHeight: 900 };
    const note = () => html('<div class="cookie"><p>This site sets no cookies. <a href="/privacy">Cookies and privacy</a></p><button>OK</button></div>');

    it('is found when it floats over the page with a button to answer it', () => {
        expect(looksLikeAConsentNote(note(), view)).toBe(true);
    });

    it('is not something in its place in the page, a header, a full-screen wall or a note about something else', () => {
        expect(looksLikeAConsentNote(note(), { ...view, position: 'static' })).toBe(false);
        expect(looksLikeAConsentNote(html('<header><p>Privacy</p><button>Menu</button></header>'), view)).toBe(false);
        expect(looksLikeAConsentNote(note(), { ...view, height: 800 })).toBe(false);
        expect(looksLikeAConsentNote(html('<div><p>Free delivery this week</p><button>Shop</button></div>'), view)).toBe(false);
    });

    it('is put back as the website had it when editing ends', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain('const setEditing = (on) => {\n            keepConsentNotesInPlace(on);');
        expect(editor).toMatch(/if \(!on\) \{\s*keptInPlace\.forEach/);
    });
});

describe('the bar', () => {
    it('keeps Brand, Changes, Redo and Help in More at every width, and + Add on the bar in + Section\'s place', () => {
        const chrome = source('resources/js/chrome.js');
        expect(chrome).toContain('const tucked = [redoButton, helpButton, brandButton, changesButton]');
        expect(chrome).toContain("el('button', 'le-bar-btn le-when-roomy', '+ Add')");
        expect(chrome).toContain('.le-toolbar.has-more .le-more { display: inline-flex; }');
    });
});

describe('the first-visit guide', () => {
    it('starts with clicking when there are no AI credits, and names Ask AI as using them', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain("const noCredits = window.liveEditChat?.balance?.balance === 0;");
        expect(editor).toContain('...(noCredits ? [] : [askAiStep]),');
        expect(editor).toContain('Each message uses one AI credit');
    });
});

describe('a first-time shop owner', () => {
    const editor = source('resources/js/live-edit.js');
    const shop = source('resources/js/shop.js');
    const chrome = source('resources/js/chrome.js');

    it('is asked before publishing a shop whose WhatsApp orders go to the design\'s sample number', () => {
        expect(editor).toContain("title: 'Your WhatsApp orders go to a sample number'");
        expect(shop).toContain("This is the design\\'s sample number.");
    });

    it('finds Shop on the bar and in the guide', () => {
        expect(chrome).toContain("const shopButton = el('button', 'le-bar-btn le-when-roomy', 'Shop');");
        expect(editor).toContain("title: 'Your shop in one place'");
    });

    it('can press every editable part while editing', () => {
        expect(chrome).toContain('body.editing :is([data-edit], [data-edit-href], [data-edit-img], [data-edit-icon]) {\n  pointer-events: auto !important;');
    });

    it('is told where online payment is set up', () => {
        expect(shop).toContain("'Set up payments'");
    });
});

describe('a shop owner publishing', () => {
    const editor = source('resources/js/live-edit.js');

    it('reads their shop changes by the Shop tab names, and the sale grid from the Shop tab has no stray way back', () => {
        expect(editor).toContain("if (shopField.kind === 'whatsapp') return 'WhatsApp number for orders';");
        expect(editor).toContain('flashSale: () => { cameFrom = null; void editFlashSale(); },');
    });
});

describe('discount codes', () => {
    it('are one list, the code the pages show first', () => {
        const shop = source('resources/js/shop.js');
        expect(shop).toContain('if (codes) part.append(discountCodes(codes, offers));');
        expect(shop).toContain("'Shown on your pages, so customers already know it. Always on.'");
    });
});

describe('saving in a panel', () => {
    const editor = source('resources/js/live-edit.js');

    it('updates the page in place for the Shop tab, Brand, SEO and Remove photo', () => {
        expect(editor).toContain('const refreshInPlace = async () => {');
        expect(editor.match(/if \(inPlace && await refreshInPlace\(\)/g)?.length).toBe(3);
        expect(source('resources/js/brand.js')).toContain('config.keptInPage = true;');
    });
});

import { anOrA, itemNoun } from '../../resources/js/part-name.js';

describe('names in a panel', () => {
    const list = (markup, label = '') => {
        const node = document.createElement('div');
        if (label) node.dataset.editListLabel = label;
        node.innerHTML = markup;
        return node;
    };

    it('says a or an by sound', () => {
        expect(anOrA('unit')).toBe('a');
        expect(anOrA('item')).toBe('an');
        expect(anOrA('hour')).toBe('an');
        expect(anOrA('product')).toBe('a');
    });

    it('names a list by what it holds when its own name says nothing', () => {
        expect(itemNoun(list('<a class="btn" href="#" data-edit-item="t1">Book</a><a class="btn" href="#" data-edit-item="t2">Prices</a>', 'Hair you can wear'))).toBe('button');
        expect(itemNoun(list('<a href="#" data-edit-item="t1">Services</a>', 'Menu'))).toBe('link');
        expect(itemNoun(list('<div data-edit-item="t1" data-kit-product>A</div>', 'Filter'))).toBe('product');
        expect(itemNoun(list('<li data-edit-item="t1">Mon</li>', 'Footer'))).toBe(null);
        expect(itemNoun(list('<li data-edit-item="t1">A</li>', 'Reviews'))).toBe('review');
    });
});

describe('a date written in parts', () => {
    it('names each part inside its date, and leaves a bare number elsewhere alone', () => {
        const time = document.createElement('time');
        time.innerHTML = '<span>7</span><span>Sep</span><span>Mon</span><span>to 23 Oct</span>';
        const [d, m, w, range] = time.children;
        expect(nameForWords('“7”', '7', d)).toBe('Day');
        expect(nameForWords('“Sep”', 'Sep', m)).toBe('Month');
        expect(nameForWords('“Mon”', 'Mon', w)).toBe('Weekday');
        expect(nameForWords('“to 23 Oct”', 'to 23 Oct', range)).toBe('Date');
        expect(nameForWords('“12”', '12', document.createElement('span'))).toBe('Words');
    });
});

describe('a product the shop page does not show', () => {
    it('is said in the Shop tab, with the press that shows it', () => {
        const shop = source('resources/js/shop.js');
        expect(shop).toContain('const inNone = (product) => listed.length > 0 && !mainShop?.has.includes(product.id);');
        expect(shop).toContain('`Show all ${missing.length} on your shop page`');
    });
});
