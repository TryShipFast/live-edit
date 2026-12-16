/*
 * What a package holds, set up in one list (owner, 16 Dec 2026, Ann's Kitchen: "how can the current form build
 * packages"; "i should be able to type whats in a package"; "what we are building now is a general shop that would work
 * for all ecommerce"). Done as food ordering apps build a combo (Uber Eats, Chowdeck) and as Shopify Bundles lists a
 * bundle's components: each line is one of the shop's products with how many, or words the owner types ("A drink of
 * your choice"). Better than theirs: what the products cost bought separately is added up beside the package's price,
 * so the owner sees what the package saves before saving it.
 *
 * A product line is the record's Made from (`parts`, STANDARDS SH-28): its stock is counted from those products. Where
 * the card shows what is in it (a list marked data-kit-made-from), the card's lines are written from these rows: a
 * product line as "2 × Jollof Rice", a typed line as typed. Where no card shows it, the rows are products alone.
 */
import { amountOf, writePrice } from './sale.js';
import { many, withArticle } from './collections-here.js';

const MOST_PARTS = 20;
const plain = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

/** The card's words for a product line: "2 × Jollof Rice". */
export const lineForPart = (part, products) => {
    const name = products.find((one) => one.id === part.product)?.name ?? '';

    return name ? `${part.quantity} × ${name}` : '';
};

/**
 * The rows the list starts with: the card's lines in their order, a line that says one of its parts ("2 × Jollof
 * Rice", "2 x jollof rice") being that part, every other line typed words; then any part no line says.
 * [{ product, quantity } | { words }]
 */
export const rowsFrom = (parts = [], lines = [], products = []) => {
    const left = parts.map((part) => ({ ...part }));
    const rows = [];
    for (const line of lines.map(plain).filter(Boolean)) {
        const found = line.match(/^(\d{1,2})\s*[×xX*]\s*(.+)$/);
        const at = found ? left.findIndex((part) => Number(found[1]) === part.quantity
            && plain(products.find((one) => one.id === part.product)?.name).toLowerCase() === plain(found[2]).toLowerCase()) : -1;
        if (at >= 0) rows.push(left.splice(at, 1)[0]);
        else rows.push({ words: line });
    }

    return [...rows, ...left];
};

/** What the product lines cost bought one by one, in minor units; null when a product's price cannot be read. */
export const boughtSeparately = (rows, products) => {
    let total = 0;
    let any = false;
    for (const row of rows) {
        if (!row.product) continue;
        const each = amountOf(products.find((one) => one.id === row.product)?.price);
        if (each === null) return null;
        total += each * row.quantity;
        any = true;
    }

    return any ? total : null;
};

/** The one line under the list: "Bought separately: CA$58.00. Your price saves CA$13.00." */
export const sumSaid = (rows, products, price) => {
    const apart = boughtSeparately(rows, products);
    if (apart === null) return '';
    const style = products.find((one) => one.id === rows.find((row) => row.product)?.product)?.price ?? price;
    const own = amountOf(price);
    const first = `Bought separately: ${writePrice(apart, style)}.`;
    if (own === null) return first;
    if (own < apart) return `${first} Your price saves ${writePrice(apart - own, style)}.`;
    if (own > apart) return `${first} Your price is ${writePrice(own - apart, style)} more.`;

    return `${first} Your price is the same.`;
};

/**
 * Draws the list. `products` are the shop's other products ({ id, name, price }), `parts` the record's Made from,
 * `lines` the card's lines (null where no card shows them: then a line is always a product), `priceNow()` the price
 * the form holds now. Answers { field, isChanged(), check(), partsNow(), linesNow(), redraw() }.
 */
