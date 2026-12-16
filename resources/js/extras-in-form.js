/*
 * A dish's paid extras set up in its own form (owner, 16 Dec 2026: "still no way to add extras and prices"; "is there a
 * way we can simplify this, this is difficult for novices"; "even me as a senior engineer find the experience tiring";
 * "if there are certain ways a thing is done, we can copy it and improve it"). Done as food ordering apps let a
 * restaurant do it (Uber Eats, Chowdeck): each group of extras with a tick for this dish, its extras as rows of a name
 * and a price, + Add an extra under each group and + New group under them, all kept by Save product. Better than theirs:
 * a group is the same on every dish that offers it, so an extra and its price are typed once.
 *
 * The groups stay what the template draws (LIVE-EDIT-STRUCTURE.md, "Extras set up in the dish's form"): collections in
 * the page's list of groups (data-kit-collection="group"), each with its extras as products in its own list. A setting
 * offers them (data-kit-choices with `from`), so this editor stands where its ticks were.
 */

const keyOf = (node) => {
    const value = node?.getAttribute?.('data-edit') ?? node?.getAttribute?.('data-kit-record-edit') ?? '';

    return value.startsWith('setting:') ? value.slice('setting:'.length) : '';
};
const said = (node) => String(node?.getAttribute?.('data-edit-value') ?? node?.textContent ?? '').replace(/\s+/g, ' ').trim();
const cardIn = (item) => (item.matches('[data-kit-product]') ? item : item.querySelector('[data-kit-product]'));

/** A control's group of extras: its name and its list of extras, or null when it holds no list of products. */
export const groupOfExtras = (control, choice) => {
    const lists = [...control.querySelectorAll('[data-edit-list]')];
    const list = lists.find((one) => [...one.children].some((child) => child.dataset?.editItem && cardIn(child))) ?? lists[0] ?? null;
    if (!list) return null;
    const heading = choice.named ? control.querySelector(choice.named) : null;
    const value = (choice.value === 'value' && 'value' in control ? control.value : control.getAttribute(choice.value)) ?? '';
    const items = [...list.children].filter((child) => child.dataset?.editItem && cardIn(child)).map((child) => {
        const name = child.querySelector('[data-kit-name]');
        const price = child.querySelector('[data-kit-price]');

        return { id: child.dataset.editItem, nameKey: keyOf(name), priceKey: keyOf(price), name: said(name), price: said(price) };
    });
    const most = parseInt(list.dataset.editListMax ?? '', 10);

    return { value, list, listKey: list.dataset.editList, headingKey: keyOf(heading), name: said(heading) || value, items, most: Number.isFinite(most) && most > 0 ? most : null };
};

/** Whether a setting's controls are groups of extras (each a collection holding a list of products). */
export const offersGroupsOfExtras = (controls, choice) => Boolean(choice?.many && choice?.from)
    && controls.length > 0 && controls.every((control) => control.matches('[data-kit-collection], [data-kit-collection] *') && groupOfExtras(control, choice));

/**
 * The editor. `controls`: the groups as the page draws them; `ticked`: the values this dish offers now; `host` does what
 * the page needs done (live-edit.js): `save(key, value, what)`, `priceLike(typed)`, `sample` (a price as the shop writes
 * it), `removeExtras(choice, listKey, keepIds, what)`, `addExtra(choice, { group, name, price })`, `newGroup(choice,
 * title)` answering { listKey, value }, `mostGroupsFor(choice)` and `forget()`.
 * Answers { field, isChanged(), check(), save() }: save() answers the values ticked once saved, new groups included.
 */
