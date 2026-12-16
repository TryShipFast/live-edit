import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { blocksOf, descriptionHtml, descriptionOf, editorHtml, inlineHtml, richDescriptionBox, safeHref } from '../../resources/js/rich-desc.js';

/*
 * Owner, 16 Dec 2026, on Ann's Kitchen: "so that each meal can have further details"; "maybe introduce a WYSIWGG
 * editor"; "then wheere is the editor supportinfg the dish details". The description box has Bold, Italic, two lists
 * and Link, and is saved as words with a few readable marks. Go Live draws it the same way (TheProductRecord).
 */
const box = (html) => {
    const area = document.createElement('div');
    area.innerHTML = html;

    return area;
};

describe('a dish description', () => {
    const desc = 'Smoky party jollof, **cooked over wood**.\nServed *hot*.\n\nWhat is in it:\n- Long grain rice\n- Tomato and pepper\n\nAsk about [our catering](https://example.com/catering).';

    it('is drawn with its paragraphs, lists, bold, italic and links', () => {
        expect(descriptionHtml(desc)).toBe('<p>Smoky party jollof, <strong>cooked over wood</strong>.<br>Served <em>hot</em>.</p>'
            + '<p>What is in it:</p><ul><li>Long grain rice</li><li>Tomato and pepper</li></ul>'
            + '<p>Ask about <a href="https://example.com/catering">our catering</a>.</p>');
    });

    it('is drawn in a part that holds only words with a line per item', () => {
        expect(descriptionHtml('Two kinds:\n- Beef\n- Chicken', { inline: true })).toBe('Two kinds:<br><br>• Beef<br>• Chicken');
        expect(descriptionHtml('1. Pick\n2. Pay', { inline: true })).toBe('1. Pick<br>2. Pay');
    });

    it('written before this, is drawn as it was, a line break where the owner made one', () => {
        expect(descriptionHtml('Melon seed soup\nwith spinach')).toBe('<p>Melon seed soup<br>with spinach</p>');
        expect(descriptionHtml('Melon seed soup\nwith spinach', { inline: true })).toBe('Melon seed soup<br>with spinach');
    });

    it('never makes markup from typed tags or unsafe links', () => {
        expect(inlineHtml('<script>x</script> & "q"')).toBe('&lt;script&gt;x&lt;/script&gt; &amp; &quot;q&quot;');
        expect(inlineHtml('[tap](javascript:alert(1))')).not.toContain('<a');
        expect(safeHref('//evil.example')).toBeNull();
        expect(safeHref('/menu')).toBe('/menu');
        expect(safeHref('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    });

    it('comes back from the box as the same words', () => {
        expect(descriptionOf(box(editorHtml(desc)))).toBe(desc);
        expect(blocksOf(descriptionOf(box(editorHtml(desc))))).toEqual(blocksOf(desc));
    });

    it('reads what a browser makes when it is typed', () => {
        // typed, Enter, Shift+Enter, two Enters, a list made with the button, bold made with the button
        expect(descriptionOf(box('Smoky jollof<div>Served <b>hot</b><br>with plantain</div><div><br></div><div>Comes with:</div><ul><li>Salad</li><li><i>Moi moi</i></li></ul><div>Order by 6</div>')))
            .toBe('Smoky jollof\nServed **hot**\nwith plantain\n\nComes with:\n- Salad\n- *Moi moi*\n\nOrder by 6');
        expect(descriptionOf(box('<div>See <a href="https://example.com/x">the menu</a></div>'))).toBe('See [the menu](https://example.com/x)');
        expect(descriptionOf(box('<div>See <a href="javascript:alert(1)">this</a></div>'))).toBe('See this');
    });

    it('is typed in a box with Bold, Italic, Link and two lists', () => {
        let saved = null;
        const { wrap, area } = richDescriptionBox({ doc: document, value: 'Rice\n- Beef', onInput: (value) => { saved = value; }, placeholder: 'What it is' });
        const buttons = [...wrap.querySelectorAll('.le-rich-bar button')].map((one) => one.getAttribute('aria-label'));

        expect(buttons).toEqual(['Bold', 'Italic', 'Link', 'Bulleted list', 'Numbered list']);
        expect(area.getAttribute('contenteditable')).toBe('true');
        expect(area.querySelector('li').textContent).toBe('Beef');
        area.innerHTML = '<div>Rice</div><div><b>Spicy</b></div>';
        area.dispatchEvent(new Event('input'));
        expect(saved).toBe('Rice\n**Spicy**');
    });

    it('is the product form\'s description, and is served to the editor', () => {
        expect(readFileSync('resources/js/product-form.js', 'utf8')).toContain('richDescriptionBox({ doc, value: draft.desc');
        expect(readFileSync('src/Http/Api/V1/EmbedController.php', 'utf8')).toContain("'rich-desc.js' => 'rich-desc.js',");
    });
});

describe('the change summary says the words without the marks', () => {
    it('takes off bold, italic, links and list marks', async () => {
        const { plainWords } = await import('../../resources/js/rich-desc.js');
        expect(plainWords('**Smoky** jollof, *mild*\n- with [plantain](https://x.com)\n2. and a drink'))
            .toBe('Smoky jollof, mild\nwith plantain\nand a drink');
    });
});

/*
 * Owner, 16 Dec 2026: "use any light wight like trix or any lighter one". The box is laid out as Trix's: icon buttons
 * in two groups, lit while the words have that style, and Link opens a small box under them, not the browser's prompt.
 */
describe('the description box, laid out as Trix lays out its editor', () => {
    const make = (value = '') => {
        const seen = [];
        const box = richDescriptionBox({ doc: document, value, onInput: (desc) => seen.push(desc) });
        document.body.append(box.wrap);
        return { ...box, seen };
    };

    it('has icon buttons in two groups: Bold, Italic, Link, then the two lists', () => {
        const { wrap } = make();
        const groups = [...wrap.querySelectorAll('.le-rich-group')].map((g) => [...g.querySelectorAll('button')].map((b) => b.getAttribute('aria-label')));
        expect(groups).toEqual([['Bold', 'Italic', 'Link'], ['Bulleted list', 'Numbered list']]);
        expect(wrap.querySelector('[data-rich-tool="bold"] svg')).not.toBeNull();
        expect(wrap.querySelector('[data-rich-tool="bold"]').textContent).toBe('');
    });

    it('opens its own Link box, with no browser prompt, and closes it on Escape', () => {
        const { wrap } = make('Smoky jollof');
        const asked = [];
        const was = window.prompt;
        window.prompt = (...args) => { asked.push(args); return null; };
        wrap.querySelector('[data-rich-tool="link"]').click();
        window.prompt = was;
        expect(asked).toEqual([]);
        const linkBox = wrap.querySelector('.le-rich-link');
        expect(linkBox.hidden).toBe(false);
        expect(linkBox.querySelector('.le-rich-link-go').textContent).toBe('Link');
        linkBox.querySelector('.le-rich-link-field').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(linkBox.hidden).toBe(true);
    });

    it('says so when what is typed is not a web address', () => {
        const { wrap } = make('Smoky jollof');
        wrap.querySelector('[data-rich-tool="link"]').click();
        wrap.querySelector('.le-rich-link-field').value = 'not a link';
        wrap.querySelector('.le-rich-link-go').click();
        const said = wrap.querySelector('.le-rich-link-said');
        expect(said.hidden).toBe(false);
        expect(said.textContent).toBe('That is not a web address. It starts with https://');
    });
});
