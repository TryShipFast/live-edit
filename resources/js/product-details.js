/**
 * A product's details and each choice's look, in its form (owner, 19 Dec 2026: "Yes, product fields": a product's size
 * chart, care, cloth and colour photos are the product's, so they go to any theme it wears; Shopify's metafields and
 * variant images, kept simple).
 *
 *   details: [{ title, lead?, text?, table?: [[cells]], note? }]   in order; a table's first row is its headings
 *   options[n].looks: { "<choice>": { swatch?: "#2e3a55", photos?: ["<one of its photos>"] } }
 *
 * The host checks them again (TheProductRecord::read). Words with < or > are refused there, so they are here too.
 */

export const DETAIL_LIMITS = { details: 8, rows: 30, columns: 8, choicePhotos: 6 };

const said = (value, most) => String(value ?? '').replace(/\r\n/g, '\n').trim().slice(0, most);

/** The details as they will be saved, or the sentence that says what to fix. */
export const detailsToSave = (details = [], name = 'the product') => {
    const kept = [];
    for (const detail of details) {
        const title = said(detail.title, 61);
        const lead = said(detail.lead, 201);
        const text = said(detail.text, 3001);
        const note = said(detail.note, 201);
        const table = (detail.table ?? []).map((row) => row.map((cell) => said(cell, 121).replace(/\n/g, ' ')))
            .filter((row) => row.some((cell) => cell !== ''));
        if (!title && !lead && !text && !table.length && !note) continue;
        if (!title) return { error: `Give each of ${name}’s details a heading, like Care.` };
        if (title.length > 60 || title.includes('\n')) return { error: `A detail’s heading can be up to 60 letters: ${title.slice(0, 20)}…` };
        if (lead.length > 200 || note.length > 200) return { error: `${title}’s short line can be up to 200 letters.` };
        if (text.length > 3000) return { error: `${title}’s words can be up to 3,000 letters.` };
        if ([title, lead, text, note, ...table.flat()].some((words) => /[<>]/.test(words))) return { error: `${title} cannot have < or > in it.` };
        if (table.length > DETAIL_LIMITS.rows) return { error: `${title} can have up to ${DETAIL_LIMITS.rows} rows.` };
        if (table.some((row) => row.length > DETAIL_LIMITS.columns)) return { error: `${title} can have up to ${DETAIL_LIMITS.columns} columns.` };
        if (table.flat().some((cell) => cell.length > 120)) return { error: `A box in ${title} can be up to 120 letters.` };
        if (!lead && !text && !table.length) return { error: `Give ${title} some words or a table.` };
        kept.push({ title, ...(lead ? { lead } : {}), ...(text ? { text } : {}), ...(table.length ? { table } : {}), ...(note ? { note } : {}) });
    }
    if (kept.length > DETAIL_LIMITS.details) return { error: `A product can have up to ${DETAIL_LIMITS.details} details.` };
    return { details: kept };
};

/** An option's looks as they will be saved: only its choices', a colour like #2e3a55, photos the product has. */
export const looksToSave = (option, photos = []) => {
    const looks = {};
    for (const value of option.values ?? []) {
        const look = option.looks?.[value];
        if (!look) continue;
        const swatch = String(look.swatch ?? '').trim().toLowerCase();
        if (swatch && !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(swatch)) return { error: `Give ${value} a colour like #2E3A55.` };
        const own = [...new Set((look.photos ?? []).filter((photo) => photos.includes(photo)))];
        if (own.length > DETAIL_LIMITS.choicePhotos) return { error: `${value} can show up to ${DETAIL_LIMITS.choicePhotos} of the photos.` };
        if (swatch || own.length) looks[value] = { ...(swatch ? { swatch } : {}), ...(own.length ? { photos: own } : {}) };
    }
    return { looks };
};

/** Whether an option is a colour, so its choices are offered a colour of their own: by its name, or a colour already set. */
export const isAColour = (option) => /colou?r|shade|finish|wash|tone/i.test(option.name ?? '')
    || Object.values(option.looks ?? {}).some((look) => look?.swatch);