export const renderExtrasEditor = ({ choice, controls, ticked, host, thing = 'dish', doc = document }) => {
    const el = (tag, className, text) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;

        return node;
    };
    const before = new Set(ticked);
    const groups = controls.map((control) => groupOfExtras(control, choice)).filter(Boolean).map((group) => ({
        ...group,
        isNew: false,
        on: before.has(group.value),
        nameNow: group.name,
        rows: group.items.map((item) => ({ ...item, nameNow: item.name, priceNow: item.price, isNew: false })),
        removed: [],
    }));

    const field = el('div', 'le-field le-card-setting le-extras');
    field.append(el('p', 'le-label', choice.label));
    // the template's own words where it gives them, plain words where it doesn't (owner, 16 Dec 2026: "make sure it's in
    // a layman terms")
    field.append(el('p', 'le-hint', choice.hint || `Things customers can add to this ${thing} and pay for, like a side or a drink.`));
    const holder = el('div', 'le-extras-groups');
    const newGroup = el('button', 'le-btn-outline le-wide le-extras-new-group', '+ Add a group of extras, like Drinks');
    newGroup.type = 'button';
    field.append(holder, newGroup);
    const sample = host.sample || '';
    const mostGroups = host.mostGroupsFor?.(choice) ?? null;
    const roomForGroups = () => !mostGroups || groups.length < mostGroups;

    const draw = () => {
        holder.replaceChildren();
        groups.forEach((group, g) => {
            const box = el('div', `le-extras-group${group.on ? ' is-on' : ''}`);
            const head = el('div', 'le-row le-extras-head');
            const name = el('input', 'le-input le-extras-group-name');
            name.type = 'text';
            name.value = group.nameNow;
            name.placeholder = 'Group name, like Sides';
            name.setAttribute('aria-label', 'Name of this group of extras');
            name.addEventListener('input', () => { group.nameNow = name.value; offerWords.textContent = offerSaid(); });
            head.append(name);
            if (group.isNew) {
                const drop = el('button', 'le-chip-x', '×');
                drop.type = 'button';
                drop.setAttribute('aria-label', 'Take out this new group');
                drop.addEventListener('click', () => { groups.splice(g, 1); draw(); });
                head.append(drop);
            }
            // the tick says what it does, in words beside it
            const offer = el('label', 'le-extras-offer');
            const tick = el('input', 'le-extras-tick');
            tick.type = 'checkbox';
            tick.checked = group.on;
            const offerSaid = () => `Offer ${group.nameNow.trim() || 'this group'} with this ${thing}`;
            const offerWords = el('span', '', offerSaid());
            tick.addEventListener('change', () => { group.on = tick.checked; box.classList.toggle('is-on', group.on); });
            offer.append(tick, offerWords);
            box.append(head, offer);
            const rows = el('div', 'le-extras-rows');
            group.rows.forEach((row, r) => {
                const line = el('div', 'le-row le-extras-row');
                const rowName = el('input', 'le-input le-extras-name');
                rowName.type = 'text';
                rowName.value = row.nameNow;
                rowName.placeholder = 'Extra, like Fried plantain';
                rowName.setAttribute('aria-label', `${group.nameNow || 'Group'}: extra ${r + 1}`);
                rowName.addEventListener('input', () => { row.nameNow = rowName.value; });
                const rowPrice = el('input', 'le-input le-extras-price');
                rowPrice.type = 'text';
                rowPrice.inputMode = 'decimal';
                rowPrice.value = row.priceNow;
                rowPrice.placeholder = sample ? `Price, like ${sample}` : 'Price';
                rowPrice.setAttribute('aria-label', `Price of ${row.nameNow || `extra ${r + 1}`}`);
                rowPrice.addEventListener('input', () => { row.priceNow = rowPrice.value; });
                const gone = el('button', 'le-chip-x', '×');
                gone.type = 'button';
                gone.setAttribute('aria-label', `Take out ${row.nameNow || `extra ${r + 1}`}`);
                gone.addEventListener('click', () => {
                    if (!row.isNew) group.removed.push(row.id);
                    group.rows.splice(r, 1);
                    draw();
                });
                line.append(rowName, rowPrice, gone);
                rows.append(line);
            });
            if (!group.rows.length) rows.append(el('p', 'le-hint', 'No extras in this group yet. Add each one with its price.'));
            const add = el('button', 'le-link-btn le-extras-add', '+ Add an extra');
            add.type = 'button';
            const full = group.most !== null && group.rows.length >= group.most;
            add.disabled = full;
            if (full) add.title = `A group holds ${group.most} extras at most.`;
            add.addEventListener('click', () => {
                group.rows.push({ id: null, nameNow: '', priceNow: '', isNew: true });
                draw();
                box.querySelector('.le-extras-row:last-of-type .le-extras-name')?.focus();
            });
            box.append(rows, add);
            if (!group.isNew) box.append(el('p', 'le-hint le-extras-shared', `A change here shows wherever ${group.nameNow.trim() || 'this group'} is offered.`));
            holder.append(box);
        });
        if (!groups.length) holder.append(el('p', 'le-hint', 'No extras yet. Add a group, like Sides, then each extra in it with its price.'));
        newGroup.disabled = !roomForGroups();
        newGroup.title = newGroup.disabled ? `This design shows ${mostGroups} groups at most.` : '';
    };
    newGroup.addEventListener('click', () => {
        if (!roomForGroups()) return;
        groups.push({ value: null, listKey: null, headingKey: '', name: '', nameNow: '', items: [], most: groups[0]?.most ?? null, isNew: true, on: true,
            rows: [{ id: null, nameNow: '', priceNow: '', isNew: true }], removed: [] });
        draw();
        holder.querySelector('.le-extras-group:last-child .le-extras-group-name')?.focus();
    });
    draw();

    const filled = (row) => row.nameNow.trim() !== '' || row.priceNow.trim() !== '';
    const rowChanged = (row) => row.isNew ? filled(row) : (row.nameNow.trim() !== row.name || row.priceNow.trim() !== row.price);
    const tickedNow = () => groups.filter((group) => group.on && (!group.isNew || group.nameNow.trim())).map((group) => group.value ?? `new:${groups.indexOf(group)}`);
    const isChanged = () => groups.some((group) => (group.isNew ? group.nameNow.trim() !== '' || group.rows.some(filled)
        : group.nameNow.trim() !== group.name || group.removed.length > 0 || group.rows.some(rowChanged)))
        || tickedNow().length !== before.size || tickedNow().some((value) => !before.has(value));

    // what stops the save, said before anything is saved
    const check = () => {
        for (const group of groups) {
            const used = group.rows.filter(filled);
            if (group.isNew && !group.nameNow.trim() && !used.length) continue;
            if (!group.nameNow.trim()) return group.isNew ? 'Give the new group of extras a name, like Proteins.' : 'Give each group of extras a name.';
            for (const row of used) {
                if (!row.nameNow.trim()) return `Give the extra at ${row.priceNow.trim()} in ${group.nameNow.trim()} a name.`;
                if (!/\d/.test(row.priceNow)) return `Give ${row.nameNow.trim()} a price, like ${sample || '4.00'}.`;
            }
        }

        return '';
    };

    const save = async () => {
        const problem = check();
        if (problem) throw new Error(problem);
        let touched = false;
        const values = [];
        for (const group of groups) {
            const used = group.rows.filter(filled);
            if (group.isNew) {
                if (!group.nameNow.trim()) continue;
                const made = await host.newGroup(choice, group.nameNow.trim());
                touched = true;
                group.listKey = made.listKey;
                group.value = made.value;
            } else {
                if (group.nameNow.trim() !== group.name && group.headingKey) {
                    await host.save(group.headingKey, group.nameNow.trim(), `Group of extras renamed: “${group.name}” is now “${group.nameNow.trim()}”`);
                    touched = true;
                }
                for (const row of used.filter((one) => !one.isNew)) {
                    if (row.nameNow.trim() !== row.name && row.nameKey) await host.save(row.nameKey, row.nameNow.trim(), `Extra renamed: “${row.name}” is now “${row.nameNow.trim()}”`);
                    if (row.priceNow.trim() !== row.price && row.priceKey) await host.save(row.priceKey, host.priceLike(row.priceNow.trim()), `Price of “${row.nameNow.trim()}”: ${host.priceLike(row.priceNow.trim())}`);
                    touched = touched || rowChanged(row);
                }
                // an existing extra emptied in both boxes is taken out, as × does
                const emptied = group.rows.filter((row) => !row.isNew && !filled(row)).map((row) => row.id);
                const gone = [...group.removed, ...emptied];
                if (gone.length) {
                    await host.removeExtras(choice, group.listKey, gone, `${group.nameNow.trim()}: ${gone.length === 1 ? 'an extra' : `${gone.length} extras`} taken out`);
                    touched = true;
                }
            }
            for (const row of used.filter((one) => one.isNew)) {
                await host.addExtra(choice, { group: group.listKey, name: row.nameNow.trim(), price: row.priceNow.trim() });
                touched = true;
            }
            if (group.on && group.value) values.push(group.value);
        }
        // groups the page draws that this form did not show (none, as it shows every one) keep their ticks
        for (const value of ticked) if (!groups.some((group) => group.value === value) && !values.includes(value)) values.push(value);
        if (touched) host.forget?.();

        return values;
    };

    return { field, isChanged, check, save };
};
