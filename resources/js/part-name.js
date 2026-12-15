/**
 * One name for each part of a page, wherever the owner meets it (owner, 13 Nov 2026: "how come we are using another
 * nomenclature"; "since the label already helps live edit"; "why not ai ask and voice follow same pattern"). The
 * editor's panel and the label on the page (live-edit.js describeElement), Ask AI and voice (chat-page.js, the names
 * the AI is given and its change cards say) and the Delete window all call a part by this. Before, the panel named The
 * Speaker's hero paragraph "Introduction" from the designer's field name while Ask AI called it "Paragraph at the
 * top", and the owner asked for the paragraph and was shown an Introduction.
 *
 *   1. the name the page gives it (data-edit-label);
 *   2. the parts at the top of a page as owners say them: "Heading at the top", "Paragraph at the top";
 *   3. a picture: "Logo" in the header or menu, else "Photo";
 *   4. the template's field name when it is a word an owner uses ("Price", "Phone number", "Date"), never the words a
 *      designer uses for how a part reads (lead, intro, text, body) or for what it is (button, link);
 *   5. what it is: "Heading", "Paragraph", the "Book me" button, a "Sample note";
 *   6. else its own words in quotes ("Booking January to September 2027").
 *
 * '' when none of these says what it is: the caller names it its own way (a card by its list, a section by its band).
 */
export const FIELD_NAMES = {
    title: 'Heading', heading: 'Heading', text: 'Text', body: 'Text',
    name: 'Name', notes: 'Notes', family: 'Category', price: 'Price', size: 'Size', label: 'Label',
    photo: 'Photo', image: 'Photo', logo: 'Logo', caption: 'Caption', quote: 'Quote', source: 'Who said it',
    cta: 'Button', button: 'Button', link: 'Link', email: 'Email address', phone: 'Phone number',
    address: 'Address', date: 'Date', time: 'Time', question: 'Question', answer: 'Answer', story: 'Description',
    description: 'Description', amount: 'Amount', meta: 'Details', note: 'Note', fine: 'Small print',
    kind: 'Type', type: 'Type', conn: 'Connection', cloth: 'Cloth', cols: 'Colours', colours: 'Colours', k: 'Key numbers',
    // Words templates name their fields with, said as an owner would (first-time owner walk, 7 Nov 2026).
    car: 'Car', vehicle: 'Vehicle', role: 'Role', job: 'Job title', rating: 'Rating', location: 'Location', city: 'City',
    hours: 'Opening hours', duration: 'How long it takes', eyebrow: 'Small heading above', subtitle: 'Subheading',
    summary: 'Summary', excerpt: 'Summary', author: 'Author', company: 'Company', tag: 'Tag', badge: 'Badge',
    sample: 'Sample note', step: 'Step', number: 'Number', stat: 'Figure', figure: 'Figure', unit: 'Unit',
    day: 'Day', month: 'Month', year: 'Year', venue: 'Place', place: 'Place', detail: 'Details', details: 'Details',
};


/** Field words that say how a part is written, not what it is to the owner: it is named by what it is instead. */
const NOT_NAMES = new Set(['text', 'body', 'title', 'heading', 'cta', 'button', 'link', 'label']);

const words = (element, most) => {
    const said = String(element.textContent ?? '').replace(/\s+/g, ' ').trim();

    return said.length > most ? `${said.slice(0, most - 1)}\u2026` : said;
};

const fieldName = (field) => {
    const raw = String(field ?? '').toLowerCase();
    if (!raw || NOT_NAMES.has(raw)) return '';
    if (FIELD_NAMES[raw]) return FIELD_NAMES[raw];
    // names made of parts ("price-saloon", "hero-lead"): the part an owner knows, and what it is of
    const parts = raw.split(/[-_]+/).filter(Boolean);
    if (parts.length > 1) {
        if (FIELD_NAMES[parts[0]] && !NOT_NAMES.has(parts[0])) return `${FIELD_NAMES[parts[0]]}, ${parts.slice(1).join(' ')}`;
        if (FIELD_NAMES[parts.at(-1)] && !NOT_NAMES.has(parts.at(-1))) return FIELD_NAMES[parts.at(-1)];
    }

    return '';
};

/**
 * The words of a section's own heading as they read now: the one its aria-labelledby names, else, for a section or
 * a declared instance, its first h1 to h3 that is not inside a card of a list within it.
 */