export const renderMadeFrom = ({ label = 'What’s in it', products = [], parts = [], lines = null, most = null, priceNow = () => '', thing = 'product', doc = document }) => {
    const el = (tag, className, text) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    const button = (className, text, aria) => {
        const node = el('button', className, text);
        node.type = 'button';
        if (aria) node.setAttribute('aria-label', aria);
        return node;
    };
    const typing = Array.isArray(lines);
    const start = typing ? rowsFrom(parts, lines, products) : parts.map((part) => ({ ...part }));
    const rows = start.map((row) => ({ ...row }));
    /*
     * Nothing in it yet: one line ready to type in, so the list is seen as a list of lines (owner, 16 Dec 2026, on a new
     * package's form showing only its two buttons: "where are the lines"; "a package is made of up lines that can be
     * added to the package"). An empty line is never saved.
     */
    if (typing && !rows.length) rows.push({ words: '' });
    const wasLines = typing ? lines.map(plain).filter(Boolean) : [];
    const wasParts = JSON.stringify(parts.map(({ product, quantity }) => ({ product, quantity })));

    const field = el('div', 'le-field le-made-from');
    field.append(el('p', 'le-label', label));
    field.append(el('p', 'le-hint', typing
        ? `One thing on each line. Type it, or pick one of your ${many(thing)} with how many: then its stock is counted from theirs.`
        : `The ${many(thing)} it holds. Its stock is then counted from theirs on your Orders page. Leave it empty if it is sold on its own.`));
    const list = el('div', 'le-product-sizes le-made-from-rows');
    const sum = el('p', 'le-hint le-made-from-sum');
    sum.setAttribute('aria-live', 'polite');
    const adds = el('div', 'le-row le-made-from-adds');
    const addProduct = button('le-btn-outline le-made-from-add-product', `+ Add ${withArticle(thing)}`);
    const addLine = button('le-btn-outline le-made-from-add-line', '+ Type a line');
    adds.append(addProduct, ...(typing ? [addLine] : []));

    const nameOf = (id) => products.find((one) => one.id === id)?.name ?? `this ${thing}`;
    const draw = () => {
        list.replaceChildren();
        rows.forEach((row, n) => {
            const line = el('div', 'le-row le-product-size le-made-from-row');
            if (row.product) {
                const pick = el('select', 'le-input le-made-from-pick');
                pick.setAttribute('aria-label', `${label}: ${thing} ${n + 1}`);
                for (const one of products) {
                    const option = el('option', null, one.price ? `${one.name} · ${one.price}` : one.name);
                    option.value = one.id;
                    option.selected = one.id === row.product;
                    pick.append(option);
                }
                pick.addEventListener('change', () => { row.product = pick.value; redraw(); });
                const less = button('le-btn-outline le-made-from-less', '−', `One less ${nameOf(row.product)}`);
                const many = el('input', 'le-input le-product-part-many le-made-from-many');
                many.type = 'number';
                many.min = '1';
                many.max = '99';
                many.step = '1';
                many.value = String(row.quantity);
                many.setAttribute('aria-label', `How many ${nameOf(row.product)} it holds`);
                many.addEventListener('input', () => { row.quantity = Number(many.value); drawSum(); });
                const more = button('le-btn-outline le-made-from-more', '+', `One more ${nameOf(row.product)}`);
                less.addEventListener('click', () => { if (row.quantity > 1) { row.quantity -= 1; many.value = String(row.quantity); drawSum(); } });
                more.addEventListener('click', () => { if (row.quantity < 99) { row.quantity += 1; many.value = String(row.quantity); drawSum(); } });
                line.append(pick, less, many, more);
            } else {
                const box = el('input', 'le-input le-made-from-words');
                box.type = 'text';
                box.value = row.words;
                box.placeholder = 'Like: A drink of your choice';
                box.setAttribute('aria-label', `${label}: line ${n + 1}`);
                box.addEventListener('input', () => { row.words = box.value; });
                line.append(box);
            }
            const gone = button('le-chip-x', '×', `Take out ${row.product ? nameOf(row.product) : (plain(row.words) || `line ${n + 1}`)}`);
            gone.addEventListener('click', () => { rows.splice(n, 1); redraw(); });
            line.append(gone);
            list.append(line);
        });
        const partsHeld = rows.filter((row) => row.product).length;
        const full = Number.isFinite(most) && most > 0 && rows.length >= most;
        addProduct.disabled = full || partsHeld >= MOST_PARTS || !products.length;
        addLine.disabled = full;
        addProduct.title = !products.length ? `Your shop has no other ${many(thing)} yet.` : full ? `It holds ${most} lines at most.` : '';
        addLine.title = full ? `It holds ${most} lines at most.` : '';
        drawSum();
    };
    const drawSum = () => {
        sum.textContent = sumSaid(rows, products, priceNow());
        sum.hidden = !sum.textContent;
    };
    const redraw = () => draw();
    addProduct.addEventListener('click', () => {
        const free = products.find((one) => !rows.some((row) => row.product === one.id)) ?? products[0];
        if (!free) return;
        rows.push({ product: free.id, quantity: 1 });
        draw();
        list.querySelector('.le-made-from-row:last-child select')?.focus();
    });
    addLine.addEventListener('click', () => {
        rows.push({ words: '' });
        draw();
        list.querySelector('.le-made-from-row:last-child input')?.focus();
    });
    draw();
    field.append(list, sum, adds);

    const partsNow = () => rows.filter((row) => row.product).map(({ product, quantity }) => ({ product, quantity }));
    const linesNow = () => rows.map((row) => (row.product ? lineForPart(row, products) : plain(row.words))).filter(Boolean);
    const isChanged = () => JSON.stringify(partsNow()) !== wasParts || (typing && JSON.stringify(linesNow()) !== JSON.stringify(wasLines));
    const check = () => {
        const seen = new Set();
        for (const row of rows) {
            if (!row.product) continue;
            if (!Number.isInteger(row.quantity) || row.quantity < 1 || row.quantity > 99) return `Say how many ${nameOf(row.product)} it holds, from 1 to 99.`;
            if (seen.has(row.product)) return `${nameOf(row.product)} is in the list twice: give it once, with how many.`;
            seen.add(row.product);
        }

        return '';
    };

    return { field, isChanged, check, partsNow, linesNow, redraw: drawSum };
};
