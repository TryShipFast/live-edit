import { describe, expect, it, vi } from 'vitest';
import { CUSTOM, atPath, choiceOf, fromTheLink, pathTo, fromTheLinkWords, isCustom, partsOf, renderConnectedList, said, sameAsTheDesign, showTheLinksRows, shownAs } from '../../resources/js/connected-list.js';

/*
 * The parts of a list's first item, read for "Get these from a link" (LIVE-EDIT-STRUCTURE.md "A list from a link").
 * Found on LearnKasts (29 Nov 2026): its first plan and its first course are free, written "Free", so no price was
 * seen; and every other line of a plan ("Recommended for you", "2% platform fee", "Includes") was given the
 * description, so "They will read" said one sentence eight times.
 */

let n = 0;
const key = () => `setting:tpl:${(++n).toString(16).padStart(12, '0')}.text`;
const plan = (price, period) => `
  <div data-edit-item="p">
    <h3 data-edit="${key()}">Free</h3>
    <span data-edit="${key()}">Recommended for you</span>
    <p data-edit="${key()}">For testing LearnKasts and running your first programme.</p>
    <div><span data-edit="${key()}">${price}</span> <span data-edit="${key()}">${period}</span></div>
    <span data-edit="${key()}">2% platform fee</span>
    <span data-edit="${key()}">Includes</span>
    <ul><li data-edit="${key()}">10 total learners</li><li data-edit="${key()}">2 courses</li></ul>
    <a href="https://app.example/register" data-edit="${key()}">Start free</a>
  </div>`;

const list = (...items) => {
    const box = document.createElement('div');
    box.innerHTML = items.join('');
    return box;
};