/**
 * Under an option's choices: each choice's colour (a colour option) and which of the product's photos show it.
 * `ui` = { el, button, doc }; `photosNow()` the product's photos as the form holds them; `shown(src)` where to show one.
 */
export const renderChoiceLooks = ({ option, ui, photosNow, shown }) => {
    const { el, doc } = ui;
    const box = el('div', 'le-product-looks');
    const draw = () => {
        box.replaceChildren();
        const photos = photosNow();
        const colour = isAColour(option);
        if (!option.values.length || (!colour && !photos.length)) return;
        box.append(el('p', 'le-label', colour ? 'Each choice’s colour and photos' : 'Each choice’s photos'));
        box.append(el('p', 'le-hint', 'Shoppers see a choice’s photos when they pick it.'));
        option.looks = option.looks ?? {};
        for (const value of option.values) {
            const look = option.looks[value] ?? {};
            const row = el('div', 'le-product-look');
            row.append(el('span', 'le-product-look-name', value));
            if (colour) {
                const pick = el('input');
                pick.type = 'color';
                pick.value = /^#[0-9a-f]{6}$/i.test(look.swatch ?? '') ? look.swatch : '#cccccc';
                pick.setAttribute('aria-label', `${value}’s colour`);
                pick.addEventListener('input', () => { option.looks[value] = { ...(option.looks[value] ?? {}), swatch: pick.value.toLowerCase() }; });
                row.append(pick);
            }
            const shots = el('ul', 'le-product-look-photos');
            photos.forEach((src, n) => {
                const li = el('li');
                const label = el('label');
                const tick = el('input');
                tick.type = 'checkbox';
                tick.checked = (look.photos ?? []).includes(src);
                tick.setAttribute('aria-label', `Photo ${n + 1} shows ${value}`);
                tick.addEventListener('change', () => {
                    const now = new Set(option.looks[value]?.photos ?? []);
                    if (tick.checked) now.add(src); else now.delete(src);
                    option.looks[value] = { ...(option.looks[value] ?? {}), photos: photos.filter((one) => now.has(one)) };
                });
                const img = el('img');
                img.src = shown(src);
                img.alt = '';
                label.append(tick, img);
                li.append(label);
                shots.append(li);
            });
            if (photos.length) row.append(shots);
            box.append(row);
        }
        void doc;
    };
    draw();
    return { box, draw };
};

/**
 * The form's Details part: each detail a heading with a short line, words, a table and a line under it, in order, with
 * + Add a detail (words) and + Add a table (a size chart: its headings, then a row a size).
 * `ui` = { el, button, field, text, section, doc }.
 */
