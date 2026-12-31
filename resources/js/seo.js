/**
 * Page title, search description and share image for hosted sites. `pickImage`
 * opens the editor's own picture chooser (upload, free photos, or generate with
 * credits) and resolves to the chosen picture's address, or null.
 */
export const renderSeoPanel = ({ container, config, save, done, notify, pickImage = null, writeWithAi = null, suggested = null, doc = document }) => {
    const titleConfig = config?.title ?? {};
    const initial = {
        title: titleConfig.title ?? doc.title,
        description: config?.description ?? doc.querySelector('meta[name="description"]')?.content ?? '',
        image: config?.image ?? doc.querySelector('meta[property="og:image"]')?.content ?? '',
        siteName: config?.siteName ?? doc.querySelector('meta[property="og:site_name"]')?.content ?? '',
        answers: answersOf(config?.answers),
    };
    const pending = { ...initial, answers: answersOf(initial.answers) };
    // what Ask AI wrote for this page (owner, 31 Dec 2026: "let AI write the SEO, AEO. GEO ... show the preview"): put in
    // the boxes and the previews, saved only when the owner presses Save SEO
    if (suggested) {
        if (typeof suggested.title === 'string' && suggested.title.trim()) pending.title = suggested.title.trim();
        if (typeof suggested.description === 'string' && suggested.description.trim()) pending.description = suggested.description.trim();
        if (config?.answersKey && (typeof suggested.summary === 'string' || Array.isArray(suggested.faqs))) {
            pending.answers = answersOf({ summary: suggested.summary ?? pending.answers.summary, faqs: suggested.faqs ?? pending.answers.faqs });
        }
    }
    const originals = {
        title: doc.title,
        metas: ['meta[property="og:title"]', 'meta[name="twitter:title"]', 'meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]', 'meta[property="og:image"]', 'meta[name="twitter:image"]', 'meta[property="og:site_name"]']
            .map((selector) => [selector, doc.querySelector(selector)?.getAttribute('content') ?? null]),
    };
    const el = (tag, className, text) => {
        const node = doc.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    const setMeta = (selector, attr, key, content) => {
        let node = doc.querySelector(selector);
        if (!node) {
            node = doc.createElement('meta');
            node.setAttribute(attr, key);
            doc.head.append(node);
        }
        node.setAttribute('content', content);
    };
    const preview = el('div', 'le-seo-preview');
    const previewTitle = el('strong', 'le-seo-preview-title');
    const previewAddress = el('span', 'le-seo-preview-address', doc.defaultView?.location?.host ?? 'Your website');
    const previewDescription = el('span', 'le-seo-preview-description');
    preview.append(previewTitle, previewAddress, previewDescription);
    const titleInput = el('input', 'le-input');
    titleInput.maxLength = 120;
    titleInput.value = pending.title;
    titleInput.setAttribute('aria-label', 'Page title');
    const descriptionInput = el('textarea', 'le-input');
    descriptionInput.rows = 4;
    descriptionInput.maxLength = 320;
    descriptionInput.value = pending.description;
    descriptionInput.setAttribute('aria-label', 'Search description');
    const titleField = el('label', 'le-field', 'Page title');
    titleField.append(titleInput, el('span', 'le-hint', 'Browser tabs, search results and link previews. Up to 120 characters.'));
    const descriptionField = el('label', 'le-field', 'Search description');
    descriptionField.append(descriptionInput, el('span', 'le-hint', 'A short summary shown in search results and link previews. Up to 320 characters.'));
    const siteNameInput = el('input', 'le-input');
    siteNameInput.maxLength = 120;
    siteNameInput.value = initial.siteName;
    siteNameInput.setAttribute('aria-label', 'Website name');
    const siteNameField = el('label', 'le-field', 'Website name');
    siteNameField.append(siteNameInput, el('span', 'le-hint', 'Shown as the name of your website when links are shared.'));
    // The picture a shared link shows, previewed the way a chat or a feed shows it.
    const share = el('div', 'le-seo-share');
    const shareShot = el('div', 'le-seo-share-shot');
    const shareImg = el('img');
    shareImg.alt = '';
    shareShot.append(shareImg);
    const shareWords = el('div', 'le-seo-share-words');
    const shareHost = el('span', 'le-seo-share-host', doc.defaultView?.location?.host ?? 'Your website');
    const shareTitle = el('strong', 'le-seo-share-title');
    const shareDescription = el('span', 'le-seo-share-description');
    shareWords.append(shareHost, shareTitle, shareDescription);
    share.append(shareShot, shareWords);
    const imageRow = el('div', 'le-row');
    const chooseImage = el('button', 'le-chip-btn', 'Choose a share image');
    chooseImage.type = 'button';
    const ownImage = el('button', 'le-link-btn', "Use the design's own");
    ownImage.type = 'button';
    imageRow.append(chooseImage, ownImage);
    chooseImage.hidden = !pickImage || !config?.imageKey;
    chooseImage.addEventListener('click', async () => {
        try {
            const url = await pickImage();
            if (url) { pending.image = url; update(); }
        } catch (error) {
            notify(error?.message || 'That picture could not be used.');
        }
    });
    ownImage.addEventListener('click', () => { pending.image = ''; update(); });
    /*
     * In AI answers (AEO and GEO): a short summary of the page and the questions it answers, which assistants such as
     * ChatGPT and Google's AI Overviews quote. Published as the page's FAQ structured data and in the website's llms.txt.
     */
    const answersBox = el('div', 'le-seo-answers');
    const summaryInput = el('textarea', 'le-input');
    summaryInput.rows = 3;
    summaryInput.maxLength = 600;
    summaryInput.value = pending.answers.summary;
    summaryInput.setAttribute('aria-label', 'Summary for AI answers');
    const summaryField = el('label', 'le-field', 'Summary for AI answers');
    summaryField.append(summaryInput);
    const faqList = el('div', 'le-seo-faqs');
    const addFaq = el('button', 'le-link-btn', '+ Add a question');
    addFaq.type = 'button';
    const answerPreview = el('div', 'le-seo-answer');
    const drawFaqs = () => {
        faqList.replaceChildren(...pending.answers.faqs.map((faq, n) => {
            const row = el('div', 'le-seo-faq');
            const q = el('input', 'le-input');
            q.maxLength = 200;
            q.value = faq.q;
            q.placeholder = 'A question customers ask';
            q.setAttribute('aria-label', `Question ${n + 1}`);
            const a = el('textarea', 'le-input');
            a.rows = 2;
            a.maxLength = 600;
            a.value = faq.a;
            a.placeholder = 'The answer, from this page';
            a.setAttribute('aria-label', `Answer ${n + 1}`);
            const remove = el('button', 'le-link-btn', 'Remove');
            remove.type = 'button';
            q.addEventListener('input', () => { faq.q = q.value; update(); });
            a.addEventListener('input', () => { faq.a = a.value; update(); });
            remove.addEventListener('click', () => { pending.answers.faqs.splice(n, 1); drawFaqs(); update(); });
            row.append(q, a, remove);

            return row;
        }));
        addFaq.hidden = pending.answers.faqs.length >= MAX_FAQS;
    };
    addFaq.addEventListener('click', () => { pending.answers.faqs.push({ q: '', a: '' }); drawFaqs(); update(); faqList.querySelector('.le-seo-faq:last-child input')?.focus(); });
    summaryInput.addEventListener('input', () => { pending.answers.summary = summaryInput.value; update(); });
    answersBox.append(summaryField, el('div', 'le-field-label', 'Questions this page answers'), faqList, addFaq, el('div', 'le-section-heading', 'How an AI answer can use it'), answerPreview);
    drawFaqs();
    const write = el('button', 'le-btn le-seo-write', suggested ? 'Write it again with Ask AI' : 'Write it with Ask AI');
    write.type = 'button';
    write.addEventListener('click', () => writeWithAi?.());
    const writeRow = el('div', 'le-seo-write-row');
    writeRow.append(write, el('span', 'le-hint', 'Uses 1 AI credit. Nothing changes until you press Save SEO.'));
    const actions = el('div', 'le-row le-seo-actions');
    const cancel = el('button', 'le-btn-outline', 'Discard');
    cancel.type = 'button';
    const saveButton = el('button', 'le-btn', 'Save SEO');
    saveButton.type = 'button';
    saveButton.disabled = true;
    actions.append(cancel, saveButton);
    container.replaceChildren(
        ...(suggested ? [el('p', 'le-seo-suggested', 'Ask AI wrote these from this page. Check the previews, change any words, then press Save SEO.')] : []),
        ...(writeWithAi ? [writeRow] : []),
        titleField, descriptionField, ...(config?.siteNameKey ? [siteNameField] : []), el('div', 'le-section-heading', 'Search preview'), preview,
        el('div', 'le-section-heading', 'When it is shared'), share,
        el('p', 'le-hint', 'The picture shown when someone shares this page in a chat or a post. Upload one, pick a free photo, or make one with credits. Wide pictures (1200 by 630) fill the card best.'),
        imageRow,
        ...(config?.answersKey ? [el('div', 'le-section-heading', 'In AI answers'), answersBox] : []),
        actions,
    );
    const update = () => {
        const title = pending.title.trim() || titleConfig.defaultTitle || originals.title;
        const description = pending.description.trim() || config?.defaultDescription || '';
        doc.title = title;
        setMeta('meta[property="og:title"]', 'property', 'og:title', title);
        setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
        const siteName = pending.siteName.trim() || config?.defaultSiteName || initial.siteName;
        if (siteName) setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', siteName);
        setMeta('meta[name="description"]', 'name', 'description', description);
        setMeta('meta[property="og:description"]', 'property', 'og:description', description);
        setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
        previewTitle.textContent = title || 'Your page title';
        previewDescription.textContent = description || 'Add a short description of this page.';
        const image = pending.image || config?.defaultImage || '';
        if (pending.image) {
            setMeta('meta[property="og:image"]', 'property', 'og:image', pending.image);
            setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', pending.image);
        }
        shareShot.classList.toggle('is-empty', !image);
        if (image) shareImg.src = image; else shareImg.removeAttribute('src');
        shareTitle.textContent = previewTitle.textContent;
        shareDescription.textContent = previewDescription.textContent;
        ownImage.hidden = !config?.imageKey || pending.image === '' || pending.image === (config?.defaultImage ?? '');
        const answers = answersOf(pending.answers);
        answerPreview.replaceChildren(
            el('p', 'le-seo-answer-summary', answers.summary || 'Add a short summary of what this page offers, who it is for and where.'),
            ...answers.faqs.filter((faq) => faq.q && faq.a).slice(0, 3).map((faq) => {
                const one = el('div', 'le-seo-answer-faq');
                one.append(el('strong', '', faq.q), el('span', '', faq.a));
                return one;
            }),
            el('span', 'le-seo-answer-source', `Source: ${doc.defaultView?.location?.host ?? 'your website'}`),
        );
        saveButton.disabled = !suggested && sameAnswers(answers, initial.answers) && pending.title === initial.title
            && pending.description === initial.description
            && pending.image === initial.image
            && pending.siteName === initial.siteName;
    };
    const restore = () => {
        doc.title = originals.title;
        for (const [selector, value] of originals.metas) {
            const node = doc.querySelector(selector);
            if (value === null) node?.remove();
            else if (node) node.setAttribute('content', value);
        }
    };
    titleInput.addEventListener('input', () => { pending.title = titleInput.value; update(); });
    descriptionInput.addEventListener('input', () => { pending.description = descriptionInput.value; update(); });
    siteNameInput.addEventListener('input', () => { pending.siteName = siteNameInput.value; update(); });
    cancel.addEventListener('click', () => { restore(); done(''); });
    saveButton.addEventListener('click', async () => {
        const fields = [];
        if (titleConfig.key && pending.title !== initial.title) fields.push([titleConfig.key, pending.title, 'the page title']);
        if (config?.descriptionKey && pending.description !== initial.description) fields.push([config.descriptionKey, pending.description, 'the search description']);
        if (config?.imageKey && pending.image !== initial.image) fields.push([config.imageKey, pending.image === (config?.defaultImage ?? '') ? '' : pending.image, 'the share picture']);
        if (config?.siteNameKey && pending.siteName !== initial.siteName) fields.push([config.siteNameKey, pending.siteName, 'the website name']);
        const answers = answersOf(pending.answers);
        if (config?.answersKey && !sameAnswers(answers, initial.answers)) {
            const kept = trimmed(answers);
            fields.push([config.answersKey, kept.summary || kept.faqs.length ? JSON.stringify(kept) : '', 'the AI answers']);
        }
        if (!fields.length) return;
        saveButton.disabled = true;
        saveButton.textContent = 'Saving…';
        try {
            // each named, so History says "Page title: …" rather than "Words: …"
            for (const [key, value, what] of fields) await save(key, value, what);
            // kept as what the tab starts from next time, so it is drawn again without reloading the page (owner,
            // 5 Dec 2026: "make sure no reload happens when on drawer changing anything"); the page's head already says it
            if (config) {
                if (config.title) config.title.title = pending.title;
                config.description = pending.description;
                config.image = pending.image;
                config.siteName = pending.siteName;
                config.answers = trimmed(answersOf(pending.answers));
            }
            done('SEO saved ✓. Publish to put it on your website.', { inPlace: true });
        } catch (error) {
            saveButton.disabled = false;
            saveButton.textContent = 'Save SEO';
            notify(error?.message || 'Your SEO details could not be saved.');
        }
    });
    update();
    return { unpreview: restore };
};

const MAX_FAQS = 8;

/** A page's summary and questions for AI answers, tidied: questions without words left out, at most eight. */
export const answersOf = (answers) => {
    const read = typeof answers === 'string' ? (() => { try { return JSON.parse(answers); } catch { return null; } })() : answers;
    const faqs = Array.isArray(read?.faqs) ? read.faqs : [];

    return {
        summary: typeof read?.summary === 'string' ? read.summary.slice(0, 600) : '',
        faqs: faqs.filter((faq) => faq && (typeof faq.q === 'string' || typeof faq.a === 'string'))
            .map((faq) => ({ q: String(faq.q ?? '').slice(0, 200), a: String(faq.a ?? '').slice(0, 600) }))
            .slice(0, MAX_FAQS),
    };
};

const sameAnswers = (a, b) => JSON.stringify(trimmed(a)) === JSON.stringify(trimmed(b));
const trimmed = (answers) => ({
    summary: answers.summary.trim(),
    faqs: answers.faqs.map((faq) => ({ q: faq.q.trim(), a: faq.a.trim() })).filter((faq) => faq.q && faq.a),
});