describe('a list from a link reads its first item', () => {
    it('sees a price written as "Free", in the symbol its neighbours use', () => {
        const box = list(plan('Free', 'forever'), plan('₦15,000', 'per month'));
        const parts = partsOf(box.firstElementChild);
        const price = parts.find((p) => p.role === 'price');
        expect(price).toMatchObject({ as: 'price', words: 'Free', symbol: '₦', free: 'Free' });
        expect(parts.find((p) => p.role === 'period')?.words).toBe('forever');
        expect(parts.find((p) => p.role === 'name')?.words).toBe('Free');
    });

    it('gives the description to one sentence, and leaves badges and short lines to the design', () => {
        const parts = partsOf(list(plan('₦15,000', 'per month')).firstElementChild);
        const described = parts.filter((p) => p.role === 'description');
        expect(described.map((p) => p.words)).toEqual(['For testing LearnKasts and running your first programme.']);
        expect(parts.filter((p) => p.role === 'words').map((p) => p.words)).toEqual(['Recommended for you', '2% platform fee', 'Includes']);
        expect(parts.find((p) => p.role === 'features')?.words).toBe('10 total learners, 2 courses');
        expect(parts.find((p) => p.role === 'button')?.words).toBe('Start free');
    });

    it('a heading that says Free is the name, never the price', () => {
        const parts = partsOf(list(plan('₦0', 'forever')).firstElementChild);
        expect(parts.filter((p) => p.role === 'price').map((p) => p.words)).toEqual(['₦0']);
    });

    it('shows a price of nothing in the design\'s own word, and others in its symbol', () => {
        expect(shownAs(0, 'price', { symbol: '₦', free: 'Free' })).toBe('Free');
        expect(shownAs(1500000, 'price', { symbol: '₦', smallest: true, free: 'Free' })).toBe('₦15,000');
        expect(shownAs(0, 'price', { symbol: '₦' })).toBe('₦0');
    });

    it('reads a card that is one link as a whole: its level and price are no button', () => {
        const course = (price) => `
          <div data-edit-item="c"><a href="https://site.example/courses/1" data-edit-href="setting:tpl:${(++n).toString(16).padStart(12, '0')}.href">
            <span data-edit="${key()}">Course</span> <span data-edit="${key()}">Beginner</span>
            <h3 data-edit="${key()}">POP Installation & Decorative Finishing (Level 1)</h3>
            <p data-edit="${key()}">Master the foundations of Plaster of Paris application.</p>
            <span data-edit="${key()}">AIAEI ACADEMY</span> <span data-edit="${key()}">${price}</span>
          </a></div>`;
        const parts = partsOf(list(course('Free'), course('₦55,000')).firstElementChild);
        expect(parts.filter((p) => p.role === 'button')).toEqual([]);
        expect(parts.find((p) => p.role === 'price')).toMatchObject({ words: 'Free', symbol: '₦', free: 'Free' });
        expect(parts.find((p) => p.role === 'name')?.words).toBe('POP Installation & Decorative Finishing (Level 1)');
        expect(parts.find((p) => p.role === 'description')?.words).toBe('Master the foundations of Plaster of Paris application.');
        expect(parts.filter((p) => p.role === 'words').map((p) => p.words)).toEqual(['Course', 'Beginner', 'AIAEI ACADEMY']);
    });

    it('reads a credit pack: its minutes a quantity, and each part the field that holds what the design shows', () => {
        const pack = (minutes, price, each) => `<div data-edit-item="k"><span data-edit="${key()}">${minutes}</span>
            <span data-edit="${key()}">${price}</span> <span data-edit="${key()}">participant-minutes</span>
            <span data-edit="${key()}">${each}</span></div>`;
        const parts = partsOf(list(pack('1,000', '₦8,000', '₦8 per participant-minute'), pack('3,000', '₦23,250', '₦7.75 per participant-minute')).firstElementChild);
        expect(parts.map((p) => p.as)).toEqual(['number', 'price', 'period', 'price']);
        const row = { id: 'starter', label: 'Starter', participant_minutes: 1000, price_cents: 800000, price_cents_per_participant_minute: 800 };
        const fields = Object.keys(row);
        expect(parts.map((p) => sameAsTheDesign(p, fields, row, true))).toEqual(['participant_minutes', 'price_cents', null, 'price_cents_per_participant_minute']);
        expect(shownAs(3000, 'number')).toBe('3,000');
    });

    it('finds a person\'s role and bio by their words, and prefers the named field when several agree', () => {
        const row = { id: 'free', slug: 'free', name: 'Free', role: 'Chief Executive Officer', bio: 'I am Temitope, a seasoned engineer.' };
        const fields = Object.keys(row);
        expect(sameAsTheDesign({ as: 'words', words: 'Chief Executive Officer' }, fields, row)).toBe('role');
        expect(sameAsTheDesign({ as: 'words', words: 'I am Temitope, a seasoned engineer.' }, fields, row)).toBe('bio');
        expect(sameAsTheDesign({ as: 'words', words: 'Free' }, fields, row, false, 'name')).toBe('name');
        expect(sameAsTheDesign({ as: 'words', words: 'Something else' }, fields, row)).toBeNull();
    });

    it('says a reply\'s code word as a person writes it, and keeps people\'s own words', () => {
        expect(shownAs('all_levels', 'words')).toBe('All levels');
        expect(shownAs('beginner', 'words')).toBe('Beginner');
        expect(said('UI/UX for teens')).toBe('UI/UX for teens');
        expect(said('iPhone 17 repair')).toBe('iPhone 17 repair');
    });

    it('knows a part that comes from a link, so it is never offered as words to type over', () => {
        const box = document.createElement('div');
        box.innerHTML = `<div data-edit-list="setting:tpl:aaaaaaaaaaaa.list"><div data-edit-item="p">
            <h3 data-edit="setting:tpl:bbbbbbbbbbbb.text">Creator</h3>
            <span data-edit="setting:tpl:cccccccccccc.text">₦15,000</span>
            <span data-edit="setting:tpl:dddddddddddd.text">Recommended for you</span></div></div>`;
        const lists = { lists: [{ list: 'setting:tpl:aaaaaaaaaaaa.list', from: 'api.example.com', matches: {
            'tpl:bbbbbbbbbbbb.text': { field: 'name', as: 'words' },
            'tpl:cccccccccccc': { field: 'pricing.amount_cents', as: 'price' },
        } }] };
        const [name, price, badge] = box.querySelectorAll('[data-edit]');
        expect(fromTheLink(name, lists)).toEqual({ from: 'api.example.com', field: 'name', list: 'setting:tpl:aaaaaaaaaaaa.list' });
        expect(fromTheLink(price, lists)?.field).toBe('pricing.amount_cents');
        expect(fromTheLink(badge, lists)).toBeNull();
        expect(fromTheLink(name, { lists: [] })).toBeNull();
        expect(fromTheLinkWords(fromTheLink(price, lists))).toContain('api.example.com');
    });

    it('draws the link\'s rows in the editor at once, keeps the design\'s word where the link has none, and puts the design back', () => {
        const box = document.createElement('div');
        const card = (name, price) => `<div data-edit-item="x"><h3 data-edit="setting:tpl:${name === 'Free' ? 'aaaaaaaaaaa1' : name.toLowerCase().padEnd(12, 'b')}">${name}</h3><span data-edit="setting:tpl:${name === 'Free' ? 'aaaaaaaaaaa2' : name.toLowerCase().padEnd(12, 'c')}">${price}</span></div>`;
        box.innerHTML = `<div data-edit-list="setting:tpl:list00000000">${card('Free', 'Free')}${card('Pro', '₦35,000')}${card('Enterprise', 'Custom')}</div>`;
        document.body.append(box);
        const list = box.firstElementChild;
        const one = { list: 'setting:tpl:list00000000', matches: { 'tpl:aaaaaaaaaaa1': { field: 'name', as: 'words' }, 'tpl:aaaaaaaaaaa2': { field: 'price', as: 'price' } },
            rows: [{ 'tpl:aaaaaaaaaaa1': 'Starter', 'tpl:aaaaaaaaaaa2': 'Free' }, { 'tpl:aaaaaaaaaaa1': 'Growth', 'tpl:aaaaaaaaaaa2': '₦20,000' }, { 'tpl:aaaaaaaaaaa1': 'Enterprise', 'tpl:aaaaaaaaaaa2': 'Free' }, { 'tpl:aaaaaaaaaaa1': 'Extra', 'tpl:aaaaaaaaaaa2': '₦9' }] };
        showTheLinksRows(list, one);
        const shown = [...list.children].filter((c) => c.style.display !== 'none').map((c) => c.textContent);
        expect(shown).toEqual(['StarterFree', 'Growth₦20,000', 'EnterpriseCustom', 'Extra₦9']);
        expect(list.lastElementChild.hasAttribute('data-edit-item')).toBe(false);
        showTheLinksRows(list, null);
        expect([...list.children].map((c) => c.textContent)).toEqual(['FreeFree', 'Pro₦35,000', 'EnterpriseCustom']);
        box.remove();
    });

    it('takes headers written out, one a line, from "It needs other headers", and sends them as the key', async () => {
        const box = list(plan('Free', 'forever'), plan('₦15,000', 'per month'));
        box.firstElementChild.parentElement.setAttribute('data-edit-list', 'setting:tpl:headers00000');
        const asked = [];
        globalThis.fetch = vi.fn(async (_url, init) => { asked.push(JSON.parse(init.body)); return { ok: true, json: async () => ({ ok: false, error: 'stop here' }) }; });
        const panel = renderConnectedList({ list: box, config: { lists: [], check: '/check', look: '/look', save: '/save', stop: '/stop', token: 't' } });
        panel.querySelector('[data-act="connected-open"]').click();
        const others = [...panel.querySelectorAll('button')].find((b) => b.textContent === 'It needs other headers');
        others.click();
        expect(panel.querySelector('[data-connected="headers"]').closest('.le-field').hidden).toBe(false);
        expect(panel.querySelector('[data-connected="key"]').closest('.le-field').hidden).toBe(true);
        panel.querySelector('[data-connected="url"]').value = 'https://api.example.com/plans';
        panel.querySelector('[data-connected="headers"]').value = 'X-Tenant-Id: 42\nAuthorization: Bearer sk_1';
        await panel.querySelector('[data-act="connected-look"]').leRun();
        expect(asked[0].key).toBe('X-Tenant-Id: 42\nAuthorization: Bearer sk_1');
    });
});