const headingNow = (element) => {
    const doc = element.ownerDocument;
    const by = element.getAttribute('aria-labelledby');
    let heading = by ? doc?.getElementById(by.split(/\s+/)[0]) : null;
    if (!heading && (element.tagName === 'SECTION' || element.hasAttribute('data-instance'))) {
        heading = [...element.querySelectorAll('h1, h2, h3')].find((h) => {
            const item = h.closest('[data-edit-item], [data-item]');
            return !item || item === element || !element.contains(item);
        }) ?? null;
    }
    if (!heading || !element.contains(heading) || !/^H[1-6]$/.test(heading.tagName)) return '';

    return (heading.textContent || '').replace(/\s+/g, ' ').trim();
};

export const partName = (element) => {
    if (!element?.getAttribute) return '';
    // a part that is a whole piece of the design on its own (a closure notice, data-instance) is called by its name
    // a section is called by its heading as it reads now, so renaming the heading renames the panel (the Kit's
    // data-label was written from the heading the template shipped with)
    const own = element.hasAttribute('data-edit-label') ? '' : headingNow(element);
    if (own) return own.length > 80 ? own.slice(0, 80) : own;
    const given = element.getAttribute('data-edit-label') || (element.hasAttribute('data-instance') ? element.getAttribute('data-label') : null);
    if (given) return given.length > 80 ? given.slice(0, 80) : given;

    const picture = element.hasAttribute('data-edit-img') || element.hasAttribute('data-edit-bg') || element.tagName === 'IMG';
    const isText = !picture && element.hasAttribute('data-edit');
    const hero = element.getAttribute('data-hero');
    if (isText && hero === 'headline') return 'Heading at the top';
    if (isText && hero === 'intro' && !element.closest('a, button')) {
        return /lead|intro|sub|summary|text/i.test(element.getAttribute('data-field') || '') ? 'Paragraph at the top' : 'Line under the paragraph at the top';
    }
    if (picture) {
        const named = `${element.getAttribute('class') || ''} ${element.getAttribute('src') || ''} ${element.closest('a')?.getAttribute('class') || ''}`;

        return element.closest('header, nav') || /logo|brand-mark/i.test(named) ? 'Logo' : 'Photo';
    }
    if (!isText) return '';

    // the template's own sample marks ("Sample", "(Sample fees)"), as the panel calls them
    if (element.hasAttribute('data-sample-note')) return 'Sample note';
    const owners = fieldName(element.getAttribute('data-field'));
    if (owners) return owners;
    if (/^H[1-6]$/.test(element.tagName)) return 'Heading';
    if (element.tagName === 'BUTTON' || element.closest('a, button')) {
        const said = words(element, 40);
        // a link drawn as words (a keynote's name in a table, a menu entry) is a link; one drawn as a button, a button
        const link = element.closest('a');
        const looks = `${link?.getAttribute('class') || ''} ${element.getAttribute('class') || ''}`;
        const kind = element.tagName === 'BUTTON' || element.closest('button') || !link || /\b(btn|button|cta)/i.test(looks) ? 'button' : 'link';

        return said ? `\u201C${said}\u201D ${kind}` : (kind === 'link' ? 'Link' : 'Button');
    }
    if (element.tagName === 'P') return 'Paragraph';
    // words with no name of their own (a line inside a paragraph, a date): called by what they say, never by their
    // section alone (owner, 13 Nov 2026: "Delete any sample text" was reported as "Jordan Reese (the hero, at the top):
    // deleted")
    const said = words(element, 40);

    return said ? `\u201C${said}\u201D` : '';
};

/** "a" or "an" by how the word sounds: "a unit", "a user", "an hour" ("+ Add an unit", panel audit, 5 Dec 2026). */
export const anOrA = (word) => (/^(hour|honest|heir)/i.test(word) || (/^[aeiou]/i.test(word) && !/^(uni|use|usu|eu|one|once)/i.test(word)) ? 'an' : 'a');