export const renderDetails = ({ draft, ui, thing = 'product' }) => {
    const { el, button, field, text, section, doc } = ui;
    const part = section('Details', `Like its cloth, a size chart or its care. Each shows on its page, in this order.`, 'details');
    const list = el('div', 'le-product-details-list');
    const area = (value, then, label) => {
        const box = el('textarea', 'le-input');
        box.value = value ?? '';
        box.rows = 3;
        box.setAttribute('aria-label', label);
        box.addEventListener('input', () => then(box.value));
        return box;
    };
    const drawTable = (detail, holder) => {
        holder.replaceChildren();
        const rows = detail.table;
        const width = Math.max(1, ...rows.map((row) => row.length));
        const grid = el('table', 'le-product-detail-table');
        rows.forEach((row, r) => {
            const tr = el('tr');
            for (let c = 0; c < width; c++) {
                const td = el(r === 0 ? 'th' : 'td');
                const box = el('input', 'le-input');
                box.value = row[c] ?? '';
                box.setAttribute('aria-label', r === 0 ? `Heading of column ${c + 1}` : `Row ${r}, column ${c + 1}`);
                box.addEventListener('input', () => { while (row.length < width) row.push(''); row[c] = box.value; });
                td.append(box);
                tr.append(td);
            }
            const gone = button('le-chip-x', '×', r === 0 ? 'Delete the headings row' : `Delete row ${r}`);
            gone.addEventListener('click', () => { rows.splice(r, 1); if (!rows.length) delete detail.table; draw(); });
            const end = el('td');
            end.append(gone);
            tr.append(end);
            grid.append(tr);
        });
        const tools = el('div', 'le-row');
        const addRow = button('le-chip-btn', '+ Row');
        addRow.addEventListener('click', () => { rows.push(Array(width).fill('')); drawTable(detail, holder); });
        const addColumn = button('le-chip-btn', '+ Column');
        addColumn.disabled = width >= DETAIL_LIMITS.columns;
        addColumn.addEventListener('click', () => { rows.forEach((row) => { while (row.length < width) row.push(''); row.push(''); }); drawTable(detail, holder); });
        const lessColumn = button('le-chip-btn', '− Column');
        lessColumn.disabled = width <= 1;
        lessColumn.addEventListener('click', () => { rows.forEach((row) => { row.length = Math.min(row.length, width - 1); }); drawTable(detail, holder); });
        tools.append(addRow, addColumn, lessColumn);
        holder.append(grid, tools);
    };
    const draw = () => {
        list.replaceChildren();
        draft.details.forEach((detail, n) => {
            const box = el('fieldset', 'le-product-detail');
            box.append(el('legend', 'le-label', detail.title || `Detail ${n + 1}`));
            box.append(field('Heading', text(detail.title ?? '', (value) => { detail.title = value; }, { placeholder: detail.table ? 'Size chart' : 'Cloth and cut' })));
            box.append(field('Short line (optional)', text(detail.lead ?? '', (value) => { detail.lead = value; }, { placeholder: detail.table ? 'Measured flat, in centimetres' : '100% cotton, 12 oz' })));
            box.append(field('What it says (optional)', area(detail.text, (value) => { detail.text = value; }, `${detail.title || 'Detail'}: what it says`)));
            if (detail.table) {
                const holder = el('div', 'le-product-detail-grid');
                box.append(el('p', 'le-label', 'Table'), holder);
                drawTable(detail, holder);
            } else {
                const addTable = button('le-link-btn', '+ Add a table to it');
                addTable.addEventListener('click', () => { detail.table = [['', ''], ['', '']]; draw(); });
                box.append(addTable);
            }
            box.append(field('Line under it (optional)', text(detail.note ?? '', (value) => { detail.note = value; }, { placeholder: 'Measured flat' })));
            const tools = el('div', 'le-row le-product-detail-tools');
            const up = button('le-chip-btn', 'Move up', `Move ${detail.title || `detail ${n + 1}`} up`);
            up.disabled = n === 0;
            up.addEventListener('click', () => { draft.details.splice(n - 1, 0, ...draft.details.splice(n, 1)); draw(); });
            const gone = button('le-btn-danger', 'Delete this detail');
            gone.addEventListener('click', () => { draft.details.splice(n, 1); draw(); });
            tools.append(up, gone);
            box.append(tools);
            list.append(box);
        });
        addWords.hidden = addChart.hidden = draft.details.length >= DETAIL_LIMITS.details;
    };
    const addWords = button('le-btn-outline le-wide', '+ Add a detail, like its care');
    addWords.addEventListener('click', () => { draft.details.push({ title: '', text: '' }); draw(); list.querySelector('.le-product-detail:last-child input')?.focus(); });
    const addChart = button('le-btn-outline le-wide', '+ Add a size chart');
    addChart.addEventListener('click', () => {
        const sizes = draft.options.find((option) => /size/i.test(option.name ?? ''))?.values ?? ['S', 'M', 'L'];
        draft.details.push({ title: 'Size chart', table: [['Size', 'Chest', 'Length'], ...sizes.map((size) => [size, '', ''])] });
        draw();
    });
    part.append(list, addWords, addChart);
    draw();
    void thing; void doc;
    return { part, draw };
};