describe('the owner decides what fills what (learnkasts /pricing/trainer, 27 Dec 2026)', () => {
    const rows = [
        { id: 'free', name: 'Pay as you go', price: 0, interval: 'monthly' },
        { id: 'creator', name: 'Creator', price: 15000, interval: 'monthly' },
        { id: 'enterprise', name: 'Enterprise', price: 0, interval: 'monthly', contact_sales: true },
    ];
    const fields = [
        { field: 'id', example: 'free', kind: 'words' }, { field: 'name', example: 'Pay as you go', kind: 'words' },
        { field: 'price', example: '0', kind: 'number' }, { field: 'interval', example: 'monthly', kind: 'words' },
    ];

    it('fills the fee line and the trial line from the link\'s fields that say the same with their own figures', () => {
        const row = { id: 'free', title: 'Pay as you go', fee_label: '5% platform fee', trial_label: 'No trial needed', tagline: 'For testing LearnKasts.' };
        const parts = partsOf(list(plan('₦0', 'forever')).firstElementChild);
        const fee = parts.find((p) => p.words === '2% platform fee');
        const fields = Object.keys(row);
        expect(sameAsTheDesign(fee, fields, row)).toBe('fee_label');
        expect(sameAsTheDesign(fee, fields, { ...row, fee_label: '2.5% platform fee' })).toBe('fee_label');
        expect(sameAsTheDesign({ as: 'words', words: 'No trial needed' }, fields, row)).toBe('trial_label');
        expect(sameAsTheDesign({ as: 'words', words: 'Includes' }, fields, row)).toBeNull();
    });

    it('never matches a plan\'s id to its name because the design\'s first card says Free', () => {
        const name = partsOf(list(plan('₦0', 'forever')).firstElementChild).find((p) => p.role === 'name');
        expect(sameAsTheDesign(name, ['id', 'name'], rows[0], false, 'name')).toBeNull();
        expect(isCustom(rows[2])).toBe(true);
        expect(isCustom(rows[0])).toBe(false);
    });

    it('shows each part\'s choice and the plans as they will read, Enterprise as Custom; Save keeps them, and the list then shows what fills what and what they read', async () => {
        const box = list(plan('₦0', 'forever'), plan('₦15,000', 'per month'));
        box.setAttribute('data-edit-list', 'setting:tpl:learnkasts00');
        const config = { lists: [], check: '/check', look: '/look', save: '/save', stop: '/stop', token: 't' };
        const saved = [];
        globalThis.fetch = vi.fn(async (url, init) => {
            const body = JSON.parse(init.body);
            if (url === '/look') return { ok: true, json: async () => ({ ok: true, count: 3, host: 'api.learnkasts.example', at: 'data', choices: [], fields, rows, smallest: false, guess: { name: 'name', price: 'price', period: 'interval' } }) };
            saved.push(body);
            const shown = [{}, {}, {}];
            for (const [k, m] of Object.entries(body.matches)) {
                if (m.field === 'name') rows.forEach((r, i) => { shown[i][k] = r.name; });
                if (m.as === 'price') { shown[0][k] = 'Free'; shown[1][k] = '₦15,000'; shown[2][k] = CUSTOM; }
            }
            return { ok: true, json: async () => ({ ok: true, list: { list: body.list, from: 'api.learnkasts.example', url: body.url, matches: body.matches, rows: shown } }) };
        });
        const panel = renderConnectedList({ list: box, config });
        panel.querySelector('[data-act="connected-open"]').click();
        panel.querySelector('[data-connected="url"]').value = 'https://api.learnkasts.example/pricing/trainer';
        await panel.querySelector('[data-act="connected-look"]').leRun();

        const parts = partsOf(box.firstElementChild);
        const nameKey = parts.find((p) => p.role === 'name').key;
        expect(panel.querySelector(`[data-connected="part:${nameKey}"]`).value).toBe('name');
        const preview = panel.querySelector('.le-connected-preview').textContent;
        expect(preview).toContain('Pay as you go');
        expect(preview).toContain('Enterprise, Custom');
        expect(preview).not.toContain('Enterprise, Free');

        await panel.querySelector('[data-act="connected-save"]').leRun();
        expect(saved[0].matches[nameKey].field).toBe('name');
        const fills = panel.querySelector('[data-connected="fills"]').textContent;
        expect(fills).toContain('What fills what');
        expect(fills).toContain('\u201CFree\u201D: name');
        expect(fills).toContain('your own words');
        const read = panel.querySelector('[data-connected="preview"]').textContent;
        expect(read).toContain('Pay as you go, Free');
        expect(read).toContain('Enterprise, Custom');
        // Change what fills what: the link is checked again at once, each part as saved, for the owner to change and Save
        panel.querySelector('[data-act="connected-change"]').click();
        await vi.waitFor(() => expect(panel.querySelector(`[data-connected="part:${nameKey}"]`)).not.toBeNull());
        const pick = panel.querySelector(`[data-connected="part:${nameKey}"]`);
        expect(pick.value).toBe('name');
        expect([...pick.options].map((o) => o.value)).toEqual(['', 'id', 'name', 'price', 'interval']);
        pick.value = 'id';
        await panel.querySelector('[data-act="connected-save"]').leRun();
        expect(saved[1].matches[nameKey].field).toBe('id');
    });
});