/** What a list's cards are each called, from the list's own name ("Reviews" makes "review"); null when it says nothing. */
export const itemNoun = (list) => {
    const label = String(list?.dataset?.editListLabel ?? '').trim().toLowerCase();
    // a shop's products are products, whatever the list was labelled (Oxbow Hem's grid read "Filter 3 of 14")
    const listed = [...(list?.children ?? [])].filter((node) => node.hasAttribute?.('data-edit-item'));
    if (listed.length && listed.every((node) => node.matches('[data-kit-product]') || node.querySelector('[data-kit-product]'))) return 'product';
    // a dropdown's options are its choices, whatever the list was labelled ("Kind of event" said "Card 7 of 7")
    if (list?.tagName === 'SELECT' || (listed.length && listed.every((node) => node.tagName === 'OPTION'))) return 'choice';
    // a list named after where it sits ("Footer": its opening hours offered "+ Add a footer") names nothing it holds
    const PLACES = ['items', 'footer', 'header', 'section', 'sections', 'page', 'group', 'list', 'main', 'content', 'menu', 'nav'];
    // said as one of them: "People" holds a person ("+ Add a people", panel audit, 7 Dec 2026)
    const ONE_OF = { people: 'person', children: 'child', men: 'man', women: 'woman', staff: 'staff member', team: 'team member' };
    if (ONE_OF[label]) return ONE_OF[label];
    if (/^[a-z]+$/.test(label) && !PLACES.includes(label)) return label.endsWith('ies') ? `${label.slice(0, -3)}y` : label.endsWith('s') ? label.slice(0, -1) : label;
    // unnamed, by what its items are: a hero's two buttons were "Card 1 of 2" with "Delete this card" (panel audit,
    // 5 Dec 2026); a list of links or buttons, or a table's rows, says so
    const items = [...(list?.children ?? [])].filter((node) => node.hasAttribute?.('data-edit-item'));
    if (items.length && items.every((node) => node.matches('a[href], button'))) {
        return items.every((node) => node.tagName === 'BUTTON' || /\b(btn|button)\b/i.test(String(node.className))) ? 'button' : 'link';
    }
    if (items.length && items.every((node) => node.matches('tr'))) return 'row';

    return null;
};

/**
 * What a click calls a part: the editor panel's title, the label on the page and the trail, and what Ask AI and voice
 * are told, from this one function (owner, 14 Nov 2026: "the ai ask only needs to learn how the live edit gets the
 * labels when click and replicate same when texted"). Never ''.
 */
export const clickedName = (element) => {
    const tag = element.tagName;
    // A band the mapper named ("Hero", "Pricing") beats the tag it happens to be written as.
    if (element.dataset?.editRegion) return element.dataset.editRegion;
    const named = partName(element);
    if (named) return named;
    // A card is named for what its list holds ("Review"), before the tag it is written as ("List item").
    if (element.hasAttribute('data-edit-item') && tag === 'LI' && element.parentElement?.dataset?.editListKind !== 'sections') {
        const noun = itemNoun(element.parentElement);

        return noun ? `${noun[0].toUpperCase()}${noun.slice(1)}` : 'Card';
    }
    if (tag === 'IMG') return 'Image';
    if (tag === 'BUTTON') return 'Button';
    if (tag === 'A') return /\b(btn|button)\b/i.test(String(element.className)) ? 'Button' : 'Link';
    if (/^H[1-6]$/.test(tag)) return 'Heading';
    if (tag === 'P') return 'Paragraph';
    if (tag === 'LI') return 'List item';
    if (tag === 'UL' || tag === 'OL') return 'List';
    if (tag === 'NAV') return 'Menu';
    if (tag === 'HEADER') return 'Header';
    if (tag === 'FOOTER') return 'Footer';
    if (tag === 'FORM') return 'Form';
    if (element.hasAttribute('data-edit-item')) {
        if (element.parentElement?.dataset?.editListKind === 'sections') return 'Section';
        // a table's own parts are called what they are, not a card
        if (element.matches('td, th')) return 'Cell';
        if (element.matches('tr')) return 'Row';

        return 'Card';
    }
    if (element.hasAttribute('data-edit-icon')) return 'Icon';
    if (element.hasAttribute('data-edit-svg')) return 'Drawing';
    if (element.hasAttribute('data-edit')) return 'Text';
    if (element.hasAttribute('data-has-bg') || element.hasAttribute('data-edit-bg')) return 'Background';
    if (tag === 'SECTION' || tag === 'MAIN' || tag === 'ARTICLE') return 'Section';
    const rect = element.getBoundingClientRect?.() ?? { width: 0, height: 0 };
    const wide = element.ownerDocument?.defaultView?.innerWidth ?? 1440;

    return rect.width > wide * 0.6 && rect.height > 180 ? 'Section' : 'Group';
};