describe('a Monthly/Annual switch: parts only the paid cards have (learnkasts, 27 Dec 2026)', () => {
    let k = 0x900;
    const at = () => `setting:tpl:${(++k).toString(16).padStart(12, '0')}.text`;
    const free = () => `<div data-edit-item="p"><h3 data-edit="${at()}">Pay as you go</h3>
        <div><div><span data-edit="${at()}">Free</span><span data-edit="${at()}">forever</span></div><p></p></div>
        <span data-edit="${at()}">2% platform fee</span></div>`;
    const paid = (name, monthly, annual, total) => `<div data-edit-item="p"><h3 data-edit="${at()}">${name}</h3>
        <div><div><span data-when="billing:monthly" data-edit="${at()}">${monthly}</span><span data-when="billing:annual" style="display:none" data-edit="${at()}">${annual}</span><span data-edit="${at()}">per month</span></div>
        <p data-when="billing:monthly"></p><p data-when="billing:annual" style="display:none" data-edit="${at()}">${total}</p></div>
        <span data-edit="${at()}">2% platform fee</span></div>`;
    const pricing = () => {
        const box = list(free(), paid('Creator', '₦15,000', '₦13,500', '₦162,000 billed annually'), paid('Pro', '₦35,000', '₦31,500', '₦378,000 billed annually'));
        box.setAttribute('data-edit-list', `setting:tpl:${(++k).toString(16).padStart(12, '0')}.list`);
        return box;
    };
    const rows = [
        { id: 'free', title: 'Pay as you go', price_label: '₦0', price_unit: 'a month, 5% per sale', annual_price_label: '₦0', annual_total_label: '', fee_label: '5% platform fee' },
        { id: 'creator', title: 'Creator', price_label: '₦15,000', price_unit: 'per month', annual_price_label: '₦13,500', annual_total_label: '₦162,000 billed annually', fee_label: '2.5% platform fee' },
        { id: 'pro', title: 'Pro', price_label: '₦35,000', price_unit: 'per month', annual_price_label: '₦31,500', annual_total_label: '₦378,000 billed annually', fee_label: '2% platform fee' },
    ];

    it('lines a paid card\'s Monthly parts up with the free card\'s, past its hidden Annual ones', () => {
        const box = pricing();
        const [one, two] = box.children;
        const period = one.querySelectorAll('span')[1];
        expect(atPath(two, pathTo(one, period)).textContent).toBe('per month');
        expect(choiceOf(two.querySelector('[data-when="billing:annual"]'))).toBe('billing:annual');
        expect(choiceOf(two.querySelector('[data-when="billing:monthly"]'))).toBe('');
    });

    it('offers the Annual price and the billed-annually line once, read from the first card that has them', () => {
        const box = pricing();
        const extras = partsOf(box.firstElementChild, [...box.children]).filter((p) => p.role === 'choice');
        expect(extras.map((p) => [p.words, p.as, p.choice, p.item])).toEqual([['₦13,500', 'price', 'Annual', 1], ['₦162,000 billed annually', 'words', 'Annual', 1]]);
    });

    it('pre-selects them from the link\'s row for that card, previews them on the cards that have them, and draws them in the editor', async () => {
        const box = pricing();
        document.body.append(box);
        const fields = Object.keys(rows[0]).map((field) => ({ field, example: String(rows[0][field]), kind: 'words' }));
        globalThis.fetch = vi.fn(async (url, init) => {
            const body = JSON.parse(init.body);
            if (url === '/look') return { ok: true, json: async () => ({ ok: true, count: 3, host: 'app.learnkasts.example', at: 'data', choices: [], fields, rows, smallest: false, guess: { name: 'title', price: 'price_label', period: 'price_unit' } }) };
            const drawn = rows.map((row) => Object.fromEntries(Object.entries(body.matches).map(([part, m]) => [part, row[m.field]]).filter(([, v]) => v)));
            return { ok: true, json: async () => ({ ok: true, list: { list: body.list, from: 'app.learnkasts.example', url: body.url, matches: body.matches, rows: drawn } }) };
        });
        const panel = renderConnectedList({ list: box, config: { lists: [], check: '/check', look: '/look', save: '/save', stop: '/stop', token: 't' } });
        panel.querySelector('[data-act="connected-open"]').click();
        panel.querySelector('[data-connected="url"]').value = 'https://app.learnkasts.example/api/v1/pricing/trainer';
        await panel.querySelector('[data-act="connected-look"]').leRun();
        const extras = partsOf(box.firstElementChild, [...box.children]).filter((p) => p.role === 'choice');
        expect(panel.querySelector(`[data-connected="part:${extras[0].key}"]`).value).toBe('annual_price_label');
        expect(panel.querySelector(`[data-connected="part:${extras[1].key}"]`).value).toBe('annual_total_label');
        const preview = [...panel.querySelectorAll('.le-connected-row')].map((row) => row.textContent);
        expect(preview[0]).not.toContain('Annual');
        expect(preview[1]).toContain('(Annual: ₦13,500, ₦162,000 billed annually)');

        await panel.querySelector('[data-act="connected-save"]').leRun();
        expect(panel.querySelector('[data-connected="fills"]').textContent).toContain('\u201C₦13,500\u201D (Annual): annual_price_label');
        const creator = box.children[1];
        expect(creator.querySelector('[data-when="billing:annual"]').textContent).toBe('₦13,500');
        expect(creator.querySelector('p[data-when="billing:annual"]').textContent).toBe('₦162,000 billed annually');
        expect(creator.querySelectorAll('span')[2].textContent).toBe('per month');
        expect(box.children[2].querySelector('[data-when="billing:annual"]').textContent).toBe('₦31,500');
        box.remove();
    });
    it('keeps a period the link wrote for people, and never fills a price from a plan\'s id (LearnKasts, 27 Dec 2026)', () => {
        expect(shownAs('per month', 'period')).toBe('per month');
        expect(shownAs('monthly', 'period')).toBe('a month');
        expect(shownAs('/mo', 'period')).toBe('a month');
        const fields = ['id', 'price_label'];
        expect(sameAsTheDesign({ as: 'price', words: 'Free' }, fields, { id: 'free', price_label: '₦0' })).toBe(null);
        expect(sameAsTheDesign({ as: 'price', words: '₦15,000' }, fields, { id: 'creator', price_label: '₦15,000' })).toBe('price_label');
    });
    it('fills every copy of a part on a card: a button drawn twice, one shown by the recommended plan (LearnKasts, 27 Dec 2026)', () => {
        document.body.innerHTML = '<div data-edit-list="setting:tpl:l"><div data-edit-item="p"><h3 data-edit="setting:tpl:n.text">Free</h3>'
            + '<div data-rec-is="free" style="display:none"><a data-edit="setting:tpl:b.text">Start free</a></div><div data-rec-not="free"><a data-edit="setting:tpl:b.text">Start free</a></div></div></div>';
        const list = document.querySelector('[data-edit-list]');
        showTheLinksRows(list, { matches: { 'tpl:n': { field: 'title', as: 'words' }, 'tpl:b': { field: 'cta', as: 'words' } }, rows: [{ 'tpl:n': 'Pay as you go', 'tpl:b': 'Start with no monthly fee' }] });
        expect([...list.querySelectorAll('a')].map((a) => a.textContent)).toEqual(['Start with no monthly fee', 'Start with no monthly fee']);
    });
});
