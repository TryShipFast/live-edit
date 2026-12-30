import { withSvgNamespace } from './svg.js';
import { createChrome } from './chrome.js';
import { placeOfCard } from './card-place.js';
import { renderConnectedList, connectionOf, fromTheLink, fromTheLinkWords, showEveryLinksRows } from './connected-list.js';
import { toolbarIcon } from './toolbar-icons.js';
import { createTeam, splitChanges, TEAM_CSS } from './team.js';
import { describeVersion, versionsWorthShowing } from './history.js';
import { itemIdsOf, newItemIn, wordsForNewItem } from './new-item-words.js';
import { glyphIcon } from './glyphs.js';
import { keepClearOfTheBar } from './clear-of-the-bar.js';
import { openDialogsInPlace } from './dialogs-in-place.js';
import { PAIRINGS, PALETTES, brandChoices, renderBrandPanel } from './brand.js';
import { BRAND_NAMES, COLOUR_KEYS, TYPE_KEYS, asMade, pairingNamed, paletteNamed } from './changes-as-made.js';
import { MOVE_LABELS, movedOrder, placesToMove } from './moves.js';
import { keptWithTheSavedOrder, takeTheHostsListsInto } from './hosts-lists.js';

/** The marks a template puts on the business's own facts, each with the Branding setting it shows. */
const BRAND_FIELDS = [
    ['data-logo', 'brand.logo'], ['data-brand-name', 'brand.name'], ['data-brand-phone', 'brand.phone'],
    ['data-brand-phone-2', 'brand.phone-2'], ['data-brand-whatsapp', 'brand.whatsapp'], ['data-brand-email', 'brand.email'],
    ['data-brand-address', 'brand.address'],
];
// A link marked "link" only follows the brand for where it leads; its own words stay the owner's to edit.
const BRANDED = BRAND_FIELDS.map(([marker]) => `[${marker}]:not([${marker}="link"])`).join(', ');
/*
 * A shop's terms, written as words on many pages (the delivery price in the bag, the checkout, the footer; the
 * free-delivery threshold; the code on offer and its percent). The Shop tab saves every copy at once; editing one copy
 * on the page changed that copy only, and the page could say one delivery price while the bag charged another (owner,
 * 2 Nov 2026: "if some words are shop settings bound, should they be editable or asked to edit it via the shop").
 * Where the site has a Shop tab, pressing one opens it at that term; the words around it stay editable here.
 */
// (a booking's deposit and a gift card's amounts too: each opens its part of the Shop tab)
const SHOP_TERMS = '[data-kit-rate], [data-kit-free-over], [data-kit-deal-code], [data-kit-deal-percent], [data-kit-deposit], [data-kit-gift-amount]';
const shopTermsHere = () => Boolean(window.liveEditShop);
import { computedOf, computedKind } from './computed.js';
import { uploadWidget } from './upload.js';
import { renderSeoPanel } from './seo.js';
import { productCardsSaid } from './product-cards-said.js';
import { attachADownload, downloadAttachedWords, jsonObjectAt, mainShopCollection, priceLike, renderShopPanel, shopPriceSample, withWhatsappNumber } from './shop.js';
import { PRODUCT_VIDEO_BYTES, photoShown, photoSwapped, productChanged, renderProductForm, renderProductsList } from './product-form.js';
import { showTheSavedPhotos } from './saved-photos.js';
import { cardOf as productCardOf, cardSettingsChanged, listsOf as listsInCard, renderCardParts } from './card-parts.js';
import { lineForPart, rowsFrom } from './made-from.js';
import { renderCsvImport, renderNewCollection, renderSearchPanel, renderTableEditor } from './collections-panel.js';
import { renderImport, undoTheLastImport, UNDO_KEY } from './catalogue.js';
import { AT_THE_TOP, aChartOrTable, addedWith, besidePlace, describeStructure, factTargets, hrefTo, legalPageCopy, namesItsPage, newAddedId, pageSharedByCards, nounFor, orderWith, pageBase, pageOfLink, firstLike, makeCategory, renderCategoryProducts, renderNewCategory, renderNewPage, renderSectionBrowser, renamedPageAddress, OWN_START } from './pages.js';
import { legalPageStart, menuOrder, renderPagesList, startsOffered, whenSaid } from './pages-list.js';
import { LEAVE_QUESTION, guardLeaving } from './unsaved.js';
import { insertionNear, sectionName, sectionUnder, shownSectionLists, shownSections } from './section-inserter.js';
import { DETAIL_MODE, addressBeside, copiedItemSettings, copiedStyles, copyPageForCard, deletablePage, deletePage, detailAddress, detailFactTargets, keyMap, linksTo, linksWarning, showOnlyTheDetail } from './card-page.js';
import { renderChoice, choiceKey as choiceKeyOf, choicesOf as choicesOfList, controlsFor, forgetChoicePages, optionsFor as optionsForChoice, pageAddressFor, pagesForChoices } from './choice.js';
import { COLLECTION_CHIPS, collectionItemOf, collectionPlaceOf, firstCollectionNameIn, freshCollection, keptCollectionsIn, offeredOnIn, shopGroupOf, shopHintOf, shopNewHintOf, shopOrderOf, shopSectionOf, shopThingOf } from './collections-here.js';
import { COL, COLUMNS, SKU_TAKEN, choosableCollections, rowCollections, collectionsCell, collectionsOfCell, collectionsSaid, gridRows, keepSizesInStep, keptRead, priceAsWritten, productsPlan, readProduct, readShownProduct, rowCells, sharedSkus, shownColumns, stockOfSize, watchedBy, stillHolds } from './products.js';
import { SALE_HEADS, SALE_KINDS, STOCK_HEAD, amountOf, dayOf, endSaid, flashSalePlan, priceStyleOf, saleFor, writePrice, keepRowInStep, keptProduct, ownPriceOf, ownPricesAmong, readSale, saleLabel, saleLineOf, saleAsked, saleRow, sizeKey, sizesSummary, stockFor, stockPlan, todayIs, withWrites } from './sale.js';
import { TYPES as FORM_TYPES, changeForm, definitionOf as formDefinitionOf, seedForm } from './forms.js';
import { renderFormBuilder } from './form-builder.js';
import { PENDING as EMBED_PENDING, anEmbed, embedOf, renderMapPanel, renderVideoPanel, saveMap, saveVideo } from './embeds.js';
import { cleanAddress } from './embed-links.js';
// plays a video on a press and draws a map in the editor too (the page's own copy, where it has one, is the same file)
import './kit-embeds.js';
import { chartRowOf, renderChartPanel, renderChartRow, renderDataGrid, renderTableControls, renderTablePanel } from './data-panel.js';
import { KINDS as CHART_KINDS, chartData, chartOf, itemContext as chartItemContext, kindOf as chartKindOf, tableOf as kitTableOf } from './data-kit.js';
import { commonQuestions, listGuides, profileFor, shopQuestions } from './help.js';
import { dropdownTriggerFrom } from './dropdown-trigger.js';
import { anOrA, clickedName, itemNoun, partName } from './part-name.js';
import { addressFromTheRoot } from './site-address.js';
import { biggestThatFits, howMuchSurvives, inSourcePixels, movedWithin, whatIsThereNow } from './fitting.js';
import { attrsWorthSending, creditWorthSending } from './only-what-changed.js';
import { attachProse, PROSE, PROSE_CSS, isProseKey, postSaid } from './prose-editor.js';
import { confirm as confirmChange, expectChange, takeExpected } from './verify.js';
import { apiRequestFor, attributeOf, backgroundImageOf, classListWith, declaredStyleProps, displayedValue, iconNamesIn, isJsonResponse, looksLikeAPicture, orderedIcons, ownTextOf, parseEditKey, requestInit, stylePropsFor, interactiveTarget, nameOfControl, givesUpAfter, ranOutOfTime, WAITS_AT_MOST, wordsEditedElsewhere, PUTS_BACK, worthReverting, shownWords, heardNotSeen, styledWordsIn, looksLikeAConsentNote, nameForWords, withAnotherDate, dateShownIn } from './support.js';

/**
 * "Keep all of it", as distinct from "no choice was made".
 *
 * Produced where the crop sheet is built and read where the upload is sent,
 * which are two different closures - so it lives here rather than being a
 * string typed out twice and only wrong once.
 *
 * A string rather than a flag object because it travels through the same
 * variable a rectangle does, and anything truthy that is not a rectangle has
 * to be unmistakable where it lands.
 */
export const WHOLE_PICTURE = 'whole';


/**
 * Start only once the host page has finished loading.
 *
 * A bought theme runs its own setup: jQuery plugins, preload fades, scroll
 * reveals. Mounting the editor and toggling the `editing` class while that is
 * still in flight raced with it and left the page blank. The editor is a guest
 * here, so it waits for the host to finish before touching anything.
 */
const bootLiveEdit = () => {

    /* --------------------- the pictures a stylesheet holds --------------------- */

    /*
     * Asked for here as well as in boot.js, because there are two ways in and
     * only one of them went through boot.
     *
     * WordPress loads this file directly: its plugin has already done the
     * tagging on the server and hands us a token, which boot.js would
     * overwrite with a null. So the background pass — written because a page
     * builder keeps its hero in a stylesheet, which is exactly what a bought
     * WordPress template does — ran everywhere except there.
     *
     * The call is idempotent, so a page that did come through boot.js does not
     * pay for it twice, and a failure costs the backgrounds rather than the
     * editor.
     */
    const api = window.liveEditApi;

    // A locked edit is rejected by the API regardless. Learn a remote
    // session's permission so the editor does not invite somebody to make a
    // change they cannot save. Host-authenticated adapters already decide who
    // may edit, and have no remote session token to ask about.
    let mayEditLocked = true;
    /*
     * Whether this person may publish: false only when somebody says so (the session's
     * `may_publish`, from their grant's "Can publish", or the host's
     * `liveEditPublishing.mayPublish`). Unknown is allowed, as before; the server decides anyway.
     */
    let mayPublish = window.liveEditPublishing?.mayPublish === false ? false : null;
    const publishRightKnown = new Set();
    const learnedPublishRight = (value) => {
        if (value === false) mayPublish = false;
        publishRightKnown.forEach((tell) => tell());
    };
    if (api?.base && api?.site && api?.token) {
        mayEditLocked = null;
        fetch(`${String(api.base).replace(/\/$/, '')}/${api.site}/session`, {
            headers: { Accept: 'application/json', Authorization: `Bearer ${api.token}` },
        }).then((response) => response.ok ? response.json() : null).then((payload) => {
            mayEditLocked = payload?.session?.valid ? payload.session.may_edit_locked === true : false;
            if (payload?.session?.valid) learnedPublishRight(payload.session.may_publish);
        }).catch(() => { mayEditLocked = false; });
    }

    if (api?.base && api?.site) {
        import('./autotag.js')
            .then((m) => m.ensureBackgroundsAreFound({ base: api.base, site: api.site, key: api.token }))
            .catch((error) => console.warn('[live-edit] could not look for backgrounds:', error.message));
    }

    /*
     * And keep the words the page arrived with.
     *
     * A page that fetches its content sets this up itself once it has applied
     * it. A page baked by a server never runs that file at all — WordPress
     * loads this one directly — so without asking here, the adapter serving
     * the most theme-heavy sites in the product would be the only one with no
     * defence against a theme rewriting them.
     *
     * Only for somebody editing, which is who this file loads for: a visitor
     * seeing a theme's own words for a moment is a smaller thing than every
     * visitor paying to watch for it.
     */
    if (!window.liveEditContent) {
        import('./content.js')
            .then((m) => m.defendContent(document))
            .catch((error) => console.warn('[live-edit] could not guard this page\'s content:', error.message));
    }

    /* ------------------------------- login modal ------------------------------- */

    const loginModal = document.querySelector('[data-login-modal]');

    if (loginModal) {
        const openModal = () => {
            loginModal.classList.remove('hidden');
            loginModal.classList.add('flex');
            loginModal.querySelector('input[type=email]')?.focus();
        };
        const closeModal = () => {
            loginModal.classList.add('hidden');
            loginModal.classList.remove('flex');
        };

        document.querySelectorAll('[data-login-open]').forEach((link) => {
            link.addEventListener('click', (event) => {
                event.preventDefault();
                openModal();
            });
        });
        loginModal.querySelector('[data-login-close]')?.addEventListener('click', closeModal);
        loginModal.addEventListener('click', (event) => {
            if (event.target === loginModal) closeModal();
        });

        if (loginModal.dataset.error === '1') openModal();
    }

    /* --------------------------------- live edit -------------------------------- */

    if (document.body.hasAttribute('data-admin')) {
        const csrf = document.body.dataset.csrf;

        /*
         * Saves reload the page; keep the editor where they were working. Where the page fades from one page to the
         * next (an editor page that asks for it: style[data-editor-fade], @view-transition), the page is asked again
         * as a navigation to itself, which the browser fades across with no flash, rather than a reload, which it
         * does not (owner, 9 Dec 2026: "the reload is a bug"). Anywhere else, a reload as before.
         */
        const reloadPreservingScroll = () => {
            sessionStorage.setItem('tb_scroll', String(window.scrollY));
            if (document.querySelector('style[data-editor-fade]')) {
                window.location.replace(window.location.href.split('#')[0]);

                return;
            }
            window.location.reload();
        };
        const savedScroll = sessionStorage.getItem('tb_scroll');
        if (savedScroll !== null) {
            sessionStorage.removeItem('tb_scroll');
            // at once: a design that scrolls smoothly (html { scroll-behavior: smooth }) glided down from the top
            window.scrollTo({ top: Number(savedScroll), behavior: 'instant' });
        }

        // The editor's UI is the package's own overlay in a shadow root, so the
        // host theme's CSS can neither style it nor be broken by it.
        const ui = createChrome();
        // Team editing (team.js); set once the request helpers exist.
        let team = null;
        // The site's own fixed things (a phone's Book bar, a cookie notice) lifted clear of the bar while editing.
        keepClearOfTheBar({
            bar: ui.toolbar,
            also: [ui.chatDock],
            isEditing: () => document.body.classList.contains('editing'),
            skip: (element) => element === ui.root || ui.root.contains(element),
        });
        // A site's modal dialogs (a phone menu, a lightbox) open in place, so the editor stays usable over them.
        const reopenDialogsInPlace = openDialogsInPlace();

        /**
         * Tell the client something went wrong, in the editor's own voice.
         *
         * window.alert was doing this. It works, in that the message is
         * impossible to miss, and it is wrong in three ways: it stops the
         * page dead until somebody clicks, it looks like the browser talking
         * rather than the editor, and it sat beside a toast system used for
         * every other message, so a refused save and a successful one arrived
         * through different machinery.
         *
         * Long, because a refusal is usually a sentence worth reading, and
         * unlike an alert a toast will not wait for you.
         */
        const notify = (message) => ui.toast(String(message ?? '').trim() || 'Something went wrong.', 9000);

        const toastMessage = sessionStorage.getItem('tb_toast');
        if (toastMessage) {
            sessionStorage.removeItem('tb_toast');
            ui.toast(toastMessage);
        }

        /**
         * Did the last change actually arrive?
         *
         * "Saved" has meant "the request returned 200", and every serious
         * fault this editor has had lived in the gap between the two: the data
         * really was stored, the page really did show the old version, and
         * nothing anywhere said so. This is the editor looking.
         *
         * A page that fetches its words is not itself until that has finished,
         * so this waits for the content applier to say it is done — and gives
         * up waiting rather than holding the editor hostage to it.
         */
        const pageSettled = () => new Promise((resolve) => {
            if (!window.liveEditContent || window.liveEditContentDone) {
                // Server-rendered, or already finished before this attached.
                resolve(window.liveEditContentDone ?? null);

                return;
            }

            const done = (event) => resolve(event?.detail ?? null);
            document.addEventListener('live-edit:content', done, { once: true });
            setTimeout(() => resolve(null), 5000);
        });

        pageSettled().then((content) => {
            const expected = takeExpected();

            // The words on the page are whatever was already in the file: the
            // change may be perfectly saved and simply not fetched. Saying so
            // is the point — this is the case that used to pass in silence.
            if (content?.failed) {
                // Two different things, and saying the wrong one is its own
                // fault. After a save, the save is the thing they are anxious
                // about. On an ordinary load nobody saved anything, and
                // opening with "Saved, but..." describes an action they did
                // not take \u2014 which reads as the editor having done something
                // behind their back.
                ui.toast(expected
                    ? 'Saved, but this page could not load the latest content, so it may be showing an older version. Reload to try again.'
                    : 'This page could not load your saved content, so it is showing the original. Nothing has been lost: reload to try again.', 9000);

                return;
            }

            const result = expected ? confirmChange(document, expected) : null;

            if (result && !result.ok) {
                console.warn('[live-edit] the change was saved but the page still shows:', result.saw, '\n  expected:', result.wanted);
                ui.toast('Saved, but this page is still showing the old version. Your change is stored; reload, and tell us if it stays this way.', 9000);
            }
        });

        /*
         * Detail mode: this page is a card's page, opened from the card in a
         * window over the list (card-page.js). Only its detail is shown, there
         * is no toolbar (the list's own is behind the window), and every save
         * tells the list, so closing the window shows what was saved.
         */
        const detailMode = new URLSearchParams(window.location.search).get('live-edit') === DETAIL_MODE
            && window.parent !== window;
        const tellTheCard = () => {
            if (!detailMode) return;
            try { window.parent.postMessage({ type: 'live-edit:detail-saved' }, window.location.origin); } catch { /* the list refreshes when it is next loaded */ }
        };

        const reloadWithToast = (message) => {
            tellTheCard();
            sessionStorage.setItem('tb_toast', message);
            reloadPreservingScroll();
        };

        /**
         * What to do once a change is stored.
         *
         * A server-rendered page has to be asked again to show new words, so
         * it reloads. A React page must not: the words are state, and handing
         * them to the provider re-renders just that element while the rest of
         * the page — scroll, open menus, whatever the visitor was doing —
         * stays where it was.
         *
         * An element that React does not drive, such as one inside a server
         * component, is not bound to any hook. The provider says so, and then
         * the page is refreshed after all rather than silently keeping the old
         * text on screen.
         */
        /*
         * The page brought up to date with what was saved, without reloading it (owner, 5 Dec 2026: "make sure no reload
         * happens when on drawer changing anything"): the saved drafts applied in place, as settle() does, and the
         * Publish count with them. False where it cannot be done here (no content API, a React host, a failed fetch):
         * the caller reloads then.
         */
        const refreshInPlace = async () => {
            const contentConfig = window.liveEditContent;
            if (window.__liveEditReact || !(contentConfig?.base && contentConfig?.site && contentConfig?.key)) return false;
            try {
                const { fetchContent, applyContent, applyStyles } = await import('./content.js');
                const payload = await fetchContent(contentConfig);
                applyContent(document, payload.settings ?? {});
                applyStyles(document, payload.styles ?? {});
                window.liveEditStyles = payload.styles ?? {};
                if (typeof payload.pending === 'number') {
                    window.liveEditPublishing = { ...(window.liveEditPublishing ?? {}), pending: payload.pending, version: payload.version ?? null };
                    document.dispatchEvent(new CustomEvent('live-edit:pending', { detail: window.liveEditPublishing }));
                }
                // the last post deleted, or one written: the list's own "+ Write a new post" follows
                showNewPostButtons(document.body.classList.contains('editing'));

                return true;
            } catch (error) {
                console.warn('[live-edit] could not refresh the page in place; reloading:', error.message);

                return false;
            }
        };
        const settle = async (message, key = null, value = null, forceContentRefresh = false) => {
            tellTheCard();
            const bridge = window.__liveEditReact;

            if (!bridge) {
                const contentConfig = window.liveEditContent;

                // Keep hosted editing sessions open after a draft is saved.
                // The content API returns all saved drafts, so each new value
                // can be applied without reloading or losing the place.
                if (contentConfig?.base && contentConfig?.site && contentConfig?.key && (forceContentRefresh || current?.kind !== "record")) {
                    try {
                        const { fetchContent, applyContent, applyStyles } = await import("./content.js");
                        const payload = await fetchContent(contentConfig);
                        closeDrawer(true);
                        applyContent(document, payload.settings ?? {});
                        applyStyles(document, payload.styles ?? {});
                        window.liveEditStyles = payload.styles ?? {};

                        if (typeof payload.pending === "number") {
                            window.liveEditPublishing = {
                                ...(window.liveEditPublishing ?? {}),
                                pending: payload.pending,
                                version: payload.version ?? null,
                            };
                            document.dispatchEvent(new CustomEvent("live-edit:pending", { detail: window.liveEditPublishing }));
                        }

                        ui.toast(message);
                        return;
                    } catch (error) {
                        console.warn("[live-edit] could not refresh saved drafts in place; reloading:", error.message);
                    }
                }

                reloadWithToast(message);
                return;
            }

            // apply(), not set(): the change is already stored, and set()
            // would send it a second time.
            const bound = key !== null && (bridge.apply ?? bridge.set)(key, value);

            ui.toast(message);

            if (!bound) {
                bridge.refresh();
            }
        };
        const { drawer, drawerTabs, drawerSubject, drawerTitle, drawerTrail, drawerFields, drawerDelete, toggleButton, statusText, linkHandle, bgHandle } = ui;

        let current = null;
        // The product grid can run a product's option action on this page or on the product page after a visit.
        // Keep Ask AI's action handler in the editor scope so both paths use the same saved list action.
        let chatAct = null;
        // Set with Undo, below: changes one panel saved together, undone together.
        let savedTogether = () => {};

        const fieldInput = (name, label, value, rows, rich = false) => {
            const wrap = document.createElement('label');
            wrap.className = 'le-field';
            wrap.append(label);
            const options = name === 'icon' ? window.liveEditIcons : (window.liveEditSelects ?? {})[name];
            const iconTemplates = document.querySelector('[data-icon-templates]');
            if (name === 'icon' && Array.isArray(options) && iconTemplates) {
                const hidden = document.createElement('input');
                hidden.type = 'hidden';
                hidden.name = name;
                hidden.value = value ?? '';
                const grid = document.createElement('div');
                grid.className = 'le-icons';
                options.forEach((icon) => {
                    const cell = document.createElement('button');
                    cell.type = 'button';
                    cell.title = icon;
                    cell.dataset.iconChoice = icon;
                    cell.className = 'le-icon' + (icon === hidden.value ? ' is-active' : '');
                    const template = iconTemplates.querySelector(`template[data-icon="${icon}"]`);
                    if (template) cell.append(template.content.cloneNode(true));
                    else cell.textContent = icon;
                    cell.addEventListener('click', () => {
                        hidden.value = icon;
                        grid.querySelectorAll('[data-icon-choice]').forEach((other) => {
                            const active = other.dataset.iconChoice === icon;
                            other.className = 'le-icon' + (active ? ' is-active' : '');
                        });
                        hidden.dispatchEvent(new Event('input', { bubbles: true }));
                    });
                    grid.append(cell);
                });
                wrap.append(hidden, grid);
                return wrap;
            }
            if (Array.isArray(options) && options.length <= 6) {
                const hidden = document.createElement('input');
                hidden.type = 'hidden';
                hidden.name = name;
                hidden.value = value ?? options[0];

                const choices = document.createElement('div');
                choices.className = 'le-choices';
                options.forEach((choice) => {
                    const pill = document.createElement('label');
                    pill.className = 'le-choice' + (choice === hidden.value ? ' is-selected' : '');
                    const radio = document.createElement('input');
                    radio.type = 'radio';
                    radio.name = 'le-choice-' + name;
                    radio.checked = choice === hidden.value;
                    radio.addEventListener('change', () => {
                        hidden.value = choice;
                        choices.querySelectorAll('.le-choice').forEach((other) => other.classList.remove('is-selected'));
                        pill.classList.add('is-selected');
                        hidden.dispatchEvent(new Event('input', { bubbles: true }));
                    });
                    pill.append(radio, document.createTextNode(choice));
                    choices.append(pill);
                });

                wrap.append(hidden, choices);
                return wrap;
            }

            let input;
            if (Array.isArray(options)) {
                input = document.createElement('select');
                options.forEach((choice) => {
                    const option = document.createElement('option');
                    option.value = choice;
                    option.textContent = choice;
                    option.selected = choice === value;
                    input.append(option);
                });
            } else {
                input = document.createElement('textarea');
                input.rows = rows;
                input.value = value ?? '';
            }
            input.name = name;
            input.className = 'le-input';

            if (input.tagName === 'TEXTAREA') {
                // Words, not a form field: give them room and let the box grow
                // with what is being written, so nobody edits a paragraph
                // through a three-line slot.
                input.classList.add('le-prose');
                // Measured from nothing: from 'auto' the box kept the height of its rows, so a
                // three-word button label opened in a six-line box. CSS min-height keeps a floor.
                const grow = () => {
                    if (!input.isConnected || !input.getClientRects().length) return;
                    input.style.height = '0px';
                    input.style.height = Math.min(input.scrollHeight + 2, 420) + 'px';
                };
                input.addEventListener('input', grow);
                input.addEventListener('focus', grow);
                // after the panel has laid out, which can be a frame after this field joins it
                requestAnimationFrame(() => requestAnimationFrame(grow));
            }

            if (rich && input.tagName === 'TEXTAREA') {
                const bar = document.createElement('div');
                bar.className = 'le-tools';
                const wrapSelection = (before, after) => {
                    const start = input.selectionStart;
                    const end = input.selectionEnd;
                    const selected = input.value.slice(start, end) || 'text';
                    input.setRangeText(before + selected + after, start, end, 'select');
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.focus();
                };
                const tool = (text, title, action, cls = '') => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.title = title;
                    button.textContent = text;
                    button.className = 'le-tool ' + cls;
                    button.addEventListener('click', action);
                    return button;
                };
                bar.append(
                    tool('B', 'Bold', () => wrapSelection('**', '**'), 'is-bold'),
                    tool('I', 'Italic', () => wrapSelection('*', '*'), 'is-italic'),
                    tool('Link', 'Insert link', () => {
                        const url = window.prompt('Link URL (https://\u2026 or /page):');
                        if (!url) return;
                        const start = input.selectionStart;
                        const end = input.selectionEnd;
                        const selected = input.value.slice(start, end) || 'link text';
                        input.setRangeText('[' + selected + '](' + url + ')', start, end, 'select');
                        input.dispatchEvent(new Event('input', { bubbles: true }));
                        input.focus();
                    })
                );
                const hint = document.createElement('span');
                hint.className = 'le-hint';
                hint.textContent = '**bold** \u00b7 *italic* \u00b7 [text](url)';
                bar.append(hint);
                wrap.append(bar);
            }

            wrap.append(input);
            return wrap;
        };


        /** What this element is, in words a non-technical editor recognises. */
        /*
         * What a click calls a part: the panel's title, the label on the page and the trail. Ask AI and voice are told
         * the same name from the same function (part-name.js clickedName; owner, 14 Nov 2026: "the ai ask only needs to
         * learn how the live edit gets the labels when click and replicate same when texted").
         */
        const describeElement = (element) => clickedName(element);

        /** A computed colour as a hex the picker understands; '' when transparent. */
        const rgbToHex = (value) => {
            const parts = String(value).match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
            if (!parts || (parts[4] !== undefined && Number(parts[4]) === 0)) return '';

            return '#' + [1, 2, 3].map((i) => Number(parts[i]).toString(16).padStart(2, '0')).join('');
        };

        /** The image an element is actually showing right now, theme or override. */
        const currentImageOf = (element) => backgroundImageOf(element);

        /** The one part a page builder block holds (a heading block's heading, an image block's photo), or false. */
        const onlyPartOfABlock = (element) => {
            const block = element?.closest?.('.kit-layout [data-edit-item]');
            if (!block) return false;
            const parts = [...block.querySelectorAll('[data-edit], [data-edit-img], [data-edit-href]')].filter((node) => node !== element && !element.contains(node) && !node.contains(element));

            return parts.length === 0;
        };

        const STYLE_LABELS = {
            background: 'Background colour',
            backgroundImage: 'Background image',
            textColor: 'Text colour',
            fontSize: 'Text size',
            fontWeight: 'Font weight',
            lineHeight: 'Line height',
            textAlign: 'Text alignment',
            // inside and around told apart: both read "Space above and below" in one panel (page builder audit, 5 Dec 2026)
            paddingY: 'Space inside, top and bottom',
            paddingX: 'Space inside, left and right',
            columnGap: 'Space between columns',
            gap: 'Space between them',
            columnRatio: 'Column widths',
            contentWidth: 'Content width',
            contentAlign: 'Content placement',
            pinColor: 'Map marker colour',
            marginY: 'Space around it, above and below',
            marginX: 'Space around it, left and right',
            radius: 'Corner rounding',
        };

        const styleField = (name, type, value, element) => {
            const wrap = document.createElement('label');
            wrap.className = 'le-field';
            const fallback = name.replace(/([A-Z])/g, ' $1').toLowerCase();
            const label = STYLE_LABELS[name] ?? fallback.charAt(0).toUpperCase() + fallback.slice(1);
            wrap.append(label);

            if (type === 'toggle') {
                /*
                 * No "Hide" (owner, 8 Nov 2026: "fix the idea of hiding a section, i want to be to delete it").
                 * Every site builder people know takes a section or card away with Delete, and the panel already
                 * has Delete beside Move and Duplicate; a second way that keeps it but hides it was one more thing
                 * to learn, and a hidden section still looked like part of the page while editing. So nothing is
                 * offered here, unless this element is already hidden (a site edited before this change): then
                 * one box brings it back, ticked to show, so nothing an owner hid is lost.
                 */
                if (value !== '1') return null;
                const input = document.createElement('input');
                input.type = 'checkbox';
                input.checked = false;
                input.dataset.styleProp = name;
                input.dataset.styleShows = '1';
                const thing = element ? describeElement(element).toLowerCase() : 'section';
                const asked = document.createElement('span');
                asked.textContent = `Show this ${thing} to visitors again`;
                const row = document.createElement('div');
                row.className = 'le-default';
                row.append(input, asked);
                const hint = document.createElement('span');
                hint.className = 'le-hint';
                hint.textContent = `It was hidden before. To take it away for good, use Delete this ${thing}.`;
                wrap.replaceChildren(row, hint);
                wrap.className = 'le-field le-divided';

                return wrap;
            }
            if (type === 'color') {
                const row = document.createElement('div');
                row.className = 'le-row';
                const input = document.createElement('input');
                input.type = 'color';
                // With no override stored, show the colour the element is actually
                // painted, rather than a white swatch that tells the editor nothing.
                const painted = element ? rgbToHex(getComputedStyle(element)[name === 'pinColor' ? 'fill' : name === 'textColor' ? 'color' : 'backgroundColor']) : '';
                input.value = value || painted || '#ffffff';
                input.dataset.styleProp = name;
                input.className = 'le-color';
                const defaultLabel = document.createElement('label');
                defaultLabel.className = 'le-default';
                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.checked = !value;
                // Touching the picker opts out of the default automatically.
                input.addEventListener('input', () => (checkbox.checked = false));
                defaultLabel.append(checkbox, 'Use default');
                row.append(input, defaultLabel);
                wrap.append(row);
            } else if (type === 'url') {
                // Any URL-valued field (a background image, say — as opposed to a
                // link) accepts either an uploaded file or a pasted address.
                const input = document.createElement('input');
                input.type = 'text';
                input.value = value ?? '';
                input.placeholder = 'Paste an image URL, or upload below';
                input.dataset.styleProp = name;
                input.className = 'le-input';

                const thumb = document.createElement('img');
                thumb.className = 'le-thumb';
                thumb.alt = '';
                const showThumb = (src) => {
                    thumb.src = src || '';
                    thumb.style.display = src ? '' : 'none';
                };
                // With no override stored, show what the theme is displaying, so
                // the editor can see what they are about to replace.
                const inherited = value ? '' : currentImageOf(element);
                const caption = document.createElement('span');
                caption.className = 'le-hint';
                const describe = (src, fromTheme) => {
                    caption.textContent = src
                        ? (fromTheme ? 'Current image (from the theme). Upload or paste a link to replace it.' : 'Replacing with this image')
                        : 'No image set';
                    caption.title = src || '';
                };
                showThumb(value || inherited);
                describe(value || inherited, !value && Boolean(inherited));
                input.addEventListener('input', () => {
                    const next = input.value.trim();
                    showThumb(next || inherited);
                    describe(next || inherited, !next && Boolean(inherited));
                });

                const upload = uploadWidget({
                    onFile: async (chosen) => {
                        showThumb(URL.createObjectURL(chosen)); // instant feedback
                        const body = new FormData();
                        body.append('file', chosen);
                        try {
                            const response = await request('/live-edit/upload', { method: 'POST', body });
                            const data = await response.json();
                            input.value = data.url;
                            showThumb(data.url);
                            describe(data.url, false);
                            // Repaint the live preview with the stored URL.
                            input.dispatchEvent(new Event('input', { bubbles: true }));
                        } catch (error) {
                            notify(plainly(error, 'save that'));
                        }
                    },
                });

                /*
                 * A background is a picture, so it gets the same way of
                 * finding one.
                 *
                 * This control had its own arrangement — paste a link, or
                 * upload — which is the pair that covers somebody who already
                 * has the picture and nobody who does not. That is the same
                 * gap the image picker was built to close, and a client does
                 * not think of a hero background as a different kind of thing
                 * from a hero image.
                 */
                const ways = el('div', 'le-ways');
                const replace = el('button', 'le-btn le-wide', 'Replace background');
                replace.type = 'button';
                replace.addEventListener('click', () => openImagePicker(element, async (chosenPicture) => {
                    const { url, file, credit } = chosenPicture;
                    let address = url;

                    if (file) {
                        showThumb(URL.createObjectURL(file));
                        const body = new FormData();
                        body.append('file', file);

                        try {
                            const response = await request('/live-edit/upload', { method: 'POST', body });
                            address = (await response.json()).url;
                        } catch (error) {
                            ui.toast(plainly(error, 'save that'));

                            return;
                        }
                    }

                    if (!address) return;

                    input.value = address;
                    showThumb(address);
                    describe(address, false);
                    // Repaint the live preview with the stored address.
                    input.dispatchEvent(new Event('input', { bubbles: true }));

                    /*
                     * Kept with the picture, not only said out loud.
                     *
                     * A background has no element of its own to carry a
                     * credit, so this used to be a toast and nothing else: the
                     * photographer's name existed for four seconds and was
                     * never stored anywhere. The obligation outlives the
                     * toast by years, and the credits page cannot name
                     * somebody it was never told about.
                     *
                     * Stashed against the address it belongs to, so a credit
                     * can never be saved beside a different picture. That is
                     * the same rule the image drawer follows: no credit is a
                     * gap, the wrong credit is a false statement about who
                     * took the photograph.
                     */
                    input.dataset.kbCreditFor = address;
                    input.dataset.kbCredit = JSON.stringify({
                        credit: credit ?? '',
                        creditBy: chosenPicture.creditBy ?? '',
                        creditUrl: chosenPicture.creditUrl ?? '',
                        creditSource: chosenPicture.creditSource ?? '',
                        creditSourceUrl: chosenPicture.creditSourceUrl ?? '',
                    });

                    if (credit) ui.toast(credit, 4000);
                }, 'Free photos', 'background'));
                ways.append(replace);

                // Kept, out of sight: the picker fills the address box and
                // the save reads it, so there is still one path in.
                input.hidden = true;
                upload.hidden = true;

                wrap.append(ways, input, upload, thumb, caption);
            } else if (type === 'weight' || type === 'align' || type === 'measure' || type === 'ratio' || type === 'position') {
                const input = document.createElement('select');
                input.className = 'le-input';
                input.dataset.styleProp = name;
                const choices = type === 'weight'
                    ? [['', 'Default'], ['300', 'Light'], ['400', 'Regular'], ['500', 'Medium'], ['600', 'Semi bold'], ['700', 'Bold'], ['800', 'Extra bold']]
                    : type === 'align'
                        ? [['', 'Default'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['justify', 'Justify']]
                        : type === 'measure'
                            ? [['', 'As designed'], ['full', 'Full width'], ['560', 'Narrow (560 px)'], ['700', 'Standard (700 px)'], ['900', 'Wide (900 px)'], ['1200', 'Extra wide (1,200 px)']]
                            : type === 'ratio'
                                ? [['', 'Equal columns'], ['40-60', '40% / 60%'], ['60-40', '60% / 40%'], ['30-70', '30% / 70%'], ['70-30', '70% / 30%']]
                                : [['', 'As designed'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']];
                choices.forEach(([v, label]) => {
                    const option = document.createElement('option');
                    option.value = v;
                    option.textContent = label;
                    input.append(option);
                });
                input.value = value ?? '';
                wrap.append(input);
            } else if (name === 'fontSize' || type === 'lineHeight' || ['paddingX', 'paddingY', 'marginX', 'marginY', 'columnGap', 'gap', 'radius'].includes(name)) {
                /*
                 * Steps of a scale, not any number: a size typed freely ("17", "23") drifts a site
                 * off its own design, and "default" in an empty number box says nothing about what
                 * the default is. The value saved is the same number as before.
                 */
                const input = document.createElement('select');
                input.className = 'le-input';
                input.dataset.styleProp = name;
                const scale = name === 'fontSize'
                    ? [['', 'As designed'], ['13', 'Small (13)'], ['15', 'Body (15)'], ['17', 'Large (17)'], ['20', 'Lead (20)'], ['24', 'Title S (24)'], ['32', 'Title M (32)'], ['40', 'Title L (40)'], ['56', 'Display (56)']]
                    : type === 'lineHeight'
                        ? [['', 'As designed'], ['1.1', 'Tight (1.1)'], ['1.3', 'Snug (1.3)'], ['1.5', 'Normal (1.5)'], ['1.7', 'Relaxed (1.7)'], ['2', 'Loose (2)']]
                        : [['', 'As designed'], ['0', 'None (0)'], ['4', 'XS (4)'], ['8', 'S (8)'], ['12', 'M (12)'], ['16', 'L (16)'], ['24', 'XL (24)'], ['32', '2XL (32)'], ['48', '3XL (48)'], ['64', '4XL (64)'], ['96', '5XL (96)']];
                const known = new Set(scale.map(([v]) => v));
                // A value saved before the scale existed stays chosen, named as it is.
                if (value && !known.has(String(value))) scale.push([String(value), `${value} (saved)`]);
                scale.forEach(([v, label]) => {
                    const option = document.createElement('option');
                    option.value = v;
                    option.textContent = label;
                    input.append(option);
                });
                input.value = value ?? '';
                wrap.append(input);
            } else {
                const input = document.createElement('input');
                input.type = 'number';
                input.min = 0;
                input.max = 400;
                if (type === 'lineHeight') {
                    input.min = 1;
                    input.max = 3;
                    input.step = 0.1;
                }
                input.value = value ?? '';
                input.placeholder = 'default';
                input.dataset.styleProp = name;
                input.className = 'le-input';
                wrap.append(input);
            }
            return wrap;
        };

        /**
         * The kind of control each style property needs.
         *
         * Kept beside the CSS this editor writes, because they are two halves
         * of one fact: a property rendered as a colour has to be edited as a
         * colour. The server sends the same map, and is still believed first.
         */
        const KINDS_OF_STYLE = {
            background: 'color',
            backgroundImage: 'url',
            textColor: 'color',
            fontSize: 'px',
            fontWeight: 'weight',
            lineHeight: 'lineHeight',
            textAlign: 'align',
            paddingX: 'px',
            paddingY: 'px',
            columnGap: 'px',
            gap: 'px',
            columnRatio: 'ratio',
            contentWidth: 'measure',
            contentAlign: 'position',
            pinColor: 'color',
            marginX: 'px',
            marginY: 'px',
            radius: 'px',
            hidden: 'toggle',
        };

        const addStyleFields = (styleKey, propNames, element) => {
            current.styleKey = styleKey;
            const values = (window.liveEditStyles ?? {})[styleKey] ?? {};
            /*
             * Folded away unless it is all there is. Most people open an element to
             * change its words or its picture; four controls for size, weight and
             * spacing in between push what they came for (and the item's own Move
             * and Delete) below the fold, and invite changes a novice did not mean.
             */
            const group = document.createElement('details');
            group.className = 'le-style-group';
            group.open = !drawerFields.querySelector('textarea, input:not([type=checkbox]), select, .le-image');
            const heading = document.createElement('summary');
            heading.className = 'le-section-heading';
            heading.textContent = 'Style: colour, size and spacing';
            group.append(heading);
            drawerFields.append(group);
            let offered = 0;
            (element ? stylePropsFor(element, propNames) : propNames).forEach((name) => {
                /*
                 * What kind of control a property needs.
                 *
                 * This used to come only from the site's answer, which is
                 * fetched as the editor starts. A panel is built once, so
                 * clicking an element before that answer arrived — which is
                 * to say, clicking the first thing you see — drew no controls
                 * at all and said "nothing on this element can be restyled".
                 * The panel never corrected itself, so a feature that was
                 * merely late looked switched off.
                 *
                 * A colour is a colour on every site, so the kinds are known
                 * here. The site's answer still wins where it has one, which
                 * is what lets a host offer a property this list has never
                 * heard of; it is no longer needed for the panel to work.
                 */
                const type = (window.liveEditStyleProps ?? {})[name] ?? KINDS_OF_STYLE[name];
                if (!type) return;
                const field = styleField(name, type, values[name], element);
                if (!field) return;
                group.append(field);
                offered++;
            });
            if (offered === 0) {
                // Say so. A panel with nothing in it reads as a fault.
                const none = document.createElement('div');
                none.className = 'le-hint';
                none.textContent = 'Nothing on this element can be restyled.';
                group.append(none);
            }

            /*
             * Delete for one part (a paragraph, a heading, a button), where its design lets it go (owner, 13 Nov 2026:
             * "still not possible to delete a paragraph"; chose Delete for any text). The way a section or a card goes,
             * asked first, and Undo or History brings it back. It is gone from the page while editing too, not faded:
             * the owner's own word for this is delete, not hide (8 Nov 2026). Sections and cards keep their own Delete.
             */
            // never beside "Delete this block" for the one part a page builder block holds (an image block offered
            // Remove photo, Delete this photo and Delete this block: page builder audit, 5 Dec 2026)
            const mayGo = element && stylePropsFor(element, propNames).includes('hidden') && values.hidden !== '1' && !element.matches('[data-edit-section], [data-edit-item], [data-edit-list]') && !onlyPartOfABlock(element)
                // a form's send button: without it the form cannot be sent (it offered "Delete this button")
                && !(element.closest('form') && element.matches('button[type="submit"], button:not([type]), input[type="submit"]'))
                // a question that opens its answer: its card's Delete takes both (an FAQ offered "Delete this button" too)
                && !(element.closest('summary, [aria-expanded]') && element.closest('[data-edit-item]'))
                // a table's cell: its row's Delete is the way (a school's fee cell offered "Delete this text" beside it)
                && !element.closest('td, th, caption');
            if (mayGo) {
                /*
                 * Named by what it is (paragraph, heading, button, picture), not by the name the template's designer
                 * gave it (owner, 13 Nov 2026: "is introduction generic"), and its content shown in the window.
                 */
                const picture = element.tagName === 'IMG' ? element : element.querySelector?.('img');
                // the kind of part, from its one name (part-name.js): "paragraph", "sample note", "price", "button"; the
                // window had its own list and asked "Delete this text?" of a Sample note (owner, 13 Nov 2026)
                const named = partName(element).replace(/ (at the top|in .*)$/, '');
                // a link is a link, a menu's link a menu link, a button a button (every link was "Delete this button":
                // panel audit, 5 Dec 2026)
                const looksLikeAButton = element.tagName === 'BUTTON' || /\b(btn|button)\b/i.test(String(element.className)) || /button$/.test(named);
                const thing = element.tagName === 'IMG' ? 'photo'
                    : /^Logo$/.test(named) ? 'logo'
                        : element.tagName === 'A' && !looksLikeAButton ? (element.closest('nav') ? 'menu link' : 'link')
                            : looksLikeAButton || element.tagName === 'A' ? 'button'
                                : named && !named.startsWith('\u201C') && !/^details$/i.test(named) ? named.toLowerCase()
                                    : /^H[1-6]$/.test(element.tagName) ? 'heading' : element.tagName === 'P' ? 'paragraph' : 'text';
                const whatGoes = () => {
                    const box = document.createElement('div');
                    box.className = 'le-ask-shows';
                    if (thing === 'photo' && picture?.currentSrc) {
                        const copy = document.createElement('img');
                        copy.src = picture.currentSrc;
                        copy.alt = picture.alt || '';
                        box.append(copy);
                    } else {
                        const words = (element.innerText || element.textContent || '').replace(/\s+/g, ' ').trim();
                        box.textContent = words.length > 280 ? `${words.slice(0, 279)}\u2026` : words;
                    }

                    return box.textContent || box.firstChild ? box : null;
                };
                const row = document.createElement('div');
                row.className = 'le-part-delete';
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'le-btn-danger';
                remove.textContent = `Delete this ${thing}`;
                remove.dataset.act = 'delete-part';
                // what happened is returned for Ask AI, which presses this as a person does: 'kept' when they said
                // Keep it, else whether the save went through
                remove.addEventListener('click', remove.leRun = async () => {
                    if (!await askTo({ title: `Delete this ${thing}?`, subtitle: 'It goes from the page. Undo brings it back.', yes: `Delete ${thing}`, no: 'Keep it', shows: whatGoes() })) return 'kept';
                    const mark = document.createElement('input');
                    mark.type = 'hidden';
                    mark.dataset.styleProp = 'hidden';
                    mark.value = '1';
                    group.append(mark);
                    if (current) current.dirty = true;
                    const outcome = await save();
                    if (outcome?.ok !== false) closeDrawer(true);

                    return outcome?.ok !== false;
                });
                row.append(remove);
                drawerFields.append(row);
            }
        };

        // Live preview: mirror the server's CSS emission for the key being edited.
        const previewStyleTag = document.createElement('style');
        document.head.append(previewStyleTag);

        const styleCssFor = (key, props) => {
            const selector = `[data-style="${key}"]`;
            let rules = '';
            let css = '';
            for (const [prop, value] of Object.entries(props)) {
                if (!value) continue;
                rules +=
                    {
                        hidden: 'opacity:.45 !important;',
                        backgroundImage: `background-image:url('${value}') !important;background-size:cover !important;background-position:center !important;`,
                        background: `background:${value} !important;`,
                        textColor: `color:${value} !important;`,
                        fontSize: `font-size:${value}px !important;`,
                        fontWeight: `font-weight:${value} !important;`,
                        lineHeight: `line-height:${value} !important;`,
                        textAlign: `text-align:${value} !important;`,
                        radius: `border-radius:${value}px !important;`,
                        paddingX: `padding-left:${value}px !important;padding-right:${value}px !important;`,
                        paddingY: `padding-top:${value}px !important;padding-bottom:${value}px !important;`,
                        marginX: `margin-left:${value}px !important;margin-right:${value}px !important;`,
                        marginY: `margin-top:${value}px !important;margin-bottom:${value}px !important;`,
                        columnGap: `column-gap:${value}px !important;`,
                        gap: `gap:${value}px !important;`,
                        contentWidth: `width:100% !important;max-width:${value === 'full' ? 'none' : `${value}px`} !important;margin-inline:auto !important;`,
                        contentAlign: value === 'left' ? 'margin-left:0 !important;margin-right:auto !important;' : value === 'right' ? 'margin-left:auto !important;margin-right:0 !important;' : value === 'center' ? 'margin-left:auto !important;margin-right:auto !important;' : '',
                        columnRatio: '',
                        pinColor: `fill:${value} !important;`,
                    }[prop] ?? '';
                if (prop === 'paddingY') css += `section${selector}>div{padding-top:0 !important;padding-bottom:0 !important}`;
            }
            const ratios = {
                '40-60': 'minmax(0,4fr) minmax(0,6fr)',
                '60-40': 'minmax(0,6fr) minmax(0,4fr)',
                '30-70': 'minmax(0,3fr) minmax(0,7fr)',
                '70-30': 'minmax(0,7fr) minmax(0,3fr)',
                '50-50': 'repeat(2,minmax(0,1fr))',
            };
            if (ratios[props.columnRatio]) css += `${selector}{grid-template-columns:1fr !important}@media(min-width:681px){${selector}{grid-template-columns:${ratios[props.columnRatio]} !important}}`;
            return rules ? css + `${selector}{${rules}}` : css;
        };

        const applyStylePreview = () => {
            if (!current?.styleKey) return;
            // A cleared prop must override the persisted stylesheet back to the
            // design default, so emit explicit reverts for empty values too.
            const props = collectStyleProps();
            const key = current.styleKey;
            let css = styleCssFor(key, props);
            const reverts = PUTS_BACK;

            /*
             * Only undo what was actually set.
             *
             * A revert exists to take a property BACK to the design, and the
             * design is already where a property nobody ever touched is. Sent
             * for an untouched one it does the opposite of its name: it is
             * `revert-layer !important`, so it rolls the value back past the
             * site's own utility layer and throws that away too.
             *
             * Reported with steps, which is the only reason this was found:
             * click the hero, type a full stop, watch the hero. Every
             * keystroke in the drawer re-runs this, TEXT COLOUR sits on "use
             * default" and is therefore empty, and so every keystroke emitted
             *
             *     [data-style="s…"]{ color: revert-layer !important }
             *
             * which discarded Tailwind's text-white and left white words on a
             * near-black hero. Unreadable, on the element somebody was in the
             * middle of editing, with the words still perfectly safe
             * underneath - and nothing about it in any save.
             */
            const stored = (window.liveEditStyles ?? {})[key] ?? {};

            for (const [prop, value] of Object.entries(props)) {
                if (!worthReverting(prop, value, stored)) continue;
                if (prop === 'hidden') css += `body.editing [data-style="${key}"]{opacity:1 !important}`;
                if (reverts[prop]) css += `[data-style="${key}"]{${reverts[prop]}:revert-layer !important}`;
                if (prop === 'paddingY') css += `[data-style="${key}"]{padding-top:revert-layer !important;padding-bottom:revert-layer !important}section[data-style="${key}"]>div{padding-top:revert-layer !important;padding-bottom:revert-layer !important}`;
                if (prop === 'paddingX') css += `[data-style="${key}"]{padding-left:revert-layer !important;padding-right:revert-layer !important}`;
                if (prop === 'marginX') css += `[data-style="${key}"]{margin-left:revert-layer !important;margin-right:revert-layer !important}`;
                if (prop === 'marginY') css += `[data-style="${key}"]{margin-top:revert-layer !important;margin-bottom:revert-layer !important}`;
                if (prop === 'columnGap') css += `[data-style="${key}"]{column-gap:revert-layer !important}`;
                if (prop === 'columnRatio') css += `[data-style="${key}"]{grid-template-columns:revert-layer !important}`;
                if (prop === 'contentWidth') css += `[data-style="${key}"]{width:revert-layer !important;max-width:revert-layer !important;margin-inline:revert-layer !important}`;
                if (prop === 'contentAlign') css += `[data-style="${key}"]{margin-left:revert-layer !important;margin-right:revert-layer !important}`;
                if (prop === 'pinColor') css += `[data-style="${key}"]{fill:revert-layer !important}`;
            }
            previewStyleTag.textContent = css;
        };

        const clearStylePreview = () => {
            previewStyleTag.textContent = '';
        };

        // The footer says whether this panel holds changes not yet saved.
        const sayHowThePanelStands = () => {
            const dirty = Boolean(current?.dirty);
            ui.footStatus.textContent = dirty ? 'Unsaved changes' : '';
            ui.footStatus.classList.toggle('is-dirty', dirty);
        };
        /*
         * Typing in the Edit tab is typing into the element it holds. The other tabs (SEO, Brand, Shop...) are drawn in
         * the same drawer and save themselves: typed there, the element left open before marked itself unsaved, and
         * Publish asked "Discard what you typed?" with nothing typed (owner, 9 Dec 2026, after saving SEO).
         */
        const typedIntoTheElement = () => drawerTab === 'Edit';
        drawerFields.addEventListener('input', () => {
            if (!typedIntoTheElement()) return;
            if (current) current.dirty = true;
            applyStylePreview();
            sayHowThePanelStands();
        });
        drawerFields.addEventListener('change', () => {
            if (!typedIntoTheElement()) return;
            if (current) current.dirty = true;
            applyStylePreview();
            sayHowThePanelStands();
        });

        const collectStyleProps = () => {
            const props = {};
            drawerFields.querySelectorAll('[data-style-prop]').forEach((input) => {
                if (input.type === 'checkbox' && input.dataset.styleShows) {
                    // "Show this section to visitors again": ticked shows it, so it is no longer hidden.
                    props[input.dataset.styleProp] = input.checked ? '' : '1';
                } else if (input.type === 'checkbox') {
                    props[input.dataset.styleProp] = input.checked ? '1' : '';
                } else if (input.type === 'color') {
                    const useDefault = input.closest('div').querySelector('input[type=checkbox]').checked;
                    props[input.dataset.styleProp] = useDefault ? '' : input.value;
                } else {
                    props[input.dataset.styleProp] = input.value;
                }

                /*
                 * The photographer travels with the photograph.
                 *
                 * Only while the field still holds the picture the credit was
                 * taken for. Somebody who picks a photograph and then pastes a
                 * different address over it must not publish the first
                 * photographer's name under the second one's work.
                 */
                if (input.dataset.kbCredit && input.dataset.kbCreditFor === input.value) {
                    try {
                        Object.assign(props, JSON.parse(input.dataset.kbCredit));
                    } catch {
                        // A credit we cannot read is one we do not send.
                    }
                }
            });
            return props;
        };

        // Ancestor trail: jump from an element's editor to any tagged container
        // it sits in (card, section) without hunting for its chip.
        /*
         * Drawing the panel again when what it needed turns up late.
         *
         * Two things the panel depends on are fetched as the editor starts:
         * what the site allows to be restyled, and how many credits are left.
         * A panel is built once, from whatever had arrived by then. Click an
         * element before those answers land — which is to say, click the first
         * thing you see — and you get a panel with no style controls, reading
         * "nothing on this element can be restyled", and no offer to rewrite
         * the words. Wait a second and click the same element and both appear.
         *
         * Nothing errors, and the panel never corrects itself, so the feature
         * looks absent rather than late. Redrawing when the answer arrives
         * costs one rebuild of a panel nobody has typed into yet.
         */
        let lastOpened = null;

        const redrawPanel = () => {
            // Never over somebody's unsaved work: they would watch what they
            // had typed disappear, which is a far worse fault than the one
            // this fixes.
            if (!lastOpened || !current || current.dirty) return;
            if (!drawer.classList.contains('is-open') || drawerTab !== 'Edit') return;
            if (!lastOpened.isConnected) return;

            openNode(lastOpened);
        };

        const labelForNode = (node) => {
            // A band the model understood ("Hero", "FAQ") beats a generic role.
            if (node.dataset.editRegion) return node.dataset.editRegion;
            if (node.dataset.editLabel) return node.dataset.editLabel;
            const chip = node.querySelector(':scope > [data-style-edit]');

            return chip?.dataset.editLabel ?? describeElement(node);
        };

        const openNode = (node) => {
            // Remembered so the panel can be drawn again if what it needs
            // arrives after it was built. See redrawPanel().
            lastOpened = node;

            if (cardOf(node) === node && current?.kind === 'item-words' && editItemWords(node)) return;
            // a word of a card, however it was reached (a link's words come this way): the whole card
            if (String(node.dataset?.edit ?? '').startsWith('setting:') && cardOf(node) && editItemWords(cardOf(node), { focusOn: node })) return;
            if (node.matches?.('tr') && chartRowOf(node) === node) editChart(chartOf(node), node);
            else if (node.closest?.('td, th') && gridTableOf(node)) editTable(node.closest('td, th'));
            else if (node.hasAttribute('data-edit-list') && chartKindOf(chartOf(node)) && chartData(chartOf(node)).list === node) editChart(chartOf(node));
            else if (node.hasAttribute('data-edit-list')) editList(node);
            else if (node.dataset.editImg !== undefined) editImage(node);
            else if (node.dataset.edit !== undefined) editText(node);
            else if (node.dataset.svgEdit !== undefined || node.dataset.editSvg !== undefined) editDrawing(node);
            // A link with no words of its own — a social icon is the usual one
            // — has data-edit-href and nothing else this list matched, so it
            // fell through to the style branch. The crumb called it "Link",
            // opened a panel with no address field in it, and the client had
            // no way at all to put their Facebook page in. Naming a thing and
            // then not offering it is worse than never offering it.
            else if (node.dataset.editHref !== undefined) editLink(node);
            else if (node.dataset.style !== undefined) {
                // A chip is how a section offers its styling, but plenty of
                // styleable elements have none. Requiring one made them
                // unreachable from the trail: clicking the crumb did nothing
                // and the panel sat there showing the child it came from.
                const chip = node.querySelector(':scope > [data-style-edit]');
                editStyle(chip ?? node);
            }
        };

        /**
         * Ask before throwing somebody's typing away, without freezing the page.
         *
         * This was `window.confirm`, which is a native dialog - and a native
         * dialog stops everything: the page behind it, this editor, and any
         * script waiting on either. Hit while saving was already failing, it
         * reads as the product having locked up, and the only way to find out
         * otherwise is to answer a question you did not expect. Reported in
         * exactly those terms: "save changes doesn't work... until a pop ask
         * until you discard the changes".
         *
         * The editor has had its own dialog for publishing since the beginning,
         * which draws inside the overlay and blocks nothing. There was no
         * reason for this one question to be different.
         *
         * Dismissing it any other way - the ×, the scrim, Escape - means keep
         * editing, because that is the answer that cannot lose work.
         */
        const askBeforeLosingIt = () => askTo({
            title: 'Discard what you typed?',
            subtitle: 'Your changes to this element have not been saved.',
            yes: 'Discard',
            no: 'Keep editing',
        });

        /*
         * Storage full, said once in the editor's own window with the one way forward: Get more storage (a better plan,
         * or more room for this website) on the page the host names, opened beside the editor so nothing here is lost.
         * Without such a page (a host that sells no storage) it is said, with nothing to press.
         */
        let storageSaid = null;
        const storageIsFull = (message, upgrade) => {
            if (storageSaid) return;
            const words = String(message || 'This website\'s storage is full. Your files are safe; to add more, get more storage.');
            if (!upgrade) {
                ui.toast(words, 9000);
                return;
            }
            storageSaid = askTo({ title: 'Storage full', subtitle: words, yes: 'Get more storage', no: 'Not now', danger: false })
                .then((yes) => {
                    if (yes) window.open(upgrade, '_blank', 'noopener');
                })
                .finally(() => { storageSaid = null; });
        };

        // A file the host keeps itself (a download's file) refused for room: the same window (shop.js).
        window.addEventListener('live-edit:storage-full', (event) => storageIsFull(event.detail?.message, event.detail?.upgrade ?? null));

        /** One question, two answers, drawn in the editor (never a native dialog). Resolves true for `yes`. */
        // `shows`: what the answer is about, drawn in the window (owner, 13 Nov 2026: "the modal should show me what
        // content i'm deleting"), as Google Drive names the file it is about to delete
        const askTo = ({ title, subtitle, yes, no, danger = true, shows = null }) => new Promise((resolve) => {
            const sheet = ui.modal({
                title,
                subtitle,
                size: 'is-narrow',
            });
            if (shows) sheet.body.append(shows);

            let answered = false;
            const answer = (discard) => {
                if (answered) return;
                answered = true;
                sheet.close();
                resolve(discard);
            };

            const keep = el('button', 'le-btn-outline', no);
            keep.type = 'button';
            keep.addEventListener('click', () => answer(false));

            const drop = el('button', danger ? 'le-btn-danger' : 'le-btn', yes);
            drop.type = 'button';
            drop.addEventListener('click', () => answer(true));

            sheet.foot.hidden = false;
            sheet.foot.append(keep, drop);
            keep.focus();

            // The three ways out the dialog offers of its own accord. Each one
            // is somebody declining to answer, and declining must not discard.
            sheet.card.querySelector('.le-close')?.addEventListener('click', () => answer(false));
            sheet.card.parentElement?.addEventListener('mousedown', (event) => {
                if (event.target === sheet.card.parentElement) answer(false);
            });
            document.addEventListener('keydown', function onEscape(event) {
                if (event.key !== 'Escape') return;
                document.removeEventListener('keydown', onEscape, true);
                answer(false);
            }, true);
        });

        /** Run something, once it is safe to lose what is in the drawer. */
        const onceItIsSafe = (go) => {
            if (!current?.dirty) {
                go();

                return;
            }

            askBeforeLosingIt().then((discard) => {
                if (discard) go();
            });
        };

        const switchToNode = (node) => onceItIsSafe(() => {
            clearStylePreview();
            openNode(node);
        });

        /**
         * Where the drawer was before this, so "back" means something.
         *
         * The trail is built from the CURRENT element's ancestors, which is
         * not the path anybody walked. Opening a section, jumping to a social
         * link inside it and pressing the first crumb landed on the link's own
         * card — the section was several steps further up and had been trimmed
         * off the end of the trail. There was no way back to where you came
         * from, and the panel you arrived at looked like the one you left with
         * things missing from it.
         */
        let cameFrom = null;

        const setTrail = (selfNode) => {
            const from = cameFrom;
            cameFrom = selfNode ?? null;

            const items = [];
            let node = selfNode?.parentElement;
            while (node && node !== document.body) {
                if (node.dataset && (node.dataset.edit !== undefined || node.dataset.style !== undefined)) {
                    items.unshift(node);
                }
                node = node.parentElement;
            }
            // "Section > Section > Section" is noise: keep only the nearest few
            // ancestors, and never repeat the same name twice in a row.
            const trail = [];
            items.forEach((node) => {
                const label = labelForNode(node);
                if (trail.length && trail[trail.length - 1].label === label) {
                    trail[trail.length - 1].node = node;

                    return;
                }
                trail.push({ node, label });
            });
            const shown = trail.slice(-3);

            // The place you came from, kept at the front when the ancestry
            // does not already lead back to it. Descending into a container's
            // contents and climbing back out is the normal way around this
            // drawer, and it has to be the same two steps in both directions.
            if (from && from !== selfNode && document.contains(from)
                && !shown.some((entry) => entry.node === from)) {
                shown.unshift({ node: from, label: `← ${labelForNode(from)}` });
            }

            drawerTrail.replaceChildren();
            drawerTrail.classList.toggle('is-visible', shown.length > 0);
            shown.forEach((entry, index) => {
                const ancestor = entry.node;
                // the separator is drawn by the stylesheet (.le-crumb + .le-crumb::before); a second one here doubled it
                const crumb = document.createElement('button');
                crumb.type = 'button';
                crumb.textContent = entry.label;
                // Where you came from is a way back, not a place on the page: drawn apart from the location.
                crumb.className = entry.label.startsWith('← ') ? 'le-crumb le-crumb-back' : 'le-crumb';
                if (entry.label.startsWith('← ')) crumb.setAttribute('aria-label', `Back to ${entry.label.slice(2)}`);
                crumb.addEventListener('click', () => switchToNode(ancestor));
                drawerTrail.append(crumb);
            });
        };

        /*
         * Which tab the panel is showing.
         *
         * Edit is the element in front of somebody. Changes and History are
         * where they go when they are unsure — "did that save", "what have I
         * changed", "what went out last week" — and the whole reason they are
         * tabs rather than another screen is that those questions arrive
         * mid-edit, about the thing being edited.
         */
        let drawerTab = 'Edit';

        const showTab = (name) => {
            drawerTab = name;

            Object.entries(drawerTabs).forEach(([label, tab]) => {
                tab.classList.toggle('is-on', label === name);
                tab.setAttribute('aria-selected', label === name ? 'true' : 'false');
            });

            // The subject line names what is selected, which only the Edit tab
            // is about. Left showing, it labels a list of every change on the
            // site with the name of one element.
            drawerSubject.classList.toggle('le-hidden', name !== 'Edit');

            // And so does the footer. "Save changes" under a list of changes
            // offers to save a list, which is not a thing; each row there has
            // already been saved, which is why it is in the list.
            ui.drawerFoot.classList.toggle('le-hidden', name !== 'Edit');

            // Changes and History are one tab with two halves; the switch under
            // the tabs says which half is showing.
            const changesTab = name === 'Changes' || name === 'History';
            ui.drawerSubtabsBar?.classList.toggle('le-hidden', !changesTab);
            drawerTabs.Changes?.classList.toggle('is-on', changesTab);
            Object.entries(ui.drawerSubtabs ?? {}).forEach(([label, sub]) => {
                sub.classList.toggle('is-on', label === name);
                sub.setAttribute('aria-selected', label === name ? 'true' : 'false');
            });

            // A whole panel is one part of the site for team editing.
            if (name === 'Brand') team?.setCurrent('panel:brand', 'Brand');
            if (name === 'SEO') team?.setCurrent(`panel:seo:${window.location.pathname}`, 'Search and sharing');
            if (name === 'Shop') team?.setCurrent('panel:shop', 'Shop');
            if (name === 'Search') team?.setCurrent(null);

            if (name === 'Changes') void renderChanges();
            if (name === 'History') void renderHistory();
            if (name === 'Brand') renderBrand();
            else brandPanel?.unpreview();
            if (name === 'SEO') renderSeo();
            else seoPanel?.unpreview();
            if (name === 'Shop') renderShop();
            if (name === 'Search') renderSearch();
            if (name === 'Add') renderAdd();
            drawerTabs[name]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        };

        /*
         * The Brand tab. Saved the way every edit is (one setting per token), so
         * it is a draft until published and shows under Changes. Leaving the tab
         * without saving puts the page back the way it was.
         */
        /*
         * The Pages tab: the website's pages and a way to make another, from
         * sections the design already has (pages.js). Only where the host
         * hands the editor a page builder (window.liveEditPages).
         */
        // Set once the editor is drawn (guardLeaving, below); every way out of the page goes through it.
        let leaving = { leave: (go) => { go(); return Promise.resolve(true); }, allow: () => {} };
        // `what` names the change for History ("Express wash, Saloon"), where the panel knows it better than the press
        const saveSetting = async (key, value, what = null) => {
            await request('/live-edit/setting', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(what ? { 'X-Live-Edit-What': encodeURIComponent(what) } : {}) },
                body: JSON.stringify({ key, value }),
            });
        };
        // New page: a window of its own (pages.js), opened from the bar.
        // `made`: Ask AI is told the new page's address rather than the page going there at once (chatAct 'page')
        const openNewPage = (made = null, start = null) => {
            if (!window.liveEditPages) return null;
            if (!document.body.classList.contains('editing')) setEditing(true);
            closeDrawer(true);
            const handle = ui.modal({ title: 'New page', size: 'is-wide is-fit' });
            renderNewPage({
                ui: handle,
                config: window.liveEditPages,
                save: saveSetting,
                go: (href) => {
                    if (made) { made(href); return; }
                    sessionStorage.setItem('tb_editing', '1');
                    leaving.allow();
                    window.location.href = href;
                },
                notify,
                // Never a checkout, a bag, a brand sheet, a notice or one product as a kind of page (pages-list.js).
                offer: startsOffered,
                start,
            });

            return handle;
        };

        /*
         * Pages (pages-list.js): every page in menu order, with Add page at the top, the way Wix's
         * "Pages & Menu" lists them. Opening a page from it asks first when something is not saved.
         */
        const openPages = () => {
            if (!window.liveEditPages) return null;
            if (!document.body.classList.contains('editing')) setEditing(true);
            const handle = ui.modal({ title: 'Pages', size: 'is-pages' });
            const builder = window.liveEditPages;
            // Team editing: the list of pages is one unit ("pages"); a teammate holding it is said once.
            const held = team?.lockOn('pages');
            const lockedBy = held && held.holder !== team.you?.id ? (held.name || 'Someone') : null;
            team?.setCurrent('pages', 'Pages');
            renderPagesList({
                lockedBy,
                ui: handle,
                config: builder,
                menu: menuOrder(document, builder.pages ?? [], pageBase(builder, window.location.href)),
                save: saveSetting,
                go: (href) => leaving.leave(() => {
                    sessionStorage.setItem('tb_editing', '1');
                    // Back on this page (a reload to see the menu), the list opens again.
                    try { if (href === window.location.href) sessionStorage.setItem('le-open-pages', '1'); } catch { /* a convenience */ }
                    window.location.href = href;
                }),
                addPage: () => { handle.close(); openNewPage(); },
                newPost: builder.posts ? () => { handle.close(); newPostForm(); } : null,
                editPost: builder.postSettings ? (page) => { handle.close(); void postSettingsForm({ page }); } : null,
                ask: askTo,
                notify,
            });

            return handle;
        };

        // New collection (pages.js renderNewCategory): a page made like one of the shop's collections, named once. `from`
        // duplicates one; `including` starts it with that product alone (the Products grid's + New collection on a row).
        const openNewCategory = (from = null, { including = null } = {}) => {
            if (!window.liveEditPages) return null;
            closeDrawer(true);
            const handle = ui.modal({ title: 'New category', size: 'is-medium' });
            renderNewCategory({
                ui: handle,
                config: window.liveEditPages,
                from,
                including,
                save: saveSetting,
                // a key saved for a collection that was then refused: its draft taken back
                discard: (key) => request('/live-edit/changes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, kind: 'setting' }) }),
                go: (href) => {
                    sessionStorage.setItem('tb_editing', '1');
                    window.location.href = href;
                },
                notify,
                products: shopProducts(),
            });

            return handle;
        };
        /*
         * Every SKU the shop already has, with whose it is: the host's stock rows (the published catalogue's) and the
         * product pages the Products grid read (drafts included), so an import or a new product is checked against them.
         */
        const knownSkus = async () => {
            let stock = null;
            try { stock = await (stockAsked ??= loadStock()); } catch { stock = null; }
            const known = (stock ?? []).filter((row) => row.sku).map((row) => ({ sku: row.sku, name: row.size ? `${row.name}, ${row.size}` : row.name }));
            const names = new Map(everyProduct().map((product) => [product.path, product.name]));
            for (const [path, read] of Object.entries(keptProductReads())) {
                if (!read) continue;
                const name = read.name?.words || names.get(path) || 'another product';
                if (read.sku?.words) known.unshift({ sku: read.sku.words, name });
                for (const size of read.sizes ?? []) if (size.sku?.words) known.unshift({ sku: size.sku.words, name: `${name}, ${size.label}` });
            }

            return known;
        };
        // Every product the shop sells: the design's (the Shop tab's) and the owner's own catalogue.
        const shopProducts = () => [
            ...(window.liveEditShop?.products ?? []).filter((product) => product.id && product.href).map((product) => {
                // its SKU where the Products grid has read its page (the import's sample file shows it)
                const read = keptProductReads()[pathOf(product.href)];

                return read?.sku?.words ? { ...product, sku: read.sku.words } : product;
            }),
            ...(window.liveEditPages?.catalogue?.items ?? []).map((product) => ({ id: product.id, name: product.name, price: product.price, ...(product.sku ? { sku: product.sku } : {}) })),
        ];
        // Import products (catalogue.js): a file of products, checked, then saved as the shop's catalogue.
        const openImport = () => {
            closeDrawer(true);
            const handle = ui.modal({ title: 'Import products', size: 'is-medium' });
            renderImport({
                ui: handle,
                config: window.liveEditPages,
                products: shopProducts(),
                knownSkus,
                save: (key, value) => saveSetting(key, value),
                done: (message) => {
                    handle.close?.();
                    void backAfterTheDrawer(message, 'Shop');
                },
                notify,
            });

            return handle;
        };
        const undoImport = async () => {
            if (!await askTo({ title: 'Take back the last import?', subtitle: 'Its products leave the shop and its categories.', yes: 'Take it back', no: 'Keep them' })) return;
            try {
                const count = await undoTheLastImport({ config: window.liveEditPages, save: (key, value) => saveSetting(key, value) });
                await backAfterTheDrawer(`The last import is taken back (${count} ${count === 1 ? 'product' : 'products'}).`, 'Shop');
            } catch (error) {
                notify(error.message);
            }
        };
        // A category's products, ticked in and out (pages.js renderCategoryProducts), then the page shows them.
        const openCategoryProducts = (category) => {
            closeDrawer(true);
            const handle = ui.modal({ title: `Products in ${category.title}`, size: 'is-medium' });
            renderCategoryProducts({
                ui: handle,
                category,
                products: shopProducts(),
                save: saveSetting,
                done: (message) => {
                    handle.close?.();
                    /*
                     * A row of products on this page drawn from what was chosen (a gift guide's budget: Shop tab, Rows of
                     * products) is drawn by the host, never in place: the page fades back with it, as a saved product does.
                     */
                    if (category.row && category.handle && document.querySelector(`[data-kit-collection-products="${CSS.escape(category.handle)}"]`)) {
                        sessionStorage.setItem('tb_editing', '1');
                        try { sessionStorage.setItem('le-open-tab', 'Shop'); } catch { /* a convenience */ }
                        reloadWithToast(message);
                        return;
                    }
                    void backAfterTheDrawer(message, 'Shop');
                },
                notify,
            });

            return handle;
        };

        /*
         * The Search tab (collections-panel.js): the collections visitors search, each opened as a table in a
         * window as wide as the screen, filled from a spreadsheet, downloaded as CSV. Only where the host hands
         * them over (window.liveEditCollections). Every save is the ordinary setting save, so a draft.
         */
        const collectionsHere = () => window.liveEditCollections?.collections ?? [];
        // back at the Search tab, in place (backAfterTheDrawer)
        const afterCollectionSave = (message) => void backAfterTheDrawer(message, 'Search');
        const openCollectionImport = (collection = null) => {
            closeDrawer(true);
            const handle = ui.modal({ title: 'Add from a spreadsheet', size: 'is-wide' });
            renderCsvImport({
                ui: handle,
                collection,
                taken: collectionsHere().map((c) => c.id),
                save: saveSetting,
                done: (message) => { handle.close(); afterCollectionSave(message); },
                notify,
            });

            return handle;
        };
        const openCollectionTable = (collection) => {
            closeDrawer(true);
            const handle = ui.modal({ title: collection.name, size: 'is-full' });
            handle.card.classList.add('le-collection-table');
            renderTableEditor({
                ui: handle,
                collection,
                save: saveSetting,
                done: (message) => { handle.close(); afterCollectionSave(message); },
                notify,
                openImport: () => { handle.close(); openCollectionImport(collection); },
            });

            return handle;
        };
        const openNewCollection = () => {
            closeDrawer(true);
            const handle = ui.modal({ title: 'New collection', size: 'is-medium' });
            renderNewCollection({
                ui: handle,
                taken: collectionsHere().map((c) => c.id),
                fromSpreadsheet: () => { handle.close(); openCollectionImport(null); },
                save: saveSetting,
                done: (message) => { handle.close(); afterCollectionSave(message); },
                notify,
            });

            return handle;
        };
        const renderSearch = () => renderSearchPanel({
            container: drawerFields,
            config: window.liveEditCollections,
            openTable: openCollectionTable,
            openImport: openCollectionImport,
            openNew: openNewCollection,
        });
        /** A search section on the page: which filters visitors see, how results look, and its collection's table. */
        const editSearch = (section) => {
            current = { kind: 'search' };
            lastOpened = section;
            const collection = collectionsHere().find((c) => c.id === section.getAttribute('data-search'));
            drawerTitle.textContent = section.getAttribute('data-label') || 'Search';
            drawerDelete.classList.add('le-hidden');
            const wrap = document.createElement('div');
            wrap.className = 'le-data le-search-section';
            const hint = document.createElement('p');
            hint.className = 'le-hint';
            hint.textContent = collection
                ? `Visitors search ${collection.name} here (${collection.records.length.toLocaleString('en-NG')} ${collection.records.length === 1 ? collection.one : collection.many}). Click any words on the search to change them; the results come from the collection.`
                : 'This search shows one of your collections. Click any words on it to change them.';
            wrap.append(hint);
            const settings = section.querySelector('[data-edit-choice]');
            const choices = settings ? renderChoice({ item: settings, list: section, save: saveSetting, notify, hint: 'A filter switched off is not offered to visitors. Nothing in the collection changes.' }) : null;
            if (choices) {
                const heading = document.createElement('div');
                heading.className = 'le-section-heading';
                heading.textContent = 'What visitors see';
                wrap.append(heading, choices);
            }
            if (collection) {
                const open = document.createElement('button');
                open.type = 'button';
                open.className = 'le-btn-outline le-wide le-search-open-table';
                open.textContent = `Open the table of ${collection.name}`;
                open.addEventListener('click', () => openCollectionTable(collection));
                wrap.append(open);
            }
            drawerFields.replaceChildren(wrap);
            const holder = section.closest('[data-edit-item]');
            if (holder) {
                const move = document.createElement('button');
                move.type = 'button';
                move.className = 'le-chip-btn';
                move.textContent = 'Move or delete this section';
                move.addEventListener('click', () => editStyle(holder));
                drawerFields.append(move);
            }
            setTrail(section);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
        };

        let brandPanel = null;
        let seoPanel = null;
        // The Shop tab (shop.js): the shop's terms, WhatsApp number and products, saved as the words they are on the page.
        const renderShop = () => renderShopPanel({
            container: drawerFields,
            config: window.liveEditShop,
            save: saveSetting,
            notify,
            // "Save shop details": the page brought up to date in place and the tab drawn again from what was saved;
            // adding or removing a delivery choice or a product changes the checkout's lists, so those still reload
            done: async (message, { inPlace = false, shopChanged = false } = {}) => {
                // a product added: the page and the tab's own list brought up to date, nothing reloaded
                if (inPlace && await refreshInPlace() && (!shopChanged || await shopAsTheHostHasItNow())) {
                    // a product added on another page (a package from the menu page) is listed with it at once
                    if (shopChanged) { groupsElsewhere = null; await readCollectionsAway(true); }
                    renderShop();
                    ui.toast(message);

                    return;
                }
                // anything else the tab saved (a delivery choice, a product removed, a page): in place too, back at the
                // Shop tab (owner, 16 Dec 2026: "nothing done on the drawer should reload for better UX")
                await backAfterTheDrawer(message, 'Shop');
            },
            categories: window.liveEditPages?.categories ?? [],
            // rows of products drawn from a collection with no page (a gift guide's budgets): Choose products for each
            rows: window.liveEditPages?.rows ?? [],
            newCategory: window.liveEditPages ? openNewCategory : null,
            // Rename and Delete a collection where it is listed (shops step 3 slice 3)
            renameCategory: window.liveEditPages ? (category, title) => renameCollection(category, title, { back: 'Shop' }) : null,
            deleteCategory: window.liveEditPages ? (category) => askToDeleteCollection(category, { back: 'Shop' }) : null,
            startEmpty: window.liveEditPages ? () => askToStartWithAnEmptyShop() : null,
            deleteListed: window.liveEditPages ? async (product) => {
                const name = product.name || 'this product';
                if (!await askTo({ title: `Delete “${name}”?`, subtitle: 'It leaves your shop: its page, its cards and every category. Nothing changes on your live website until you publish.', yes: 'Delete product', no: 'Keep it' })) return;
                try {
                    await deleteProduct(product);
                } catch (error) {
                    notify(error.message);

                    return;
                }
                await backAfterTheDrawer(`${name} is deleted from your shop.`, 'Shop');
            } : null,
            categoryProducts: window.liveEditPages && window.liveEditShop?.products?.length ? openCategoryProducts : null,
            // a shop of cards with no page each (Ann's Kitchen's dishes): Add a product adds a card (shop.js addCardForm)
            addCard: (spec) => addACardWhereItGoes(spec),
            addsCardsAnywhere: true,
            cardGroups: () => groupsOfCards(),
            cardGroupsEverywhere: () => groupsOnEveryPage(),
            // a shop's collections drawn on its page (data-kit-collection): listed, renamed, deleted, made and filled,
            // from this page or any other (collectionsForTheShop)
            groupCollections: () => collectionsForTheShop().collections,
            // the places a page makes collections in once every one there is deleted (keptCollectionsIn)
            keptCollections: () => collectionsForTheShop().kept.map((one) => one.place),
            // the same, with the Shop tab's section each is listed under (data-kit-shop-section), so an empty one still shows
            keptSections: () => collectionsForTheShop().kept.map((one) => {
                // said on the kept collection itself (a course) or on what holds it (a list of groups)
                const own = shopWordsOf(one.item);

                return { place: one.place, ...(own.shopSection ? own : shopWordsOf(one.template)) };
            }).concat(bareShopSections()),
            // still being read from their own page: said, then the tab drawn again with them
            groupCollectionsReading: () => {
                if (!collectionsAwayToRead().length) return false;
                /*
                 * Drawn again once read, but never under an owner part-way through (STORE-THEMES.md 4e: + Add a dish
                 * pressed as the tab opened showed its form, then the redraw a moment later took it away, so the first
                 * press seemed to do nothing): while a form is open or a box is being typed in, it waits for them.
                 */
                const busy = () => drawerFields.querySelector('form.le-shop-new-product:not([hidden])')
                    || (drawerFields.contains(drawerFields.getRootNode().activeElement) && drawerFields.getRootNode().activeElement?.matches?.('input, textarea, select'));
                const redraw = () => {
                    if (!drawerTabs.Shop?.classList.contains('is-on')) return;
                    if (busy()) { setTimeout(redraw, 800); return; }
                    renderShop();
                };
                void readCollectionsAway().then((away) => { redraw(); return away; });

                return true;
            },
            groupCollectionActions: {
                rename: (collection, title) => renameAGroupCollection(collection, title),
                photo: (collection, url) => photoOfAGroupCollection(collection, url),
                about: (collection, text) => aboutOfAGroupCollection(collection, text),
                save: (collection, changes) => saveAGroupCollection(collection, changes),
                remove: (collection) => deleteAGroupCollection(collection).catch((error) => notify(error.message)),
                create: (title, place = '') => newAGroupCollection(title, { place, root: rootForAPlace(place) }),
            },
            importProducts: window.liveEditPages?.catalogue ? openImport : null,
            undoImport: window.liveEditPages?.catalogue && (() => { try { return sessionStorage.getItem(UNDO_KEY); } catch { return null; } })() ? undoImport : null,
            // Add a product and Remove (the owner's own products), written as Import products writes them.
            catalogue: window.liveEditPages?.catalogue ?? null,
            taken: window.liveEditPages?.taken ?? [],
            // from the Shop tab: no "back to" the last thing pressed on the page (it read "Women" link, first-time owner
            // walk on Oxbow Hem, 4 Dec 2026)
            flashSale: () => { cameFrom = null; void editFlashSale(); },
            products: () => (window.liveEditShop?.records ? void openProductsList() : void editProducts()),
            // one form per product where the host gives the records (shops step 3): Edit on a product opens it
            openProduct: window.liveEditShop?.records ? (id) => void openProductForm(id) : null,
            knownSkus,
            ask: askTo,
            upload: async (file) => {
                const body = new FormData();
                body.append('file', file);
                const response = await request('/live-edit/upload', { method: 'POST', body });
                return (await response.json()).url;
            },
            // A download's file, kept by the host (window.liveEditShop.downloads): private, never on the published site.
            attachFile: window.liveEditShop?.downloads?.attach ? (product, file, progress) => attachADownload(product, file, window.liveEditShop, progress) : null,
            productAdded: (product, message, { fromForm = false } = {}) => {
                /*
                 * The Shop tab's Add a product: the page is asked again, as Delete product does, because its card is
                 * the host's to draw (owner, 9 Dec 2026, Car Wash Auto: every card deleted, then a product added from
                 * the Shop tab "doesn't show up on the shop"; it showed only after a reload). Back at the Shop tab.
                 * Ask AI adds through the same call and keeps its conversation: it is not reloaded here.
                 */
                if (fromForm && current?.kind !== 'products') {
                    // its card drawn by the host, taken from the page as it serves it now: nothing reloads
                    void backAfterTheDrawer(message, () => {
                        showTab('Shop');
                        openDrawer();
                        const row = [...drawerFields.querySelectorAll('.le-shop-row')].find((one) => one.textContent.includes(product?.name ?? '\u0000'));
                        row?.scrollIntoView?.({ block: 'center' });
                    });

                    return;
                }
                if (current?.kind === 'products') void editProducts({ pressed: lastOpened });
                else if (drawerTabs.Shop?.classList.contains('is-on')) {
                    renderShop();
                    // the new product in view, where the list was redrawn (it stayed scrolled mid-list, first-time owner
                    // walk on Oxbow Hem, 4 Dec 2026)
                    const row = [...drawerFields.querySelectorAll('.le-shop-row')].find((one) => one.textContent.includes(product?.name ?? '\u0000'));
                    row?.scrollIntoView?.({ block: 'center' });
                }
                ui.toast(message);
                // the bar's Publish counts it at once, not after a reload (it said Published until then)
                const contentConfig = window.liveEditContent;
                if (contentConfig?.base && contentConfig?.site && contentConfig?.key) {
                    void import('./content.js').then(({ fetchContent }) => fetchContent(contentConfig)).then((payload) => {
                        if (typeof payload?.pending !== 'number') return;
                        window.liveEditPublishing = { ...(window.liveEditPublishing ?? {}), pending: payload.pending, version: payload.version ?? null };
                        document.dispatchEvent(new CustomEvent('live-edit:pending', { detail: window.liveEditPublishing }));
                    }).catch(() => { /* counted on the next save */ });
                }
            },
        });
        const renderSeo = () => {
            seoPanel = renderSeoPanel({
                container: drawerFields,
                config: window.liveEditSeo,
                save: saveSetting,
                // The same chooser as every picture on the site: upload, free photos, or
                // generate with credits. A generated or uploaded file is stored first, so
                // what is saved is an address.
                pickImage: () => new Promise((resolve, reject) => {
                    const near = document.querySelector('main h1') ?? document.querySelector('h1') ?? document.body;
                    openImagePicker(near, async (what) => {
                        try {
                            if (what?.url) return resolve(what.url);
                            if (!what?.file) return resolve(null);
                            const body = new FormData();
                            body.append('file', what.file);
                            const response = await request('/live-edit/upload', { method: 'POST', body });
                            resolve((await response.json()).url);
                        } catch (error) {
                            reject(error);
                        }
                    }, 'Upload', 'share image', 'Shown when this page is shared');
                }),
                // saved in place: the page's head already says the new words (seo.js keeps them for next time)
                done: async (message, { inPlace = false } = {}) => {
                    if (!message) { closeDrawer(true); return; }
                    if (inPlace && await refreshInPlace()) {
                        renderSeo();
                        ui.toast(message);

                        return;
                    }
                    reloadWithToast(message);
                },
                notify,
            });
        };
        const renderBrand = () => {
            brandPanel = renderBrandPanel({
                container: drawerFields,
                config: window.liveEditBrand,
                save: async (key, value) => {
                    await request('/live-edit/setting', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key, value }),
                    });
                },
                upload: async (file) => {
                    const body = new FormData();
                    body.append('file', file);
                    // A logo: stored at the size a logo is shown, as WebP where that is lighter (ImageFitter::forLogo).
                    body.append('role', 'logo');
                    const response = await request('/live-edit/upload', { method: 'POST', body });
                    return (await response.json()).url;
                },
                // saved in place: the page already shows the new brand (brand.js keeps it shown)
                done: async (message, { inPlace = false } = {}) => {
                    if (!message) { closeDrawer(true); return; }
                    if (inPlace && await refreshInPlace()) {
                        renderBrand();
                        ui.toast(message);

                        return;
                    }
                    reloadWithToast(message);
                },
                notify,
            });
        };

        Object.entries(ui.drawerSubtabs ?? {}).forEach(([name, sub]) => {
            // Both halves are lists of what was saved, so moving between them loses nothing.
            sub.addEventListener('click', () => showTab(name));
        });

        Object.entries(drawerTabs).forEach(([name, tab]) => {
            tab.addEventListener('click', () => {
                // Moving away from a half-typed edit would lose it silently.
                if (name === 'Edit') {
                    // Restore the selected field after Changes or History has
                    // replaced the drawer contents with its own list.
                    if (drawerTab !== 'Edit' && lastOpened?.isConnected) {
                        openNode(lastOpened);
                    } else {
                        showTab(name);
                    }

                    return;
                }

                onceItIsSafe(() => showTab(name));

                if (!drawer.classList.contains('is-open')) openDrawer();
            });
        });

        /*
         * What to say when something goes wrong.
         *
         * The person using this bought a website; they did not buy an
         * understanding of what an API is, and "Editing that is not available
         * over the content API yet (/live-edit/versions)" is a sentence
         * written for whoever wrote the code. Shown to a client it reads as
         * the product being broken in a way they have no move against.
         *
         * So: one plain sentence about what did not happen and what is still
         * true, with the technical one kept in the console for whoever is
         * actually debugging.
         */
        const plainly = (error, what) => {
            console.warn(`[live-edit] ${what}:`, error);

            const message = String(error?.message ?? '');

            // Only the ones somebody can act on are told apart. Everything
            // else gets the same honest sentence rather than a guess.
            if (/failed to fetch|networkerror|load failed/i.test(message)) {
                return 'No connection just now. Nothing has been lost; try again in a moment.';
            }

            if (/\b401\b|\b403\b|unauthor|forbidden/i.test(message)) {
                return 'Your editing session has expired. Reload the page to carry on.';
            }

            if (/\b429\b|too many/i.test(message)) {
                return 'That was a lot at once. Give it a few seconds and try again.';
            }

            return `Could not ${what}. Nothing has been lost; try again in a moment.`;
        };

        /* ── Rewriting a sentence ──────────────────────────────────────
         *
         * Deliberately not "write my website for me". The product's argument
         * is that a human designed the page and the client owns the words;
         * this helps with one of them, on request, and hands back something
         * they can then edit like anything else.
         *
         * The balance is read once when the editor starts and kept up to date
         * by the answers themselves, so the panel never shows a number that is
         * one action out of date and never costs a second request to draw.
         */
        let credits = null;

        const loadCredits = async () => {
            /*
             * Credits are the service's, and only a site whose content we hold
             * has any. A self-hosted install has no such endpoint, so this
             * asked for one on every page load and got a 404 in the client's
             * console for its trouble.
             */
            if (!window.liveEditApi) {
                return;
            }

            try {
                const response = await request('/live-edit/credits', { method: 'GET' });
                credits = await response.json();
                // It may have arrived after a panel was already drawn without it.
                redrawPanel();
            } catch (error) {
                // Not knowing the balance is a reason to leave the buttons
                // out, not a reason to interrupt somebody.
                console.warn('[live-edit] could not read the credit balance:', error);
                credits = null;
            }
        };

        /*
         * What this site will actually accept as styling.
         *
         * Every style control is drawn only for a property the site declares,
         * because the server drops one it does not recognise: a control for an
         * unsupported property saves, reports success and changes nothing,
         * with no way for the client to tell why.
         *
         * The vocabulary reaches a page that FETCHES its content as part of
         * the payload. A page baked by a server never fetches anything, so it
         * had no vocabulary at all — and with none, every property was skipped
         * and every panel said "nothing on this element can be restyled". The
         * whole style panel was dead on WordPress, which is where the bought
         * themes are.
         *
         * So it is asked for, with the editor's own key, which is the only
         * key that is told.
         */
        const loadStyleVocabulary = async () => {
            if (window.liveEditStyleProps && window.liveEditStyles) return;

            // Same as the credits: there is no content endpoint on a site that
            // keeps its own. What such a site accepts is printed into the page
            // beside the runtime instead, so by here there is nothing to ask.
            if (!window.liveEditApi) {
                return;
            }

            try {
                const response = await request('/live-edit/content', { method: 'GET' });
                const payload = await response.json();

                if (payload?.styleProps) window.liveEditStyleProps = payload.styleProps;

                /*
                 * And what is already set, which is a different question the
                 * panel also could not answer. It reads its current values
                 * from here, so with nothing here every control opened reading
                 * "use default" even on an element the client had coloured
                 * themselves — and saving the panel then wrote that back and
                 * took the colour off.
                 */
                if (payload?.styles) window.liveEditStyles = payload.styles;

                // Same reason as the credits: a panel built before this
                // landed says nothing on the element can be restyled, and
                // would go on saying it.
                redrawPanel();
            } catch (error) {
                console.warn('[live-edit] could not read what this site allows to be styled:', error);
            }
        };

        // Ask AI, opened about one part (set once the chat is ready, below)
        let askAiAbout = null;
        const appendAssist = (element, box) => {
            /*
             * Ask AI about this part, in place of AI assist (owner, 12 Nov 2026: "no where to trigger the ask AI" once a
             * part is clicked; "replace the AI assistant on the edit tab since we now have ask AI"): the way Notion,
             * Canva and Wix put their AI next to what is selected. One AI, not two: Rewrite and Shorten are what the
             * chat offers first for words. They stay only where the host has no chat (a self-hosted Laravel site).
             */
            if (askAiAbout && box) {
                const ask = document.createElement('button');
                ask.type = 'button';
                ask.className = 'le-assist le-assist-ask';
                ask.innerHTML = `${toolbarIcon('sparkles', 16)}<span>Ask AI about this</span>`;
                ask.addEventListener('click', () => askAiAbout(element));
                drawerFields.append(ask);

                return;
            }
            // Only where a model is configured and only for words. A row of
            // buttons that answer "not available" is worse than no row.
            if (!credits?.available || !box) return;

            /*
             * One compact group (owner, 7 Nov 2026: "the AI credit space was also too big"): a slim line naming it and
             * the credits left, and the actions side by side under it. It was a section heading with its own rule and
             * padding, then each action as a full-width bar, about 180px for two buttons.
             */
            const group = document.createElement('div');
            group.className = 'le-assist-group';
            const heading = document.createElement('div');
            heading.className = 'le-assist-head';
            const named = document.createElement('span');
            named.className = 'le-assist-name';
            named.textContent = 'AI assist';
            heading.append(named, balanceLabel());
            const row = document.createElement('div');
            row.className = 'le-assist-row';
            group.append(heading, row);
            drawerFields.append(group);

            [['rewrite', 'Rewrite'], ['shorten', 'Shorten']].forEach(([action, label]) => {
                const cost = credits.costs?.[action] ?? 1;
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'le-assist';

                const name = document.createElement('span');
                name.textContent = label;

                const price = document.createElement('span');
                price.className = 'le-assist-cost';
                price.textContent = `${cost} credit${cost === 1 ? '' : 's'}`;

                button.append(name, price);

                if ((credits.balance ?? 0) < cost) {
                    button.disabled = true;
                    price.classList.add('is-short');
                    button.title = 'Not enough credits';
                }

                button.addEventListener('click', () => void runAssist(action, label, element, box, button, name));
                row.append(button);
            });
        };

        const balanceLabel = () => {
            const span = document.createElement('span');
            span.className = 'le-assist-balance';
            span.textContent = `${credits?.balance ?? 0} credits left`;

            return span;
        };

        const sectionHeading = (text) => {
            const div = document.createElement('div');
            div.className = 'le-section-heading';
            div.textContent = text;

            return div;
        };

        /** The site's own name for itself. */
        const whatThisSiteIs = () => {
            const named = document.querySelector('meta[property="og:site_name"]')?.content
                ?? document.querySelector('meta[name="application-name"]')?.content
                // A title is usually "Page name - Site name", and the part
                // after the separator is the one that names the business.
                ?? (document.title ?? '').split(/\s+[|\u2013\u2014-]\s+/).pop();

            return (named ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);
        };

        /** How the site describes itself, where it says so. */
        const howTheSiteDescribesItself = () => {
            const said = document.querySelector('meta[name="description"]')?.content
                ?? document.querySelector('meta[property="og:description"]')?.content
                ?? '';

            return said.replace(/\s+/g, ' ').trim().slice(0, 400);
        };

        const runAssist = async (action, label, element, box, button, name) => {
            button.disabled = true;
            name.textContent = 'Thinking…';

            let result;

            try {
                const response = await request('/live-edit/assist', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action,
                        text: box.value,
                        // Context is what makes the answer fit. "Rewrite this"
                        // on the words "Book now" produces marketing sludge;
                        // told it is a button under a heading about same-day
                        // appointments, it produces something that belongs.
                        heading: nearestHeading(element),
                        role: describeElement(element),
                        page: window.location.pathname,
                        // What the site is, in the site's own words. Both are
                        // already on the page: without them the model knows
                        // the sentence and the heading above it and nothing
                        // about the business, so a clinic and a law firm get
                        // rewritten in the same voice.
                        site: whatThisSiteIs(),
                        about: howTheSiteDescribesItself(),
                    }),
                });
                result = await response.json();
            } catch (error) {
                button.disabled = false;
                name.textContent = label;
                ui.toast(plainly(error, 'rewrite that'));

                return;
            }

            if (typeof result?.balance === 'number' && credits) credits.balance = result.balance;

            if (!result?.text) {
                button.disabled = false;
                name.textContent = label;
                ui.toast(assistExcuse(result?.reason));

                return;
            }

            // Into the box rather than onto the page: it is a suggestion until
            // somebody presses Save, and they can edit it first like any other
            // words they typed themselves.
            box.value = result.text;
            box.dispatchEvent(new Event('input', { bubbles: true }));
            box.focus();

            button.disabled = false;
            name.textContent = label;
            ui.toast(`Rewritten. ${result.balance} credits left.`);
        };

        /* The nearest heading above this element, which is most of what tells
           a model what the page is about. */
        const nearestHeading = (element) => {
            const section = element.closest('section, article, header, div[data-style]') ?? document.body;
            const heading = section.querySelector('h1, h2, h3') ?? document.querySelector('h1');

            return (heading?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
        };

        const assistExcuse = (reason) => ({
            not_enough_credits: 'Not enough credits for that. You can buy more from your account.',
            no_suggestion: 'No suggestion for this one. Your words are unchanged.',
            not_configured: 'Rewriting is not switched on for this site yet.',
            nothing_to_work_with: 'There are no words here to rewrite yet.',
        }[reason] ?? 'Could not rewrite that just now. Your words are unchanged.');

        /* ── Changes ───────────────────────────────────────────────────
         *
         * Everything saved and not yet published, with what the page said
         * before and what it will say after. The count alone was the least
         * useful half of the answer: "3 unpublished changes" invites exactly
         * one question, and nothing here could answer it.
         */
        const renderChanges = async () => {
            drawerFields.replaceChildren(note('Loading…'));

            let payload;

            try {
                const response = await request('/live-edit/changes', { method: 'GET' });
                payload = await response.json();
            } catch (error) {
                if (drawerTab === 'Changes') drawerFields.replaceChildren(note(plainly(error, 'show your changes')));

                return;
            }
            if (drawerTab !== 'Changes') return;

            const changes = payload?.changes ?? [];

            if (changes.length === 0) {
                drawerFields.replaceChildren(note('Everything is published. Changes you save appear here until you publish them.'));

                return;
            }

            drawerFields.replaceChildren();

            const rowFor = (change) => {
                const row = document.createElement('div');
                row.className = change.mine === false ? 'le-change is-others' : 'le-change';

                const head = document.createElement('div');
                head.className = 'le-row le-change-head';
                const label = document.createElement('span');
                label.className = 'le-change-label';
                label.textContent = labelForChange(change);

                const revert = document.createElement('button');
                revert.type = 'button';
                revert.className = 'le-chip-btn';
                revert.textContent = 'Revert';
                revert.addEventListener('click', () => void revertChange(change, revert));

                head.append(label, revert);
                row.append(head);

                // Whose it is and where, once more than one person is working.
                if (change.author_name && teamShown) {
                    const who = document.createElement('p');
                    who.className = 'le-change-who';
                    who.textContent = [change.mine === false ? change.author_name : 'You', change.unit_label ? `in ${change.unit_label}` : ''].filter(Boolean).join(' ');
                    row.append(who);
                }

                if (isAPictureChange(change)) {
                    row.append(picturesChanged(change));

                    return row;
                }

                // The old words struck through, the new ones under them. A
                // change you cannot read is a change you cannot check.
                // (a change said in words may have nothing to strike through: a product just added)
                const said = arrangement(change);
                const beforeWords = said ? said.before : isProseKey(change.key) ? postSaid(change.before).said : trim(change.before);
                if (change.before && beforeWords) {
                    const before = document.createElement('p');
                    before.className = 'le-change-before';
                    before.textContent = beforeWords;
                    row.append(before);
                }

                const after = document.createElement('p');
                after.className = 'le-change-after';
                after.textContent = arrangement(change)?.after ?? (readsOnThePageAs(change) || '(empty)');
                row.append(after);

                return row;
            };

            /*
             * Team editing: what goes live when this person publishes, and
             * everybody else's, by name. One person alone sees the list as it
             * always was.
             */
            const { yours, others } = splitChanges(changes);
            const teamShown = others.size > 0;

            if (!teamShown) {
                changes.forEach((change) => drawerFields.append(rowFor(change)));

                return;
            }

            const heading = (text, sub = null) => {
                drawerFields.append(el('p', 'le-team-head', text));
                if (sub) drawerFields.append(el('p', 'le-team-sub', sub));
            };

            heading('Your changes', yours.length ? 'These go live when you publish.' : 'You have no unpublished changes.');
            yours.forEach((change) => drawerFields.append(rowFor(change)));

            heading("Others' changes (not included)", 'They go live when each person publishes their own.');
            for (const [name, theirs] of others) {
                drawerFields.append(el('p', 'le-team-sub', `${name}: ${theirs.length} change${theirs.length === 1 ? '' : 's'}`));
                theirs.forEach((change) => {
                    const row = rowFor(change);
                    // Putting back a teammate's change is theirs to do, or an admin's.
                    if (!team?.mayManage()) row.querySelector('.le-chip-btn')?.remove();
                    drawerFields.append(row);
                });
            }
        };

        const trim = (value) => {
            const text = String(value ?? '').replace(/\s+/g, ' ').trim();

            return text.length > 70 ? `${text.slice(0, 70)}…` : text;
        };

        /*
         * Whether this row is about a picture.
         *
         * The page first, because it is the authority: an element tagged
         * data-edit-img against this key is a picture whatever its value looks
         * like. The value is the fallback for a change made on a page somebody
         * has since navigated away from, which is exactly when this panel is
         * most useful.
         */
        const isAPictureChange = (change) => {
            if (change.kind === 'style') {
                return false;
            }

            // A product's record is its words, not a picture, though its photo on the page is keyed by it: the Publish
            // list showed a broken picture whose address was the record (start-afresh video, 11 Dec 2026).
            if (/^\s*[{[]/.test(String(change.after ?? '')) || /^\s*[{[]/.test(String(change.before ?? ''))) {
                return false;
            }

            if (document.querySelector(`[data-edit-img="setting:${CSS.escape(change.key)}"]`)) {
                return true;
            }

            return looksLikeAPicture(change.after) || looksLikeAPicture(change.before);
        };

        /**
         * The two pictures, shown rather than described.
         *
         * A customer asked how to undo replacing a picture. The row was
         * already there and already revertible - it just could not be
         * recognised, because both values were hundred-character addresses
         * truncated to seventy with one of them struck through. Nothing about
         * reverting needed building; it needed showing.
         *
         * Old beside new rather than above it, because that is the comparison
         * somebody is making, and a picture is wide.
         */
        const picturesChanged = (change) => {
            const pair = document.createElement('div');
            pair.className = 'le-change-pictures';

            const shot = (url, label, className) => {
                const figure = document.createElement('figure');
                figure.className = className;

                const caption = document.createElement('figcaption');
                caption.textContent = label;
                figure.append(caption);

                if (looksLikeAPicture(url)) {
                    const img = document.createElement('img');
                    img.src = url;
                    img.alt = '';
                    img.loading = 'lazy';
                    // A picture that will not load must not leave an empty
                    // frame somebody reads as "this is what it looks like now".
                    img.addEventListener('error', () => {
                        img.remove();
                        const gone = document.createElement('span');
                        gone.className = 'le-change-missing';
                        gone.textContent = 'Cannot be shown';
                        figure.append(gone);
                    }, { once: true });
                    figure.append(img);

                    return figure;
                }

                const none = document.createElement('span');
                none.className = 'le-change-missing';
                // An image setting cleared, or one that never had a value -
                // "Removed" rather than a blank square.
                none.textContent = String(url ?? '').trim() === '' ? 'No picture' : trim(url);
                figure.append(none);

                return figure;
            };

            /*
             * "Was" only where there is something to show for it.
             *
             * The commonest replacement has no before at all: the picture it
             * replaced was the theme's own, which was never stored, so the
             * store has nothing to hand back. The element's data-edit-preview
             * is no help either - the applier keeps it in step with what the
             * page is showing, so by now it is the new picture.
             *
             * So one frame, captioned "Now" rather than "Added". Added is what
             * the store did and not what the person did: they replaced a
             * picture they could see, and being told they added one reads as
             * the panel describing somebody else's change.
             */
            if (change.before) {
                pair.append(shot(change.before, 'Was', 'le-change-shot is-before'));
            }

            pair.append(shot(change.after, 'Now', 'le-change-shot is-after'));

            return pair;
        };

        /* What to call a change in the list.
           The element's own words where the page still has them, because that
           is what somebody remembers changing — not auto:9de57a6dba8b. */
        const elementForChange = (change) => document.querySelector(
            `[data-edit="setting:${CSS.escape(change.key)}"], [data-edit-img="setting:${CSS.escape(change.key)}"], [data-style="${CSS.escape(change.key)}"]`
        );

        /** Arranging pages and sections, said in words; null for every other change. */
        /*
         * A list of products (a collection's, Your products, the home page's) said by the products in it: "Took out
         * Carnauba paste wax", not "Empty" or "A list of 0 items" (owner, 9 Dec 2026, the Publish review).
         */
        const productListSaid = (change) => {
            const pages = window.liveEditPages ?? {};
            const key = String(change.key ?? '');
            const category = (pages.categories ?? []).find((one) => one.productsKey === key) ?? (pages.rows ?? []).find((one) => one.key === key);
            const label = key === pages.catalogue?.key ? 'Your products'
                : key === pages.featured?.key ? 'Products on your home page'
                    : category ? `Products in “${category.title}”`
                        : key.startsWith('structure:products:') ? `Products in “${productListPlace(key.slice('structure:products:'.length))}”` : null;
            if (!label) return null;
            const ids = (value) => {
                let list = null;
                try { list = JSON.parse(String(value ?? '')); } catch { return null; }

                return Array.isArray(list) ? list.map((one) => (one && typeof one === 'object' ? one.id : one)).filter(Boolean).map(String) : null;
            };
            // a deleted product is no longer listed: named from its id ("carnauba-paste-wax" → "Carnauba paste wax")
            const name = (id) => { const named = productNamed(id); return named === id ? productListPlace(id) : named; };
            const now = ids(change.value ?? change.after);
            if (now === null) return null;
            const was = ids(change.before);
            // never changed before: the design's list is not known here, so what it shows now, not what was "added"
            if (was === null) return { label, before: '', after: now.length ? `Shows ${now.map((id) => `“${name(id)}”`).join(', ')}` : 'No products' };
            const added = now.filter((id) => !was.includes(id)).map(name);
            const gone = was.filter((id) => !now.includes(id)).map(name);
            const quoted = (names) => names.map((one) => `“${one}”`).join(', ');
            const said = [added.length ? `Added ${quoted(added)}` : '', gone.length ? `Took out ${quoted(gone)}` : ''].filter(Boolean).join('. ')
                || (now.length && now.join() !== was.join() ? 'The order changed' : (now.length ? quoted(now.map(name)) : 'No products'));

            return { label, before: was.length ? quoted(was.map(name)) : '', after: said };
        };
        // a collection's address as its name, for one no longer listed (deleted): "shop/gift-cards" → "Gift cards"
        const productListPlace = (id) => {
            const last = String(id).split('/').filter(Boolean).pop() ?? id;
            const words = last.replace(/[-_]+/g, ' ');

            return words.charAt(0).toUpperCase() + words.slice(1);
        };
        const arrangement = (change) => describeStructure(change.key, change.before, change.value ?? change.after, window.liveEditPages ?? {}) ?? productListSaid(change);

        /* A list's order is one change; the list it belongs to, on this page, when it is here. */
        const listForChange = (change) => document.querySelector(`[data-edit-list="${CSS.escape(change.key)}"]`);

        /* What a list holds, said the way its own label says it: "Rows" holds rows, "Columns" columns. */
        const listNoun = (list, count) => {
            const plural = String(list?.dataset.editListLabel ?? '').trim().toLowerCase() || 'items';
            const one = plural.endsWith('s') ? plural.slice(0, -1) : plural;

            return count === 1 ? one : plural;
        };

        // A change the host made and named itself ("Plans: from api.example.com", a list from a link): said as it named it.
        const namedByTheHost = (change) => {
            // a product's record is said by what changed in it (product-said.js): the form sends its name as the
            // headline, and "AI tools at work: prompts that save an hour" was read as a label and words
            if (String(change.key ?? '').startsWith('shop.product:')) return null;
            const what = typeof change.what === 'string' ? change.what : '';
            const at = what.indexOf(': ');

            if (at <= 0) return null;
            // A shop list the host named from its address ("Products in Summer Specials", "Products in Shop", and
            // "Products" for Your products, novice walk, 10 Dec 2026): its words, under the name the Shop tab gives it.
            const pages = window.liveEditPages ?? {};
            const key = String(change.key ?? '');
            const category = (pages.categories ?? []).find((one) => one.productsKey === key) ?? (pages.rows ?? []).find((one) => one.key === key);
            const shopList = key === pages.catalogue?.key ? 'Your products'
                : key === pages.featured?.key ? 'Products on your home page'
                    : category ? `Products in “${category.title}”` : null;

            return { label: shopList ?? what.slice(0, at), after: what.slice(at + 2) };
        };

        const labelForChange = (change) => {
            if (isProseKey(change.key)) return 'Your post';
            const named = namedByTheHost(change);
            if (named) return named.label;
            const said = arrangement(change);

            if (said) return said.label;

            // The brand's own fields and colours, by the names the Brand panel gives them, never "Text".
            if (BRAND_NAMES[change.key]) return BRAND_NAMES[change.key];
            // The SEO tab's fields, by the names the tab gives them: a page title read "Text" in Changes (owner, 9 Dec 2026)
            const seo = window.liveEditSeo;
            if (seo && change.key) {
                const named = { [seo.title?.key]: 'Page title (SEO)', [seo.descriptionKey]: 'Search description (SEO)', [seo.imageKey]: 'Share picture (SEO)', [seo.siteNameKey]: 'Website name (SEO)' };
                if (named[change.key]) return named[change.key];
            }
            if (COLOUR_KEYS.includes(change.key)) return `Colour: ${{ ink: 'headings', accent: 'links and buttons', surface: 'page', raised: 'cards', body: 'text', muted: 'captions', line: 'borders' }[change.key.slice(6)] ?? 'colour'}`;
            if (TYPE_KEYS.includes(change.key)) return change.key.endsWith('display') ? 'Font for headings' : 'Font for text';

            // The shop's own lists, by what they hold: emptying the shop read "Text: A list of 0 items" four times
            // in the Publish review (owner walk, 9 Dec 2026).
            const pages = window.liveEditPages;
            if (pages && change.key) {
                if (change.key === pages.catalogue?.key) return 'Your products';
                if (change.key === pages.featured?.key) return 'Products on your home page';
                const category = (pages.categories ?? []).find((one) => one.productsKey === change.key) ?? (pages.rows ?? []).find((one) => one.key === change.key);
                if (category) return `Products in “${category.title}”`;
            }

            // A shop's term, by the name the Shop tab gives it (the WhatsApp number read "Text" in the Publish review,
            // first-time owner walk on Oxbow Hem, 4 Dec 2026).
            const shopField = (window.liveEditShop?.fields ?? []).find((field) => (field.keys ?? []).includes(change.key) || (field.nameKeys ?? []).includes(change.key));
            if (shopField) {
                if (shopField.kind === 'whatsapp') return 'WhatsApp number for orders';

                return (shopField.nameKeys ?? []).includes(change.key) ? 'Delivery choice name' : shopField.label;
            }

            // A table's rows or columns, a card list: named for what it is and where, never "Text"
            // (owner, 7 Nov 2026: a table's changes read "Text: A list of 4 items" before publishing).
            const list = listForChange(change);
            if (list) {
                const where = list.closest('[data-edit-section]') ? sectionName(list.closest('[data-edit-section]'), 60)
                    : list.closest('[data-label]')?.getAttribute('data-label');
                const what = list.dataset.editListLabel || 'List';

                return where && where !== what ? `${what} in “${where}”` : what;
            }

            const onPage = elementForChange(change);

            // A table's cell: which one, by its row and its column ("Price a month, Starter")
            const cell = onPage?.closest('td, th');
            const table = cell?.closest('table');
            if (cell && table) {
                const row = cell.closest('tr');
                const index = [...row.children].indexOf(cell);
                const column = table.querySelector('thead tr')?.children[index]?.textContent.trim();
                const rowName = row.closest('thead') ? 'Heading' : row.querySelector('th')?.textContent.trim();
                const named = [column, rowName].filter((part, i, all) => part && all.indexOf(part) === i).join(', ');
                if (named) return `Table cell: ${named}`;
            }

            if (onPage) return describeElement(onPage);

            if (change.kind === 'style') return 'Styling';

            // Named for what it is. "Text" over two thumbnails is the panel
            // contradicting itself on the one row somebody came here to find.
            return isAPictureChange(change) ? 'Picture' : 'Text';
        };

        /**
         * What the page will say, rather than what is stored against the key.
         *
         * These are not the same thing for an element whose words are broken
         * up by markup, and the difference is alarming. A hero written as
         *
         *     Get Your Music <span>Heard</span> by the People Who Matter
         *
         * stores "Get Your Music  by the People Who Matter" - correctly, that
         * is the element's own text and the span keeps its own - and the list
         * printed that back, so the row read as though somebody had deleted a
         * word from the hero.
         *
         * Reported from a real install as destructive data loss and chased as
         * one. Nothing was lost: with that change staged, the page still reads
         * "Get Your Music Heard by the People Who Matter", checked on screen.
         * The row was the only thing wrong, and a review list that frightens
         * somebody about a change that is fine is worse than no list - it is
         * the list they were meant to trust before pressing Publish.
         *
         * So where the element is on the page and keeps words of its own in
         * its children, the row shows the sentence a visitor will read.
         */
        const readsOnThePageAs = (change) => {
            if (isProseKey(change.key)) return postSaid(change.after ?? change.value).said;
            const named = namedByTheHost(change);
            if (named) return named.after;
            // the shop's WhatsApp number as a number, not the link it is kept as (https://wa.me/234...)
            const waField = (window.liveEditShop?.fields ?? []).find((field) => field.kind === 'whatsapp' && (field.keys ?? []).includes(change.key));
            const digits = waField ? (String(change.after ?? '').match(/(?:wa\.me\/|phone=)(\d{6,15})/) ?? [])[1] : null;
            if (digits) return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`.trim();
            // Pages and sections arranged, said in words, as the Changes tab says them: the review before
            // Publish printed the stored arrangement ({"added":{...}}) instead (owner, 7 Nov 2026).
            const said = arrangement(change);
            if (said) return said.after;

            // A list's order, counted in what it holds ("4 rows", "1 row added, leaving 4 rows").
            const list = listForChange(change);
            const cards = list ? productCardsSaid(list, change) : null;
            if (cards) return cards;
            if (list) {
                const text = String(change.after ?? '');
                const listed = text.match(/^A list of (\d+) items?$/);
                if (listed) return `${listed[1]} ${listNoun(list, Number(listed[1]))}`;

                return text.replace(/(\d+) items?\b/g, (_, n) => `${n} ${listNoun(list, Number(n))}`);
            }

            const stored = trim(change.after);
            const onPage = elementForChange(change);

            if (!onPage || change.kind === 'style' || isAPictureChange(change)) {
                return stored;
            }

            const kept = wordsEditedElsewhere(onPage);

            return kept.length > 0 ? trim(onPage.textContent) || stored : stored;
        };

        const revertChange = async (change, button) => {
            button.disabled = true;
            button.textContent = 'Reverting…';

            try {
                await request('/live-edit/changes', {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: change.key, kind: change.kind }),
                });
            } catch (error) {
                button.disabled = false;
                button.textContent = 'Revert';
                ui.toast(plainly(error, 'put that back'));

                return;
            }

            // Reloading rather than putting the old words back by hand: the
            // page is rendered from the drafts, and guessing what it should
            // now say is how the panel and the page come to disagree.
            reloadWithToast('Reverted \u2713');
        };

        /* ── History ───────────────────────────────────────────────────
         * What has been published, newest first. */
        /*
         * Which engine is answering, said quietly and in one place.
         *
         * Not decoration. Twice in one week an hour or more went on a fault
         * that turned out to be a fix which had shipped and not deployed, and
         * neither time could anybody looking at the page tell which version
         * they were looking at. A customer who can read this back turns "it
         * still does not work" into a question with an answer.
         *
         * At the foot of History because that is the panel somebody opens when
         * they are wondering what is going on, and because a version number in
         * the toolbar is furniture for the other ninety-nine visits.
         */
        const engineLine = () => {
            const version = window.liveEditApi?.engine;

            if (!version) return null;

            const line = el('p', 'le-hint');
            line.textContent = `Live Edit ${version}`;
            line.title = 'Quote this if you report a problem';

            return line;
        };

        /*
         * History, the way people already read it (Google Docs' Version history, Wix's Site history): each publish
         * one entry, newest first, with when, who and what by page and section, the words before and after
         * (history.js); a publish of nothing is not shown; "Show older" at the foot.
         */
        let historyShown = [];
        let historyPage = 1;
        let historyLast = 1;

        /*
         * Taking back one published version, and only that one: worded for what it does (the engine undoes that
         * publish's changes; it does not put the whole site back), and asked first.
         */
        const undoVersion = async (version, said, button) => {
            const count = said.count;
            const sheet = ui.modal({
                title: count === 1 ? 'Undo this change?' : `Undo these ${count} changes?`,
                subtitle: `What you published on ${said.exact} goes back to how it was before, and your site shows that straight away. Anything changed again since then is kept as it is. This undo is kept in History too.`,
                size: 'is-narrow is-fit',
            });
            sheet.body.append(historyChanges(said, Infinity));
            sheet.foot.hidden = false;
            const keep = el('button', 'le-btn-outline', 'Keep them');
            keep.type = 'button';
            keep.addEventListener('click', () => sheet.close());
            const go = el('button', 'le-btn-publish', `Undo ${count} change${count === 1 ? '' : 's'}`);
            go.type = 'button';
            go.addEventListener('click', async () => {
                go.disabled = true;
                go.textContent = 'Undoing…';
                try {
                    const response = await request(`/live-edit/versions/${version.number}/undo`, { method: 'POST' });
                    const result = await response.json();
                    sheet.close();
                    const kept = (result.kept ?? []).length;
                    reloadWithToast(kept ? `Undone. ${kept} change${kept === 1 ? ' was' : 's were'} kept because someone changed ${kept === 1 ? 'it' : 'them'} again later.` : 'Undone ✓');
                } catch (error) {
                    go.disabled = false;
                    go.textContent = 'Try again';
                    sheet.body.replaceChildren(note(plainly(error, 'undo that')));
                }
            });
            sheet.foot.append(keep, go);
            button.blur();
        };

        /** An entry's changes, by page and section, the first `most` of them. */
        const historyChanges = (said, most) => {
            const list = el('div', 'le-history-changes');
            let shown = 0;
            for (const group of said.places) {
                if (shown >= most) break;
                const block = el('div', 'le-history-place');
                if (group.place) block.append(el('p', 'le-history-where', group.place));
                for (const change of group.changes) {
                    if (shown >= most) break;
                    block.append(el('p', 'le-history-what', change));
                    shown += 1;
                }
                list.append(block);
            }

            return list;
        };

        const historyEntry = (version, said, latest) => {
            const entry = el('article', `le-history${latest ? ' is-latest' : ''}`);
            entry.setAttribute('aria-label', `${said.title}, ${said.exact}`);
            const head = el('p', 'le-history-head');
            const time = el('time', 'le-history-when', said.when);
            time.dateTime = version.published_at ?? '';
            time.title = said.exact;
            head.append(el('span', 'le-history-title', said.title), el('span', 'le-history-dot', ' · '), time);
            entry.append(head);
            const total = said.places.reduce((sum, group) => sum + group.changes.length, 0);
            let body = historyChanges(said, 2);
            entry.append(body);
            if (total > 2) {
                const more = el('button', 'le-link-btn le-history-more', `Show all ${total} changes`);
                more.type = 'button';
                more.setAttribute('aria-expanded', 'false');
                more.addEventListener('click', () => {
                    const open = more.getAttribute('aria-expanded') !== 'true';
                    const next = historyChanges(said, open ? Infinity : 2);
                    body.replaceWith(next);
                    body = next;
                    more.textContent = open ? 'Show fewer' : `Show all ${total} changes`;
                    more.setAttribute('aria-expanded', open ? 'true' : 'false');
                });
                entry.append(more);
            }
            if (said.undoneLater) entry.append(el('p', 'le-hint', 'Undone later.'));
            else if (said.undoable) {
                const undo = el('button', 'le-chip-btn le-version-undo', said.count === 1 ? 'Undo this change' : `Undo these ${said.count} changes`);
                undo.type = 'button';
                undo.addEventListener('click', () => void undoVersion(version, said, undo));
                entry.append(undo);
            }

            return entry;
        };

        const renderHistory = async ({ more = false } = {}) => {
            if (!more) {
                historyShown = [];
                historyPage = 1;
                drawerFields.replaceChildren(note('Loading…'));
            }
            let payload;
            try {
                const response = await request(`/live-edit/versions?page=${historyPage}`, { method: 'GET' });
                payload = await response.json();
            } catch (error) {
                if (drawerTab === 'History') drawerFields.replaceChildren(note(plainly(error, 'show what has been published')));

                return;
            }
            if (drawerTab !== 'History') return;
            historyShown = [...historyShown, ...(payload?.versions ?? [])];
            historyLast = payload?.pagination?.last_page ?? 1;
            const shown = versionsWorthShowing(historyShown);
            drawerFields.replaceChildren();
            if (shown.length === 0 && historyPage >= historyLast) {
                drawerFields.append(note('Nothing published yet. Your first publish will appear here.'));
            }
            const pages = window.liveEditPages?.pages ?? [];
            const list = el('div', 'le-history-list');
            shown.forEach((version, index) => {
                const said = describeVersion(version, { you: team?.you?.id ?? null, pages, all: historyShown });
                list.append(historyEntry(version, said, index === 0));
            });
            drawerFields.append(list);
            if (historyPage < historyLast) {
                const older = el('button', 'le-chip-btn le-history-older', 'Show older');
                older.type = 'button';
                older.addEventListener('click', () => {
                    historyPage += 1;
                    older.disabled = true;
                    older.textContent = 'Loading…';
                    void renderHistory({ more: true });
                });
                drawerFields.append(older);
            }
            const stamp = engineLine();
            if (stamp) drawerFields.append(stamp);
        };

        const note = (message) => {
            const paragraph = document.createElement('p');
            paragraph.className = 'le-hint';
            paragraph.textContent = message;

            return paragraph;
        };

        /* Times a person would say out loud. "3 days ago" is what somebody
           asks about; an ISO timestamp is what a log wants. */
        const ago = (iso) => {
            if (!iso) return '';

            const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);

            if (seconds < 90) return 'Just now';
            if (seconds < 3600) return `${Math.round(seconds / 60)} minutes ago`;
            if (seconds < 86400) return `${Math.round(seconds / 3600)} hours ago`;
            if (seconds < 86400 * 8) return `${Math.round(seconds / 86400)} days ago`;

            return new Date(iso).toLocaleDateString();
        };

        /** The trigger whose press opened the panel, for that one opening; false otherwise. */
        let openedFromATrigger = false;
        /** Where a trigger's menu shows: the boxes of the links around it that are on screen, the trigger aside. */
        const menuRevealedBy = (trigger) => {
            const holder = (trigger.getAttribute('aria-controls') && document.getElementById(trigger.getAttribute('aria-controls')))
                || trigger.closest('li') || trigger.parentElement;

            return [...(holder?.querySelectorAll('a[href], button') ?? [])]
                .filter((link) => link !== trigger && !trigger.contains(link))
                .map((link) => link.getBoundingClientRect())
                .filter((box) => box.width > 0 && box.height > 0);
        };
        /** True when the panel on the left hides fewer of these links than on the right (a wide menu stays put). */
        const betterOnTheLeft = (boxes) => {
            if (!boxes.length || window.innerWidth <= 760) return false;
            const width = Math.min(340, window.innerWidth - 24);
            // hidden: the panel covers where the link's words start, its first 48px, so its name cannot be read
            const hidden = (from, to) => boxes.filter((box) => box.left < to && box.left + Math.min(48, box.width) > from).length;

            return hidden(12, 12 + width) < hidden(window.innerWidth - 12 - width, window.innerWidth - 12);
        };
        const openDrawer = () => {
            sayHowThePanelStands();
            // Get these from a link, or where a connected list comes from: first in any panel it is part of (a card's
            // words, its photo, its link), under the panel's own hint (owner, 30 Nov 2026: "i haven't seen it at all")
            // one per panel: a product's price and description offered it two and three times, one for each list they
            // sit in (panel audit, 5 Dec 2026); the nearest list's is kept
            [...drawerFields.querySelectorAll('.le-connected')].slice(1).forEach((extra) => extra.remove());
            const fromALink = drawerFields.querySelector('.le-connected');
            if (fromALink && fromALink.parentElement !== drawerFields) fromALink.parentElement.removeChild(fromALink);
            if (fromALink?.hasAttribute('data-not-on-plan')) {
                // On a plan without it (Pro and Agency only, owner 14 Nov 2026) it is offered last, its reason and the
                // way to Pro one press away, rather than above the photo or the words on every panel of a Free owner's
                // site (first-time owner walk, 4 Dec 2026).
                drawerFields.append(fromALink);
            } else if (fromALink) {
                const topHint = drawerFields.querySelector(':scope > .le-hint');
                if (topHint && topHint === drawerFields.firstElementChild) topHint.after(fromALink);
                else drawerFields.prepend(fromALink);
            }
            // The floating handles point at the page, and the panel is now the
            // subject. On a phone the panel is full width, so a handle left
            // showing sits on top of it and looks like a fault.
            hideHandle();
            hideBgHandle();
            drawer.classList.remove('is-grid', 'is-products');
            ui.root.classList.remove('le-grid-open');
            drawer.classList.add('is-open');
            ui.root.classList.add('le-drawer-open');
            ui.toolbar.classList.add('is-compact');

            // Writing aids such as Grammarly attach to every text box they
            // find and fill the console with their own warnings. These boxes
            // hold short site copy, so ask them to stay out.
            drawer.querySelectorAll('textarea, input').forEach((field) => {
                field.setAttribute('data-gramm', 'false');
                field.setAttribute('data-gramm_editor', 'false');
                field.setAttribute('data-enable-grammarly', 'false');
            });

            // Not when it opened from a menu's trigger: the menu stays open behind it so its links can be
            // reached, and a menu that closes when focus leaves it (most do) would shut the moment the field
            // took focus. The owner clicks into the field to type.
            if (drawerTab === 'Edit' && !openedFromATrigger) {
                drawerFields.querySelector('textarea, input:not([type=checkbox]), select')?.focus();
            }
            // The panel sits on the right, and so does many a site's last menu: opened from its trigger, that
            // menu would be under the panel and its links out of reach. Then the panel takes the left side, when that
            // hides fewer of them.
            drawer.classList.toggle('is-left', Boolean(openedFromATrigger) && betterOnTheLeft(menuRevealedBy(openedFromATrigger)));
            openedFromATrigger = false;
        };
        const closeDrawer = (force = false) => {
            /*
             * Asked, then closed - rather than closed if the answer comes back
             * in time. The dialog is drawn rather than native now, so there is
             * no blocking answer to wait for and this returns while the
             * question is still on screen. Everything after it has to happen
             * on the way back.
             */
            if (!force && current?.dirty) {
                askBeforeLosingIt().then((discard) => {
                    if (discard) closeDrawer(true);
                });

                return;
            }

            current?.restore?.();
            clearStylePreview();
            drawer.classList.remove('is-open', 'is-left', 'is-grid', 'is-products');
            ui.root.classList.remove('le-grid-open');
            ui.root.classList.remove('le-drawer-open');
            ui.toolbar.classList.remove('is-compact');
            current = null;
        };

        const editables = () => [...document.querySelectorAll('[data-edit], [data-edit-img], [data-edit-bg], [data-edit-href], [data-edit-icon], [data-edit-svg]')]
            .filter((element) => mayEditLocked === true || !element.closest('[data-live-lock]'))
            // set in Branding, where one change reaches every copy (the press opens Branding)
            .filter((element) => !element.matches(BRANDED))
            // and a shop's terms, set in the Shop tab (the press opens it)
            .filter((element) => !shopTermsHere() || !element.matches(SHOP_TERMS));

        /**
         * Every icon name the theme's own stylesheets define.
         *
         * An icon font declares each glyph as a rule like `.fa-gem::before {
         * content: "\f3a5" }`, so the theme is its own catalogue: whatever icons
         * it shipped with are exactly the ones that will render. Nothing needs
         * configuring per theme, and a theme using a different icon font than the
         * last one just yields a different list.
         *
         * Returns the names plus the stylesheets they came from, because the
         * picker lives in a shadow root and has to adopt those sheets to draw the
         * glyphs.
         */
        /**
         * A stylesheet's source text.
         *
         * A sheet served from another origin cannot be read through the CSSOM,
         * and that is the normal case for a bought template: its icon font comes
         * off a CDN. Such a sheet can almost always still be fetched, so falling
         * back to the network is what makes the picker work on real themes
         * rather than only on self-hosted ones.
         */
        const cssTextOf = async (sheet, depth = 0) => {
            try {
                if (sheet.cssRules) {
                    const parts = [];
                    for (const rule of sheet.cssRules) {
                        // An @import rule: its own rules are what matter, and a
                        // theme routinely keeps its icon font in one.
                        if (rule.styleSheet && depth < 4) parts.push(await cssTextOf(rule.styleSheet, depth + 1));
                        else parts.push(rule.cssText);
                    }

                    return parts.join('');
                }
            } catch {
                // Cross-origin; fall through to fetching it.
            }
            if (!sheet.href) return '';
            try {
                const response = await fetch(sheet.href);
                if (!response.ok) return '';
                const css = await response.text();
                if (depth >= 4) return css;
                // Fetched text is just text, so its imports have to be followed
                // by hand as well.
                const imports = [...css.matchAll(/@import\s+(?:url\(\s*(["']?)([^"')]+)\1\s*\)|(["'])([^"']+)\3)/gi)]
                    .map((match) => match[2] || match[4])
                    .filter(Boolean);
                const nested = await Promise.all(imports.map((href) =>
                    cssTextOf({ href: new URL(href, sheet.href).href }, depth + 1)));

                return css + nested.join('');
            } catch {
                return '';
            }
        };

        let iconCataloguePromise = null;
        const buildIconCatalogue = async () => {
            const byName = new Map();
            const sheets = await Promise.all([...document.styleSheets].map((sheet) => cssTextOf(sheet)));
            sheets.forEach((css) => iconNamesIn(css).forEach((icon) => byName.set(icon.name, icon.glyph)));

            return [...byName].map(([name, glyph]) => ({ name, glyph })).sort((a, b) => a.name.localeCompare(b.name));
        };
        const iconCatalogue = () => (iconCataloguePromise ??= buildIconCatalogue());

        /**
         * A background set in the theme's stylesheet exists nowhere in the markup,
         * so the scanner cannot tag it. The browser can see it, though: mark such
         * elements when editing starts so they get a hover handle of their own.
         */
        const markLiveBackgrounds = () => {
            document.querySelectorAll('[data-style]').forEach((element) => {
                if (element.hasAttribute('data-edit-bg')) return;
                const computed = getComputedStyle(element).backgroundImage || '';
                const match = computed.match(/url\((['"]?)(.*?)\1\)/);
                const rect = element.getBoundingClientRect();
                const worthEditing = match && !match[2].startsWith('data:') && rect.width >= 120 && rect.height >= 120;
                element.toggleAttribute('data-has-bg', Boolean(worthEditing) && (mayEditLocked === true || !element.closest('[data-live-lock]')));
            });
        };

        /**
         * Drop the icon affordance from elements that are not showing an icon.
         *
         * The scanner only sees markup, so a class that merely looks like an
         * icon name reads as one: Bootstrap's "icon-bar" navbar stripes are
         * classic false positives. The browser knows better, because an icon
         * font puts a glyph in ::before and a layout class does not.
         */
        const markRealIcons = () => {
            document.querySelectorAll('[data-edit-icon]').forEach((element) => {
                const drawn = getComputedStyle(element, '::before').content;
                if (drawn === 'none' || drawn === 'normal' || drawn === '""' || drawn === '') {
                    element.removeAttribute('data-edit-icon');
                }
            });
        };

        const svgEditingAccessibility = new WeakMap();
        let linksRowsShown = false;
        /*
         * The website's own cookie note, in its place in the page while editing rather than floating over it: it
         * covered the page's corner, the guide and on a phone the bar, and its OK could not close it (every press is
         * the editor's). In place, its words can still be changed; it floats again in Preview and once editing is done.
         */
        const keptInPlace = new Map();
        const keepConsentNotesInPlace = (on) => {
            if (!on) {
                keptInPlace.forEach((style, node) => { if (style === null) node.removeAttribute('style'); else node.setAttribute('style', style); });
                keptInPlace.clear();

                return;
            }
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (node.id === 'live-edit-ui' || keptInPlace.has(node)) continue;
                const style = getComputedStyle(node);
                if (style.position !== 'fixed') continue;
                const rect = node.getBoundingClientRect();
                if (!looksLikeAConsentNote(node, { position: style.position, height: rect.height, viewportHeight: window.innerHeight })) continue;
                keptInPlace.set(node, node.getAttribute('style'));
                for (const [name, value] of [['position', 'relative'], ['inset', 'auto'], ['transform', 'none'], ['margin', '24px auto'], ['z-index', 'auto']]) {
                    node.style.setProperty(name, value, 'important');
                }
            }
        };
        /*
         * A post's words, written on the page as one (prose-editor.js), on a template that marks its body
         * (data-edit-prose): written from the moment editing starts, saved as the owner pauses.
         */
        const writing = new Map();
        const writingIn = (node) => {
            const body = node?.closest?.(PROSE);

            return Boolean(body && writing.has(body) && !node.closest('[data-prose-island]'))
                || [...lines.keys()].some((line) => line.contains(node));
        };
        /*
         * A post's title and the line under it, written where they are like its words, never in a panel (owner, 12 Dec
         * 2026, on a Galaxy Z Fold 4: a panel opened over the post's tools from its title). Plain words: saved as the
         * owner pauses, Enter ends them, an emptied title has its words back. A post the owner wrote is renamed by its
         * title, as from its card. The category and the date keep their pickers: they are choices, not writing.
         */
        const lines = new Map();
        const startLines = (on) => {
            lines.forEach((stop) => stop());
            lines.clear();
            if (!on || !document.querySelector(PROSE)) return;
            // a card in a list is not the post's own title; the page's sections are list items too, and the post's head is one
            const inACard = (node) => Boolean(node.closest('[data-edit-item]')?.closest('[data-edit-list]:not([data-edit-list-kind="sections"])'));
            const plain = (node) => node && !node.children.length && !inACard(node) && !node.closest('header:not(main header), nav, [data-live-lock], [data-kit-computed]')
                && parseEditKey(node.dataset.edit).kind === 'setting' && parseEditKey(node.dataset.edit).key;
            const title = [...document.querySelectorAll('h1[data-edit]')].find(plain) ?? null;
            const under = title?.nextElementSibling?.matches?.('p[data-edit]') && plain(title.nextElementSibling) ? title.nextElementSibling : null;
            for (const [node, what] of [[title, 'the title of this post'], [under, 'the line under the title']]) {
                if (!node) continue;
                const { key } = parseEditKey(node.dataset.edit);
                let was = node.textContent.replace(/\s+/g, ' ').trim();
                let timer = null;
                const save = async () => {
                    window.clearTimeout(timer);
                    const words = node.textContent.replace(/\s+/g, ' ').trim();
                    if (!words || words === was) return;
                    was = words;
                    await saveSetting(key, words, what);
                    const builder = window.liveEditPages;
                    if (node === title && builder?.pagesKey && Array.isArray(builder.made) && builder.made.some((page) => page.id === builder.page && page.title !== words)) {
                        const made = builder.made.map((page) => page.id === builder.page ? { ...page, title: words } : page);
                        await saveSetting(builder.pagesKey, JSON.stringify(made), `the name of ${words}`);
                        builder.made = made;
                        builder.pages = (builder.pages ?? []).map((page) => page.id === builder.page ? { ...page, title: words } : page);
                    }
                };
                const onInput = () => { window.clearTimeout(timer); timer = window.setTimeout(() => { void save(); }, 800); };
                const onKey = (event) => {
                    if (event.key === 'Enter') { event.preventDefault(); node.blur(); }
                    if ((event.metaKey || event.ctrlKey) && /^[biu]$/i.test(event.key)) event.preventDefault();
                };
                const onPaste = (event) => {
                    event.preventDefault();
                    document.execCommand('insertText', false, (event.clipboardData?.getData('text/plain') ?? '').replace(/\s+/g, ' '));
                };
                const onBlur = () => {
                    if (!node.textContent.trim()) node.textContent = was;
                    void save();
                };
                // "true", which the editor's own keys stand back for; its words are kept plain here (paste, no bold)
                node.contentEditable = 'true';
                node.spellcheck = true;
                node.classList.add('le-line-writing');
                node.addEventListener('input', onInput);
                node.addEventListener('keydown', onKey);
                node.addEventListener('paste', onPaste);
                node.addEventListener('blur', onBlur);
                lines.set(node, () => {
                    void save();
                    node.removeAttribute('contenteditable');
                    node.classList.remove('le-line-writing');
                    node.removeEventListener('input', onInput);
                    node.removeEventListener('keydown', onKey);
                    node.removeEventListener('paste', onPaste);
                    node.removeEventListener('blur', onBlur);
                });
            }
        };
        const startWriting = (on) => {
            if (!on) {
                writing.forEach((handle) => handle.detach());
                writing.clear();

                return;
            }
            if (!document.getElementById('le-prose-css')) {
                const style = document.createElement('style');
                style.id = 'le-prose-css';
                style.textContent = PROSE_CSS;
                document.head.append(style);
            }
            for (const body of document.querySelectorAll(PROSE)) {
                const key = String(body.getAttribute('data-edit-prose') ?? '').replace(/^setting:/, '');
                if (!key || writing.has(body) || (mayEditLocked !== true && body.closest('[data-live-lock]'))) continue;
                writing.set(body, attachProse(body, {
                    save: (html) => saveSetting(key, html, 'the words of this post'),
                    pickImage: () => new Promise((resolve, reject) => {
                        openImagePicker(body, async (what) => {
                            try {
                                if (what?.url) return resolve(what.url);
                                if (!what?.file) return resolve(null);
                                const form = new FormData();
                                form.append('file', what.file);
                                const response = await request('/live-edit/upload', { method: 'POST', body: form });
                                resolve((await response.json()).url);
                            } catch (error) {
                                reject(error);
                            }
                        }, 'Upload', 'picture', 'A picture in your post');
                    }),
                    notify,
                }));
            }
        };
        /*
         * A list of posts with none left says, where the posts were, how to write one (owner, 12 Dec 2026: "if i delete
         * all the post where is the button to start a new one?"): a button in the page itself, while editing, that
         * opens New post. Only the editor draws it; it is never saved, and leaves when editing stops or a post is there.
         */
        const showNewPostButtons = (on) => {
            document.querySelectorAll('.le-first-post, .le-post-settings-open').forEach((button) => button.remove());
            if (!on || !window.liveEditPages?.posts) return;
            for (const list of document.querySelectorAll('[data-kit-posts]')) {
                if (list.querySelector(':scope > [data-edit-item], :scope > [data-item]') || !list.getClientRects().length && !list.parentElement?.getClientRects().length) continue;
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'le-first-post';
                button.setAttribute('data-live-edit-ui', '');
                button.textContent = `+ Write a new ${window.liveEditPages.posts.noun || 'post'}`;
                list.after(button);
            }
            /*
             * A post's own page says where its settings are (owner, 14 Dec 2026: "I can't see the new drawer"; pressing
             * its date was the only way in): a button beside its date, or under its title, that opens the post drawer.
             * Only the editor draws it, like the button above.
             */
            const page = window.liveEditPages?.postSettings?.page;
            if (!page || !window.liveEditPages.postSettings.posts?.[page]) return;
            const main = document.querySelector('main') ?? document.body;
            const at = [...main.querySelectorAll(`[data-kit-post-date="${CSS.escape(page)}"]`)].find((node) => !node.closest('[data-edit-list]:not([data-edit-list-kind="sections"])'))
                ?? main.querySelector('h1');
            if (!at) return;
            const noun = window.liveEditPages.posts?.noun || 'post';
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'le-post-settings-open';
            button.setAttribute('data-live-edit-ui', '');
            button.textContent = `${noun[0].toUpperCase()}${noun.slice(1)} settings`;
            at.after(button);
        };
        // Caught before the editor's own press on the page (which opened the section around it, not New post): on the
        // window, as it starts
        ['pointerdown', 'mousedown', 'click'].forEach((type) => window.addEventListener(type, (event) => {
            const button = event.target instanceof Element ? event.target.closest('.le-first-post, .le-post-settings-open') : null;
            if (!button) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            if (type !== 'click') return;
            if (button.matches('.le-post-settings-open')) void postSettingsForm({ page: window.liveEditPages?.postSettings?.page });
            else newPostForm();
        }, true));
        const setEditing = (on) => {
            keepConsentNotesInPlace(on);
            startWriting(on);
            startLines(on);
            // a note the website shows a moment after loading (Maren's starts hidden) is found when it appears
            if (on) [900, 3000].forEach((wait) => window.setTimeout(() => { if (document.body.classList.contains('editing')) keepConsentNotesInPlace(true); }, wait));
            // the lists from a link show their rows, as visitors see them, from the first moment of editing
            if (on && !linksRowsShown && window.liveEditLists) { linksRowsShown = true; try { showEveryLinksRows(); } catch { /* the design's words stay */ } }
            // Before anything counts an element as editable, since this decides
            // which of them are icons at all.
            if (on) markRealIcons();
            document.body.classList.toggle('editing', on);
            // What can be edited, shown for a moment as editing starts; after that, where the pointer is.
            if (on) {
                document.body.classList.add('le-show-editable');
                window.setTimeout(() => document.body.classList.remove('le-show-editable'), 2400);
            }
            if (on) reopenDialogsInPlace();
            showNewPostButtons(on);
            editables().forEach((el) => {
                if (on) {
                    el.setAttribute('tabindex', '0');
                    if (el.tagName === 'SVG') {
                        if (!svgEditingAccessibility.has(el)) {
                            svgEditingAccessibility.set(el, {
                                ariaHidden: el.getAttribute('aria-hidden'),
                                focusable: el.getAttribute('focusable'),
                            });
                        }
                        if (el.getAttribute('aria-hidden') === 'true') el.setAttribute('aria-hidden', 'false');
                        if (el.getAttribute('focusable') === 'false') el.setAttribute('focusable', 'true');
                    }
                } else {
                    el.removeAttribute('tabindex');
                    const original = svgEditingAccessibility.get(el);
                    if (original) {
                        if (original.ariaHidden === null) el.removeAttribute('aria-hidden');
                        else el.setAttribute('aria-hidden', original.ariaHidden);
                        if (original.focusable === null) el.removeAttribute('focusable');
                        else el.setAttribute('focusable', original.focusable);
                        svgEditingAccessibility.delete(el);
                    }
                }
            });
            sessionStorage.setItem('tb_editing', on ? '1' : '0');
            // Nothing to say when not editing — the button already says it.
            statusText.textContent = on ? 'Click anything to change it' : '';
            statusText.parentElement?.classList.toggle('is-saying', on);
            if (!on && typeof hideHandle === 'function') hideHandle();
            ui.toolbar.classList.toggle('is-editing', on);
            toggleButton.textContent = on ? 'Done editing' : 'Edit site';
            if (on) {
                markLiveBackgrounds();
                // Read the theme's icons now, so the picker opens instantly later.
                if (document.querySelector('[data-edit-icon]')) void iconCatalogue();

                // And look once more for pictures living in a stylesheet. A
                // builder decides for itself when to load a section's
                // background, so at boot some of them are not there yet —
                // pressing this button is the one moment we know the page has
                // finished. Anything found is asked about and appears without
                // a reload; if the answer is "nothing new", it costs a pass
                // and no request at all.
                if (api?.base && api?.site) {
                    import('./autotag.js')
                        .then((m) => m.refreshBackgrounds({ base: api.base, site: api.site, key: api.token }))
                        .then((added) => { if (added) markLiveBackgrounds(); })
                        .catch((error) => console.warn('[live-edit] could not look again for backgrounds:', error.message));
                }
            }
            else {
                hideBgHandle();
                hideHover();
            }
            if (!on) closeDrawer(true);
        };

        /**
         * Stop editing cleanly when the key is no longer good.
         *
         * On a site with its own sign-in a reload is enough — they are still
         * logged in there. On a site that has none, a reload achieves nothing
         * and "sign in again" is advice they cannot act on, so they are asked
         * where to send a new link.
         */
        const endSession = async () => {
            const api = window.liveEditApi;
            const session = await import('./session.js').catch(() => null);

            /*
             * Whether there was anything to end.
             *
             * This is the whole guard, and it exists because reloading cannot
             * fix "you were never signed in" - it can only ask the same
             * question again. A page served to somebody the host considers an
             * editor, calling a route the host answers with 401, used to come
             * here, find no session, reload, and arrive at exactly the same
             * 401: a tight loop that reloaded the page for ever and sent
             * hundreds of requests a minute, on the site of the person who
             * owns the product.
             *
             * Ending a session that exists is worth a reload, because the page
             * is still showing editing chrome that no longer works. Ending one
             * that never existed is worth nothing at all.
             */
            const hadOne = session?.currentSession?.(window) ?? null;

            session?.forget(window);

            if (!hadOne) {
                // Nothing was ended, so there is nothing to put back. The
                // caller still throws, which is what tells whoever asked that
                // their request failed.
                return;
            }

            if (!api || !session) {
                window.location.reload();

                return;
            }

            const email = window.prompt(
                'Your editing session has ended. Enter your email address and we will send you a new link.'
            );

            if (email) {
                await session.requestLink(api, email, window).catch(() => {});
                notify('If that address can edit this site, a link is on its way.');
            }

            // Back to how a visitor sees it, rather than a page that still
            // believes it is being edited.
            window.location.reload();
        };

        const waitForMediaImport = async (response) => {
            const accepted = await response.clone().json().catch(() => ({}));
            const operation = accepted.operation_id;

            if (!operation) throw new Error('The image was accepted, but its processing status could not be read.');

            const deadline = Date.now() + 300000;
            while (Date.now() < deadline) {
                await new Promise((resolve) => window.setTimeout(resolve, 1500));
                const result = await request(`/live-edit/media/${operation}`, { method: 'GET' });
                const state = await result.json().catch(() => ({}));

                if (state.status === 'completed') return state;
                if (state.status === 'failed') {
                    throw new Error('The image could not be processed. Your current image is still in place; try saving again.');
                }
            }

            throw new Error('The image is still processing. Leave this page open and check again shortly.');
        };

        const request = async (url, rawOptions, waited = 0) => {
            // Team editing: a change says which part of the page it is in, so
            // the server can keep one person per section (team.js).
            const writes = rawOptions?.method && rawOptions.method !== 'GET';
            const options = writes && team?.available
                ? { ...rawOptions, headers: { ...team.headers(), ...(rawOptions.headers ?? {}) } }
                : rawOptions;
            // Same-origin with a session cookie on a Laravel page; the content
            // API with a bearer key when the editor is running inside a site
            // this application does not serve.
            const api = window.liveEditApi;
            const mapped = api ? apiRequestFor(url, options, api) : null;
            const init = mapped ? mapped.init : requestInit(csrf, options);
            // Never without one. A request that hangs leaves the button saying
            // "Saving…" for as long as the tab is open, which reads as work in
            // progress and is nothing of the kind.
            // A photograph going up a hotel connection is not a hang, so the
            // limit follows what is being sent rather than being one number
            // for a sentence and a six-megabyte upload alike.
            const carryingAFile = typeof FormData !== 'undefined' && init.body instanceof FormData;
            const withATimeLimit = {
                ...init,
                signal: init.signal ?? givesUpAfter(carryingAFile ? WAITS_AT_MOST * 4 : WAITS_AT_MOST),
            };

            let response;

            try {
                response = await fetch(mapped ? mapped.url : url, withATimeLimit);
            } catch (error) {
                if (!ranOutOfTime(error)) {
                    throw error;
                }

                // Said as a state rather than as a verdict: the save may well
                // have reached the server, and telling somebody it failed
                // invites them to do it twice.
                throw new Error('That is taking too long. Your change is still here: check your connection and press Save again.');
            }
            if (response.status === 419 || response.status === 401) {
                // The key is dead. Left in storage it would put the page back
                // into editing mode on reload, where every save fails the same
                // way and nothing offers a way out.
                await endSession();
                throw new Error('Your editing session has ended.');
            }
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                // The two hosts word a refusal differently: the editor's own
                // controller answers {message}, the content API answers
                // {error: {message}}. Reading only the first threw away every
                // reason the API ever gave and showed "Could not save. Try
                // again." instead — which says nothing, and is the wrong
                // advice when trying again cannot possibly work.
                const refused = new Error(data.error?.message ?? data.message ?? 'Could not save. Try again.');
                // Kept on the error for the one caller that makes many saves in a row (a card's
                // page copied, key by key), which waits out a "too many" rather than stopping halfway.
                refused.status = response.status;
                refused.retryAfter = Number(data.error?.retry_after ?? response.headers?.get?.('Retry-After')) || null;
                // where to add credits, when the host says (Ask AI on an adapter: the owner's billing page)
                refused.buy = typeof (data.credits?.buy ?? data.error?.credits?.buy) === 'string' ? (data.credits?.buy ?? data.error.credits.buy) : null;
                // "Too many requests" for a few seconds: wait as asked and send it again, as a person would, rather
                // than failing a copy or a save halfway through its writes (an add, a copy and Ask AI are several in
                // a row). Twice at most, and never for longer than a short wait.
                if (response.status === 429 && waited < 2 && (refused.retryAfter ?? 2) <= 15) {
                    await new Promise((resolve) => window.setTimeout(resolve, Math.max(1, refused.retryAfter ?? 2) * 1000));

                    return request(url, rawOptions, waited + 1);
                }
                // Somebody else is working on this part of the page: show who,
                // rather than "Could not save".
                if (response.status === 409 && data.error?.type === 'section_locked') {
                    refused.lock = data.error.lock ?? null;
                    refused.reason = data.error.reason ?? 'locked';
                    refused.sectionLocked = true;
                    team?.refused(refused);
                }
                // A full storage (Meter::full): said where they are looking, in front of whatever window they are
                // in, with Get more storage leading to the page where more is got, as Google storage does. Their
                // files are safe and their words still save; only adding more is refused.
                if (response.status === 402 && data.error?.type === 'over_limit' && data.error?.storage) {
                    refused.storage = true;
                    refused.upgrade = typeof data.error.upgrade === 'string' ? data.error.upgrade : null;
                    storageIsFull(refused.message, refused.upgrade);
                }
                throw refused;
            }
            if (!isJsonResponse(response)) {
                throw new Error('That did not save. Reload the page and try again.');
            }

            if (response.status === 202 && (url === '/live-edit/image' || url === '/live-edit/upload')) {
                const completed = await waitForMediaImport(response);
                response = new Response(JSON.stringify(completed), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                });
            }

            return response;
        };

        /*
         * Team editing: one person per section (team.js). Only over the
         * content API, where the server keeps the locks; a site keeping its
         * own content answers 404 and the layer stays out of the way.
         */
        const teamSend = async (path, options = {}) => {
            const api = window.liveEditApi;
            const mapped = apiRequestFor(path, options, api);

            return fetch(mapped.url, { ...mapped.init, signal: givesUpAfter(15000) });
        };
        team = window.liveEditApi?.token
            ? createTeam({
                send: teamSend,
                ui,
                isEditing: () => document.body.classList.contains('editing'),
                onChanged: ({ reload } = {}) => { if (reload) reloadWithToast('Done \u2713'); },
            })
            : null;
        if (team) {
            const teamStyle = document.createElement('style');
            teamStyle.textContent = TEAM_CSS;
            ui.shadow?.append(teamStyle);
            void team.start();
        }

        /**
         * What the page should show once this save has been applied.
         *
         * Only the kinds whose value is visible on the page and comparable
         * without guessing. A record writes several fields at once, a style is
         * a computed rule, rich text is markup — checking those would mean
         * deciding what "the same" means, and a check that cries wolf is a
         * check nobody reads.
         */
        const expectationFor = (subject, fields) => {
            if (!subject?.element) {
                return null;
            }

            const marker = (attribute) => {
                const value = subject.element.getAttribute(attribute);

                return value === null ? null : { attr: attribute, marker: value };
            };

            if (subject.kind === 'image') {
                const url = fields.querySelector('input[type=url]')?.value.trim();
                const file = fields.querySelector('input[type=file]')?.files?.[0];
                const where = marker('data-edit-img') ?? marker('data-edit-bg');

                // An upload is stored under a name the server chooses, so
                // there is nothing here to compare it against yet.
                return url && where ? { ...where, kind: 'image', value: url } : null;
            }

            if (subject.kind === 'icon') {
                const where = marker('data-edit-icon');

                return where && subject.value ? { ...where, kind: 'icon', value: subject.value } : null;
            }

            if (subject.kind === 'setting' && typeof subject.savedValue === 'string') {
                const where = marker('data-edit');

                // Markup, not words: comparing it to what the page renders
                // would be comparing two different things.
                if (!where || /<[a-z][\s\S]*>/i.test(subject.savedValue)) {
                    return null;
                }

                // A counter renders from an attribute and its words are a
                // placeholder the theme's own script rewrites.
                if (subject.element.hasAttribute('data-edit-attr')) {
                    return null;
                }

                return { ...where, kind: 'text', value: subject.savedValue };
            }

            return null;
        };

        /**
         * Tell the page builder what just changed, so its copy agrees.
         *
         * A builder does not render from the markup; it renders from its own
         * store. So a page built with one has two answers to "what does this
         * heading say" — ours, which wins on every page view, and the
         * builder's, which wins the moment somebody opens the page in it and
         * presses Update. The client's words are gone, weeks later, done by
         * somebody who was not editing text at all.
         *
         * The store is reachable, so the honest fix is to keep the two in
         * agreement rather than to warn about the disagreement. The element a
         * client clicked sits inside a wrapper carrying the builder's own id
         * for it, which is the same id the store uses.
         *
         * Best effort, deliberately. The save already happened and succeeded;
         * this is reconciliation, and failing it must not turn a save that
         * worked into an error message.
         */
        const tellTheBuilder = async (edit) => {
            const url = window.liveEditApi?.builderUrl;

            if (!url || edit?.kind !== 'setting' || typeof edit.savedValue !== 'string' || !edit.element) {
                return;
            }

            const owner = edit.element.closest('.elementor-element[data-id]');

            if (!owner) {
                return;
            }

            try {
                await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', ...(window.liveEditApi?.publishHeaders ?? {}) },
                    body: JSON.stringify({
                        page: window.location.href,
                        element: owner.dataset.id,
                        value: edit.savedValue,
                    }),
                });
            } catch (error) {
                // Their words are saved either way; this only decides whether
                // the builder will overwrite them later.
                console.warn('[live-edit] could not tell the page builder about this change:', error.message);
            }
        };

        const save = async () => {
            if (!current) return;
            const saveButton = ui.saveButton;
            saveButton.disabled = true;
            saveButton.textContent = 'Saving\u2026';
            const restoreButton = () => {
                saveButton.disabled = false;
                saveButton.textContent = 'Save changes';
            };
            // what happened, for Ask AI (chat.js), which presses Save as a person does and has to know the answer
            let outcome;
            try {
                if (current.kind === 'setting') {
                    /*
                     * Nothing typed, nothing written.
                     *
                     * The field is filled from the page, so pressing Save
                     * after only reading a panel used to store that value as
                     * a change. Harmless-looking on an ordinary sentence, and
                     * alarming on a heading whose words are broken up by
                     * inline markup: the value is the element's own text, so
                     * a word living inside a span is not in it, and the change
                     * reads as a deletion of a word nobody touched.
                     *
                     * Reported from a real site as "opening the editor staged
                     * deleting a word from the hero". Driven in a browser
                     * afterwards, nothing stages itself - signing in, entering
                     * edit mode and opening the drawer all leave the list
                     * empty. It is this press, on a field nobody changed.
                     *
                     * Compared against what the panel opened holding rather
                     * than against what is stored, because they are different
                     * questions: the store's guard already refuses a value it
                     * already holds, and this refuses one the person never
                     * meant to send.
                     */
                    const typed = current.value ?? drawerFields.querySelector('textarea, input[name=icon]')?.value ?? '';

                    const wordsUnchanged = typeof current.openedWith === 'string' && typed === current.openedWith;

                    /*
                     * Unchanged words are not written, but they are not the
                     * whole panel. A link's panel also holds where it goes,
                     * and any text panel holds its style: returning here on
                     * unchanged words skipped both, so changing only a link's
                     * address (or only a colour) saved nothing and Save asked
                     * "Discard what you typed?" instead. Closed without a
                     * write only when nothing in the panel was touched.
                     */
                    if (wordsUnchanged && !current.dirty) {
                        restoreButton();
                        closeDrawer();

                        return { ok: true, unchanged: true };
                    }

                    if (!wordsUnchanged) {
                        await request('/live-edit/setting', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            // Words come from a textarea and an icon from the
                            // picker's hidden field, but a panel that chooses
                            // rather than types carries the value itself — a
                            // drawing picked from the page has no field to read,
                            // and reading one anyway saved nothing.
                            body: JSON.stringify({
                                key: current.key,
                                value: (current.savedValue = current.value ?? drawerFields.querySelector('textarea, input[name=icon]')?.value ?? ''),
                                locale: window.liveEditLocale,
                            }),
                        });
                    }
                } else if (current.kind === 'headline') {
                    // a heading's parts, each written under its own key (editHeadline); its style, when changed, below
                    const wrote = await current.saveWords();
                    if (!wrote && !current.dirty) {
                        restoreButton();
                        closeDrawer(true);

                        return { ok: true, unchanged: true };
                    }
                    current.dirty = false;
                } else if (current.kind === 'item-words') {
                    // a card's words, all typed in one panel, saved by its one Save
                    if (!await current.saveWords()) {
                        restoreButton();
                        closeDrawer(true);

                        return;
                    }
                    current.dirty = false;
                } else if (current.kind === 'record') {
                    const fields = {};
                    drawerFields.querySelectorAll('textarea, select, input[type=hidden][name]').forEach((input) => (fields[input.name] = input.value));
                    await request('/live-edit/record', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ type: current.type, id: current.id, fields }),
                    });
                } else if (current.kind === 'icon') {
                    await request('/live-edit/setting', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: current.key, value: current.value }),
                    });
                } else if (current.kind === 'image') {
                    const formData = new FormData();
                    formData.append('target', current.target);
                    const file = drawerFields.querySelector('input[type=file]').files[0];
                    const url = drawerFields.querySelector('input[type=url]').value.trim();
                    const captionChanged = current.caption && current.caption.input.value !== current.caption.original;
                    // What the replacement has to match, measured from the
                // picture being replaced where that is knowable.
                const keepingAllOfIt = current.crop === WHOLE_PICTURE;

                /*
                 * No box when they asked to keep the whole picture.
                 *
                 * Fitting is how a replacement is held to the design: a tall
                 * portrait dropped into a wide banner would otherwise stretch
                 * the layout the template was bought for. But somebody who has
                 * opened the crop sheet and pressed Whole picture has said
                 * what they want, and holding them to the old picture's
                 * dimensions anyway is the editor overruling them.
                 *
                 * Sending no box at all rather than a bigger one, because the
                 * server fits only when it is given one - so this stores the
                 * file exactly as it was uploaded, which is what the button
                 * says.
                 */
                const fitTo = keepingAllOfIt ? null : whatIsThereNow(current.element);
                if (fitTo) {
                    formData.append('fitWidth', String(fitTo.width));
                    formData.append('fitHeight', String(fitTo.height));
                    if (fitTo.exact) formData.append('fitExact', '1');
                }

                // Which part of it to keep, when somebody chose. Absent, the
                // middle is taken, which is what every save did before.
                if (current.crop && !keepingAllOfIt) {
                    formData.append('cropX', String(current.crop.x));
                    formData.append('cropY', String(current.crop.y));
                    formData.append('cropWidth', String(current.crop.width));
                    formData.append('cropHeight', String(current.crop.height));
                }
                // Who took it, when the picture came from the picker. Sent
                // with the picture rather than after it, so a failure cannot
                // leave a photograph on the page with the last one's credit
                // still attached to it.
                // Only when it belongs to the picture being saved. Sending it
                // otherwise would put one photographer's name under another
                // photographer's work, which is worse than no credit at all:
                // no credit is a gap, and the wrong credit is a lie we told
                // on the client's behalf.
                //
                // And only in the request that carries the picture itself. A
                // credit is not a thing on its own: sent without one it lands
                // beside whatever picture that key already held, which is how
                // a photographer's name ends up under a photograph they did
                // not take. Tying the two together in one request means the
                // name and the picture are always the same decision.
                const carryingAPicture = file !== undefined || (url !== '' && url !== undefined);

                if (current.credit && current.creditFor === current.target && carryingAPicture) {
                    creditWorthSending(current.credit)
                        .forEach(([field, said]) => formData.append(field, said));
                }

                const attrInputs = [...drawerFields.querySelectorAll('[data-img-attr]')];
                // The description and the tooltip, only where they were
                // touched; see only-what-changed.js for why the store cannot
                // work this out for itself.
                const changedAttrs = attrsWorthSending(attrInputs);
                    // The language the description is being typed in. Only
                    // alt text and the tooltip are stored against it - the
                    // picture and the photographer are the same in every
                    // language - and the two ends agree about which is which.
                    if (window.liveEditLocale) formData.append('locale', window.liveEditLocale);
                    if (file) formData.append('file', file);
                    else if (url) formData.append('url', url.startsWith('http') ? url : `https://${url}`);
                    changedAttrs.forEach((input) => formData.append(input.dataset.imgAttr, input.value));
                    // A picture's panel also holds its style ("Hide this section" on a section with a
                    // background photo): a style change alone is saved below, with no picture asked for
                    // (The Photographer's walk, 7 Nov 2026: 19 pages refused to hide such a section).
                    const onlyItsStyle = Boolean(current.styleKey && current.dirty);
                    if (!file && !url && changedAttrs.length === 0 && !captionChanged && !onlyItsStyle) {
                        restoreButton();
                        // Told apart, because they are different situations:
                        // a panel nobody typed in, and a panel with nowhere
                        // to type.
                        notify(attrInputs.length > 0
                            ? 'Nothing has changed yet. Choose a picture, or edit the description.'
                            : 'Choose a file from your computer or paste an image URL first.');
                        return;
                    }
                    if (file || url || changedAttrs.length > 0) {
                        await request('/live-edit/image', { method: 'POST', body: formData });
                    }
                    if (captionChanged) {
                        await request('/live-edit/setting', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                key: current.caption.key,
                                value: current.caption.input.value,
                                locale: window.liveEditLocale,
                            }),
                        });
                        current.caption.original = current.caption.input.value;
                        current.caption.slide.setAttribute('data-edit-value', current.caption.input.value);
                    }
                }
                if (current.hrefKey) {
                    // Saved from the site's root where the host keys this link once for every page (site-address.js).
                    const hrefValue = addressFromTheRoot(drawerFields.querySelector('[data-link-field=href]').value.trim(), current.hrefRoot, pageBase(window.liveEditPages, document.baseURI));
                    const newTab = drawerFields.querySelector('[data-link-field=target]')?.checked ?? false;
                    await request('/live-edit/setting', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: current.hrefKey, value: hrefValue }),
                    });
                    if (current.targetKey) {
                        await request('/live-edit/setting', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ key: current.targetKey, value: newTab ? '_blank' : '' }),
                        });
                    }
                }
                if (current.styleKey) {
                    const styleProps = {
                        ...(window.liveEditStyles?.[current.styleKey] ?? {}),
                        ...collectStyleProps(),
                    };
                    await request('/live-edit/style', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: current.styleKey, props: styleProps }),
                    });
                    window.liveEditStyles = {
                        ...(window.liveEditStyles ?? {}),
                        [current.styleKey]: styleProps,
                    };
                }
                await tellTheBuilder(current);
                const canRefreshDrafts = !window.__liveEditReact
                    && window.liveEditContent?.base
                    && window.liveEditContent?.site
                    && window.liveEditContent?.key
                    && current.kind !== 'record';

                if (!canRefreshDrafts) {
                    expectChange(expectationFor(current, drawerFields));
                }

                await settle('Saved \u2713', current.key ?? null, current.savedValue ?? null);
                outcome = { ok: true };
            } catch (error) {
                restoreButton();
                notify(error.message);
                outcome = { ok: false, error: error.message, status: error.status ?? null, retryAfter: error.retryAfter ?? null, locked: Boolean(error.sectionLocked), lock: error.lock ?? null };
            } finally {
                /*
                 * Whatever happened. The timeout above covers the request, and
                 * this covers everything else in here - a throw between two
                 * awaits, a builder that never answers, a bug added later.
                 *
                 * The rule being kept is that the button describes the state
                 * it is actually in. "Saving…" that outlives the save is worse
                 * than an error, because an error can be acted on.
                 */
                restoreButton();
            }

            return outcome;
        };

        // Started here, below request(), and not where they are defined.
        // Both of these call it, and a const is not reachable before its own
        // declaration — so from up there each threw into its own catch and
        // logged a warning nobody reads. The style panel then said "nothing on
        // this element can be restyled" on every WordPress site, and the AI
        // row never appeared, both looking exactly like features that were off.
        void loadCredits();
        void loadStyleVocabulary();

        /* ── Finding a picture ─────────────────────────────────────────
         *
         * The commonest thing a client cannot do is produce a good photograph.
         * They have the words; they do not have a photographer. So the three
         * ways of getting one are in the order they should be tried: the file
         * they already have, then a real photograph somebody took and gave
         * away, then — last, and the only one that costs money — inventing one.
         *
         * Every result leaves by the same door as a hand-typed URL: it fills
         * the drawer's own fields and presses its own Save. That keeps one
         * save path, so the picture is fitted to the space the theme designed,
         * the description is kept, and the page builder is told, exactly as
         * before. A second save path is how two of those quietly stop
         * happening for pictures chosen this way.
         */
        const el = (tag, className, text) => {
            const node = document.createElement(tag);
            if (className) node.className = className;
            if (text !== undefined && text !== null) node.textContent = text;

            return node;
        };

        /**
         * The small line above a heading, which is usually the useful one.
         *
         * A hero heading is very often a name — of the person, of the company,
         * of the restaurant — and a name is the worst thing to search a photo
         * library for. The kicker above it is where the category lives:
         * "Guitarist & Musician", "Architecture & Interiors", "Family care".
         * That is what somebody wants a picture of.
         */
        const categoryNear = (element) => {
            // Up until a container that actually holds a heading. The nearest
            // one to an image is often a wrapper the theme put around the
            // picture alone, which contains no words at all — start there and
            // this returns nothing on exactly the pages it is meant for.
            let section = element.closest('section, article, header, div[data-style]');

            while (section && !section.querySelector('h1, h2, h3')) {
                section = section.parentElement?.closest('section, article, header, div[data-style]') ?? null;
            }

            const heading = section?.querySelector('h1, h2, h3');

            if (!section || !heading) return '';

            const before = [...section.querySelectorAll('p, span, div, h4, h5, h6')]
                .filter((node) => node.children.length === 0)
                .filter((node) => heading.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)
                .map((node) => (node.textContent ?? '').replace(/\s+/g, ' ').trim())
                // Long enough to mean something, short enough to be a label
                // rather than a paragraph.
                .find((text) => text.length > 3 && text.length < 42);

            return before ?? '';
        };

        // Words that describe nothing on their own, plus whatever the site
        // calls itself — searching a photo library for the client's own name
        // returns strangers who happen to share it.
        const SAYS_NOTHING = /^(the|and|with|for|your|our|from|that|this|they|them|will|have|more|about|into|just|than|then|when|what|where|very|been|here|there)$/;

        const usefulWords = (text) => {
            const ours = new Set(
                (document.title ?? '').toLowerCase().split(/[^a-z0-9]+/i).filter(Boolean)
            );

            return (text ?? '')
                .toLowerCase()
                .split(/[^a-z0-9]+/i)
                .filter((word) => word.length > 3 && !SAYS_NOTHING.test(word) && !ours.has(word));
        };

        const describeSpot = (element) => {
            // Category first, heading second: the heading may be a name.
            const words = usefulWords(categoryNear(element)).slice(0, 3);

            if (words.length > 0) return words.join(' ');

            const fromHeading = usefulWords(nearestHeading(element)).slice(0, 3);

            return fromHeading.length > 0 ? fromHeading.join(' ') : 'workplace';
        };

        const photoSuggestions = (element) => {
            const from = describeSpot(element);
            const label = (element.dataset.editLabel ?? '').toLowerCase().trim();
            const wide = /hero|banner|header|cover/.test(label);

            return [...new Set([
                from,
                wide ? `${from} wide` : `${from} close up`,
                // Always one that is certain to return something, so a search
                // that finds nothing is never a dead end.
                'workplace',
            ].filter(Boolean))].slice(0, 4);
        };

        /**
         * A description of the picture, written from the page.
         *
         * Somebody who cannot describe what they want can press one button and
         * get something usable. The subject is the kicker where there is one,
         * because a heading is so often a name, and a picture of a name is not
         * a thing anybody can take.
         */
        const imagePrompt = (element) => {
            const subject = categoryNear(element) || nearestHeading(element) || 'This page';

            return `${subject.replace(/[.\s]+$/, '')}. Photographic, natural daylight, calm and`
                + ' editorial, soft neutral tones to match the rest of the site. No text.';
        };

        /**
         * @param {HTMLElement} element the image being replaced
         * @param {(chosen: {url?: string, file?: File, credit?: string}) => void} apply
         * @param {string} startOn which tab to open on
         */
        const openImagePicker = (element, apply, startOn = 'Free photos', calledIt = 'image', saying = null) => {
            const sheet = ui.modal({
                // Named as the client named it. Somebody who pressed "Replace
                // background" and lands on a dialog headed "Replace image"
                // has reason to wonder whether they pressed the right thing.
                title: `Replace ${calledIt}`,
                subtitle: saying ?? element.dataset.editLabel ?? describeElement(element),
            });

            const panel = document.createElement('div');
            sheet.body.append(panel);
            sheet.tabs.hidden = false;

            const chosen = (what) => {
                sheet.close();
                apply(what);
            };

            const tabs = {
                Upload: () => drawUpload(panel, chosen),
                'Free photos': () => void drawPhotos(panel, element, chosen),
                'Generate with AI': () => drawImagine(panel, element, chosen),
            };

            const buttons = Object.keys(tabs).map((name) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'le-modal-tab';
                button.textContent = name;
                button.addEventListener('click', () => show(name));
                sheet.tabs.append(button);

                return [name, button];
            });

            const show = (name) => {
                buttons.forEach(([label, button]) => button.classList.toggle('is-on', label === name));
                panel.replaceChildren();
                tabs[name]();
            };

            show(tabs[startOn] ? startOn : 'Free photos');

            return sheet;
        };

        const drawUpload = (panel, chosen) => {
            panel.append(uploadWidget({
                hint: 'PNG, JPG or WEBP, or drag one here',
                onFile: (file) => chosen({ file }),
            }));

            // The other way somebody already has a picture: it is on the
            // internet and they have the address. This used to be a box in
            // the panel; it belongs with the rest of the ways in here.
            const link = el('div', 'le-row-tight');
            const address = document.createElement('input');
            address.type = 'url';
            address.className = 'le-search';
            address.placeholder = 'Or paste a link to a picture';

            const use = el('button', 'le-btn-outline', 'Use it');
            use.type = 'button';

            const take = () => {
                const value = address.value.trim();
                if (value) chosen({ url: value.startsWith('http') ? value : `https://${value}` });
            };

            use.addEventListener('click', take);
            address.addEventListener('keydown', (event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                take();
            });

            link.append(address, use);
            panel.append(link);

            const hint = el('p', 'le-hint', 'You can also drag a picture straight onto the image on the page.');
            hint.style.marginTop = '14px';
            panel.append(hint);
        };

        const drawPhotos = async (panel, element, chosen) => {
            const search = document.createElement('input');
            search.type = 'search';
            search.className = 'le-search';
            search.placeholder = 'Search free photographs';

            const chips = document.createElement('div');
            chips.className = 'le-chips';
            const grid = document.createElement('div');
            grid.className = 'le-grid';

            // Filled in from whichever library actually answered, rather than
            // naming one of them and being wrong half the time.
            const credit = document.createElement('p');
            credit.className = 'le-hint';
            credit.style.marginTop = '16px';

            panel.append(search, chips, grid, credit);

            const shimmer = () => {
                grid.replaceChildren();
                for (let i = 0; i < 6; i += 1) grid.append(el('div', 'le-shimmer'));
            };

            const look = async (query) => {
                search.value = query;
                shimmer();

                let payload;

                try {
                    const response = await request(`/live-edit/photos?q=${encodeURIComponent(query)}`, { method: 'GET' });
                    payload = await response.json();
                } catch (error) {
                    grid.replaceChildren(note(plainly(error, 'look for photographs')));

                    return;
                }

                const photos = payload?.photos ?? [];

                credit.textContent = payload?.source === 'openverse'
                    ? 'Free to use, including commercially. The photographer is credited automatically.'
                    : 'Free to use under the Unsplash licence. The photographer is credited automatically.';

                if (photos.length === 0) {
                    grid.replaceChildren(note(photoExcuse(payload?.reason, query)));

                    return;
                }

                grid.replaceChildren();

                photos.forEach((photo) => {
                    const pick = document.createElement('button');
                    pick.type = 'button';
                    pick.className = 'le-pick';

                    const shot = document.createElement('img');
                    shot.className = 'le-pick-shot';
                    shot.src = photo.thumb ?? photo.full;
                    shot.alt = photo.alt ?? '';
                    shot.loading = 'lazy';

                    const by = el('span', 'le-pick-by', photo.by ? `Photo by ${photo.by}` : '');

                    pick.append(shot, by);
                    pick.addEventListener('click', () => {
                        // Unsplash asks to be told when a photograph is
                        // actually used — it is how the photographer is
                        // credited with it. Best effort, and never something
                        // the client waits on.
                        if (photo.downloadLocation) {
                            void request('/live-edit/photos/used', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ download_location: photo.downloadLocation }),
                            }).catch(() => {});
                        }

                        chosen({
                            url: photo.full,
                            alt: photo.alt ?? '',
                            // Carried whole rather than rebuilt here, so the
                            // sentence shown beside the picture is the one the
                            // library said to use.
                            credit: photo.credit ?? (photo.by ? `Photo by ${photo.by}` : ''),
                            creditBy: photo.by ?? '',
                            creditUrl: photo.byUrl ?? '',
                            creditSource: photo.source ?? '',
                            creditSourceUrl: photo.sourceUrl ?? '',
                        });
                    });

                    grid.append(pick);
                });
            };

            photoSuggestions(element).forEach((suggestion, index) => {
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'le-chip';
                chip.textContent = suggestion;
                chip.addEventListener('click', () => void look(suggestion));
                chips.append(chip);
                if (index === 0) chip.classList.add('is-on');
            });

            search.addEventListener('keydown', (event) => {
                if (event.key !== 'Enter') return;
                event.preventDefault();
                if (search.value.trim()) void look(search.value.trim());
            });

            await look(photoSuggestions(element)[0]);
        };

        const photoExcuse = (reason, query) => ({
            not_configured: 'Free photographs are not switched on for this site yet.',
            // Not "try again": this one never works until somebody changes a
            // setting, and sending them back to the same button for the rest
            // of the afternoon is worse than saying so.
            not_allowed: 'The photo library would not accept this site’s key. It needs setting up again.',
            unreachable: 'Could not reach the photo library just now. Try again in a moment.',
            nothing_to_search_for: 'Type what the picture should show.',
        }[reason] ?? `Nothing found for "${query}". Try fewer words.`);

        const drawImagine = (panel, element, chosen) => {
            if (credits?.imagine === false) {
                panel.append(note("AI picture making is not set up on ShipFast yet. Your credits have not been used."));
                return;
            }

            const suggestion = imagePrompt(element);

            const card = el('div', 'le-suggest');
            card.append(
                el('div', 'le-eyebrow', 'Suggested for this spot'),
                el('div', 'le-suggest-text', suggestion),
            );

            const use = document.createElement('button');
            use.type = 'button';
            use.className = 'le-chip';
            use.style.marginTop = '10px';
            use.textContent = 'Use this description';
            card.append(use);

            const box = document.createElement('textarea');
            box.className = 'le-textarea';
            box.placeholder = 'Describe the picture you want';
            use.addEventListener('click', () => {
                box.value = suggestion;
                box.focus();
            });

            const cost = credits?.costs?.generate_image ?? 5;
            const balance = credits?.balance ?? 0;

            const go = document.createElement('button');
            go.type = 'button';
            go.className = 'le-btn-publish';
            go.style.marginTop = '14px';
            go.textContent = `Make a picture · ${cost} credits`;

            const grid = el('div', 'le-grid is-square');
            grid.style.display = 'none';
            let activeGenerationId = null;
            let pendingRequestId = null;

            panel.append(card, box, go, grid);

            /*
             * What it costs and what is left, before the button is pressed.
             *
             * The rewrite buttons disable themselves when the balance is short
             * and explain it in a title attribute, which is a tooltip on a
             * disabled control - unreachable by touch, and unread by everybody
             * else. Here there was not even that: the button looked ready,
             * pressing it asked the service, the service said no, and what came
             * back was a line in a grid nobody was looking at. Reported from a
             * real site as "it just does nothing and says nothing".
             *
             * So the price and the balance are on the panel, and when there is
             * not enough the control says so in words instead of going grey in
             * silence.
             */
            if (balance < cost) {
                /*
                 * No prompt box, no disabled button, no suggestion to write a
                 * description of a picture that cannot be made.
                 *
                 * The first version of this put the price on the panel and
                 * greyed the button out, which is still a tab that invites
                 * somebody to compose something and then refuses. If the
                 * answer to "can I do this" is no, the useful thing is the way
                 * to make it yes - and the two things that cost nothing, so
                 * the tab is not a dead end for somebody who is not going to
                 * buy anything today.
                 */
                card.remove();
                box.remove();
                go.remove();

                panel.append(
                    el('div', 'le-section-heading', 'Making pictures costs credits'),
                    el(
                        'div',
                        'le-hint',
                        `A picture costs ${cost} credits. You have ${balance}.`,
                    ),
                );

                const where = window.liveEditEditor?.billing
                    ?? (window.liveEditEditor?.console
                        ? `${window.liveEditEditor.console.replace(/\/$/, '')}/billing`
                        : null);

                if (where) {
                    const buy = el('button', 'le-btn-publish', 'Buy credits');
                    buy.type = 'button';
                    buy.style.marginTop = '14px';
                    buy.addEventListener('click', () => {
                        // Their account, in its own tab: whatever they were
                        // editing is still here when they come back.
                        window.open(where, '_blank', 'noopener');
                    });
                    panel.append(buy);
                }

                panel.append(note(
                    'Uploading your own picture and the free photo library cost nothing, '
                    + 'and they are the other two tabs here.'
                ));

                return;
            }

            {
                const price = el(
                    'div',
                    'le-hint',
                    `${cost} credits a picture · ${balance} left`,
                );
                panel.insertBefore(price, go);
            }

            go.addEventListener('click', async () => {
                go.disabled = true;
                go.textContent = 'Making…';
                grid.style.display = '';
                grid.replaceChildren();
                // Two options balance choice against provider latency.
                grid.append(el('div', 'le-shimmer'), el('div', 'le-shimmer'));

                let payload;

                try {
                    // A browser-generated request ID is only for safe retries.
                    // Poll only after the service confirms that it created a
                    // generation record and returns that record's ID.
                    pendingRequestId ??= crypto.randomUUID();
                    const response = await request('/live-edit/imagine', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ prompt: box.value.trim() || suggestion, request_id: pendingRequestId }),
                    });
                    payload = await response.json();
                    activeGenerationId = payload?.generation_id ?? null;
                    if (activeGenerationId) pendingRequestId = activeGenerationId;
                    else pendingRequestId = null;

                    // The service returns as soon as the job is queued. Keep
                    // checking its site-scoped status endpoint while the
                    // provider renders the image in the background.
                    if (activeGenerationId) {
                        const deadline = Date.now() + 180_000;
                        let missingStatusReplies = 0;
                        while (Date.now() < deadline) {
                            await new Promise((resolve) => setTimeout(resolve, 6500));
                            try {
                                const response = await request(`/live-edit/imagine/${activeGenerationId}`, { method: 'GET' });
                                payload = await response.json();
                                missingStatusReplies = 0;
                                if (typeof payload?.balance === 'number') credits = { ...(credits ?? {}), balance: payload.balance };
                            } catch (error) {
                                // A queued record may not be visible to every
                                // app instance immediately. Retry brief 404s;
                                // a later poll for the same ID can find the job.
                                if (/^Generation not found\.?$/i.test(error?.message ?? '') && ++missingStatusReplies < 4) {
                                    continue;
                                }

                                throw error;
                            }
                            if (payload?.status === 'completed' || payload?.status === 'failed') break;
                        }
                    }
                } catch (error) {
                    // A poll can fail while the server job is still running.
                    // Preserve its ID so the next click checks progress and
                    // cannot charge the customer for a duplicate generation.
                    const generationWasNotFound = activeGenerationId && /generation not found/i.test(error?.message ?? '');
                    grid.replaceChildren(note(generationWasNotFound
                        ? 'We lost track of this image request. Choose Try again to reconnect using the same request ID.'
                        : activeGenerationId
                        ? 'Still making your picture. Your credits are reserved; choose Check progress in a moment.'
                        : pendingRequestId
                            ? 'Could not confirm the request yet. Choose Try again to safely check whether it started.'
                            : plainly(error, 'start making a picture')));
                    go.disabled = false;
                    go.textContent = activeGenerationId ? (generationWasNotFound ? 'Try again' : 'Check progress') : pendingRequestId ? 'Try again' : 'Try again · 5 credits';

                    return;
                }

                const images = payload?.images ?? [];

                if (typeof payload?.balance === 'number') credits = { ...(credits ?? {}), balance: payload.balance };

                if (images.length === 0) {
                    if (payload?.status === 'queued' || payload?.status === 'processing') {
                        grid.replaceChildren(note('Your picture is still being made. Your credits are reserved. Choose Check progress in a moment.'));
                        go.disabled = false;
                        go.textContent = 'Check progress';
                        return;
                    }

                    activeGenerationId = null;
                    pendingRequestId = null;
                    // Storage full: the host's words, and Get more storage beside them (storageIsFull).
                    if (payload?.reason === 'storage_full') storageIsFull(payload.message, payload.upgrade ?? null);
                    grid.replaceChildren(note(payload?.reason === 'storage_full' && payload?.message ? payload.message : imagineExcuse(payload?.reason)));
                    go.disabled = false;
                    go.textContent = 'Try again · 5 credits';

                    return;
                }

                activeGenerationId = null;
                pendingRequestId = null;
                grid.replaceChildren();

                images.forEach((url) => {
                    const pick = document.createElement('button');
                    pick.type = 'button';
                    pick.className = 'le-pick';

                    const shot = document.createElement('img');
                    shot.className = 'le-pick-shot';
                    shot.src = url;
                    shot.alt = '';

                    pick.append(shot, el('span', 'le-tag', 'MADE'));
                    /*
                     * Where it came from, but no credit.
                     *
                     * Of the three ways to get a picture only one owes
                     * anybody anything: a file the client uploaded is their
                     * own, and a generated one has no photographer and no
                     * licence. Putting "made by a computer" in the credit
                     * field would print an attribution line on a page that
                     * owes nobody an attribution. The source is still
                     * recorded, because how a picture came to be there is
                     * worth knowing later; it is simply not a credit.
                     */
                    pick.addEventListener('click', () => chosen({
                        url,
                        credit: '',
                        creditSource: 'Generated',
                    }));
                    grid.append(pick);
                });

                go.disabled = false;
                go.textContent = 'Make two more · 5 credits';
            });
        };

        const imagineExcuse = (reason) => ({
            not_enough_credits: 'Not enough credits to make a picture. You can buy more from your account.',
            not_configured: 'Making pictures is not switched on for this site yet.',
            queue_unavailable: 'Picture generation is temporarily unavailable. Your credits have not been used.',
            no_suggestion: 'Nothing usable came back, so you have not been charged. Try describing it differently.',
            timed_out: 'That picture took too long and was stopped. Your credits are back. Try again.',
            provider_refused: 'The picture service turned this request down, so you have not been charged. The reason is in the server log.',
            provider_unreachable: 'The picture service could not be reached just now, so you have not been charged. Try again in a moment.',
            not_stored: 'The picture was made but could not be saved here, so you have not been charged. The reason is in the server log.',
            nothing_to_work_with: 'Describe the picture you want first.',
        }[reason] ?? 'Could not make a picture just now. You have not been charged.');

        /*
         * Remove background (CleanAPhoto): a product photo put on plain white, five credits, queued and read back as
         * a made picture is. The photo is sent as the file the page already shows where the browser can read it, or
         * else by its address, which the server accepts only as one of the site's own stored photos. Answers the new
         * photo's address, or throws the reason in the owner's words. Used by the product form and by Ask AI.
         */
        const cleanExcuse = (reason) => ({
            not_enough_credits: 'Not enough AI credits to remove a background (it uses 5). You can buy more from your account.',
            not_configured: 'Removing backgrounds is not switched on for this website yet.',
            photo_unreadable: 'That photo could not be read. Upload it again, then remove its background.',
            storage_full: 'Your storage is full, so the new photo could not be kept. Nothing was charged.',
            timed_out: 'That took too long and was stopped. Your credits are back. Try again.',
            provider_refused: 'The picture service turned this photo down, so you have not been charged.',
            provider_unreachable: 'The picture service could not be reached just now, so you have not been charged. Try again in a moment.',
        }[reason] ?? 'The background could not be removed just now. You have not been charged.');

        const removeTheBackground = async (src) => {
            const body = new FormData();
            const address = new URL(src, document.baseURI).href;
            try {
                const read = await fetch(address, { credentials: 'same-origin' });
                const blob = read.ok ? await read.blob() : null;
                if (blob && /^image\/(jpeg|png|webp)$/.test(blob.type) && blob.size < 20 * 1024 * 1024) {
                    body.append('file', new File([blob], `photo.${blob.type.split('/')[1]}`, { type: blob.type }));
                }
            } catch { /* another site's photo the browser may not read: sent by its address */ }
            if (!body.has('file')) body.append('photo', address);
            body.append('request_id', crypto.randomUUID());
            let payload = await (await request('/live-edit/clean-photo', { method: 'POST', body })).json();
            const id = payload?.generation_id;
            const deadline = Date.now() + 180_000;
            while (id && !['completed', 'failed'].includes(payload?.status) && Date.now() < deadline) {
                await new Promise((resolve) => setTimeout(resolve, 5000));
                try {
                    payload = await (await request(`/live-edit/imagine/${id}`, { method: 'GET' })).json();
                } catch (error) {
                    if (!/generation not found/i.test(error?.message ?? '')) throw error;
                }
            }
            if (typeof payload?.balance === 'number') credits = { ...(credits ?? {}), balance: payload.balance };
            const made = payload?.images?.[0];
            if (made) return made;
            if (payload?.status === 'queued' || payload?.status === 'processing') throw new Error('It is still being worked on. Your credits are held; try again in a minute and nothing is charged twice.');
            throw new Error(payload?.reason === 'storage_full' && payload?.message ? payload.message : cleanExcuse(payload?.reason));
        };

        const appendLinkFields = (element) => {
            current.hrefKey = element.dataset.editHref;
            current.hrefRoot = element.dataset.editHrefRoot;
            current.targetKey = element.dataset.editTarget;
            const group = document.createElement('div');
            group.className = 'le-field le-divided';
            group.append('Goes to');
            const hrefInput = document.createElement('input');
            hrefInput.type = 'text';
            hrefInput.dataset.linkField = 'href';
            const currentHref = element.getAttribute('href') ?? '';
            hrefInput.value = currentHref === '#' ? '' : currentHref;
            hrefInput.placeholder = '/contact or https://...';
            // These were utility classes from before the editor moved into a
            // shadow root, where the page's stylesheet cannot reach: the field
            // had been rendering unstyled next to a text box that was not.
            hrefInput.className = 'le-input le-link';
            /*
             * Where it goes, chosen by name: "Aster Veil" rather than "../products/aster-veil/".
             * The address stays under it, written out, for an address outside the site.
             */
            const pages = window.liveEditPages?.pages ?? [];
            let picker = null;
            if (pages.length) {
                picker = document.createElement('select');
                picker.className = 'le-input le-page-pick';
                picker.setAttribute('aria-label', 'Goes to');
                const here = pageOfLink(element, pages, pageBase(window.liveEditPages, window.location.href));
                const other = document.createElement('option');
                other.value = '';
                other.textContent = 'Another address…';
                pages.forEach((page) => {
                    const option = document.createElement('option');
                    option.value = page.id;
                    option.textContent = page.title || page.id || 'Home';
                    option.selected = here?.id === page.id;
                    picker.append(option);
                });
                picker.append(other);
                if (!here) other.selected = true;
                const prefix = element.dataset.editHrefRoot ?? ((currentHref.match(/^(?:\.\.\/)*/) ?? [''])[0]);
                picker.addEventListener('change', () => {
                    if (picker.value === '' && pages.every((page) => page.id !== '')) { hrefInput.focus(); return; }
                    const chosen = pages.find((page) => page.id === picker.value);
                    if (!chosen) { hrefInput.focus(); return; }
                    hrefInput.value = chosen.id === '' ? (prefix || './') : `${prefix}${chosen.id}/`;
                    hrefInput.dispatchEvent(new Event('input', { bubbles: true }));
                });
                hrefInput.addEventListener('input', () => {
                    const now = pageOfLink(Object.assign(document.createElement('a'), { href: hrefInput.value }), pages, pageBase(window.liveEditPages, window.location.href));
                    picker.value = now?.id ?? '';
                });
            }
            const targetWrap = document.createElement('label');
            targetWrap.className = 'le-default';
            const targetInput = document.createElement('input');
            targetInput.type = 'checkbox';
            targetInput.dataset.linkField = 'target';
            targetInput.checked = element.getAttribute('target') === '_blank';
            targetWrap.append(targetInput, 'Open in a new tab');
            /*
             * "Open in a new tab" only where it is kept: a link the design gives a place for it (data-edit-target).
             * Elsewhere the box was ticked and nothing saved it (13 Nov 2026, found proving Ask AI on The Speaker):
             * a dead control, so it is not shown.
             */
            const tabIsKept = Boolean(element.dataset.editTarget);
            if (picker) {
                const said = document.createElement('span');
                said.className = 'le-hint';
                said.textContent = 'Address';
                group.append(picker, said, hrefInput, ...(tabIsKept ? [targetWrap] : []));
            } else {
                group.append(hrefInput, ...(tabIsKept ? [targetWrap] : []));
            }
            drawerFields.append(group);
        };

        /*
         * A part of a list from a link (its words, its photo, where it goes) shows what the link says on the published
         * page, so pressing it says so and opens the list's link settings, never a box to type over or a photo to
         * replace (owner, 30 Nov 2026: "live edit must recognize dynamic component and not attempt to edit it like
         * normal text"). True when it was such a part.
         */
        const saidFromTheLink = (element) => {
            const linked = fromTheLink(element);
            if (!linked) return false;
            const handle = ui.modal({ title: 'From your link' });
            const text = document.createElement('p');
            text.className = 'le-hint';
            text.textContent = fromTheLinkWords(linked);
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'le-btn';
            open.textContent = 'Change the link';
            open.addEventListener('click', () => {
                handle.close();
                const list = element.closest('[data-edit-list]');
                if (list) editList(list);
            });
            handle.body.append(text);
            handle.foot.hidden = false;
            handle.foot.append(open);
            open.focus();

            return true;
        };
        const editLink = (element) => {
            if (saidFromTheLink(element)) return;
            current = { kind: 'link' };
            drawerTitle.textContent = element.dataset.editLabel ?? 'Link';
            drawerFields.replaceChildren();
            drawerDelete.classList.add('le-hidden');
            finishPanel(element);
        };

        const editText = (element, linkElement = element, { asWords = false } = {}) => {
            // A part of a list from a link shows the link's value: said, never offered as words to type over
            if (saidFromTheLink(element)) return;
            // Any word of a product's sale line opens the whole sale, as a grid (editFlashSale).
            if (!asWords && element.closest?.('[data-kit-sale]') && saleLineEditable(element.closest('[data-kit-sale]'))) {
                void editFlashSale({ pressed: element, here: true });

                return;
            }
            // A heading with styled words in it opens whole, every part in one panel (editHeadline). Ask AI changes
            // each part by its own key, so it still asks for the words alone (asWords).
            const headline = asWords ? null : headlineOf(element);
            if (headline) {
                editHeadline(headline, element);

                return;
            }
            const { kind, key, parts: rest } = parseEditKey(element.dataset.edit);
            drawerFields.replaceChildren();
            drawerDelete.classList.add('le-hidden');

            if (kind === 'setting') {
                // The element is carried so the save can be checked against
                // the page afterwards. Without it the check quietly did
                // nothing for words — the commonest edit there is — and
                // "never recorded" is indistinguishable from "checked and
                // fine" from the outside, which is how it went unnoticed.
                current = { kind, key, element };
                drawerTitle.textContent = element.dataset.editLabel ?? describeElement(element);
                const richSetting = (window.liveEditRich?.settings ?? []).includes(rest[0]);
                const separatedWords = !richSetting
                    ? wordsEditedElsewhere(element).map((words) => `“${words}”`)
                    : [];
                // Theme markup is full of tabs and newlines; collapse them so the
                // field shows the sentence the editor actually sees on the page.
                const raw = displayedValue({
                    editValue: element.dataset.editValue,
                    ownText: ownTextOf(element),
                    fullText: element.textContent,
                });
                const text = richSetting ? raw.trim() : shownWords(element, raw);
                /*
                 * What the panel opened holding.
                 *
                 * Remembered so that pressing Save without having typed can
                 * write nothing. The field is filled from the page, so leaving
                 * it alone and pressing Save - an ordinary thing to do after
                 * reading a panel - used to stage a change nobody made. On an
                 * element whose words are broken up by inline markup that
                 * change reads as a deletion, because the value here is the
                 * element's own text and the words inside a span are not in
                 * it. Reported as "opening the editor staged deleting a word
                 * from the hero", and the reporter was right about everything
                 * except which click did it.
                 */
                current.openedWith = text;
                // A setting can say its value is an icon name rather than
                // words. The picker already exists for a record's icon field;
                // this lets a plain setting reach it, so an icon that is part
                // of the content rather than the furniture can be chosen the
                // same way.
                const asIcon = element.dataset.editAs === 'icon';
                const textField = asIcon
                    ? fieldInput('icon', 'Icon', element.dataset.editValue ?? '', 1, false)
                    : fieldInput('value', separatedWords.length ? 'Words' : 'Text', text, 6, richSetting);
                drawerFields.append(textField);
                /*
                 * A price is a price, not a sentence: called Price, one line, figures aligned, and
                 * checked as it is typed. The shop reads the amount from these words (and prints it
                 * with the currency), so words with no amount in them would sell the product for
                 * nothing; that is said under the field before it can be saved.
                 */
                if (element.hasAttribute('data-kit-price') && !asIcon) {
                    textField.classList.add('le-price-field');
                    textField.firstChild.textContent = 'Price';
                    const box = textField.querySelector('textarea');
                    const said = document.createElement('span');
                    said.className = 'le-hint';
                    const check = () => {
                        const amount = /\d/.test(box?.value ?? '');
                        said.textContent = amount
                            ? 'As visitors see it, with its currency sign (for example $118). The bag and checkout use this amount.'
                            : 'Write an amount: without one this product has no price.';
                        said.classList.toggle('le-hint--warn', !amount);
                    };
                    box?.addEventListener('input', check);
                    check();
                    textField.append(said);
                    // its sale is beside it, one press away (the whole sale, as a grid)
                    if (saleLineOf(element) && saleLineEditable(saleLineOf(element))) {
                        const toSale = document.createElement('button');
                        toSale.type = 'button';
                        toSale.className = 'le-chip-btn le-to-sale';
                        toSale.textContent = 'Put it on sale ›';
                        toSale.addEventListener('click', () => { closeDrawer(true); void editFlashSale({ pressed: element, productId: productIdOf(element), here: true }); });
                        textField.after(toSale);
                    }
                }
                /*
                 * The page changes as the words are typed, so they are judged where they will be read.
                 * Only where the element is its own words (no markup inside to keep); put back on
                 * Cancel, and replaced by what was saved on Save.
                 */
                if (!asIcon && !richSetting && !separatedWords.length && element.children.length === 0) {
                    const before = element.textContent;
                    const box = textField.querySelector('textarea');
                    box?.addEventListener('input', () => { element.textContent = box.value; });
                    const restoreBefore = current.restore;
                    current.restore = () => { if (element.isConnected) element.textContent = before; restoreBefore?.(); };
                }

                /*
                 * Say why a word on the page is not in the box.
                 *
                 * A heading like "Get Your Music <span>Heard</span> by the
                 * People Who Matter" offers "Get Your Music by the People Who
                 * Matter", because the value is the element's own text and
                 * Heard lives inside a span. Without a word of explanation
                 * that reads as the editor having lost it - and the person
                 * reasonably concludes that saving would delete it.
                 *
                 * It would not: both appliers write across the element's own
                 * runs and leave child elements alone, so the span, its colour
                 * and the drawing inside it survive. That is worth saying out
                 * loud at the moment somebody is looking at the gap.
                 */
                if (!asIcon && !richSetting) {
                    /*
                     * Said only when there is something to say.
                     *
                     * Split by markup is not the same question as "are any
                     * words kept elsewhere". Seen on the live hero, on the
                     * accent word itself: <span>Heard<svg/></span> is split by
                     * markup - it has a child - and the child is a drawing. So
                     * the panel told somebody editing the word "Heard" that
                     * some of their words were edited separately, when none of
                     * them were and there was nothing to go and click.
                     *
                     * A warning about a thing that is not there costs more
                     * than silence: it is read, acted on, found to be false,
                     * and then the next one is not believed either.
                     */
                    const elsewhere = separatedWords;

                    if (elsewhere.length > 0) {
                        /*
                         * Which words, by name.
                         *
                         * This used to say only that "some words" were edited
                         * elsewhere, and the box above it showed the sentence
                         * with those words cut out of it - a hero reading
                         * "Get Your Music  by the People Who Matter", gap and
                         * all, measured on a real site.
                         *
                         * Somebody looking at that does the obvious thing and
                         * types the missing word back, and the page then says
                         * "Get Your Music Heard Heard by the People Who
                         * Matter". The save was never the fault: writing this
                         * box back leaves the span alone, correctly, so the
                         * word it already held is still there. The panel
                         * simply never said where it went.
                         *
                         * Naming them costs one line and removes the reason to
                         * retype anything.
                         */
                        const note = document.createElement('p');
                        note.className = 'le-hint le-hint--callout';
                        note.textContent = `${elsewhere.join(', ')} `
                            + `${elsewhere.length === 1 ? 'stays' : 'stay'} as it is. Click those words on the page to edit them.`
                            + ' This box edits only the surrounding text; do not type those words here.';
                        drawerFields.insertBefore(note, textField);
                    }
                }

                // Offered under the words it would rewrite, and only for
                // words: there is nothing to say about an icon.
                if (!asIcon) appendAssist(element, drawerFields.querySelector('textarea'));
                /*
                 * The part these words belong to has settings of its own (a kitchen's group of extras: must a customer
                 * choose from it, and how many may they take, as food ordering sites ask; owner, 15 Dec 2026): set here,
                 * under its heading's words, where the owner pressed. Not a card's (its panel has them) nor a chart's.
                 */
                const part = element.closest('[data-edit-choices][data-edit-choice]:not([data-edit-item]):not([data-chart]):not([data-search])');
                const partSettings = part ? renderChoice({ item: part, list: part, save: saveSetting, notify, hint: part.getAttribute('data-kit-part-hint') || 'Customers see the result when they order. Nothing else on the page changes.' }) : null;
                if (partSettings) {
                    const heading = document.createElement('div');
                    heading.className = 'le-section-heading';
                    heading.textContent = part.getAttribute('data-kit-part-title') || 'Settings';
                    drawerFields.append(heading, partSettings);
                }

            } else {
                const [type, id] = rest;
                current = { kind: 'record', type, id: Number(id) };
                const label = element.dataset.editLabel ?? 'Item';
                const values = JSON.parse(element.dataset.editValues ?? '{}');
                const identifier = values.title ?? values.question ?? values.label ?? values.number;
                drawerTitle.textContent = identifier ? `${label}: ${identifier.slice(0, 40)}` : label;
                Object.entries(values).forEach(([name, value]) => {
                    const words = name.replace(/_/g, ' ');
                    const fieldLabel = words.charAt(0).toUpperCase() + words.slice(1);
                    const richField = (window.liveEditRich?.fields ?? []).includes(`${type}.${name}`);
                    drawerFields.append(fieldInput(name, fieldLabel, value, name === 'detail' || name === 'answer' ? 6 : 3, richField));
                });
                // Drafts cover settings and styling, not records. On a site
                // that holds edits back this is the one panel where Save is
                // immediate, and a client who has learned to press Publish
                // would otherwise assume this waited too.
                if (window.liveEditPublishing) {
                    const immediate = document.createElement('div');
                    immediate.className = 'le-hint le-immediate';
                    immediate.textContent = 'Saving this item updates the live website right away. You do not need to press Publish.';
                    drawerFields.append(immediate);
                }

                if (element.hasAttribute('data-edit-deletable')) {
                    drawerDelete.textContent = `Delete this ${label.toLowerCase()}`;
                    drawerDelete.classList.remove('le-hidden');
                }

                const moveRow = document.createElement('div');
                moveRow.className = 'le-row';
                const moveLabel = document.createElement('span');
                moveLabel.className = 'le-label';
                moveLabel.textContent = 'Order';
                const moveButton = (direction, text) => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.textContent = text;
                    button.className = 'le-chip-btn';
                    button.addEventListener('click', async () => {
                        const res = await request('/live-edit/record/move', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ type: current.type, id: current.id, direction }),
                        });
                        const data = await res.json();
                        if (data.moved) reloadWithToast('Reordered \u2713');
                        else notify(direction === 'up' ? 'Already first.' : 'Already last.');
                    });
                    return button;
                };
                moveRow.append(moveLabel, moveButton('up', '\u2191 Move up'), moveButton('down', '\u2193 Move down'));
                drawerFields.prepend(moveRow);
            }
            finishPanel(element, { linkElement });
        };

        /*
         * A heading with styled words in it, all in one panel (first-time owner walk on Maren Salon, 4 Dec 2026).
         *
         * "Hair you can wear on a <em>Tuesday.</em>" is two parts, each saved under its own key. Each used to open on
         * its own: a press on "Tuesday." opened that word alone, and a new headline typed there read "Hair you can
         * wear on a Hair that suits your Tuesday."; a press on "Hair" opened "Text around formatted words" with a note
         * not to type the styled word. A novice wants to rewrite the heading. So either press opens the whole of it:
         * a box per part in reading order, the styled part named as such, the page following as they type, and one
         * Save changes that writes each part that changed under its own key.
         *
         * Only this shape: every child holding words is a plain part of its own with no words in further markup (a
         * flourish drawn beside them is fine). A heading inside a link, a rich field, a price, a sale line or a part
         * from a link keeps its own panel, as does anything inside a card (the card's panel holds its words).
         */
        const plainWords = (node) => {
            if (!String(node?.dataset?.edit ?? '').startsWith('setting:')) return false;
            const { parts } = parseEditKey(node.dataset.edit);
            if ((window.liveEditRich?.settings ?? []).includes(parts[0])) return false;

            return node.dataset.editAs !== 'icon'
                && !node.hasAttribute('data-kit-price')
                && !node.hasAttribute('data-code')
                && !fromTheLink(node)
                && !heardNotSeen(node);
        };
        const styledPartsOf = (outer) => (outer.closest('a[href], button, [data-kit-sale]') || cardOf(outer) ? [] : styledWordsIn(outer, plainWords));
        const headlineOf = (element) => {
            if (styledPartsOf(element).length) return element;
            const outer = element.parentElement?.closest('[data-edit^="setting:"]');

            return outer && styledPartsOf(outer).includes(element) ? outer : null;
        };

        const editHeadline = (outer, pressed = outer) => {
            const styled = styledPartsOf(outer);
            current = { kind: 'headline' };
            drawerTitle.textContent = outer.dataset.editLabel ?? describeElement(outer);
            drawerDelete.classList.add('le-hidden');
            drawerFields.replaceChildren();

            const wordsOf = (node) => shownWords(node, displayedValue({ editValue: node.dataset.editValue, ownText: ownTextOf(node), fullText: node.textContent }));
            const runs = [...outer.childNodes].filter((node) => node.nodeType === 3 && node.textContent.trim() !== '');
            const firstStyled = [...outer.childNodes].indexOf(styled[0]);
            const lastStyled = [...outer.childNodes].indexOf(styled[styled.length - 1]);
            const runAt = (run) => [...outer.childNodes].indexOf(run);
            const around = runs.some((run) => runAt(run) < firstStyled) && runs.some((run) => runAt(run) > lastStyled);
            const outerFirst = runs.length > 0 && (around || runs.every((run) => runAt(run) < firstStyled));

            const hint = document.createElement('p');
            hint.className = 'le-hint';
            hint.textContent = styled.length === 1
                ? 'Change any part, then Save changes. The highlighted words keep their own style.'
                : 'Change any part, then Save changes. Each highlighted part keeps its own style.';
            drawerFields.append(hint);

            const field = (node, label, preview) => {
                const was = wordsOf(node);
                const wrap = document.createElement('label');
                wrap.className = 'le-field';
                wrap.append(label);
                const box = document.createElement('textarea');
                // le-item-word: the same box as a card's words (one Save for all of them)
                box.className = 'le-input le-textarea le-item-word';
                box.rows = was.length > 60 ? 3 : 1;
                box.value = was;
                box.addEventListener('input', () => {
                    preview?.(box.value);
                    if (current) current.dirty = true;
                });
                wrap.append(box);

                return { node, key: parseEditKey(node.dataset.edit).key, was, box, wrap };
            };

            // The page follows as it is typed where that is plain: a part's own words, or the heading's one run.
            const puttingBack = [];
            const previewRun = runs.length === 1 ? runs[0] : null;
            const runBefore = previewRun?.nodeValue ?? '';
            // the spaces at its edges belong to the layout (a space before the styled word), never to what is typed
            const [, lead = '', , trail = ''] = runBefore.match(/^(\s*)([\s\S]*?)(\s*)$/) ?? [];
            const ownField = runs.length > 0 ? field(outer, around ? 'Words around the highlighted ones' : 'Words', previewRun ? (value) => {
                previewRun.nodeValue = `${lead}${value}${trail}`;
            } : null) : null;
            if (previewRun) puttingBack.push(() => { previewRun.nodeValue = runBefore; });
            const styledFields = styled.map((node, index) => {
                const plain = node.children.length === 0;
                const before = node.textContent;
                if (plain) puttingBack.push(() => { if (node.isConnected) node.textContent = before; });

                return field(node, styled.length === 1 ? 'Highlighted words' : `Highlighted words ${index + 1}`, plain ? (value) => { node.textContent = value; } : null);
            });
            const fields = outerFirst ? [ownField, ...styledFields] : [...styledFields, ownField];
            const inOrder = fields.filter(Boolean);
            inOrder.forEach((one) => drawerFields.append(one.wrap));
            current.restore = () => puttingBack.forEach((put) => put());

            current.saveWords = async () => {
                const changed = inOrder.filter((one) => one.box.value !== one.was);
                for (const one of changed) {
                    await request('/live-edit/setting', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: one.key, value: one.box.value, locale: window.liveEditLocale }),
                    });
                    one.was = one.box.value;
                }

                return changed.length > 0;
            };

            finishPanel(outer);
            const first = inOrder.find((one) => one.node === pressed) ?? inOrder[0];
            first?.box.focus();
        };

        /*
         * A card and its page (card-page.js).
         *
         * The card's page is shown as itself: the editor, loaded in a frame on
         * that page in detail mode, showing only the record's own components
         * with their layout, photos, options and words. The owner edits it by
         * clicking it, with the same panel, controls and saves as anywhere
         * else, so there is no second way of editing to learn and nothing a
         * form could leave out. Closing the window shows the list again with
         * what was saved.
         */
        /*
         * The page a card opens, and the link that opens it. Its name's link first (the heading), then any
         * link to a page of the site: a barber's card on Third Chair holds the name, which opens his page,
         * and four booking slots, which open the booking page; taking the first link found made the
         * booking page "the card's page".
         */
        const cardOpens = (item, builder) => {
            const toPages = [...item.querySelectorAll('a[href]')]
                .map((a) => [a, pageOfLink(a, builder.pages, pageBase(builder, window.location.href))])
                .filter(([, page]) => page);

            return toPages.find(([a]) => a.closest('h1, h2, h3, h4, h5, h6')) ?? toPages[0] ?? null;
        };
        /*
         * Every address in the card that opens its own page. A product card commonly has separate
         * photo and title links; changing only the clicked link leaves the other one at the original.
         * Unrelated links (such as a booking slot) must keep their destinations.
         */
        const addressesOfTheCardsPage = (item, link, page, builder) => {
            item = item.matches?.('[data-edit-item]') ? item : item.closest?.('[data-edit-item]') ?? item;
            const candidates = [...item.querySelectorAll('a[data-edit-href]')];
            if (link?.dataset.editHref !== undefined && !candidates.includes(link)) candidates.unshift(link);
            const pages = builder?.pages ?? [];
            const base = pageBase(builder, window.location.href);
            const target = (anchor) => {
                try {
                    return new URL(anchor.getAttribute('href') ?? '', base).pathname.replace(/index\.html$/, '').replace(/\/+$/, '');
                } catch {
                    return '';
                }
            };
            const selectedPath = target(link);

            return candidates.filter((a) => pageOfLink(a, pages, base)?.id === page.id
                || (link?.dataset.linkPage && a.dataset.linkPage === link.dataset.linkPage)
                || (selectedPath && target(a) === selectedPath));
        };
        const cardNameOf = (item) => (item.dataset.editItemLabel || item.querySelector('h1, h2, h3, h4')?.textContent || '')
            .replace(/\s+/g, ' ').trim();

        /** Another page of this site, as the editor serves it, read rather than run. */
        const fetchEditorPage = async (builder, id) => {
            const response = await fetch(`${builder.editorBase}${id}`, {
                credentials: 'same-origin',
                headers: { Accept: 'text/html' },
            });
            if (!response.ok) throw new Error(`That page could not be read (${response.status}). Try again.`);

            return new DOMParser().parseFromString(await response.text(), 'text/html');
        };

        /** Every saved setting and style, with drafts over published: what the owner sees now. */
        const readSavedContent = async () => {
            const config = window.liveEditContent;
            if (config?.base && config?.site && config?.key) {
                const { fetchContent } = await import('./content.js');

                return fetchContent(config);
            }
            const response = await request('/live-edit/content', { method: 'GET' });

            return response.json();
        };

        /*
         * One save, waiting out "too many" rather than giving up on it.
         *
         * Copying a page is dozens of saves in a row, which is more than the
         * content API lets a person make in a minute. Stopping halfway would
         * leave a page with half its words, so a refusal for speed waits as
         * long as the server asks and tries again.
         */
        /*
         * Work run a few at a time: `save(() => …)` starts it once fewer than four are running, and answers when it is
         * done. The content API takes a burst of saves well; one after another, each waits for the last one's answer.
         */
        const fewAtATime = (most = 4) => {
            let running = 0;
            const waiting = [];
            const next = () => {
                if (running >= most || !waiting.length) return;
                running++;
                const { work, done, failed } = waiting.shift();
                Promise.resolve().then(work).then(done, failed).finally(() => { running--; next(); });
            };

            return (work) => new Promise((done, failed) => { waiting.push({ work, done, failed }); next(); });
        };
        const patiently = async (work, progress = () => {}) => {
            for (let attempt = 0; ; attempt += 1) {
                try {
                    return await work();
                } catch (error) {
                    if (error?.status !== 429 || attempt >= 8) throw error;
                    const seconds = Math.min(65, Math.max(2, error.retryAfter ?? 10));
                    progress(`Still copying. Waiting ${seconds} seconds so the server can keep up…`);
                    await new Promise((resolve) => window.setTimeout(resolve, seconds * 1000));
                }
            }
        };

        /**
         * A copied card's own page: a full copy of the page it shares, every
         * edit included, then the card's own name, photo, price and notes
         * where they differ, and the card pointed at it. Returns the page.
         */
        const giveItsOwnPage = async ({ page, link, item, builder, progress = () => {} }) => {
            if (!addressesOfTheCardsPage(item, link, page, builder).length) throw new Error('This card’s link to its page cannot be changed, so it cannot have a page of its own.');
            const title = cardNameOf(item) || page.title;
            const id = await copyPageForCard({
                page,
                title,
                card: item,
                builder,
                fetchPage: (pageId) => fetchEditorPage(builder, pageId),
                readContent: readSavedContent,
                save: (key, value) => patiently(() => saveSetting(key, value), progress),
                saveStyle: (key, props) => patiently(() => request('/live-edit/style', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key, props }),
                }), progress),
                progress,
            });
            const itemNode = item.matches?.('[data-edit-item]') ? item : item.closest?.('[data-edit-item]') ?? item;
            const currentItem = itemNode.dataset.editItem
                ? document.querySelector(`[data-edit-item="${CSS.escape(itemNode.dataset.editItem)}"]`) ?? itemNode
                : itemNode;
            const editableLinks = addressesOfTheCardsPage(currentItem, link, page, builder);
            if (!editableLinks.length) throw new Error('This card’s links could not be updated after its page was copied. Refresh and try again.');
            for (const editableLink of editableLinks) {
                const href = hrefTo(editableLink.getAttribute('href'), id);
                await patiently(() => saveSetting(editableLink.dataset.editHref, addressFromTheRoot(href, editableLink.dataset.editHrefRoot, pageBase(builder, document.baseURI))), progress);
                // So every product link already opens the copy if it is chosen again before redraw.
                editableLink.setAttribute('href', href);
                if (editableLink.dataset.linkPage) editableLink.dataset.linkPage = id;
            }

            return { ...page, id, title };
        };

        /*
         * A new blog post (owner, 12 Dec 2026: "when you click on add a post ... it duplicate the post ... instead of a
         * clean slate"; "give me a drawer outlook for a new post"; "what if i deleted all the post and starting afresh";
         * "we must give the blogging experience and not frustrate our users"). A form in the panel: its title, its
         * topic, a line about it. Create post makes a page of the sections the design's posts are made of (the host
         * says which: liveEditPages.posts), beside the other posts, dated today, with nothing of any other post in it;
         * the host draws its card on every list of posts, newest first, saying what the post says. It opens to write.
         * Offered from a post's card (+ Add a post), from a list of posts with none left, and from Pages.
         */
        /*
         * One drawer for a post, new or written (owner, 14 Dec 2026: "You should consolidate both edit and new post on
         * the drawer"; "New post is missing tagging"; before it, two panels said a post two ways). The same fields in
         * the same order either way: Title, Category, Tags (where the design's posts have a list of them), Excerpt, the
         * Date readers see on a calendar, and Status (Published, Draft, Scheduled with the day and time it goes live).
         * With no page it makes a new post (Create post); with a page it changes that post (Save), its fields filled
         * with what the post says now, the owner's saved words over the design's.
         */
        const postForm = ({ page = null, topic = '', focus = null, fromChat = false } = {}) => {
            const builder = window.liveEditPages;
            const post = builder?.posts;
            const timing = builder?.postSettings?.key ? builder.postSettings : null;
            const making = !page;
            if (making ? (!post?.sections?.length || !builder.pagesKey) : (!timing || !timing.posts?.[page])) return false;
            const noun = post?.noun || 'post';
            const Noun = `${noun[0].toUpperCase()}${noun.slice(1)}`;
            current = making ? { kind: 'new-post' } : { kind: 'post-settings', page };
            const opened = current;
            const was = making ? { status: 'published' } : timing.posts[page];
            const made = making ? null : (builder.made ?? []).find((one) => one.id === page) ?? null;
            const named = making ? '' : (builder.pages ?? []).find((one) => one.id === page)?.title || made?.title || `This ${noun}`;
            drawerTitle.textContent = making ? `New ${noun}` : `${Noun} settings`;
            drawerDelete.classList.add('le-hidden');
            setTrail(null);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');

            const form = el('form', `le-new-post${making ? '' : ' le-post-settings'}`);
            form.noValidate = true;
            const pad2 = (n) => String(n).padStart(2, '0');
            const now = new Date();
            const todayIs = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
            const hint = (words) => el('span', 'le-hint', words);
            const field = (label, placeholder, help, most = 160) => {
                const wrap = el('label', 'le-field', label);
                const input = el('input', 'le-input');
                input.type = 'text';
                input.maxLength = most;
                input.placeholder = placeholder;
                wrap.append(input, hint(help));

                return [wrap, input];
            };
            const keyOf = (node) => String(node?.getAttribute('data-edit') ?? '').replace(/^setting:/, '');
            const wordsOf = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
            // the post's own, not a card's or a tag list's: a post's sections are themselves items of its page's list of
            // sections (data-edit-list-kind="sections"), which is no reason to pass them by
            const own = (node) => !node.closest('[data-edit-list]:not([data-edit-list-kind="sections"])');
            const titleOf = (doc) => [...doc.querySelectorAll('main h1[data-edit], main h1 [data-edit]')].find(own) ?? null;
            const categoryOf = (doc) => [...doc.querySelectorAll('main .tag[data-edit], main [data-field="tag"][data-edit]')].find(own) ?? null;
            // a list whose items are tags themselves (The Developer: <li class="tag" data-field="tag">), never a list of
            // cards that each say a tag, nor the page's list of sections
            const tagsOf = (doc) => [...doc.querySelectorAll('main [data-edit-list]:not([data-edit-list-kind="sections"])')]
                .find((list) => list.querySelector(':scope > [data-edit-item][data-field="tag"], :scope > [data-edit-item] > [data-field="tag"]:only-child')) ?? null;
            const tagWordsOf = (list, itemId) => {
                const item = list.querySelector(`:scope > [data-edit-item="${CSS.escape(itemId)}"]`);
                return item?.matches('[data-edit]') ? item : item?.querySelector('[data-field="tag"][data-edit]') ?? null;
            };
            const dateOf = (doc) => [...doc.querySelectorAll('main time[data-edit], main time[data-kit-post-date]')].find(own) ?? null;

            // Title: the name readers see at its top and on its card
            const [titleWrap, title] = field('Title', 'What I learned shipping our first release', `The name of your ${noun}. Readers see it at the top of the ${noun} and on its card.`);
            if (!making) title.value = named === `This ${noun}` ? '' : named;

            // Category: one of the blog's (its filter buttons and its posts' cards) or a new one, which gets its own filter button
            const categoryWrap = el('div', 'le-field le-new-post-category');
            const categoryLabel = el('label', '', 'Category');
            const pick = el('select', 'le-input');
            pick.id = `le-post-category-${Date.now().toString(36)}`;
            categoryLabel.htmlFor = pick.id;
            const typed = el('input', 'le-input');
            typed.type = 'text';
            typed.maxLength = 40;
            typed.placeholder = 'A new category';
            typed.setAttribute('aria-label', 'New category');
            typed.hidden = true;
            const categoryHelp = hint(`The topic it belongs to, such as Engineering. Readers use it to filter your ${noun}s; a new one gets its own filter button.`);
            categoryWrap.append(categoryLabel, pick, typed, categoryHelp);
            const NEW = '\u0000new';
            const categoriesSaid = (categories, chosen) => {
                pick.replaceChildren(...categories.map((one) => new Option(one, one)), new Option('A new category…', NEW));
                const found = categories.find((one) => one.toLowerCase() === String(chosen ?? '').toLowerCase());
                pick.value = found ?? (making && categories.length ? categories[0] : NEW);
                if (!found && chosen && pick.value === NEW) typed.value = chosen;
                typed.hidden = pick.value !== NEW;
            };
            pick.addEventListener('change', () => { typed.hidden = pick.value !== NEW; if (!typed.hidden) typed.focus(); });
            categoriesSaid(topic ? [topic] : [], topic);
            const category = () => (pick.value === NEW ? typed.value : pick.value).replace(/\s+/g, ' ').trim();

            // Tags: where the design's posts have a list of them
            const [tagsWrap, tags] = field('Tags', 'postgres, go, performance', `A few words on what the ${noun} covers, separated by commas. Shown on the ${noun} under its title.`);
            tagsWrap.hidden = true;

            // Excerpt, the word every blogging tool uses for it (owner, 12 Dec 2026: "so you can't use standard words")
            const [aboutWrap, about] = field('Excerpt', 'What we cut, what we kept, and the one call that saved us a month.', `One or two sentences on what the ${noun} is about. Shown under its title, on its card in your list of ${noun}s and at the top of its page.`, 240);

            // The date readers see: a calendar, never words to type
            const dateWrap = el('label', 'le-field le-post-date', 'Date');
            const date = el('input', 'le-input');
            date.type = 'date';
            date.value = was.date ?? (making ? todayIs : '');
            dateWrap.append(date, hint(`The date readers see on the ${noun} and on its card.`));

            // Status: three choices, the words every blogging tool uses
            const status = el('fieldset', 'le-field le-post-status');
            status.append(el('legend', '', 'Status'));
            const radios = {};
            const group = `le-post-status-${Date.now().toString(36)}`;
            for (const [value, label, help] of [
                ['published', 'Published', 'Readers see it on your website.'],
                ['draft', 'Draft (unpublished)', 'Only you see it, here in the editor. Pick it to take a published post off your website.'],
                ['scheduled', 'Scheduled', 'It appears on your website by itself on the day and time you pick.'],
            ]) {
                const row = el('label', 'le-radio');
                const radio = el('input');
                radio.type = 'radio';
                radio.name = group;
                radio.value = value;
                radio.checked = (was.status ?? 'published') === value;
                radios[value] = radio;
                const words = el('span', '');
                words.append(el('strong', '', label), el('span', 'le-hint', help));
                row.append(radio, words);
                status.append(row);
            }
            /*
             * When it goes live: a day on a calendar and a time, side by side (owner, 14 Dec 2026: "Schedule should be
             * time and date"; "Not just date"), as WordPress's "Publish on" asks for both. One box for both read as a
             * date alone in some browsers.
             */
            const whenWrap = el('fieldset', 'le-field le-post-when');
            whenWrap.append(el('legend', '', 'Goes live on'));
            const whenRow = el('div', 'le-post-when-row');
            const dayWrap = el('label', 'le-post-when-part', 'Day');
            const whenDay = el('input', 'le-input');
            whenDay.type = 'date';
            whenDay.min = todayIs;
            whenDay.value = (was.at ?? '').slice(0, 10) || todayIs;
            dayWrap.append(whenDay);
            const timeWrap = el('label', 'le-post-when-part', 'Time');
            const whenTime = el('input', 'le-input');
            whenTime.type = 'time';
            whenTime.step = 60;
            whenTime.value = (was.at ?? '').slice(11, 16) || '09:00';
            timeWrap.append(whenTime);
            whenRow.append(dayWrap, timeWrap);
            const when = {
                get value() { return whenDay.value && whenTime.value ? `${whenDay.value}T${whenTime.value.slice(0, 5)}` : ''; },
                focus() { (whenDay.value ? whenTime : whenDay).focus(); },
            };
            whenWrap.append(whenRow, hint(`Lagos time. Publish your website once after you pick them; the ${noun} then appears by itself on that day, at that time.`));
            status.append(whenWrap);
            const chosen = () => Object.values(radios).find((one) => one.checked)?.value ?? 'published';
            const shown = () => { whenWrap.hidden = chosen() !== 'scheduled'; };
            Object.values(radios).forEach((one) => one.addEventListener('change', shown));
            shown();
            dateWrap.hidden = !timing;
            status.hidden = !timing;

            const said = el('p', 'le-hint le-new-post-said');
            said.setAttribute('role', 'status');
            const cancel = el('button', 'le-btn-outline', 'Cancel');
            cancel.type = 'button';
            cancel.addEventListener('click', () => closeDrawer(true));
            const save = el('button', 'le-btn-publish', making ? `Create ${noun}` : 'Save');
            save.type = 'submit';
            if (making) {
                save.disabled = true;
                title.addEventListener('input', () => { save.disabled = !title.value.trim(); });
            }
            const actions = el('div', 'le-row');
            actions.append(cancel, save);
            form.append(
                el('p', 'le-hint', making
                    ? `A new ${noun}, laid out like your other ${noun}s, with nothing written in it yet. After Create ${noun}, it opens: you write it on its page, and its card shows first on your list of ${noun}s.`
                    : `Everything about this ${noun} but its words, which you write on its page.`),
                titleWrap, categoryWrap, tagsWrap, aboutWrap, dateWrap, status, actions, said,
            );
            drawerFields.scrollTop = 0;
            drawerFields.replaceChildren(form);
            openDrawer();
            if (focus === 'date' && timing) date.focus();
            else if (focus === 'category') pick.focus();
            else if (focus === 'excerpt') about.focus();
            else title.focus();

            // What the post's page has (a category, a list of tags) and, for a post written already, what it says now
            const keys = { title: '', category: '', about: '', tags: null };
            const before = { title: title.value, category: '', about: '', tags: '', date: was.date ?? '' };
            void (async () => {
                const here = !making && pageBase(builder, window.location.href) === page;
                const [doc, list, saved] = await Promise.all([
                    here ? document : fetchEditorPage(builder, making ? post.like : page).catch(() => null),
                    post?.folder ? fetchEditorPage(builder, post.folder).catch(() => null) : null,
                    making ? {} : readSavedContent().then((content) => content?.settings ?? {}).catch(() => ({})),
                ]);
                if (current !== opened) return;
                const savedOr = (node) => { const key = keyOf(node); return key && typeof saved[key] === 'string' ? saved[key].replace(/<[^>]*>/g, '').trim() : wordsOf(node); };
                const source = list ?? document;
                // a blog's filter buttons: data-filter-btn (Founder), or a filter's chips (Weftly: [data-filter] button[data-f])
                const buttons = [...source.querySelectorAll('[data-filter-btn], [data-filter] button[data-f]')]
                    .filter((node) => node.closest('[data-edit-item]')?.previousElementSibling || node.matches('[data-kit-computed]')).map(wordsOf).filter(Boolean);
                const onCards = [...source.querySelectorAll('[data-kit-posts] .tag, [data-kit-posts] [data-field="tag"]')]
                    .filter((node) => !node.closest('[data-edit-list]:not([data-kit-posts]):not([data-edit-list-kind="sections"])')).map(wordsOf).filter(Boolean);
                const categoryNode = doc ? categoryOf(doc) : null;
                if (!making && categoryNode) before.category = savedOr(categoryNode);
                const categories = [...new Map([before.category, ...buttons, ...onCards, ...(topic ? [topic] : [])].filter(Boolean).map((one) => [one.toLowerCase(), one])).values()];
                categoriesSaid(categories, making ? topic : before.category);
                categoryWrap.hidden = Boolean(doc) && !categoryNode;
                const tagList = doc ? tagsOf(doc) : null;
                tagsWrap.hidden = !tagList;
                if (focus === 'tags' && tagList) tags.focus();
                if (!making && doc) {
                    const titleNode = titleOf(doc);
                    keys.title = keyOf(titleNode);
                    if (titleNode) { before.title = savedOr(titleNode); if (!title.value) title.value = before.title; }
                    keys.category = keyOf(categoryNode);
                    const notes = factTargets(doc.querySelector('main') ?? doc.body).notes;
                    keys.about = keyOf(notes);
                    if (notes) { before.about = savedOr(notes); about.value = before.about; }
                    aboutWrap.hidden = !keys.about;
                    if (tagList) {
                        keys.tags = tagList;
                        const shownIds = [...tagList.querySelectorAll(':scope > [data-edit-item]')].map((item) => item.getAttribute('data-edit-item'));
                        before.tags = shownIds.map((itemId) => savedOr(tagWordsOf(tagList, itemId))).filter(Boolean).join(', ');
                        tags.value = before.tags;
                    }
                    if (!keys.title && !made) titleWrap.hidden = true;
                    // the date it shows now, when none was picked on the calendar yet
                    const shownDay = dateOf(doc)?.getAttribute('datetime') ?? '';
                    if (!date.value && /^\d{4}-\d{2}-\d{2}$/.test(shownDay)) { date.value = shownDay; before.date = shownDay; }
                }
            })().finally(() => { form.dataset.ready = '1'; });

            // the tags typed, written into the design's own tag items, as many as were typed (no more than the design holds)
            const tagWrites = (list) => {
                const designed = (list.dataset.editListDesigned ?? '').trim().split(/\s+/).filter(Boolean);
                const said_ = [...new Set(tags.value.split(',').map((one) => one.replace(/\s+/g, ' ').trim()).filter(Boolean))].slice(0, designed.length);
                const order = designed.slice(0, said_.length);

                return [
                    ...order.map((itemId, at) => [keyOf(tagWordsOf(list, itemId)), said_[at]]),
                    [String(list.getAttribute('data-edit-list') ?? ''), JSON.stringify(order)],
                ];
            };
            const settingsNow = () => {
                const next = { status: chosen() };
                if (next.status === 'scheduled') next.at = when.value;
                // a day picked, or changed from the one the post shows (the design's stays its words until then)
                if (date.value && (was.date || date.value !== before.date)) next.date = date.value;

                return next;
            };

            form.addEventListener('submit', async (event) => {
                event.preventDefault();
                const name = title.value.replace(/\s+/g, ' ').trim();
                if (making && (!name || save.disabled)) return;
                if (timing && chosen() === 'scheduled' && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(when.value)) { said.textContent = 'Pick the day and the time it goes live.'; when.focus(); return; }
                save.disabled = true;
                cancel.disabled = true;
                const progress = (words) => { if (current === opened) said.textContent = words; };
                try {
                    if (making) {
                        progress(`Making your ${noun}…`);
                        const id = addressBeside(post.folder ? `${post.folder}/${noun}` : noun, name, builder.taken ?? []);
                        const added = {};
                        for (const from of post.sections) {
                            let one = newAddedId();
                            while (Object.hasOwn(added, one)) one = newAddedId();
                            added[one] = from;
                        }
                        if (timing) await patiently(() => saveSetting(`${timing.key}${id}`, JSON.stringify(settingsNow()), name), progress);
                        await patiently(() => saveSetting(`structure:page:${id}`, JSON.stringify({ added }), name), progress);
                        const pages = [...(builder.made ?? []), { id, title: name, menu: false, at: todayIs }];
                        await patiently(() => saveSetting(builder.pagesKey, JSON.stringify(pages), name), progress);
                        builder.made = pages;
                        builder.taken = [...(builder.taken ?? []), id];
                        // its category, its line, its day and its tags, where its page says them
                        const doc = await fetchEditorPage(builder, id);
                        const day = date.value ? new Date(`${date.value}T12:00:00`) : now;
                        const writes = [
                            [keyOf(categoryOf(doc)), categoryWrap.hidden ? '' : category()],
                            [keyOf(factTargets(doc.querySelector('main') ?? doc.body).notes), about.value.trim()],
                            // its own day at its top, as its card says it (the host: asTheirPost), not the sample's
                            [keyOf([...doc.querySelectorAll('main time[data-edit]')].find(own)), day.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).replace('Sept', 'Sep')],
                        ];
                        const list = tagsOf(doc);
                        if (list && !tagsWrap.hidden && tags.value.trim()) writes.push(...tagWrites(list));
                        for (const [key, value] of writes.filter(([key, value]) => key && value)) await patiently(() => saveSetting(key, value, name), progress);
                        progress(`Opening ${name}…`);
                        window.location.href = `${builder.editorBase ?? ''}${id}`;

                        return;
                    }

                    const next = settingsNow();
                    const writes = [[`${timing.key}${page}`, JSON.stringify(next)]];
                    if (name && name !== before.title) {
                        if (keys.title) writes.push([keys.title, name]);
                        // a post the owner made is named in their pages too (Pages, its tab's title)
                        if (made && builder.pagesKey) {
                            const pages = (builder.made ?? []).map((one) => (one.id === page ? { ...one, title: name } : one));
                            writes.push([builder.pagesKey, JSON.stringify(pages)]);
                            builder.made = pages;
                        }
                    }
                    const picked = category();
                    if (keys.category && picked && picked !== before.category) writes.push([keys.category, picked]);
                    if (keys.about && about.value.trim() !== before.about) writes.push([keys.about, about.value.trim()]);
                    if (keys.tags && tags.value.replace(/\s+/g, ' ').trim() !== before.tags && tags.value.trim()) writes.push(...tagWrites(keys.tags));
                    progress('Saving…');
                    for (const [key, value] of writes.filter(([key]) => key)) await patiently(() => saveSetting(key, value, name || named), progress);
                    timing.posts[page] = next;
                    progress(next.status === 'draft'
                        ? 'Saved as a draft. When you publish, it leaves your website until you set it to Published.'
                        : next.status === 'scheduled'
                            ? `Scheduled. Publish your website once; it appears by itself on ${whenSaid(when.value)} (Lagos time).`
                            : 'Saved. It shows on your website when you publish.');
                    // its date and its cards are drawn by the host: shown again with what was saved (the chat reloads itself)
                    if (fromChat) return;
                    leaving.allow();
                    sessionStorage.setItem('tb_editing', '1');
                    window.setTimeout(() => window.location.reload(), 1200);
                } catch (error) {
                    progress(error.message);
                    save.disabled = false;
                    cancel.disabled = false;
                }
            });

            return true;
        };
        const newPostForm = ({ topic = '' } = {}) => postForm({ topic });
        const postSettingsForm = async ({ page, focus = null, fromChat = false } = {}) => postForm({ page, focus, fromChat });
        window.liveEditNewPost = newPostForm;
        window.liveEditPostSettings = postSettingsForm;

        /**
         * Edit the page a card opens, from the card, without leaving the list.
         * A copy that still shares its original's page is given its own first,
         * so nothing done here can reach the original.
         */
        const editLinkedPage = async ({ page, link, item, builder, separate = false }) => {
            const cardName = cardNameOf(item);
            let changed = false;
            const heard = (event) => {
                if (event.origin === window.location.origin && event.data?.type === 'live-edit:detail-saved') changed = true;
            };
            window.addEventListener('message', heard);
            const modal = ui.modal({
                title: cardName ? `Edit ${cardName}` : `Edit ${page.title}`,
                subtitle: 'This is its page. Click anything on it to change it. It saves as a draft, like everything else, until you publish.',
                size: 'is-full',
                onClose: () => {
                    window.removeEventListener('message', heard);
                    ui.root.classList.remove('le-detail-open');
                    // The list again, with what was saved: a card now pointing at its own page, its page's new words.
                    if (changed) void settle('Saved ✓', null, null, true);
                },
            });
            ui.root.classList.add('le-detail-open');
            const wait = document.createElement('p');
            wait.className = 'le-hint le-detail-wait';
            wait.textContent = 'Opening its page…';
            modal.body.replaceChildren(wait);

            let target = page;
            try {
                if (separate) {
                    modal.allowDismiss(false);
                    wait.textContent = `Giving this card its own page, a copy of ${page.title}…`;
                    target = await giveItsOwnPage({ page, link, item, builder, progress: (said) => { wait.textContent = said; } });
                    changed = true;
                    modal.allowDismiss(true);
                    wait.textContent = 'Opening its page…';
                }
            } catch (error) {
                modal.allowDismiss(true);
                modal.close();
                notify(error.message);

                return;
            }

            const frame = document.createElement('iframe');
            frame.className = 'le-detail-frame';
            frame.title = `${target.title} page`;
            frame.src = detailAddress(builder.editorBase, target.id);
            frame.addEventListener('load', () => wait.remove(), { once: true });
            modal.body.append(frame);

            const note = document.createElement('span');
            note.className = 'le-modal-note';
            note.textContent = separate
                ? `Its own page now: changes here never reach ${page.title}.`
                : 'Publish from the bar when you are ready.';
            const whole = document.createElement('button');
            whole.type = 'button';
            whole.className = 'le-chip-btn';
            whole.textContent = 'Open the whole page →';
            whole.addEventListener('click', () => { window.location.href = `${builder.editorBase}${target.id}`; });
            const done = document.createElement('button');
            done.type = 'button';
            done.className = 'le-btn';
            done.textContent = 'Done';
            done.addEventListener('click', () => modal.close());
            modal.foot.replaceChildren(note, whole, done);
            modal.foot.hidden = false;
        };

        /**
         * Delete a card that opens a page only it opens: the page can go with
         * it, or stay. Asked in a window rather than a yes/no, because "delete
         * this item?" says nothing about the page, and the page is the part
         * still published and still in the sitemap if it is left behind.
         */
        /** The owner's own product whose page this is (WhatTheOwnerArranged::CATALOGUE, drawn at products/<id>), or null. */
        const ownProductOfPage = (page) => {
            const catalogue = window.liveEditPages?.catalogue;
            const at = pathOf(page?.href ?? '') || String(page?.id ?? '');
            const drawn = (catalogue?.drawn ?? []).find((one) => (pathOf(one.href) || '') === at || pathOf(one.href).endsWith(`/${String(page?.id ?? '').replace(/^\/+|\/+$/g, '')}`));

            return drawn ? (catalogue.items ?? []).find((product) => product.id === drawn.id) ?? null : null;
        };
        /** Out of the shop: out of the catalogue and out of every collection that ticks it (shop.js removeProduct). */
        const removeOwnProduct = async (product) => {
            const catalogue = window.liveEditPages.catalogue;
            const left = (catalogue.items ?? []).filter((one) => one.id !== product.id);
            await saveSetting(catalogue.key, JSON.stringify(left), `${product.name} removed from your shop`);
            catalogue.items.splice(0, catalogue.items.length, ...left);
            for (const collection of window.liveEditPages?.categories ?? []) {
                if (collection.productsKey && Array.isArray(collection.has) && collection.has.includes(product.id)) {
                    const has = collection.has.filter((id) => id !== product.id);
                    await saveSetting(collection.productsKey, JSON.stringify(has), `products in ${collection.title}`);
                    collection.has.splice(0, collection.has.length, ...has);
                }
            }
        };

        const deleteCardAndMaybeItsPage = async ({ item, page, builder, deleteCard }) => {
            const cardName = cardNameOf(item) || 'this item';
            const kind = deletablePage(page, builder);
            const modal = ui.modal({ title: `Delete “${cardName}”?`, size: 'is-medium' });
            const said = document.createElement('p');
            said.textContent = `This card opens its own page, “${page.title}”.`;
            const warning = document.createElement('p');
            warning.className = 'le-hint';
            modal.body.replaceChildren(said, warning);

            if (kind) {
                said.textContent += ' Delete that page as well, or keep it?';
                warning.textContent = 'Checking what else links to it…';
                try {
                    const { settings } = await readSavedContent();
                    warning.textContent = linksWarning(linksTo(page, {
                        doc: document,
                        settings: settings ?? {},
                        pages: builder.pages,
                        base: pageBase(builder, window.location.href),
                        except: [item],
                        builder,
                    })) || 'Nothing else on your site links to it.';
                } catch {
                    warning.textContent = 'Other links to it, if there are any, will lead nowhere once it is deleted.';
                }
            } else {
                said.textContent += ' It came with the design, and those pages cannot be deleted here yet, so it stays on your website.';
                warning.remove();
            }

            const button = (text, className, onClick) => {
                const node = document.createElement('button');
                node.type = 'button';
                node.className = className;
                node.textContent = text;
                node.addEventListener('click', onClick);

                return node;
            };
            const busy = (on) => modal.foot.querySelectorAll('button').forEach((node) => { node.disabled = on; });
            const cancel = button('Cancel', 'le-chip-btn', () => modal.close());
            // A post the owner wrote is its card on the posts list: the server draws a card for every post they
            // made (ThePagesTheOwnerArranged::withTheirPosts), so a card deleted without its post comes back.
            const ownPost = kind === 'made' && Boolean(item.closest('[data-kit-posts]'));
            if (ownPost) {
                said.textContent = `“${page.title}” is one of your posts. Deleting it takes it off your website and off this list.`;
            }
            const cardOnly = ownPost ? null : button(kind ? 'Delete the card, keep its page' : 'Delete the card', kind ? 'le-chip-btn' : 'le-btn-danger', async () => {
                busy(true);
                modal.close();
                await deleteCard('Deleted ✓');
            });
            const both = kind ? button(ownPost ? 'Delete the post' : 'Delete the card and its page', 'le-btn-danger', async () => {
                busy(true);
                try {
                    // One of the owner's own products (the Shop tab's Add a product): its page is the product's, so
                    // the product leaves the shop, as Remove does in the Shop tab. The server deletes only the design's
                    // pages and pages the owner made, and said "That is not a page of this website that can be
                    // deleted" to a first-time owner pressing this (6 Dec 2026).
                    const own = ownProductOfPage(page);
                    if (own) await removeOwnProduct(own);
                    else await deletePage({ page, builder, save: saveSetting });
                } catch (error) {
                    busy(false);
                    notify(error.message);

                    return;
                }
                modal.close();
                await deleteCard(ownPost ? `Deleted “${page.title}” ✓` : `Deleted the card and “${page.title}” ✓`);
            }) : null;
            modal.foot.replaceChildren(...[cancel, cardOnly, both].filter(Boolean));
            modal.foot.hidden = false;
        };

        /*
         * A new id for a copy of the item `source`: "n" and base 36, and for a list item the
         * design's item it is drawn from after an underscore ("nmh6x2k_t3", as a chart's rows are
         * named, data-kit.js freshIds). A copy's keys are derived from the item it is drawn from,
         * and without the name that was the nearest design item before it, which changes when
         * that item is deleted or moved: the copy's stored words were then under keys it no
         * longer had. A copy of a copy names the same design item as its source.
         *
         * A page section's copy names its source too (`sections` is kept for the callers). It named none, so a new
         * category copied from the design's course was drawn, here and on the published page, from the nearest
         * section the design wrote before it, a kitchen's search box (owner, 16 Dec 2026: "why is new category not
         * adding"; the search box "Jollof, egusi, suya / Find / All" showed once per new category).
         */
        const copyId = (source, sections = false) => {
            const minted = /^n[0-9a-z]+(?:_|$)/.test(source);
            const named = minted ? (source.match(/^n[0-9a-z]+_([A-Za-z0-9-]+)$/)?.[1] ?? null) : source;
            const suffix = named && /^[A-Za-z0-9-]+$/.test(named) ? `_${named}` : '';

            return `n${Date.now().toString(36)}${suffix}`;
        };

        /*
         * What a duplicated item holds, stored under its copy's own keys.
         *
         * A copy is drawn from the design's markup with keys of its own (`<key>@<copy id>`,
         * content.js derivedKey), and nothing stored under them meant the design's sample words:
         * the copy showed its item's words only until the page was drawn again. So every saved
         * word, link, picture and style of the item is saved under the copy's keys before the
         * copy is added. A copy of a copy works the same, from the copy's own keys.
         */
        const storeTheCopysContent = async (item, id) => {
            const { copyOfItem } = await import('./content.js');
            const map = keyMap([[item, copyOfItem(item, id)]]);
            if (!map.keys.size && !map.styles.size) return;
            const { settings = {}, styles = {} } = await readSavedContent();
            for (const [key, value] of copiedItemSettings(map.keys, settings ?? {})) {
                await patiently(() => saveSetting(key, value));
            }
            for (const [key, props] of copiedStyles(map.styles, styles ?? {})) {
                await patiently(() => request('/live-edit/style', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key, props }),
                }));
            }
        };

        /*
         * A shop whose products are cards sold where they stand (their own Add to bag, no page of their own: Ann's
         * Kitchen's dishes). The Shop tab's Add a product adds one: a copy of the group's first such card, saved as
         * Duplicate saves it, with the owner's name, price and line on it, last in the group (owner, 10 Dec 2026).
         * Published, a copy is a product of its own (MarkupScanner::rekeyItem gives it `<product>--<copy id>`).
         */
        const soldWhereItStands = (item) => Boolean(item?.dataset?.editItem
            && item.querySelector('[data-kit-name]') && item.querySelector('[data-kit-price]')
            && (item.matches('[data-kit-action~="commerce.add-to-bag"]') || item.querySelector('[data-kit-action~="commerce.add-to-bag"]'))
            && !item.querySelector('[data-kit-action~="commerce.product"]'));
        const groupsOfCards = (root = document) => {
            const seen = new Set();

            return [...root.querySelectorAll('main [data-edit-list]')]
                .filter((list) => list.dataset.editListKind !== 'sections' && !list.closest('[data-kit-computed]')
                    // never a list of groups (a kitchen's "Groups of extras"): its products are in the lists inside it
                    && ![...list.children].some((child) => child.dataset?.editItem && child.querySelector(':scope [data-edit-list] [data-kit-product]'))
                    // or a group of cards emptied (Start with an empty shop, every card deleted): the host knows its design card
                    && ([...list.children].some(soldWhereItStands) || Boolean(designedCardOf(list))))
                .map((list) => {
                    // full: as many as it holds (data-edit-list-max), so the form offers a group with room (phone walk,
                    // 11 Dec 2026: Stillwater's first group was full, and Add this product was refused)
                    const most = parseInt(list.dataset.editListMax ?? '', 10);
                    const has = [...list.children].filter((child) => child.dataset.editItem).length;

                    // a collection's list is called what its heading says now (renamed in the Shop tab or on the page)
                    const collection = list.closest('[data-kit-collection]');
                    const said = collection ? (headingOfCollection(collection, list)?.textContent ?? '').replace(/\s+/g, ' ').trim() : '';

                    const full = Number.isFinite(most) && most > 0 && has >= most ? { full: most } : {};
                    // a shop whose collections are kinds (a kitchen's packages): one choice per kind, the product saying it
                    if (collection?.dataset.kitCollection === 'kinds') {
                        const kinds = kindCollectionsIn(collection);
                        // a collection of kinds (a kitchen's packages): offered only when chosen, never by itself
                        if (kinds.length) return kinds.map((one) => ({ key: one.key, label: one.title, kinds: true, ...full }));
                        // its kinds not found (no chip left, or not read): never a plain collection, where a product added
                        // took the first package's kind (owner, 16 Dec 2026: "where the hell is Meal packages added"); offered
                        // only when chosen (kinds), by the Shop tab's + Add a package, so an emptied packages page can be
                        // filled again (owner, 16 Dec 2026: "because there's no entry to create packages")
                        return [{ key: list.dataset.editList, label: collectionPlaceOf(collection) || 'Packages', kinds: true, kindless: true, ...full }];
                    }

                    // a copy of products set up on another page (a kitchen's home page packages, drawn from Packages)
                    // (an emptied one is told by the design card the host keeps for it)
                    const mirrors = Boolean(list.querySelector('[data-kit-computed="from-page"]'))
                        || /data-kit-computed="from-page"/.test(designedCardOf(list)?.html ?? '');

                    return [{ key: list.dataset.editList, label: (said || list.dataset.editListLabel || list.closest('[data-edit-section-label]')?.dataset.editSectionLabel || 'Products').trim(), ...full, ...(mirrors ? { mirrors } : {}) }];
                })
                .flat()
                .filter((one) => !seen.has(one.key) && seen.add(one.key));
        };
        /*
         * Every collection a product can be added to, on every page of the shop (owner, 15 Dec 2026: "shop is shop no
         * matter what page you're on"; rice added on the Packages page had been made a package, as only that page's
         * collections were offered). This page's, then each other page's that lists the shop's cards (the host's
         * `lists` and products sold by their card), read from that page as the editor draws it. Each says its page.
         */
        let groupsElsewhere = null;
        const pageNameOf = (doc) => (doc?.querySelector('title')?.textContent ?? '').split(/\s+[|\u2013\u2014-]\s+/)[0].trim();
        const groupsOnEveryPage = async () => {
            const samePage = (address) => { try { return new URL(address, window.location.href).pathname.replace(/\/+$/, '') === window.location.pathname.replace(/\/+$/, ''); } catch { return false; } };
            // never a copy of products set up on another page: they are added where they are set up
            const own = (one) => !one.mirrors;
            const mine = groupsOfCards().filter(own).map((one) => ({ ...one, where: null, page: pageNameOf(document) || 'This page' }));
            const shop = window.liveEditShop ?? {};
            const pages = [...new Set([
                ...Object.values(shop.lists ?? {}).map((one) => one?.shown),
                ...(shop.products ?? []).filter((one) => one?.inAList && !one.href).map((one) => one.shown),
            ].filter((at) => typeof at === 'string' && at && !samePage(at)))];
            // a page that could not be read is read again next time, never remembered as having no collection
            let unread = false;
            groupsElsewhere ??= Promise.all(pages.map(async (at) => {
                try {
                    const response = await fetch(at, { credentials: 'same-origin', headers: { Accept: 'text/html' } });
                    if (!response.ok) { unread = true; return []; }
                    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
                    const page = pageNameOf(doc) || at;

                    return [...groupsOfCards(doc).filter(own).map((one) => ({ ...one, where: at, page })),
                        ...(makesTheFirstCollection(doc) ? [{ key: FIRST_COLLECTION, label: firstCollectionName(doc), makesFirst: true, where: at, page }] : [])];
                } catch {
                    unread = true;
                    return [];
                }
            })).then((all) => all.flat());
            const read = await groupsElsewhere;
            if (unread) groupsElsewhere = null;
            const theirs = read.filter((one) => !one.makesFirst);
            const seen = new Set(mine.map((one) => one.key));
            const every = [...mine, ...theirs.filter((one) => !seen.has(one.key) && seen.add(one.key))];
            /*
             * No collection left to add to (every course deleted, as Start with an empty shop does to Ann's Kitchen's
             * menu): the product makes the first, named after its page, where the design's kept one stands (owner, 16 Dec
             * 2026: "even though i don't need a collection"; "so a product won't create"). Never a package instead.
             */
            if (every.some((one) => !one.full && !one.kinds && !one.mirrors)) return every;
            const here = makesTheFirstCollection(document) ? { key: FIRST_COLLECTION, label: firstCollectionName(document), makesFirst: true, where: null, page: pageNameOf(document) || 'This page' } : null;
            const first = here ?? read.find((one) => one.makesFirst) ?? null;

            return first ? [...every, first] : every;
        };
        // a page that keeps the design's course out of sight once every one is deleted (keptCollectionsIn)
        const FIRST_COLLECTION = 'le:first-collection';
        const makesTheFirstCollection = (root) => keptCollectionsIn(root).some((one) => one.kind === 'course');
        const firstCollectionName = (root) => firstCollectionNameIn(root);
        /*
         * A shop's collections drawn on a page (owner, 15 Dec 2026: "Both we have said this times without numbers.
         * Let's standardize our shops like shopify and co would"; "Every shop will definitely start from scratch"). The
         * template declares each group that holds products, `data-kit-collection` ("course": the owner adds and deletes
         * them, a new one copied from the last; "group": kept as drawn, renamed and filled). It is a collection with
         * no product in it too, so a shop started empty has its collections, and the owner fills them.
         */
        // the design's card of a group of products, for a list in a section the owner copied too (`<list>@<copy>`)
        const designedCardOf = (list) => {
            const lists = window.liveEditShop?.lists ?? {};
            const key = list?.dataset?.editList ?? '';

            return lists[key] ?? lists[key.split('@')[0]] ?? null;
        };
        // its own heading: not one in a product of it (a card's), where the collection is itself an item (a group of extras) too
        const headingOfCollection = (node, list = null) => [...node.querySelectorAll('h1, h2, h3')].find((h) => !list?.contains(h) && (h.closest('[data-edit-item]')?.contains(node) ?? true)) ?? null;
        const productListIn = (node) => [...node.querySelectorAll('[data-edit-list]')].find((list) => list.dataset.editListKind !== 'sections'
            && ([...list.children].some((child) => child.matches?.('[data-kit-product]') || child.querySelector?.('[data-kit-product]')) || Boolean(designedCardOf(list))))
            ?? null;
        const wordsIn = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
        /*
         * A shop whose collections are kinds its products say (a kitchen's packages: Meal packages, Promos, Family
         * packages; data-kit-collection="kinds"): each chip of its row of kinds (data-kit-collections, before data-kit-collection-chips; the one for
         * every product, data-kit-all, is not one) is a collection, and its products are the cards whose
         * data-kit-collection-name says its name. Renamed, added and deleted as the others are.
         */
        // the Shop tab's section it is listed under and the template's words for what is in it (collections-here.js)
        const shopWordsOf = (node) => ({ shopSection: shopSectionOf(node), thing: shopThingOf(node), groupWord: shopGroupOf(node), shopHint: shopHintOf(node), shopOrder: shopOrderOf(node), newHint: shopNewHintOf(node) });
        const kindCollectionsIn = (node) => {
            const chips = node.querySelector(COLLECTION_CHIPS);
            const list = productListIn(node);
            if (!chips || !list) return [];
            const cards = [...list.children].filter((child) => child.dataset?.editItem);

            return [...chips.children].filter((chip) => chip.dataset?.editItem && !chip.querySelector('[data-kit-all]') && !chip.matches('[data-kit-all]')).map((chip) => {
                const title = wordsIn(chip) || 'Category';
                const words = chip.matches(EDITED) ? chip : chip.querySelector(EDITED);
                const products = cards.map((child) => {
                    const card = child.matches('[data-kit-product]') ? child : child.querySelector('[data-kit-product]');
                    const says = wordsIn(child.querySelector('[data-kit-collection-name]'));

                    return card && says.toLowerCase() === title.toLowerCase() ? { id: card.getAttribute('data-kit-product'), name: wordsIn(card.querySelector('[data-kit-name]')), price: wordsIn(card.querySelector('[data-kit-price]')), item: child.dataset.editItem } : null;
                }).filter(Boolean);

                return { node, list, chips, chip, section: null, heading: words, products, kind: 'kind', key: `${list.dataset.editList}#${chip.dataset.editItem}`,
                    title, headingKey: keyIn(words), removable: true, place: collectionPlaceOf(node), ...shopWordsOf(node) };
            });
        };
        // a category's own photo, where the design gives it one (data-kit-collection-photo), outside its products
        const photoOfCollection = (node, list) => {
            const picture = [...node.querySelectorAll('img[data-kit-collection-photo][data-edit-img]')].find((one) => !list?.contains(one));
            const key = (picture?.getAttribute('data-edit-img') ?? '').replace(/^setting:/, '');

            return key ? { key, src: picture.getAttribute('src') ?? '', alt: picture.getAttribute('alt') ?? '' } : null;
        };
        // a category's short description, where the design gives it one (data-kit-collection-about), outside its
        // products (owner, 16 Dec 2026: "still no way to upload cover art for category or little description")
        const aboutOfCollection = (node, list) => {
            const about = [...node.querySelectorAll('[data-kit-collection-about]')].find((one) => !list?.contains(one));
            const words = about?.matches('[data-edit]') ? about : about?.querySelector('[data-edit]');
            const key = keyIn(words);

            return key ? { key, text: wordsIn(about) } : null;
        };
        const shopCollectionsOnThePage = (root = document) => [...root.querySelectorAll('main [data-kit-collection]')].flatMap((node) => {
            if (node.dataset.kitCollection === 'kinds') return kindCollectionsIn(node);
            const list = productListIn(node);
            const heading = headingOfCollection(node, list);
            const words = heading?.matches('[data-edit], [data-kit-record-edit]') ? heading : heading?.querySelector('[data-edit]');
            // the item the owner adds and deletes it as (a course's page section, a group in its list of groups)
            const section = collectionItemOf(node);
            const products = list ? [...list.children].filter((child) => child.dataset?.editItem).map((child) => {
                const card = child.matches('[data-kit-product]') ? child : child.querySelector('[data-kit-product]');

                return card ? { id: card.getAttribute('data-kit-product'), name: wordsIn(card.querySelector('[data-kit-name]')), price: wordsIn(card.querySelector('[data-kit-price]')), item: child.dataset.editItem } : null;
            }).filter(Boolean) : [];

            return {
                node, list, section, heading, products,
                kind: node.dataset.kitCollection === 'course' ? 'course' : 'group',
                key: list?.dataset.editList ?? '',
                title: (heading?.textContent ?? list?.dataset.editListLabel ?? '').replace(/\s+/g, ' ').trim() || 'Category',
                headingKey: keyIn(words),
                photo: photoOfCollection(node, list),
                about: aboutOfCollection(node, list),
                removable: Boolean(section),
                place: collectionPlaceOf(node),
                ...shopWordsOf(node),
            };
        }).filter((one) => one?.list);
        /*
         * The shop's collections where they are drawn, read from that page when it is not this one (a kitchen's home
         * page: its courses are on the menu; owner, 16 Dec 2026: "a shop is a shop irrespective of which page i'm on";
         * "the shop should allow the owner to setup their shop"). Listed, renamed, deleted and made from here, as on
         * their own page. Only a page the host says draws collections (TheShopTheyRun `collectionsOn`).
         */
        let collectionsAway = new Map();
        let collectionsAwayAsked = new Map();
        // pages that could not be read: the tab offers the way to them instead of asking again and again
        let collectionsAwayUnread = new Set();
        const sameAsThisPage = (at) => { try { return new URL(at, window.location.href).pathname.replace(/\/+$/, '') === window.location.pathname.replace(/\/+$/, ''); } catch { return true; } };
        /*
         * Every other page that draws the shop's collections (owner, 16 Dec 2026, choosing a Shop tab of Menu, Packages,
         * Extras and Promos: "this is more prefeerable"): a kitchen's menu draws its courses and extras, its packages page
         * its packages, and the tab lists them all from any page.
         */
        const collectionsPagesElsewhere = () => {
            const on = window.liveEditShop?.collectionsOn;

            return [...new Set((Array.isArray(on) ? on : []).filter((at) => typeof at === 'string' && at && !sameAsThisPage(at)))];
        };
        // the first of them, where this page draws none (the way to them when they cannot be read)
        const collectionsPageElsewhere = () => (shopCollectionsOnThePage().length || keptCollectionsIn().length ? null : collectionsPagesElsewhere()[0] ?? null);
        const readOneCollectionsPage = (at) => {
            if (!collectionsAwayAsked.has(at)) {
                collectionsAwayAsked.set(at, fetch(at, { credentials: 'same-origin', headers: { Accept: 'text/html' } })
                    .then(async (response) => {
                        if (!response.ok) throw new Error('unread');
                        const away = { at, root: new DOMParser().parseFromString(await response.text(), 'text/html') };
                        collectionsAway.set(at, away);

                        return away;
                    })
                    .catch(() => { collectionsAway.delete(at); collectionsAwayUnread.add(at); return null; })
                    .finally(() => { collectionsAwayAsked.delete(at); }));
            }

            return collectionsAwayAsked.get(at);
        };
        // read again (after a change made from here), then the Shop tab drawn with them
        const readCollectionsAway = async (fresh = false) => {
            const pages = collectionsPagesElsewhere();
            if (fresh) { collectionsAway = new Map(); collectionsAwayAsked = new Map(); collectionsAwayUnread = new Set(); }
            for (const at of [...collectionsAway.keys()]) if (!pages.includes(at)) collectionsAway.delete(at);
            await Promise.all(pages.filter((at) => !collectionsAway.has(at) && !collectionsAwayUnread.has(at)).map(readOneCollectionsPage));

            return [...collectionsAway.values()];
        };
        // still to be read: none read yet and none known unreadable
        const collectionsAwayToRead = () => collectionsPagesElsewhere().filter((at) => !collectionsAway.has(at) && !collectionsAwayUnread.has(at));
        /*
         * Which dishes and packages offer a group of extras (a list's data-kit-choices that takes its options from the
         * group: the dishes' data-goes), read on every page the tab knows, so a group says where it is offered.
         */
        // the collections as the Shop tab lists them: this page's and every other page's that is read (readCollectionsAway)
        const collectionsForTheShop = () => {
            const away = collectionsPagesElsewhere().map((at) => collectionsAway.get(at)).filter(Boolean);
            const here = shopCollectionsOnThePage().map((one) => ({ ...one, root: document }));
            const there = away.flatMap((page) => shopCollectionsOnThePage(page.root).map((one) => ({ ...one, where: page.at, root: page.root })));
            const roots = [document, ...away.map((page) => page.root)];
            const collections = [...here, ...there].map((one) => (one.kind === 'group' ? { ...one, offeredOn: offeredOnIn(one.node, roots, choicesOfList) } : one));
            const kept = [...keptCollectionsIn().map((one) => ({ ...one, root: document })), ...away.flatMap((page) => keptCollectionsIn(page.root).map((one) => ({ ...one, root: page.root })))];
            // where this page draws none, the page they are on (as before: a new one is made there)
            const first = here.length || keptCollectionsIn().length ? null : away[0] ?? null;

            return { collections, kept, root: first?.root ?? document, at: first?.at ?? null };
        };
        /*
         * A section of the Shop tab whose collections are kinds with none left (a kitchen's packages, every package and
         * kind deleted): still its section, listing what its list holds, with + Add a package (owner, 16 Dec 2026: "no page
         * controls the shop, the shop controls what shows on the menu and packages"; "because there's no entry to create
         * packages").
         */
        const bareShopSections = () => {
            const away = collectionsPagesElsewhere().map((at) => collectionsAway.get(at)).filter(Boolean);
            const pages = [{ root: document, at: null }, ...away.map((page) => ({ root: page.root, at: page.at }))];

            return pages.flatMap(({ root, at }) => [...root.querySelectorAll('main [data-kit-collection="kinds"]')]
                .filter((node) => shopSectionOf(node) && !kindCollectionsIn(node).length)
                .map((node) => {
                    const list = productListIn(node);
                    if (!list) return null;
                    const products = [...list.children].filter((child) => child.dataset?.editItem).map((child) => {
                        const card = child.matches('[data-kit-product]') ? child : child.querySelector('[data-kit-product]');

                        return card ? { id: card.getAttribute('data-kit-product'), name: wordsIn(card.querySelector('[data-kit-name]')), price: wordsIn(card.querySelector('[data-kit-price]')), item: child.dataset.editItem } : null;
                    }).filter(Boolean);

                    return { ...shopWordsOf(node), place: collectionPlaceOf(node), whole: { key: list.dataset.editList, title: collectionPlaceOf(node) || shopSectionOf(node), products, node, where: at } };
                })
                .filter(Boolean));
        };
        // the page a new collection is made on: the one that shows the place chosen for it
        const rootForAPlace = (place = '') => {
            const shop = collectionsForTheShop();
            const named = String(place).trim().toLowerCase();
            if (!named) return shop.root;

            return shop.collections.find((one) => one.removable && (one.place ?? '').toLowerCase() === named)?.root
                ?? shop.kept.find((one) => (one.place ?? '').toLowerCase() === named)?.root
                ?? shop.root;
        };
        // a part of a sectioned Shop tab shown, where it is behind another chip (shop.js showOneSectionAtATime)
        const revealInTheShop = (node) => {
            const part = node?.closest?.('.le-shop-section');
            if (part?.hidden && part.dataset.shopIn) drawer.querySelector(`.le-shop-chip[data-shop-chip="${CSS.escape(part.dataset.shopIn)}"]`)?.click();
        };
        // the Shop tab's Collections, at the one named (pressed on a course button or tile)
        const showTheCollection = (name) => {
            const rows = [...(drawer.querySelectorAll('.le-shop-collections-here > li') ?? [])];
            const row = rows.find((one) => (one.querySelector('.le-shop-name')?.textContent ?? '').trim().toLowerCase() === String(name ?? '').trim().toLowerCase())
                ?? drawer.querySelector('[data-shop-part="categories"]');
            revealInTheShop(row);
            row?.scrollIntoView?.({ block: 'center' });
            row?.classList.add('le-flash');
            setTimeout(() => row?.classList.remove('le-flash'), 1600);
        };
        const openCollections = (name, elsewhere = null) => {
            if (!shopCollectionsOnThePage().length && elsewhere) {
                // drawn on another page (the home's tiles): that page, with Collections open
                try {
                    sessionStorage.setItem('tb_editing', '1');
                    sessionStorage.setItem('le-open-tab', 'Shop');
                    sessionStorage.setItem('le-show-collection', name ?? '');
                } catch { /* a convenience */ }
                window.location.href = elsewhere.split('#')[0];

                return;
            }
            if (!drawerTabs.Shop) return;
            showTab('Shop');
            openDrawer();
            setTimeout(() => showTheCollection(name), 80);
        };
        // back at the Shop tab, in place (backAfterTheDrawer)
        const backToTheShop = (message) => backAfterTheDrawer(message, 'Shop');
        // each also done by Ask AI (chat: true), which draws the page again itself once its answer is shown
        const renameAGroupCollection = async (collection, title, { chat = false } = {}) => {
            if (!collection.headingKey) throw new Error('This category is renamed on the page: click its heading and type its new name.');
            await saveSetting(collection.headingKey, title, `Category renamed: “${collection.title}” is now “${title}”`);
            // a kind: every product in it says its new name
            if (collection.kind === 'kind') {
                for (const product of collection.products) {
                    const item = collection.list.querySelector(`:scope > [data-edit-item="${CSS.escape(product.item)}"]`);
                    const key = keyIn(item?.querySelector('[data-kit-collection-name]'));
                    if (key) await saveSetting(key, title, `“${product.name}”: in “${title}”`);
                }
            }
            if (!chat) backToTheShop(`“${title}” saved ✓`);
        };
        // a category's photo, saved as its picture on the page is, with the category's name as its description
        const photoOfAGroupCollection = async (collection, url, { chat = false } = {}) => {
            if (!collection.photo?.key) throw new Error('This design has no photo for a category.');
            await saveSetting(collection.photo.key, url, `Category “${collection.title}”: its photo`);
            await saveSetting(`${collection.photo.key}Alt`, collection.title, `Category “${collection.title}”: its photo's description`);
            if (!chat) backToTheShop(`“${collection.title}” has its photo ✓`);
        };
        // its short description, saved as its words on the page are
        const aboutOfAGroupCollection = async (collection, text, { chat = false } = {}) => {
            if (!collection.about?.key) throw new Error('This design has no description for a category.');
            await saveSetting(collection.about.key, text, `Category “${collection.title}”: its description`);
            if (!chat) backToTheShop(`“${collection.title}” saved ✓`);
        };
        // the Edit category form's Save: its name, description and photo, only what changed, said once
        const saveAGroupCollection = async (collection, { title = collection.title, about, photo } = {}) => {
            if (title !== collection.title) await renameAGroupCollection(collection, title, { chat: true });
            if (typeof about === 'string' && about !== (collection.about?.text ?? '')) await aboutOfAGroupCollection(collection, about, { chat: true });
            if (photo) await photoOfAGroupCollection({ ...collection, title }, photo, { chat: true });
            backToTheShop(`“${title}” saved ✓`);
        };
        const deleteAGroupCollection = async (collection, { chat = false } = {}) => {
            if (!collection.removable) throw new Error(`“${collection.title}” is part of this design: rename it or fill it instead.`);
            const many = collection.products.length;
            if (collection.kind === 'kind') {
                if (!await askTo({ title: `Delete the “${collection.title}” category?`, subtitle: many ? `Its ${many} ${many === 1 ? 'product stays' : 'products stay'} in your shop, under All. Undo brings it back.` : 'Undo brings it back.', yes: 'Delete category', no: 'Keep it' })) return false;
                const ids = [...collection.chips.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem).filter((id) => id !== collection.chip.dataset.editItem);
                await saveListOrder(collection.chips, ids, `Category deleted: “${collection.title}”`);
                if (!chat) backToTheShop(`“${collection.title}” is deleted.`);

                return true;
            }
            if (!await askTo({ title: `Delete the “${collection.title}” category?`, subtitle: many ? `Its ${many} ${many === 1 ? 'product goes' : 'products go'} from the page too. Undo brings it back.` : 'Undo brings it back.', yes: 'Delete category', no: 'Keep it' })) return false;
            const sections = collection.section.parentElement;
            const ids = [...sections.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem).filter((id) => id !== collection.section.dataset.editItem);
            await saveListOrder(sections, ids, `Category deleted: “${collection.title}”`);
            if (!chat) backToTheShop(`“${collection.title}” is deleted.`);

            return true;
        };
        /* A new collection: drawn like the last one the owner can add to, with only its name in it (below). */
        const newAGroupCollection = async (title, { chat = false, place = '', root = document } = {}) => {
            // where it shows, as the owner chose it ("Show it on"): the last one there is copied
            const addable = shopCollectionsOnThePage(root).filter((one) => one.removable);
            const there = place ? addable.filter((one) => one.place.toLowerCase() === String(place).trim().toLowerCase()) : addable;
            const keptPlaces = keptCollectionsIn(root).map((one) => one.place.toLowerCase());
            if (place && !there.length && addable.length && !keptPlaces.includes(String(place).trim().toLowerCase())) throw new Error(`New categories show on ${[...new Set(addable.map((one) => one.place))].join(' or ')}.`);
            let from = there.pop();
            // every one deleted: the design's own, kept out of sight where it stood (keptCollectionsIn)
            const kept = from ? null : keptCollectionsIn(root).find((one) => !place || one.place.toLowerCase() === String(place).trim().toLowerCase()) ?? null;
            if (kept) from = { kind: kept.kind, section: kept.item, kept };
            if (!from) throw new Error('This design keeps its categories as they are: rename them and fill them instead.');
            const { copyOfItem } = await import('./content.js');
            // a kind: a chip like the last, saying its name
            if (from.kind === 'kind') {
                const most = parseInt(from.chips.dataset.editListMax ?? '', 10);
                const ids = [...from.chips.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem);
                if (Number.isFinite(most) && most > 0 && ids.length >= most) throw new Error(`This design shows ${most - 1} categories at most. Delete one first, or rename one.`);
                const id = copyId(from.chip.dataset.editItem);
                const copy = copyOfItem(from.chip, id);
                await storeTheCopysContent(from.chip, id);
                const key = keyIn(copy.matches(EDITED) ? copy : copy.querySelector(EDITED));
                if (key) await saveSetting(key, title, `Category “${title}”: its name`);
                await saveListOrder(from.chips, [...ids, id], `Category added: “${title}”`);
                if (!chat) backToTheShop(`“${title}” added ✓ Add its products from + Add a product.`);

                return;
            }
            // a page section is copied as sections are; a group in its list as a list's item is
            const id = copyId(from.section.dataset.editItem, from.section.parentElement?.dataset.editListKind === 'sections');
            const copy = copyOfItem(from.section, id);
            const theCopy = shopCollectionsOnThePage(Object.assign(document.createElement('div'), { innerHTML: `<main>${copy.outerHTML}</main>` }))[0];
            // only its name: no words, products, settings or look of the one it is drawn from (collections-here.js)
            const said = { [theCopy?.headingKey]: 'its name', [theCopy?.key]: 'no products yet' };
            for (const [key, value] of freshCollection(copy, { title, headingKey: theCopy?.headingKey ?? '', listKey: theCopy?.key ?? '' }, root)) {
                await patiently(() => saveSetting(key, value, `Category “${title}”: ${said[key] ?? (value === '' ? 'its words, to type' : 'how customers choose from it')}`));
            }
            const sections = from.kept ? from.kept.list : from.section.parentElement;
            const ids = [...sections.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem);
            // after the one it is drawn from, or where the design's kept one stands
            const at = from.kept
                ? [...sections.children].filter((child) => child.dataset.editItem || child === from.kept.template).indexOf(from.kept.template)
                : ids.indexOf(from.section.dataset.editItem) + 1;
            ids.splice(at, 0, id);
            await saveListOrder(sections, ids, `Category added: “${title}”`);
            if (!chat) backToTheShop(`“${title}” added ✓ Add its products from + Add a product.`);

            // its list, for the product that made it
            return theCopy?.key ?? null;
        };
        /*
         * A product moved to another collection: made there as the owner's own card, with its name, price, line and its
         * whole record (photos, options, description), then taken out of the one it was in. A menu lists a dish once.
         */
        const moveToACollection = async (productId, toKey) => {
            const collections = shopCollectionsOnThePage();
            const to = collections.find((one) => one.key === toKey);
            const from = collections.find((one) => one.products.some((product) => product.id === productId));
            // a product in no kind (its collection deleted): it says the one chosen
            const loose = !from && to?.kind === 'kind' ? [...to.list.children].find((child) => child.dataset?.editItem && (child.matches(`[data-kit-product="${CSS.escape(productId)}"]`) || child.querySelector(`[data-kit-product="${CSS.escape(productId)}"]`))) : null;
            if (loose) {
                const key = keyIn(loose.querySelector('[data-kit-collection-name]'));
                if (!key) throw new Error('This product cannot be moved from here.');
                await saveSetting(key, to.title, `“${wordsIn(loose.querySelector('[data-kit-name]'))}” is in “${to.title}”`);

                return { to: to.title };
            }
            if (!to || !from) throw new Error('That category is not on this page any more. Reload the page and try again.');
            if (to === from) return;
            const card = from.products.find((product) => product.id === productId);
            // between kinds: the product says its new collection, where it is
            if (to.kind === 'kind' && from.kind === 'kind' && to.list === from.list) {
                const item = from.list.querySelector(`:scope > [data-edit-item="${CSS.escape(card.item)}"]`);
                const key = keyIn(item?.querySelector('[data-kit-collection-name]'));
                if (!key) throw new Error('This product cannot be moved from here.');
                await saveSetting(key, to.title, `“${card.name}” moved from “${from.title}” to “${to.title}”`);

                return { to: to.title };
            }
            const item = from.list.querySelector(`:scope > [data-edit-item="${CSS.escape(card.item)}"]`);
            const said = (selector) => (item?.querySelector(selector)?.textContent ?? '').replace(/\s+/g, ' ').trim();
            const answer = await productRecords().catch(() => null);
            const record = (answer?.products ?? []).find((one) => one.id === productId)?.record ?? null;
            const made = await addACard({ name: record?.name || card.name || said('[data-kit-name]'), price: record?.price || said('[data-kit-price]'), group: to.key });
            if (record && made?.product) await saveSetting(`shop.product:${made.product}`, JSON.stringify(record), `Product “${record.name ?? card.name}”: moved to “${to.title}”`);
            const left = [...from.list.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem).filter((id) => id !== card.item);
            await saveListOrder(from.list, left, `“${card.name}” moved from “${from.title}” to “${to.title}”`);

            return { to: to.title };
        };
        /*
         * Where a part's words are saved: its data-edit, or, on a product the form edits, the place the host kept for it
         * (data-kit-record-edit, TheProductRecord::drawnAt), so an added card is named and priced on its copy.
         */
        const EDITED = '[data-edit], [data-kit-record-edit]';
        const keyIn = (node) => {
            const value = node?.getAttribute('data-edit') ?? node?.getAttribute('data-kit-record-edit') ?? '';

            return value.startsWith('setting:') ? value.slice('setting:'.length) : null;
        };
        /*
         * A product with a page of its own, listed with others of its kind (Quillstack's classes on the timetable, its
         * courses, its coaches): the list's first card copied, its page copied beside the one it opens (classes/<name>),
         * selling itself (the host gives the copy its own product), named and priced by the owner (owner, 10 Dec 2026).
         */
        const addAProductWithItsPage = async ({ name, price, line = '' }) => {
            const builder = window.liveEditPages;
            if (!builder?.pagesKey) throw new Error('This website cannot have pages added from here.');
            const pages = builder.pages ?? [];
            const base = pageBase(builder, window.location.href);
            // a page of a product's own: classes/excel-to-sql sells excel-to-sql (TheShopASiteSells::readFrom)
            const sold = new Set((window.liveEditShop?.products ?? []).map((one) => String(one.id ?? '')));
            const opens = (item) => [...item.querySelectorAll('a[data-edit-href], a[data-kit-record-href]')].map((a) => ({ a, page: pageOfLink(a, pages, base) }))
                .find(({ page }) => page && String(page.id).includes('/') && sold.has(String(page.id).split('/').pop()));
            const list = [...document.querySelectorAll('main [data-edit-list]')].find((one) => one.dataset.editListKind !== 'sections'
                && !one.closest('[data-kit-computed]') && [...one.children].some((child) => child.dataset.editItem && opens(child)));
            const items = list ? [...list.children].filter((child) => child.dataset.editItem) : [];
            const source = items.find((child) => opens(child));
            if (!source) throw new Error('The list of these is not on this page any more. Reload the page and try again.');
            const most = parseInt(list.dataset.editListMax ?? '', 10);
            if (Number.isFinite(most) && most > 0 && items.length >= most) throw new Error(`This list holds ${most} at most. Delete one first.`);
            const { page } = opens(source);
            const { copyOfItem } = await import('./content.js');
            const id = copyId(source.dataset.editItem);
            const copy = copyOfItem(source, id);
            const progress = (said) => notify(said);
            await storeTheCopysContent(source, id);
            const made = await copyPageForCard({
                page,
                title: name,
                beside: true,
                builder,
                fetchPage: (pageId) => fetchEditorPage(builder, pageId),
                readContent: readSavedContent,
                save: (key, value) => patiently(() => saveSetting(key, value), progress),
                saveStyle: (key, props) => patiently(() => request('/live-edit/style', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key, props }),
                }), progress),
                progress,
            });
            const itsPage = await fetchEditorPage(builder, made);
            const facts = detailFactTargets(itsPage);
            const keyOf = (node) => keyIn(node?.matches?.(EDITED) ? node : node?.querySelector?.(EDITED));
            const wordsIn = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
            const was = wordsIn(source.querySelector('[data-kit-name]')) || wordsIn(facts.name);
            // A person's first name stands for them in a few words ("Book Babajide"): the new one's, there.
            const firstOf = (said) => (/^[A-Z][a-z'’-]+(?: [A-Z][a-z'’-]+){1,2}$/.test(said) ? said.split(' ')[0] : '');
            const renamed = (text) => {
                if (was && text.includes(was)) return text.split(was).join(name);
                const first = firstOf(was);
                if (first && text.split(' ').length <= 4 && new RegExp(`\\b${first}\\b`).test(text)) return text.replace(new RegExp(`\\b${first}\\b`, 'g'), name.split(' ')[0]);

                return text;
            };
            /*
             * Its words, on its page and its card: its name, its price wherever the copied page writes the same figure
             * (a class's "Book the next date, ₦10,000" and its booking form; the first of a course's dates, a coach's
             * single session), and the words that named the one it was copied from.
             */
            // said in words in Changes and the Publish review, not "Text ₦5,000" three times (novice walk, 10 Dec 2026)
            const kindLabel = (list.dataset.editListLabel || page.title || 'your shop').trim();
            let announced = false;
            const sayIt = async (root, nameNode, priceNode) => {
                const written = new Map();
                const nameKey = keyOf(nameNode);
                if (nameKey) written.set(nameKey, [name, announced ? `“${name}”: its name` : `Product “${name}”: Added to “${kindLabel}” at ${price}`]);
                if (nameKey) announced = true;
                const figure = wordsIn(priceNode);
                for (const node of root.querySelectorAll(EDITED)) {
                    const key = keyIn(node);
                    if (!key || written.has(key) || node.querySelector(EDITED)) continue;
                    const text = wordsIn(node);
                    if (figure && text === figure) written.set(key, [price, `Price of “${name}”: ${price}`]);
                    else if (text && renamed(text) !== text) written.set(key, [renamed(text), `“${name}”: ${renamed(text)}`]);
                }
                for (const [key, [value, what]] of written) await patiently(() => saveSetting(key, value, what), progress);
            };
            await sayIt(itsPage.querySelector('main') ?? itsPage.body, facts.name, itsPage.querySelector('main [data-kit-price]') ?? facts.price);
            await sayIt(copy, copy.querySelector('[data-kit-name]'), copy.querySelector('[data-kit-price]'));
            // Its card's links to its page, and its line where given.
            if (line) {
                const words = [...copy.querySelectorAll('p[data-edit]')].filter((node) => !node.closest('[data-kit-name], [data-kit-price], a, button') && !node.querySelector('[data-kit-name], [data-kit-price], a'));
                const lineKey = keyIn(words.find((node) => /desc|short|summary|blurb|text|sub/i.test(`${node.dataset.field ?? ''} ${node.className ?? ''}`)) ?? words[0]);
                if (lineKey) await patiently(() => saveSetting(lineKey, line, `About “${name}”: ${line}`), progress);
            }
            for (const link of [...copy.querySelectorAll('a[data-edit-href], a[data-kit-record-href]')].filter((a) => pageOfLink(a, pages, base)?.id === page.id)) {
                // beside the page it was copied from: "../classes/excel-to-sql/" becomes "../classes/<its name>/"
                const [, path = '', rest = ''] = String(link.getAttribute('href') ?? '').match(/^([^?#]*)(.*)$/) ?? [];
                const href = `${path.replace(/[^/]+\/?$/, '')}${made.split('/').pop()}/${rest}`;
                await patiently(() => saveSetting(link.dataset.editHref ?? link.dataset.kitRecordHref, addressFromTheRoot(href, link.dataset.editHrefRoot, pageBase(builder, document.baseURI)), `Link to “${name}”: its own page`), progress);
            }
            await saveListOrder(list, [...items.map((child) => child.dataset.editItem), id], `${kindLabel}: Added “${name}”`);

            return made;
        };
        /*
         * A new product is a new product (owner, 15 Dec 2026: "no copying of any product"; "a new product is a new
         * product"; rice added on Packages came with the Egusi deal's "What's in it", its photo and its extras). A card
         * is drawn from another card's markup, as every list item is, so every part that is the product's own is saved
         * empty under the new card's keys: its photo, its description, each part the design names (Serves, Allergens,
         * Price before the promo; never a label such as "Goes with:"), each list inside it down to one empty line (an
         * emptied list could take no line again), and its settings (the extras it offers) unticked. Its name, price,
         * line and collection are then saved by the caller. `copy` is the card as it will be drawn (copyOfItem).
         */
        const blankTheNewCard = async (copy, list, name, keysFor = (key) => [key]) => {
            const said = `“${name}”: a new product, with nothing of another`;
            // saved a few at a time, not one after another (owner, 16 Dec 2026: a dish added "takes ages to add the
            // product"): each part is its own key, so none waits on another
            const saving = [];
            const save = fewAtATime();
            // `suffix` goes after the card's own copy key (`tpl:…@id` + Alt), never before it (`tpl:…Alt@id`), which
            // nothing reads: a new dish kept the sample's photo description ("Party jollof rice…", 4e walk, 22 Dec 2026)
            const blank = (key, value = '', suffix = '') => { for (const one of keysFor(key)) saving.push(save(() => patiently(() => saveSetting(`${one}${suffix}`, value, said)))); };
            const inside = listsInCard(copy);
            const inALine = (node) => inside.some((one) => one.list.contains(node));
            const isLabel = (node) => node.matches('b, strong, dt, label') || /^before\b/i.test(node.getAttribute('data-edit-label') ?? '');
            const own = [...copy.querySelectorAll('[data-edit-label], [data-kit-about], [data-field*="desc"]')]
                .filter((node) => (node.matches('[data-edit^="setting:"], [data-kit-record-edit]'))
                    && !node.matches('[data-kit-name], [data-kit-price], [data-kit-collection-name], img')
                    && !node.closest('button, a, [data-kit-action], [data-kit-computed]')
                    && !isLabel(node) && !inALine(node));
            for (const node of own) {
                const key = keyIn(node);
                if (key) blank(key);
            }
            // no sale of the card it was copied from: a sale is the owner's to set, as a new product page starts with
            // "No sale" (the website's ThePagesTheOwnerArranged, Maison Tress, 10 Dec 2026)
            for (const node of copy.querySelectorAll('[data-kit-sale-price]')) {
                const key = keyIn(node);
                if (key && /\d/.test(node.textContent ?? '') && !inALine(node)) blank(key, 'No sale');
            }
            for (const picture of copy.querySelectorAll('img[data-edit-img]')) {
                const key = (picture.getAttribute('data-edit-img') ?? '').replace(/^setting:/, '');
                if (!key) continue;
                blank(key);
                blank(key, '', 'Alt');
            }
            for (const one of inside) {
                const first = one.items[0];
                if (!first) continue;
                blank(first.key);
                blank(one.key, JSON.stringify([first.id]));
            }
            const choiceKey = choiceKeyOf(copy);
            const settings = choicesOfList(list.closest('[data-edit-choices]') ?? list);
            if (choiceKey && settings.length) blank(choiceKey, JSON.stringify(Object.fromEntries(settings.map((one) => [one.attr, '']))));
            await Promise.all(saving);
        };
        /*
         * + Add starts a new item empty; Duplicate copies (owner, 15 Dec 2026, on Aurelia's rooms and offers: "Duplicate
         * copies, Add starts empty", after "a new product is a new product"). The item is drawn from the one it is
         * added beside, as every list item is, so its own words are saved empty under the new item's keys: every word
         * that differs between the list's items (a room's name, facts, line and price), each picture, each list inside
         * it down to one empty line, and its settings. Words every item says alike are the design's labels ("From, a
         * night", "View room") and stay. In a list of one, labels are told by their tag (b, strong, a button, a link
         * outside a heading). `copy` is the item as it will be drawn (copyOfItem), `source` the item it is drawn from.
         */
        const blankTheAddedItem = async (copy, source, list) => {
            const said = 'A new item, empty to fill in';
            const WORDS = '[data-edit^="setting:"], [data-kit-record-edit]';
            const items = [...list.children].filter((child) => child.dataset?.editItem);
            const inside = listsInCard(copy);
            const insideSource = listsInCard(source).map((one) => one.list);
            const plain = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
            // the words of a field in an item, outside the lists inside it
            const wordsOf = (item, field) => plain([...item.querySelectorAll(`[data-field="${CSS.escape(field)}"]`)]
                .find((one) => ![...item.querySelectorAll('[data-edit-list]')].some((l) => l !== item && l.contains(one) && !l.contains(item))) ?? item.querySelector(`[data-field="${CSS.escape(field)}"]`));
            const alike = (field) => items.length > 1 && items.every((one) => wordsOf(one, field) === wordsOf(items[0], field));
            const isLabel = (node) => node.matches('b, strong, dt, label') || /^before\b/i.test(node.getAttribute('data-edit-label') ?? '')
                || Boolean(node.closest('button, [data-kit-action]'))
                || Boolean(node.closest('a') && !node.closest('h1, h2, h3, h4, h5, h6'));
            const nodes = [...(copy.matches(WORDS) ? [copy] : []), ...copy.querySelectorAll(WORDS)]
                .filter((node) => !node.matches('img, picture, source, select, option, svg')
                    && !node.closest('[data-kit-computed], [data-sample-note]')
                    && !inside.some((one) => one.list.contains(node))
                    && !(node.querySelector(WORDS)));
            for (const node of nodes) {
                const key = keyIn(node);
                if (!key || !plain(node)) continue;
                const field = node.getAttribute('data-field') ?? '';
                if (field && items.length > 1 ? alike(field) : isLabel(node)) continue;
                await patiently(() => saveSetting(key, '', said));
            }
            for (const picture of copy.querySelectorAll('img[data-edit-img]')) {
                const key = (picture.getAttribute('data-edit-img') ?? '').replace(/^setting:/, '');
                if (!key) continue;
                await patiently(() => saveSetting(key, '', said));
                await patiently(() => saveSetting(`${key}Alt`, '', said));
            }
            // each list inside it down to its first line, that line's own words empty too (a salon group's first
            // service: its name, price and time), its labels kept as above, judged among that list's own lines
            for (const [n, one] of inside.entries()) {
                const first = one.items[0];
                if (!first) continue;
                const theirs = [...(insideSource[n]?.children ?? [])].filter((child) => child.dataset?.editItem);
                const lineAlike = (field) => theirs.length > 1 && theirs.every((line) => wordsOf(line, field) === wordsOf(theirs[0], field));
                const parts = [...(first.item.matches(WORDS) ? [first.item] : []), ...first.item.querySelectorAll(WORDS)]
                    .filter((node) => !node.matches('img, picture, source, select, option, svg') && !node.closest('[data-kit-computed], [data-sample-note]') && !node.querySelector(WORDS));
                for (const node of parts) {
                    const key = keyIn(node);
                    if (!key || !plain(node)) continue;
                    const field = node.getAttribute('data-field') ?? '';
                    if (node !== (first.item.matches(WORDS) ? first.item : null) && parts.length > 1 && (field && theirs.length > 1 ? lineAlike(field) : isLabel(node))) continue;
                    await patiently(() => saveSetting(key, '', said));
                }
                await patiently(() => saveSetting(one.key, JSON.stringify([first.id]), said));
            }
            const choiceKey = choiceKeyOf(copy);
            const settings = choicesOfList(list.closest('[data-edit-choices]') ?? list);
            if (choiceKey && settings.length) await patiently(() => saveSetting(choiceKey, JSON.stringify(Object.fromEntries(settings.map((one) => [one.attr, '']))), said));
        };
        // `root`: the page it is added on, this one or another read as the editor draws it (addACardWhereItGoes)
        const addACard = async ({ name, price, line = '', group, kind, collectionName = '', root = document }) => {
            // a bare figure written like the shop's own prices ("10" in a CA$14.00 shop is CA$10.00), or, in a shop
            // emptied of its products, like its delivery prices and free-delivery figure
            const priced = [...root.querySelectorAll('main [data-kit-price], [data-kit-rate], [data-kit-free-over]'), ...(root === document ? [] : document.querySelectorAll('main [data-kit-price], [data-kit-rate], [data-kit-free-over]'))].map((node) => node.textContent.trim()).find((words) => /\d/.test(words))
                ?? (window.liveEditShop?.products ?? []).map((one) => String(one?.price ?? '').trim()).find((words) => /\d/.test(words)) ?? '';
            price = priceLike(price, priced);
            if (kind) {
                await addAProductWithItsPage({ name, price, line });

                return;
            }
            // a kind of a shop whose collections are kinds (`<list>#<its chip>`): added to the list, saying the kind
            if (String(group ?? '').includes('#')) {
                const kindOf = shopCollectionsOnThePage(root).find((one) => one.key === group);
                if (!kindOf) throw new Error('That category is not on this page any more. Reload the page and try again.');
                collectionName = kindOf.title;
                group = kindOf.list.dataset.editList;
            }
            const list = [...root.querySelectorAll('main [data-edit-list]')].find((one) => one.dataset.editList === group);
            const items = list ? [...list.children].filter((child) => child.dataset.editItem) : [];
            const keep = list ? idsToKeep(list, items) : [];
            const source = items.find(soldWhereItStands);
            const designedCard = list ? designedCardOf(list) : null;
            if (!source && !designedCard?.name) throw new Error('That group is not on this page any more. Reload the page and try again.');
            const most = parseInt(list.dataset.editListMax ?? '', 10);
            if (Number.isFinite(most) && most > 0 && keep.length >= most) throw new Error(`This group holds ${most} at most. Choose another group, or delete one first.`);
            const groupLabel = (list.dataset.editListLabel || list.closest('[data-edit-section-label]')?.dataset.editSectionLabel || 'your shop').trim();
            /*
             * A group with no card left to copy (the shop emptied): the new product is made from the design's own card of
             * that group, named and priced under its own keys (TheShopTheyRun `lists`), as a copy of a card on the page is.
             */
            if (!source) {
                const id = copyId(designedCard.item);
                // in a section the owner copied (a new collection), its card's words are keyed with the section's copy too
                const { derivedKey } = await import('./content.js');
                const within = String(list.dataset.editList).split('@').slice(1);
                const keyed = (key) => [...within, id].reduce((one, part) => derivedKey(one, part), key);
                // under the card's own copy key (how the editor draws a product's words, data-kit-record-edit) and, in a
                // copied section, the key publishing reads too (its data-edit, with the section's copy in it)
                const keysOf = (key) => [...new Set([`${key}@${id}`, keyed(key)])];
                // nothing of the design's sample card but its look (the host hands its markup: TheShopTheyRun `lists`)
                if (designedCard.html) {
                    const holder = document.createElement('template');
                    holder.innerHTML = designedCard.html;
                    const card = holder.content.firstElementChild;
                    if (card) {
                        await blankTheNewCard(card, list, name, keysOf);
                        const about = card.querySelector('[data-kit-about][data-edit], [data-field*="desc"][data-edit]');
                        if (line && keyIn(about)) for (const key of keysOf(keyIn(about))) await patiently(() => saveSetting(key, line, `About “${name}”: ${line}`));
                    }
                }
                const save = fewAtATime();
                const saving = [];
                const put = (key, value, what) => saving.push(save(() => patiently(() => saveSetting(key, value, what))));
                for (const key of keysOf(designedCard.name)) put(key, name, `Product “${name}”: Added to “${groupLabel}” at ${price}`);
                if (designedCard.price) for (const key of keysOf(designedCard.price)) put(key, price, `Price of “${name}”: ${price}`);
                // the collection it is in, where a shop's collections are its kinds (data-kit-collection-name)
                if (collectionName && designedCard.inCollection) for (const key of keysOf(designedCard.inCollection)) put(key, collectionName, `“${name}”: in “${collectionName}”`);
                await Promise.all(saving);
                /*
                 * The list emptied before this page was opened (every package deleted) has no card to draw the new one
                 * from: the design's card, kept out of sight in it as an emptied list keeps one, so it is drawn at once
                 * (owner, 16 Dec 2026: "a new package disseappears too after creating it").
                 */
                if (designedCard.html && !list.querySelector(':scope > template[data-le-kept-item]')) {
                    const kept = list.ownerDocument.createElement('template');
                    kept.setAttribute('data-le-kept-item', '');
                    kept.innerHTML = designedCard.html;
                    if (kept.content.firstElementChild?.hasAttribute('data-edit-item')) list.append(kept);
                }
                await saveListOrder(list, [...keep, id], `${groupLabel}: Added “${name}”`);

                return { id, list: list.dataset.editList, product: designedCard.product ? `${designedCard.product}--${id}` : null };
            }
            const { copyOfItem } = await import('./content.js');
            const id = copyId(source.dataset.editItem);
            const copy = copyOfItem(source, id);
            const fieldOf = (selector) => keyIn(copy.querySelector(`${selector}[data-edit], ${selector}[data-kit-record-edit]`) ?? copy.querySelector(`${selector} [data-edit], ${selector} [data-kit-record-edit]`));
            const nameKey = fieldOf('[data-kit-name]');
            const priceKey = fieldOf('[data-kit-price]');
            if (!nameKey || !priceKey) throw new Error('This shop’s cards cannot be named from here. Click a card on the page and press + Add another.');
            /*
             * The card's own line: the field the design calls its description, else the first paragraph of words after
             * its name (never a label above it: a package's "Promos" took the line on the first try).
             */
            // its words under the product's record too (data-kit-record-edit, where the page marks its products' records)
            const words = [...copy.querySelectorAll('p[data-edit], [data-edit][data-field*="desc"], p[data-kit-record-edit], [data-kit-about][data-kit-record-edit]')].filter((node) => !node.closest('[data-kit-name], [data-kit-price], button, a, [data-kit-variant]')
                && !node.querySelector('[data-kit-name], [data-kit-price]'));
            const named = copy.querySelector('[data-kit-name]');
            const described = words.find((node) => /desc|short|summary|blurb/i.test(`${node.dataset.field ?? ''} ${node.className ?? ''}`));
            const lineKey = keyIn(described ?? words.find((node) => named && (named.compareDocumentPosition(node) & 4)));
            /*
             * Said in words in Changes and the Publish review, which read "Text Walk test item", "Text ₦5,000" and
             * "Text A list of 8 items" from any other page (novice walk, 10 Dec 2026): the product and where it went.
             */
            // a new product is a new product: nothing of the card it is drawn from (never storeTheCopysContent)
            await blankTheNewCard(copy, list, name);
            const inKey = collectionName ? fieldOf('[data-kit-collection-name]') : null;
            await Promise.all([
                patiently(() => saveSetting(nameKey, name, `Product “${name}”: Added to “${groupLabel}” at ${price}`)),
                patiently(() => saveSetting(priceKey, price, `Price of “${name}”: ${price}`)),
                lineKey && line ? patiently(() => saveSetting(lineKey, line, `About “${name}”: ${line}`)) : null,
                inKey ? patiently(() => saveSetting(inKey, collectionName, `“${name}”: in “${collectionName}”`)) : null,
            ]);
            await saveListOrder(list, [...keep, id], `${groupLabel}: Added “${name}”`);
            // the copy's product, as the host names it: the design's product it was copied from, then the copy's id
            const sourceProduct = (source.matches('[data-kit-product]') ? source : source.querySelector('[data-kit-product]'))?.getAttribute('data-kit-product')?.split('--')[0] ?? null;

            return { id, list: list.dataset.editList, product: sourceProduct ? `${sourceProduct}--${id}` : null };
        };

        /*
         * Added where its collection is, without leaving this page (owner, 16 Dec 2026: "why should adding a product
         * reloads that's a bad UX in itself"; chose "Add without leaving"): a collection on another page is read as the
         * editor draws it (drafts over published, as groupsOnEveryPage reads it) and the card is added there.
         */
        // `fresh`: the page read as the host serves it now even when it is this one (several added one after another)
        const addACardWhereItGoes = async ({ where = null, makesFirst = null, fresh = false, ...spec }) => {
            const away = fresh || (() => { try { return Boolean(where) && new URL(where, window.location.href).pathname.replace(/\/+$/, '') !== window.location.pathname.replace(/\/+$/, ''); } catch { return false; } })();
            where = where || window.location.href;
            const readAsTheEditorDrawsIt = async (address) => {
                const response = await fetch(address, { credentials: 'same-origin', headers: { Accept: 'text/html' } });
                if (!response.ok) throw new Error('The page that category is on could not be opened. Reload the page and try again.');

                return new DOMParser().parseFromString(await response.text(), 'text/html');
            };
            let root = away ? await readAsTheEditorDrawsIt(where) : document;
            // the shop's first collection, made for this product, then the page read again with it drawn
            if (spec.group === FIRST_COLLECTION) {
                const list = await newAGroupCollection(makesFirst || 'Products', { chat: true, root });
                if (!list) throw new Error('A category could not be made for it. Reload the page and try again.');
                groupsElsewhere = null;
                root = await readAsTheEditorDrawsIt(away ? where : window.location.href);
                spec = { ...spec, group: list };
            }
            const { photo = null, items = [], ...card } = spec;
            const made = await addACard({ ...card, root });
            // its page has one more product now: read again the next time the form asks
            groupsElsewhere = null;
            if (made?.list && made?.id && (photo || items.length)) {
                // the card as it is drawn now: on this page, in place; on another, that page as the host serves it now
                /*
                 * Read again once where the card was not drawn yet, and said where it still is not, never lost without a
                 * word (owner, 16 Dec 2026, on a new package: "where are the lines"; "a package is made of up lines").
                 */
                const drawn = async () => (away ? readAsTheEditorDrawsIt(where) : (await refreshInPlace(), document));
                const fill = async () => fillTheNewCard(await drawn(), made, { photo, items, name: card.name ?? '' });
                let filled = false;
                try {
                    filled = await fill();
                    if (!filled) {
                        await new Promise((resolve) => { setTimeout(resolve, 700); });
                        filled = await fill();
                    }
                } catch (error) {
                    console.warn('[live-edit] the new card was added; its photo or lines were not:', error.message);
                }
                if (!filled) made.unfilled = true;
            }

            return made;
        };
        /*
         * A package added with its photo and what is in it (owner, 16 Dec 2026: "Packages needs a photos too"; "and items
         * in the package"): saved on its card as its form saves them, the photo as the card's picture, the lines as its
         * "What's in it" (card-parts.js, made-from.js).
         */
        const fillTheNewCard = async (root, made, { photo = null, items = [], name = '' } = {}) => {
            const list = [...root.querySelectorAll('main [data-edit-list]')].find((one) => one.dataset.editList === made.list);
            const card = list?.querySelector(`:scope > [data-edit-item="${CSS.escape(made.id)}"]`);
            // not drawn yet: added all the same, its photo and lines left to its form (its pencil), never added twice
            if (!card) return false;
            if (photo) {
                const picture = card.querySelector('img[data-edit-img]');
                const key = (picture?.getAttribute('data-edit-img') ?? '').replace(/^setting:/, '');
                if (key) {
                    await patiently(() => saveSetting(key, photo, `“${name}”: its photo`));
                    await patiently(() => saveSetting(`${key}Alt`, name, `“${name}”: its photo's description`));
                }
            }
            const lines = items.map((one) => String(one ?? '').trim()).filter(Boolean);
            if (lines.length && card.querySelector('[data-kit-made-from]')) {
                const { copyOfItem } = await import('./content.js');
                const more = renderCardParts({
                    card,
                    root,
                    record: {},
                    copyOf: copyOfItem,
                    newId: (source) => copyId(source),
                    save: (key, value, what) => patiently(() => saveSetting(key, value, `${what} of ${name}`)),
                });
                if (more?.madeFrom) {
                    more.madeFrom.setLines(lines);
                    await more.save();
                }
            }

            return true;
        };
        /*
         * A dish's groups of extras set up in its own form (extras-in-form.js; owner, 16 Dec 2026: "still no way to add
         * extras and prices"): each group made, renamed and filled where the page draws it, by the same steps the Shop
         * tab's Collections and + Add a product take. `root` is the page the card was read on (this one or its own);
         * `awayAt` that page's address when it is not this one.
         */
        /*
         * A package's card lines written from what it holds (made-from.js), as Save product writes them: each product
         * line as "2 × Jollof Rice", the lines the owner typed kept after them. Answers the keys saved. Ask AI's
         * change_product made_from goes this way, clicks, chat and voice as one product.
         */
        const cardLinesFollowParts = async (product, before, after) => {
            const card = productCardOf(String(product.id));
            if (!card?.querySelector('[data-kit-made-from]') || JSON.stringify(before) === JSON.stringify(after)) return [];
            const { copyOfItem } = await import('./content.js');
            const saved = [];
            const more = renderCardParts({
                card,
                record: product.card ?? {},
                copyOf: copyOfItem,
                newId: (source) => copyId(source),
                save: async (key, value, what) => {
                    await saveSetting(key, value, `${what} of ${product.record?.name ?? 'the product'}`);
                    saved.push(key);
                },
            });
            if (!more?.madeFrom) return [];
            const products = (window.liveEditShop?.recordsRead?.products ?? []).map((one) => ({ id: String(one.id), name: one.record?.name ?? '', price: one.record?.price ?? '' }));
            const typed = rowsFrom(before, more.madeFrom.lines, products).filter((row) => !row.product).map((row) => row.words);
            more.madeFrom.setLines([...after.map((part) => lineForPart(part, products)).filter(Boolean), ...typed]);
            await more.save();

            return saved;
        };
        const extrasHost = ({ root = document, awayAt = null } = {}) => {
            const matches = (node, selector) => { try { return Boolean(node?.matches?.(selector) || node?.querySelector?.(selector)); } catch { return false; } };
            const whereFor = (choice) => {
                if (matches(root.querySelector('main') ?? root.body, choice.from)) return root === document ? window.location.href : awayAt;

                return choice.page ? pageAddressFor(choice.page, document) : window.location.href;
            };
            const read = async (choice) => {
                const at = whereFor(choice);
                const response = at ? await fetch(at, { credentials: 'same-origin', headers: { Accept: 'text/html' } }) : null;
                if (!response?.ok) throw new Error('The page your extras are on could not be opened. Reload the page and try again.');

                return new DOMParser().parseFromString(await response.text(), 'text/html');
            };
            const listIn = (doc, key) => [...doc.querySelectorAll('main [data-edit-list]')].find((one) => one.dataset.editList === key) ?? null;
            const keptFor = (doc, choice) => keptCollectionsIn(doc).find((one) => matches(one.item, choice.from)) ?? null;
            const sample = shopPriceSample(document, window.liveEditShop) || (window.liveEditShop?.products ?? []).map((one) => String(one?.price ?? '').trim()).find((words) => /\d/.test(words)) || '';

            return {
                sample,
                priceLike: (typed) => priceLike(typed, sample),
                save: (key, value, what) => saveSetting(key, value, what),
                // every group deleted: one is made from the design's own, kept out of sight where the groups stood
                canMakeGroups: (choice) => {
                    const { doc } = controlsFor(choice, root);

                    return Boolean(doc && keptFor(doc, choice));
                },
                mostGroupsFor: (choice) => {
                    const { controls, doc } = controlsFor(choice, root);
                    const list = controls[0]?.closest('[data-edit-item]')?.parentElement ?? (doc ? keptFor(doc, choice)?.list : null);
                    const most = parseInt(list?.dataset?.editListMax ?? '', 10);

                    return Number.isFinite(most) && most > 0 ? most : null;
                },
                removeExtras: async (choice, listKey, gone, what) => {
                    const list = listIn(await read(choice), listKey);
                    if (!list) throw new Error('That group of extras is not on its page any more. Reload the page and try again.');
                    const ids = [...list.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem).filter((id) => !gone.includes(id));
                    await saveListOrder(list, ids, what);
                },
                addExtra: (choice, { group, name, price }) => addACardWhereItGoes({ where: whereFor(choice), fresh: true, group, name, price }),
                newGroup: async (choice, title) => {
                    const before = await read(choice);
                    const place = shopCollectionsOnThePage(before).find((one) => matches(one.node, choice.from))?.place ?? keptFor(before, choice)?.place ?? '';
                    const listKey = await newAGroupCollection(title, { chat: true, place, root: before });
                    if (!listKey) throw new Error(`“${title}” could not be made. Reload the page and try again.`);
                    const control = listIn(await read(choice), listKey)?.closest(choice.from);
                    const value = control ? ((choice.value === 'value' && 'value' in control ? control.value : control.getAttribute(choice.value)) ?? '') : '';
                    if (!value) throw new Error(`“${title}” is made. Tick it on this dish after a reload.`);

                    return { listKey, value };
                },
                forget: () => {
                    forgetChoicePages();
                    groupsElsewhere = null;
                },
            };
        };
        /*
         * The Shop tab's facts as the host hands them now (window.liveEditShop, written into the page it serves), so a
         * product added is listed without reloading. False where they cannot be read: the caller reloads then.
         */
        // the page as the host serves it now, drafts and all, read without leaving it: null where it cannot be read
        const pageAsTheHostHasItNow = async () => {
            try {
                const response = await fetch(window.location.href, { credentials: 'same-origin', headers: { Accept: 'text/html' } });
                if (!response.ok) return null;

                return new DOMParser().parseFromString(await response.text(), 'text/html');
            } catch {
                return null;
            }
        };
        // one of the editor's facts as the host wrote it into that page (window.liveEditShop=…): true once taken
        const factsIn = (fresh, name) => {
            const marker = `window.${name}=`;
            for (const script of fresh.querySelectorAll('script:not([src])')) {
                const text = script.textContent ?? '';
                const at = text.indexOf(marker);
                if (at < 0) continue;
                const json = jsonObjectAt(text, at + marker.length);
                if (json === null) return false;
                try { window[name] = JSON.parse(json); } catch { return false; }

                return true;
            }

            return false;
        };
        const shopFactsIn = (fresh) => factsIn(fresh, 'liveEditShop');
        /*
         * The Shop tab's facts as the host hands them now (window.liveEditShop, written into the page it serves), so a
         * product added is listed without reloading. False where they cannot be read: the caller reloads then.
         */
        const shopAsTheHostHasItNow = async () => {
            const fresh = await pageAsTheHostHasItNow();
            if (!fresh) return false;
            // the lists the host draws from ticks, as it draws them now
            takeTheHostsLists(fresh);

            return shopFactsIn(fresh);
        };
        /*
         * A list the host draws from a collection's ticks, as it draws it now (hosts-lists.js): only those. Every other
         * list is drawn in place from its saved order (0.26.5 took them all, and the categories the owner had deleted came
         * back; owner, 16 Dec 2026: "then old ones came back").
         */
        const takeTheHostsLists = (fresh) => takeTheHostsListsInto(document, fresh);
        /*
         * A change made in the drawer shown without reloading (owner, 16 Dec 2026: "nothing done on the drawer should
         * reload for better UX"; "edit collection still reloads the page"): the page as the host serves it now (the
         * lists it draws, the Shop tab's facts), the saved drafts applied in place, and the owner back where they were.
         * `back` is where: the Shop tab, Your products, the Search tab, or a function that draws the view again.
         * False, and nothing shown, where the page cannot be read: the caller reloads then.
         */
        const inPlaceAfterTheDrawer = async (message, back = 'Shop', after = null) => {
            if (window.__liveEditReact) return false;
            const fresh = await pageAsTheHostHasItNow();
            // a page that could not be read is still brought up to date with the saved words, never reloaded for it
            if (fresh) {
                takeTheHostsLists(fresh);
                // the shop's facts, its pages and collections (the Shop tab, Your products, the Search tab), as now
                for (const name of ['liveEditShop', 'liveEditPages', 'liveEditCollections', 'liveEditLists']) if (window[name]) factsIn(fresh, name);
            }
            if (!await refreshInPlace()) return false;
            // what the host draws from a record when it serves the page (a card's photo), drawn here as it would
            if (typeof after === 'function') try { after(); } catch { /* the next reload draws it */ }
            // the collections on their own page, as they are now, before the tab lists them again
            groupsElsewhere = null;
            await readCollectionsAway(true);
            if (!document.body.classList.contains('editing')) setEditing(true);
            if (typeof back === 'function') await back();
            else if (back === 'Your products' && productFormsHere()) await openProductsList();
            else if (back && drawerTabs[back]) {
                showTab(back);
                openDrawer();
            }
            if (message) ui.toast(message);

            return true;
        };
        /*
         * A price, sale badge or count the design's own script draws as the page loads (data-kit-sale: a sale's line):
         * saved prices are words applied in place, but such a line is drawn again only by a reload.
         */
        // A design whose script draws its sales again when their words change (data-kit-sale-redraws, Ann's Kitchen's
        // cards) is redrawn in place like any other words.
        const saleDrawnByTheDesign = () => [...document.querySelectorAll('[data-kit-sale]')].some((line) => !line.closest('[data-kit-sale-redraws]'));
        /* The same, reloading where it cannot be done in place (no content API, a React host, the page unread). */
        const backAfterTheDrawer = async (message, back = 'Shop', after = null) => {
            if (await inPlaceAfterTheDrawer(message, back, after)) return;
            sessionStorage.setItem('tb_editing', '1');
            if (typeof back === 'string') try { sessionStorage.setItem('le-open-tab', back); } catch { /* a convenience */ }
            reloadWithToast(message);
        };

        /** A list's order saved as its value (and its partner's, for tabs and their panels). */
        // why the last list change was refused, for Ask AI to say in its own words what the toast said
        let listRefusal = null;
        // each list's order as this editor saved it last, until the page shows the host's again (takeTheHostsLists)
        const savedOrders = new Map();
        /*
         * A list's items to keep when one is added: those the page shows, and any this editor saved that the page has
         * not drawn yet, where they stood. A dish added to a category made a moment ago was not drawn, and the next one
         * added saved the category with itself alone (owner, 16 Dec 2026: "the second one takes the name if thefirst").
         */
        const idsToKeep = (list, items) => keptWithTheSavedOrder(items.map((child) => child.dataset.editItem), savedOrders.get(list.dataset.editList));
        const saveListOrder = async (list, ids, what = null) => {
            await request('/live-edit/setting', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...(what ? { 'X-Live-Edit-What': encodeURIComponent(what) } : {}) },
                body: JSON.stringify({ key: list.dataset.editList, value: JSON.stringify(ids) }),
            });
            savedOrders.set(list.dataset.editList, ids.map(String));
            // A row of tabs and its panels (data-edit-list-pair) are one collection
            // drawn twice: one order for both, so a panel added is a tab added.
            if (list.dataset.editListPair) {
                await request('/live-edit/setting', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: list.dataset.editListPair, value: JSON.stringify(ids) }),
                });
            }
        };

        /** Whether this page can be given sections from the design's library. */
        const canAddSections = () => Boolean(window.liveEditPages?.library?.length) && !detailMode;

        // The Add panel's Blocks: the drawer is the workspace. Layout previews and illustrated block tiles
        // keep the choices visible and understandable without opening another window.
        const BUILDER_BLOCKS = {
            heading: { label: 'Heading', icon: '<path d="M4 6h16M4 12h11M4 18h16M7 6v12M17 6v12"/>' },
            text: { label: 'Text', icon: '<path d="M5 6h14M5 10h14M5 14h10M5 18h12"/>' },
            image: { label: 'Image', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/>' },
            button: { label: 'Button', icon: '<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M8 12h8m-3-3 3 3-3 3"/>' },
            card: { label: 'Card', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 13h6m-6 3h10"/>' },
            quote: { label: 'Quote', icon: '<path d="M10 11H5a2 2 0 0 0-2 2v5h7v-7Zm11 0h-5a2 2 0 0 0-2 2v5h7v-7ZM8 11V8a3 3 0 0 1 3-3m8 6V8a3 3 0 0 1 3-3"/>' },
            divider: { label: 'Divider', icon: '<path d="M4 12h16M8 8v8m8-8v8"/>' },
            map: { label: 'Map', icon: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15m6-12v15"/><circle cx="15" cy="9" r="2"/>' },
            video: { label: 'Video', icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>' },
            form: { label: 'Form', icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>' },
            spacer: { label: 'Spacer', icon: '<path d="M4 6h16M4 18h16M12 8v8m-3-3 3 3 3-3"/>' },
            list: { label: 'List', icon: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>' },
            callout: { label: 'Callout', icon: '<path d="M12 17v-5m0-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>' },
            'image-caption': { label: 'Image with caption', icon: '<rect x="3" y="3" width="18" height="14" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m21 13-5-5-8 9m-5 5h18"/>' },
            gallery: { label: 'Gallery', icon: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>' },
            accordion: { label: 'Accordion', icon: '<path d="M4 5h16M4 12h12M4 19h16m-3-9 3 3 3-3"/>' },
            'icon-text': { label: 'Icon with text', icon: '<path d="m12 3 2.5 5.5 6 .8-4.5 4.2 1.2 6-5.2-3-5.2 3 1.2-6-4.5-4.2 6-.8L12 3Z"/>' },
            'social-links': { label: 'Social links', icon: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="m8.6 10.5 6.8-3m-6.8 6 6.8 3"/>' },
            stats: { label: 'Stats', icon: '<path d="M4 20V10m5 10V4m5 16v-7m5 7V7M2 20h20"/>' },
        };
        let selectedContainerList = null;
        let draggedContainerBlock = null;
        let draggedPaletteBlock = null;
        // a section dragged from the Add panel's Sections, dropped between two sections (renderSectionsPane)
        let draggedPaletteSection = null;
        // set where the page's sections are known (below): a block dropped between two sections
        let blockBetweenSections = null;
        const blockIdsIn = (list) => [...list.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem);
        // The groups an owner reads the blocks under (PAGE-BUILDER-REORGANISATION.md 3a, owner, 29 Dec 2026: "they should
        // added to the drawer", "to be added into a container via drag and drop"). The host can offer more blocks
        // (window.liveEditPages.blocks: kind, label, group), each drawn from its prototype in the column like these.
        const BLOCK_GROUPS = ['Basics', 'Media', 'Interactive', 'Selling', 'Connect'];
        const BLOCK_GROUP_OF = {
            heading: 'Basics', text: 'Basics', button: 'Basics', card: 'Basics', quote: 'Basics', divider: 'Basics', spacer: 'Basics', list: 'Basics', callout: 'Basics',
            image: 'Media', 'image-caption': 'Media', gallery: 'Media', video: 'Media', map: 'Media',
            accordion: 'Interactive', 'icon-text': 'Interactive', stats: 'Interactive',
            form: 'Connect', 'social-links': 'Connect',
        };
        const HOST_BLOCK_ICONS = {
            slider: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="m8 11-2 0m12 0h-2M10 20h.01M12 20h.01M14 20h.01"/>',
            tabs: '<path d="M3 8h6V5h6v3h6v11H3z"/><path d="M9 8h12"/>',
            countdown: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
            'icon-list': '<path d="m4 6 1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/>',
            'icon-boxes': '<rect x="3" y="4" width="8" height="8" rx="2"/><rect x="13" y="4" width="8" height="8" rx="2"/><path d="M3 16h8M13 16h8M3 20h6M13 20h6"/>',
            'price-list': '<path d="M4 6h10M4 12h10M4 18h10"/><path d="M15 6h1M15 12h1M15 18h1" stroke-dasharray="1 2"/><path d="M18 6h2M18 12h2M18 18h2"/>',
            'pricing-plans': '<rect x="2" y="6" width="6" height="13" rx="1"/><rect x="9" y="3" width="6" height="16" rx="1"/><rect x="16" y="6" width="6" height="13" rx="1"/>',
            paynow: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
            testimonials: '<path d="M4 5h16v10H9l-5 4z"/><path d="m9 9 1 1 2-2"/>',
            frame: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h3M8 16h6"/>',
        };
        const builderBlocks = () => {
            const host = (window.liveEditPages?.blocks ?? []).filter((block) => typeof block?.kind === 'string' && /^[a-z0-9-]{1,40}$/.test(block.kind) && !BUILDER_BLOCKS[block.kind]);
            const all = [
                ...Object.entries(BUILDER_BLOCKS).map(([kind, block]) => ({ kind, label: block.label, icon: block.icon, group: BLOCK_GROUP_OF[kind] ?? 'Basics' })),
                ...host.map((block) => ({ kind: block.kind, label: String(block.label || block.kind), icon: HOST_BLOCK_ICONS[block.kind] ?? '<rect x="4" y="4" width="16" height="16" rx="2"/>', group: BLOCK_GROUPS.includes(block.group) ? block.group : 'Interactive' })),
            ];
            return BLOCK_GROUPS.map((group) => ({ group, blocks: all.filter((block) => block.group === group) })).filter((entry) => entry.blocks.length);
        };
        const blockLabel = (kind) => BUILDER_BLOCKS[kind]?.label ?? (window.liveEditPages?.blocks ?? []).find((block) => block?.kind === kind)?.label ?? kind;
        const blockIcon = (kind) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BUILDER_BLOCKS[kind]?.icon ?? HOST_BLOCK_ICONS[kind] ?? '<rect x="4" y="4" width="16" height="16" rx="2"/>'}</svg>`;

        // `alone`: the column holds only this block (a container made for it, its starting heading and line left out)
        const addContainerBlock = async (list, sourceId, label, beforeId = null, alone = false) => {
            if (!list?.isConnected || !list.closest('.kit-layout')) return;
            const ids = alone ? [] : blockIdsIn(list);
            const id = `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}_${sourceId}`;
            const before = beforeId ? ids.indexOf(beforeId) : -1;
            ids.splice(before < 0 ? ids.length : before, 0, id);
            try {
                await saveListOrder(list, ids);
                if (sourceId === 'block-form') {
                    sessionStorage.setItem('le-open-new-form-block', JSON.stringify({ list: list.dataset.editList, item: id }));
                    reloadWithToast('Form added ✓');

                    return id;
                }
                await settle(`${label} added ✓`, list.dataset.editList, JSON.stringify(ids), true);
                selectedContainerList = null;
                return id;
            } catch (error) {
                notify(error.message || 'That block could not be added. Try again.');
                return null;
            }
        };

        const renderBlocksPane = () => {
            const intro = document.createElement('p');
            intro.className = 'le-hint le-builder-intro';
            intro.textContent = selectedContainerList?.isConnected
                ? `Choose a block for ${selectedContainerList.closest('.kit-layout__column')?.dataset.label ?? 'this column'}, or drag it onto a column.`
                : 'Choose a layout, then add blocks to its columns. Drag text blocks, or click Map, Video or Form to set one up.';
            drawerFields.append(intro);

            if (selectedContainerList?.isConnected) {
                const layout = selectedContainerList.closest('.kit-layout');
                const grid = layout?.querySelector('.kit-layout__columns');
                const column = selectedContainerList.closest('.kit-layout__column');
                const spacing = document.createElement('div');
                spacing.className = 'le-builder-spacing';
                const spacingTitle = document.createElement('div');
                spacingTitle.className = 'le-section-heading';
                spacingTitle.textContent = `Spacing for ${layout?.dataset.label?.toLowerCase() ?? 'this container'}`;
                const spacingHint = document.createElement('p');
                spacingHint.className = 'le-hint';
                spacingHint.textContent = 'Choose which part of this container to space.';
                const gap = document.createElement('button');
                gap.type = 'button';
                gap.className = 'le-btn-outline le-wide';
                gap.dataset.kitLayoutSpacing = 'gap';
                gap.textContent = 'Between columns';
                gap.addEventListener('click', () => grid && editStyle(grid));
                const inside = document.createElement('button');
                inside.type = 'button';
                inside.className = 'le-btn-outline le-wide';
                inside.dataset.kitLayoutSpacing = 'inside';
                inside.textContent = `Inside ${column?.dataset.label?.toLowerCase() ?? 'this column'}`;
                inside.addEventListener('click', () => column && editStyle(column));
                const outside = document.createElement('button');
                outside.type = 'button';
                outside.className = 'le-btn-outline le-wide';
                outside.dataset.kitLayoutSpacing = 'outside';
                outside.textContent = 'Around the container';
                outside.addEventListener('click', () => layout && editStyle(layout));
                if (!grid || getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length < 2) gap.hidden = true;
                spacing.append(spacingTitle, spacingHint, gap, inside, outside);
                drawerFields.append(spacing);
            }

            const containersTitle = document.createElement('div');
            containersTitle.className = 'le-section-heading';
            containersTitle.textContent = 'Start with a container';
            containersTitle.dataset.leAddTitle = '';
            drawerFields.append(containersTitle);
            const containerChoices = document.createElement('div');
            containerChoices.className = 'le-builder-layouts';
            containerChoices.dataset.leAddGroup = '';
            const layouts = (window.liveEditPages?.library ?? []).filter((section) => section.kind === 'layout');
            layouts.forEach((section) => {
                const single = section.from === 'kit.layout.container';
                const columns = single ? 1 : Number(section.from.match(/columns-(\d+)/)?.[1]) || 2;
                const add = document.createElement('button');
                add.type = 'button';
                add.className = 'le-builder-layout';
                add.dataset.leAddItem = '';
                add.setAttribute('aria-label', single ? 'Add a single container' : `Add a ${columns} column container`);
                const preview = document.createElement('span');
                preview.className = 'le-builder-layout-preview';
                preview.setAttribute('aria-hidden', 'true');
                for (let i = 0; i < columns; i++) {
                    const cell = document.createElement('span');
                    cell.className = 'le-builder-layout-cell';
                    preview.append(cell);
                }
                const caption = document.createElement('span');
                caption.textContent = single ? 'Single container' : `${columns} columns`;
                add.append(preview, caption);
                add.addEventListener('click', async () => {
                    const builder = window.liveEditPages;
                    const list = shownSectionLists()[0];
                    if (!canAddSections() || !arrangementIsFree() || !list) {
                        notify('A container cannot be added to this page right now.');
                        return;
                    }
                    add.disabled = true;
                    const id = newAddedId();
                    const order = blockIdsIn(list);
                    try {
                        await saveSetting(builder.structureKey, addedWith(builder.added, id, section.from, builder.beside, null));
                        await saveListOrder(list, orderWith(order, `s-${id}`));
                        // the server draws it, so the page reloads; it comes back at the new container, its first
                        // column chosen (it landed at the top of the page, the container out of sight)
                        try { sessionStorage.setItem('le-show-container', `s-${id}`); } catch { /* a convenience */ }
                        reloadWithToast(`${section.label} added ✓ Choose a block for it.`);
                    } catch (error) {
                        add.disabled = false;
                        notify(error.message || 'That container could not be added. Try again.');
                    }
                });
                containerChoices.append(add);
            });
            if (!layouts.length) {
                const note = document.createElement('p');
                note.className = 'le-hint';
                note.textContent = 'This template has no containers to add yet.';
                containerChoices.append(note);
            }
            drawerFields.append(containerChoices);

            const blocksTitle = document.createElement('div');
            blocksTitle.className = 'le-section-heading le-builder-blocks-title';
            blocksTitle.textContent = 'Add a block';
            drawerFields.append(blocksTitle);
            for (const { group, blocks } of builderBlocks()) {
            const groupTitle = document.createElement('div');
            groupTitle.className = 'le-builder-group';
            groupTitle.dataset.leAddTitle = '';
            groupTitle.textContent = group;
            const choices = document.createElement('div');
            choices.className = 'le-builder-blocks';
            choices.dataset.leAddGroup = '';
            choices.dataset.group = group;
            for (const block of blocks) {
                const { kind } = block;
                const option = document.createElement('button');
                option.type = 'button';
                option.className = 'le-builder-block';
                option.dataset.leAddItem = '';
                option.innerHTML = `<span class="le-builder-block-icon">${blockIcon(kind)}</span><span>${block.label}</span>`;
                const needsSetup = ['map', 'video', 'form'].includes(kind);
                const available = kind !== 'form' || (window.liveEditPages?.library ?? []).some((section) => section.kind === 'form');
                if (!available) continue;
                option.draggable = !needsSetup;
                option.dataset.kitBlockSource = `block-${kind}`;
                option.title = needsSetup
                    ? `Add a ${block.label.toLowerCase()} to this column, then set it up`
                    : selectedContainerList?.isConnected ? `Add ${block.label.toLowerCase()} to this column, or drag it onto a column` : `Drag ${block.label.toLowerCase()} onto a column`;
                option.addEventListener('click', () => {
                    const target = selectedContainerList?.isConnected ? selectedContainerList : null;
                    if (!target) {
                        notify('Choose a column with “+ Add a block”, or drag a block into a container.');
                        return;
                    }
                    option.disabled = true;
                    void addContainerBlock(target, option.dataset.kitBlockSource, block.label).then((id) => {
                        if (!id || kind === 'form') return;
                        const item = [...document.querySelectorAll('[data-edit-item]')].find((entry) => entry.dataset.editItem === id);
                        const embed = item?.querySelector(kind === 'video' ? '[data-kit-video]' : '[data-kit-map]');
                        if (kind === 'video' && embed) editVideo(embed);
                        if (kind === 'map' && embed) editMap(embed);
                        if (kind === 'video' || kind === 'map') return;
                        // the new block's own panel, ready to fill in, as a builder opens what was just added (the panel
                        // closed after every block: page builder audit, 5 Dec 2026)
                        const first = item?.matches?.('[data-edit-img], [data-edit]') ? item : item?.querySelector?.('[data-edit-img], [data-edit]');
                        if (first) {
                            first.scrollIntoView?.({ block: 'center' });
                            openNode(first);
                        } else {
                            chooseContainerBlock(target);
                        }
                    });
                });
                option.addEventListener('dragstart', (event) => {
                    if (needsSetup) { event.preventDefault(); return; }
                    draggedPaletteBlock = { sourceId: option.dataset.kitBlockSource, label: block.label };
                    event.dataTransfer?.setData('text/plain', option.dataset.kitBlockSource);
                    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
                    drawer.style.pointerEvents = 'none';
                    // dropped between two sections it gets a container there: the guide line must not take the drop
                    [ui.sectionInsert, ui.sectionInsertEnd].forEach((handle) => handle?.line.classList.add('is-drop-guide'));
                });
                choices.append(option);
            }
            if (choices.children.length) drawerFields.append(groupTitle, choices);
            }
            refreshContainerBlockControls();
        };

        /*
         * One Add panel (PAGE-BUILDER-REORGANISATION.md, direction A; owner, 29 Dec 2026: picked "A. One Add panel"):
         * + Section, the Page builder tab and New page became one panel in the drawer, the way Wix's Add panel and
         * Elementor's widget panel hold everything one adds. Blocks go into a container's columns; Sections are whole
         * sections, each opening the add window on it to see it and say where it goes; Pages starts a new page like one
         * of the design's; Site-wide holds what shows over every page (the host's rows marked `sitewide`), set once.
         */
        const ADD_PANES = [['blocks', 'Blocks'], ['sections', 'Sections'], ['pages', 'Pages'], ['site', 'Site-wide']];
        let addPane = 'blocks';
        let addQuery = '';
        const sitewideRows = () => (window.liveEditPages?.library ?? []).filter((section) => section?.sitewide);
        const panesOffered = () => ADD_PANES.filter(([key]) => (key !== 'site' || sitewideRows().length) && (key !== 'pages' || Boolean(window.liveEditPages?.pages)));
        const addRow = (label, meta, onPress, disabled = false) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.className = 'le-add-row';
            row.dataset.leAddItem = '';
            const name = document.createElement('span');
            name.className = 'le-add-row-name';
            name.textContent = label;
            row.append(name);
            if (meta) {
                const said = document.createElement('span');
                said.className = 'le-add-row-meta';
                said.textContent = meta;
                row.append(said);
            }
            row.disabled = disabled;
            row.addEventListener('click', onPress);

            return row;
        };
        const addGroup = (title, rows) => {
            if (!rows.length) return;
            const heading = document.createElement('div');
            heading.className = 'le-builder-group';
            heading.dataset.leAddTitle = '';
            heading.textContent = title;
            const holder = document.createElement('div');
            holder.className = 'le-add-rows';
            holder.dataset.leAddGroup = '';
            holder.append(...rows);
            drawerFields.append(heading, holder);
        };
        const renderSectionsPane = () => {
            const list = endList();
            const can = canAddSections() && arrangementIsFree() && Boolean(list);
            const intro = document.createElement('p');
            intro.className = 'le-hint';
            intro.textContent = can
                ? 'Choose one to see it, then say where it goes on this page. Or drag it between two sections.'
                : 'Sections cannot be added to this page.';
            drawerFields.append(intro);
            // containers are in Blocks, and what shows over every page in Site-wide: each in one place
            const sections = (window.liveEditPages?.library ?? []).filter((section) => section?.from && section.kind !== 'layout' && !section.sitewide);
            const groups = new Map();
            for (const section of sections) {
                const group = section.page || 'More';
                if (!groups.has(group)) groups.set(group, []);
                groups.get(group).push(section);
            }
            // dragged between two sections on the page, the add window opens on it pointed there (the drop, below)
            const draggable = (row, section) => {
                if (!can) return row;
                row.draggable = true;
                row.addEventListener('dragstart', (event) => {
                    draggedPaletteSection = section;
                    event.dataTransfer?.setData('text/plain', section.from);
                    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
                    drawer.style.pointerEvents = 'none';
                    // the line that shows where it goes is drawn under the pointer: it must not take the drop itself
                    [ui.sectionInsert, ui.sectionInsertEnd].forEach((handle) => handle?.line.classList.add('is-drop-guide'));
                });

                return row;
            };
            for (const [group, inGroup] of groups) {
                addGroup(inGroup.some((section) => section.kind) ? group : `From your ${group} page`, inGroup.map((section) => draggable(addRow(
                    section.label.replace(/ · \d+ left$/, ''),
                    '',
                    () => { if (endList()) openSectionPicker({ list: endList(), after: null, chosen: section.from }); },
                    !can,
                ), section)));
            }
        };
        const renderPagesPane = () => {
            const intro = document.createElement('p');
            intro.className = 'le-hint';
            intro.textContent = 'A new page starts as a copy of one of yours. You name it next.';
            drawerFields.append(intro);
            const kinds = startsOffered(window.liveEditPages ?? {});
            addGroup('New page', [
                addRow('Build it from sections', 'Choose the sections yourself, one by one', () => openNewPage(null, OWN_START)),
                ...kinds.map((kind) => addRow(`A page like ${kind.title}`, kind.alike ? `and ${kind.alike} like it` : '', () => openNewPage(null, kind.id))),
            ]);
            const all = document.createElement('button');
            all.type = 'button';
            all.className = 'le-btn-outline le-wide';
            all.textContent = 'See all your pages';
            all.addEventListener('click', () => { closeDrawer(true); openPages(); });
            drawerFields.append(all);
        };
        const renderSitewidePane = () => {
            const intro = document.createElement('p');
            intro.className = 'le-hint';
            intro.textContent = 'These show over every page of your website. Add one once, from any page.';
            drawerFields.append(intro);
            const builder = window.liveEditPages ?? {};
            const here = (from) => Object.entries(builder.added ?? {}).find(([, added]) => added === from)?.[0] ?? null;
            const rows = sitewideRows().map((section) => {
                const label = section.label.replace(/ · \d+ left$/, '');
                const id = here(section.from);
                if (id) {
                    return addRow(label, 'On · added on this page · press to change it', () => {
                        const item = document.querySelector(`[data-edit-item="s-${CSS.escape(id)}"]`);
                        const first = item?.matches?.('[data-edit]') ? item : item?.querySelector?.('[data-edit], [data-edit-img]');
                        if (first) { first.scrollIntoView?.({ block: 'center' }); openNode(first); }
                    });
                }
                const elsewhere = (Array.isArray(section.sitewide?.pages) ? section.sitewide.pages : []).find((page) => page?.href);
                if (elsewhere) {
                    return addRow(label, `On · added on ${elsewhere.title || 'another page'} · press to change it there`, () => leaving.leave(() => {
                        sessionStorage.setItem('tb_editing', '1');
                        window.location.href = elsewhere.href;
                    }));
                }
                const list = endList();
                return addRow(label, 'Off · press to add it', () => { if (endList()) openSectionPicker({ list: endList(), after: null, chosen: section.from }); }, !(canAddSections() && arrangementIsFree() && list));
            });
            addGroup('Over every page', rows);
        };
        const filterAddPanel = () => {
            const words = addQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
            drawerFields.querySelectorAll('[data-le-add-item]').forEach((item) => {
                item.hidden = !words.every((word) => item.textContent.toLowerCase().includes(word));
            });
            drawerFields.querySelectorAll('[data-le-add-group]').forEach((group) => {
                const shown = [...group.querySelectorAll('[data-le-add-item]')].some((item) => !item.hidden) || !group.querySelector('[data-le-add-item]');
                group.hidden = !shown;
                const title = group.previousElementSibling;
                if (title?.matches?.('[data-le-add-title]')) title.hidden = !shown;
            });
        };
        const renderAdd = (pane = null) => {
            const offered = panesOffered();
            if (pane) addPane = pane;
            if (!offered.some(([key]) => key === addPane)) addPane = 'blocks';
            if (selectedContainerList?.isConnected) addPane = 'blocks';
            drawerTitle.textContent = 'Add';
            drawerFields.replaceChildren();
            const head = document.createElement('div');
            head.className = 'le-add-head';
            const search = document.createElement('input');
            search.type = 'search';
            search.className = 'le-input le-add-search';
            search.placeholder = 'Find: countdown, prices, a booking page…';
            search.setAttribute('aria-label', 'Find something to add');
            search.value = addQuery;
            search.addEventListener('input', () => { addQuery = search.value; filterAddPanel(); });
            const panes = document.createElement('div');
            panes.className = 'le-add-panes';
            panes.setAttribute('role', 'tablist');
            panes.setAttribute('aria-label', 'What to add');
            for (const [key, label] of offered) {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'le-add-pane';
                b.dataset.addPane = key;
                b.setAttribute('role', 'tab');
                b.setAttribute('aria-selected', key === addPane ? 'true' : 'false');
                b.textContent = label;
                b.addEventListener('click', () => { if (key !== 'blocks') selectedContainerList = null; renderAdd(key); });
                panes.append(b);
            }
            head.append(search, panes);
            drawerFields.append(head);
            if (addPane === 'sections') renderSectionsPane();
            else if (addPane === 'pages') renderPagesPane();
            else if (addPane === 'site') renderSitewidePane();
            else renderBlocksPane();
            filterAddPanel();
        };

        const chooseContainerBlock = (list = null) => {
            selectedContainerList = list?.isConnected ? list : null;
            if (!document.body.classList.contains('editing')) setEditing(true);
            addPane = 'blocks';
            showTab('Add');
            if (!drawer.classList.contains('is-open')) openDrawer();
        };
        const listUnder = (target) => target?.closest?.('[data-kit-container-blocks]')
            ?? target?.closest?.('.kit-layout__column')?.querySelector(':scope > [data-kit-container-blocks]')
            ?? null;
        const clearContainerDropTargets = () => document.querySelectorAll('.kit-layout__column--drop-target')
            .forEach((column) => column.classList.remove('kit-layout__column--drop-target'));
        const refreshContainerBlockControls = () => {
            const editing = document.body.classList.contains('editing');
            document.querySelectorAll('[data-kit-container-blocks]').forEach((list) => {
                const column = list.closest('.kit-layout__column');
                if (!column) return;
                let add = column.querySelector(':scope > .kit-layout__column-add');
                if (editing && !add) {
                    add = document.createElement('button');
                    add.type = 'button';
                    add.className = 'kit-layout__column-add';
                    add.textContent = '+ Add a block';
                    add.setAttribute('aria-label', `Add a block to ${column.dataset.label ?? 'this column'}`);
                    add.setAttribute('data-live-create', '');
                    add.addEventListener('click', (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        chooseContainerBlock(list);
                    });
                    list.after(add);
                } else if (!editing && add) add.remove();
                list.querySelectorAll(':scope > [data-edit-item]').forEach((item) => {
                    item.draggable = editing;
                    item.title = editing ? 'Drag to reorder or move within this container' : '';
                });
            });
        };
        new MutationObserver(refreshContainerBlockControls).observe(document.body, { attributes: true, childList: true, subtree: true, attributeFilter: ['class'] });
        let containerControlsFrame = 0;
        const refreshContainerBlockControlsSoon = () => {
            if (containerControlsFrame) return;
            containerControlsFrame = requestAnimationFrame(() => { containerControlsFrame = 0; refreshContainerBlockControls(); });
        };
        document.addEventListener('dragstart', (event) => {
            const item = event.target.closest?.('[data-edit-item]');
            const list = item?.parentElement;
            const container = item?.closest?.('.kit-layout');
            if (!document.body.classList.contains('editing') || !list?.hasAttribute('data-kit-container-blocks') || !container || !item.draggable) return;
            draggedContainerBlock = { item, list, container };
            event.dataTransfer?.setData('text/plain', item.dataset.editItem);
            if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
            item.classList.add('kit-layout__block--dragging');
        });
        document.addEventListener('dragover', (event) => {
            const list = listUnder(event.target);
            const column = list?.closest('.kit-layout__column');
            if (draggedPaletteBlock && list) {
                event.preventDefault(); clearContainerDropTargets(); column?.classList.add('kit-layout__column--drop-target');
                if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
            } else if (draggedContainerBlock && list?.closest('.kit-layout') === draggedContainerBlock.container) {
                event.preventDefault(); clearContainerDropTargets(); column?.classList.add('kit-layout__column--drop-target');
                if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            }
        });
        document.addEventListener('drop', async (event) => {
            const list = listUnder(event.target);
            clearContainerDropTargets();
            if (draggedPaletteBlock) {
                const palette = draggedPaletteBlock;
                draggedPaletteBlock = null;
                drawer.style.pointerEvents = '';
                [ui.sectionInsert, ui.sectionInsertEnd].forEach((handle) => handle?.line.classList.remove('is-drop-guide'));
                // between two sections, not in a column: a container is made for it there (blockBetweenSections)
                if (!list) { await blockBetweenSections?.(palette, event); return; }
                event.preventDefault();
                const target = event.target.closest?.('[data-edit-item]');
                await addContainerBlock(list, palette.sourceId, palette.label, target?.parentElement === list ? target.dataset.editItem : null);
                refreshContainerBlockControlsSoon();
                return;
            }
            const drag = draggedContainerBlock;
            draggedContainerBlock = null;
            if (!drag) return;
            drag.item.classList.remove('kit-layout__block--dragging');
            if (!list || list.closest('.kit-layout') !== drag.container) return;
            event.preventDefault();
            const target = event.target.closest?.('[data-edit-item]');
            const sourceIds = blockIdsIn(drag.list);
            const from = sourceIds.indexOf(drag.item.dataset.editItem);
            if (from < 0) return;
            if (list === drag.list) {
                const targetIndex = target?.parentElement === list ? sourceIds.indexOf(target.dataset.editItem) : sourceIds.length;
                if (targetIndex < 0 || target === drag.item) return;
                sourceIds.splice(from, 1);
                const insertAt = target ? Math.max(0, sourceIds.indexOf(target.dataset.editItem) + (from < targetIndex ? 1 : 0)) : sourceIds.length;
                sourceIds.splice(insertAt, 0, drag.item.dataset.editItem);
                try { await saveListOrder(drag.list, sourceIds); reloadWithToast('Block moved ✓'); }
                catch (error) { notify(error.message || 'That block could not be moved.'); }
                return;
            }
            const targetIds = blockIdsIn(list);
            sourceIds.splice(from, 1);
            const targetIndex = target?.parentElement === list ? targetIds.indexOf(target.dataset.editItem) + 1 : targetIds.length;
            targetIds.splice(Math.max(0, targetIndex), 0, drag.item.dataset.editItem);
            try {
                await saveListOrder(drag.list, sourceIds);
                await saveListOrder(list, targetIds);
                reloadWithToast('Block moved ✓');
            } catch (error) { notify(error.message || 'That block could not be moved.'); }
        });
        document.addEventListener('dragend', () => {
            draggedContainerBlock?.item.classList.remove('kit-layout__block--dragging');
            draggedContainerBlock = null; draggedPaletteBlock = null; drawer.style.pointerEvents = '';
            clearContainerDropTargets();
            if (!draggedPaletteSection) [ui.sectionInsert, ui.sectionInsertEnd].forEach((handle) => handle?.line.classList.remove('is-drop-guide'));
        });

        /*
         * A section from the design's library, added after another one (or
         * last). Two saves: which section it is, under the page's arrangement,
         * then where it goes, in the list's order. The host draws it from the
         * page it was taken from with keys of its own, so the page is loaded
         * again to show it: drawn here in place, the list would show a copy of
         * the section above it until the next load, which reads as the wrong
         * section having been added.
         *
         * The same on every page: a page the design came with takes sections
         * just as a page the owner made does.
         */
        /*
         * Team editing: a page's arrangement (its sections added, moved, taken off) is one unit,
         * "arrangement:<page>". When a teammate holds it, say who before anything is chosen,
         * rather than letting the save be refused afterwards. Returns true when it is free.
         */
        const arrangementIsFree = () => {
            const key = window.liveEditPages?.structureKey ?? '';
            if (!team || !key.startsWith('structure:page:')) return true;
            const unit = `arrangement:${key.slice('structure:page:'.length)}`;
            team.setCurrent(unit, 'Page layout');
            const held = team.lockOn(unit);
            if (held && held.holder !== team.you?.id) {
                team.explain(held);

                return false;
            }

            return true;
        };

        /** The library's group of forms ("Forms"), where the website has forms to add, else null. */
        const formsGroup = () => (window.liveEditPages?.library ?? []).find((section) => section.kind === 'form')?.page ?? null;

        // `added`: Ask AI is told once it is added, and draws the page again after its answer (chatAct 'add_section')
        const openSectionPicker = ({ list, after = null, only = null, added = null, chosen = null }) => {
            const builder = window.liveEditPages;
            if (!canAddSections() || !list?.dataset?.editList) return null;
            if (!arrangementIsFree()) return null;
            /*
             * Where it goes, chosen in the window (owner, 7 Nov 2026: "where to add it is not specified"): the top
             * of the page or below any section, starting where they pointed (the end, from the bar).
             */
            const shown = shownSections(list);
            const places = [
                { value: AT_THE_TOP, label: 'At the top of the page' },
                ...shown.map((section, index) => ({
                    value: section.dataset.editItem,
                    label: index === shown.length - 1 ? `At the end, below “${sectionName(section)}”` : `Below “${sectionName(section)}”`,
                })),
            ];
            /*
             * Beside a chart or table they added before (owner, 7 Nov 2026: "only have above and below. But no left
             * of or right of"): on its left or right, offered while a chart or table is chosen. One partner each.
             */
            const paired = new Set(Object.entries(builder.beside ?? {}).flatMap(([one, at]) => [one, at?.of]));
            for (const section of shown) {
                const id = section.dataset.editItem.replace(/^s-/, '');
                const from = (builder.added ?? {})[id];
                if (!from || paired.has(id) || !aChartOrTable((builder.library ?? []).find((entry) => entry.from === from))) continue;
                for (const side of ['left', 'right']) {
                    places.push({ value: `beside:${side}:s-${id}`, label: `On the ${side} of “${sectionName(section)}”`, chartsAndTables: true });
                }
            }
            const startAt = after ?? shown.at(-1)?.dataset.editItem ?? AT_THE_TOP;
            const aForm = only !== null && only === formsGroup();
            const handle = ui.modal({
                title: aForm ? 'Add a form' : 'Add a section',
                subtitle: aForm ? 'Choose a form and where it goes. You change its questions once it is on the page.' : 'Choose one to see it, and where it goes.',
                size: 'is-wide',
            });
            /*
             * The title and the button say what is chosen (owner, 10 Nov 2026: opened from + Add a form, it still said
             * "Add a form" with a table or a chart chosen): "Add a table", "Add this table".
             */
            const article = (noun) => anOrA(noun);
            const onLook = (section) => {
                const noun = nounFor(section);
                handle.title(`Add ${article(noun)} ${noun}`);
                handle.subtitle(noun === 'form' ? 'Choose a form and where it goes. You change its questions once it is on the page.' : 'Choose one to see it, and where it goes.');
            };
            const picker = renderSectionBrowser({
                container: handle.body,
                // what shows over every page is added from the Add panel's Site-wide tab, one place for it
                library: (builder.library ?? []).filter((section) => !section.sitewide || section.from === chosen),
                chosen,
                drawWith: builder.kitData ?? null,
                only,
                places: shown.length ? places : [],
                place: startAt,
                actionLabel: (section) => (section ? `Add this ${nounFor(section)}` : (aForm ? 'Add this form' : 'Add this section')),
                onLook,
                upgrade: window.liveEditEditor?.billing ?? null,
                add: async (section, chosen) => {
                    if (chosen !== undefined) after = chosen;
                    /*
                     * A video or a map is added with what was typed for it in this window (embeds.js): a video's link is
                     * read by the host first, so a link that is not a video is refused here, before anything is added.
                     * It is saved into the new section once the page is drawn again with it (EMBED_PENDING, below).
                     */
                    let embedded = null;
                    if (anEmbed(section)) {
                        handle.allowDismiss(false);
                        try {
                            embedded = section.kind === 'video'
                                ? { kind: 'video', found: await lookUpVideo(section.value) }
                                : { kind: 'map', address: cleanAddress(section.value) };
                        } catch (error) {
                            handle.allowDismiss(true);
                            picker.say(error.message || 'That video could not be read. Check the link and try again.');

                            return;
                        }
                    }
                    const id = newAddedId();
                    const order = [...list.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem);
                    // On the left: just before its partner; on the right: just after it.
                    const beside = aChartOrTable(section) ? besidePlace(after) : null;
                    if (beside) {
                        const at = order.indexOf(beside.item);
                        after = beside.side === 'right' ? beside.item : (at > 0 ? order[at - 1] : AT_THE_TOP);
                    } else if (besidePlace(after)) {
                        after = null;
                    }
                    handle.allowDismiss(false);
                    try {
                        await saveSetting(builder.structureKey, addedWith(builder.added, id, section.from, builder.beside, beside));
                        await saveListOrder(list, orderWith(order, `s-${id}`, after));
                        if (embedded) {
                            try { sessionStorage.setItem(EMBED_PENDING, JSON.stringify({ ...embedded, item: `s-${id}` })); } catch { /* added; its panel takes the link */ }
                        }
                        handle.close();
                        if (added) added(section);
                        else reloadWithToast(`${section.label.replace(/ · \d+ left$/, '')} added ✓`);
                    } catch (error) {
                        handle.allowDismiss(true);
                        // Said in the window, where they are looking; a toast would sit behind it.
                        picker.say(error.message || 'It could not be added. Try again.');
                    }
                },
            });
            picker.focus();

            return handle;
        };

        /**
         * Add / remove for a repeated block (FAQs, cards, list rows). The order of
         * item ids is the stored value; the server rebuilds the list from it.
         */
        /*
         * A section that is itself a list (a gallery or a row of columns that is the whole section, which the Kit
         * allows) is two things: an item of the page's sections and a list of its own. Its item was found with
         * closest(), which is the section itself, so its own list's controls were drawn for it as if it were one of
         * its photos, and Move up, Move down and Hide never showed: The Photographer's case-study galleries could not
         * be moved (7 Nov 2026). It gets both: its list's controls, and its own as a section.
         */
        const appendListControls = (element) => {
            const both = element.matches?.('[data-edit-list]') && element.dataset?.editItem !== undefined
                && Boolean(element.parentElement?.dataset?.editList);
            listControlsFor(element, both ? 'list' : null);
            if (both) listControlsFor(element, 'item');
        };

        const listControlsFor = (element, as = null) => {
            /*
             * The list itself chosen is the list, not a card of the list around it: a team grid's own panel took its
             * section for one of its people and offered "Delete this person" for the section (7 Dec 2026).
             */
            const isTheList = as === null && element.matches?.('[data-edit-list]') && element.dataset?.editItem === undefined;
            const item = as === 'list' || isTheList ? null : as === 'item' ? element : element.closest?.('[data-edit-item]');
            // Either an item was clicked, or the list itself was.
            const list = as === 'item' ? element.parentElement : element.matches?.('[data-edit-list]')
                ? element
                : item?.parentElement?.dataset?.editList ? item.parentElement : element.closest?.('[data-edit-list]');
            if (!list?.dataset?.editList) return;

            const currentOrder = () =>
                [...list.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem);

            const saveOrder = async (ids, message) => {
                try {
                    await saveListOrder(list, ids);
                    await settle(message, list.dataset.editList, JSON.stringify(ids), true);

                    return true;
                } catch (error) {
                    notify(error.message);
                    listRefusal = error;

                    return false;
                }
            };

            const sections = list.dataset.editListKind === 'sections';
            // A card's page opened from its card is the record, not the page's arrangement: its
            // sections are moved, copied and hidden on the whole page, where the rest can be seen.
            if (sections && detailMode) return;
            const heading = document.createElement('div');
            heading.className = 'le-section-heading';
            // A chosen section is already named on the line above ("Section 1 of 17 · Our story"), so its
            // actions say what they act on rather than repeating the name.
            heading.textContent = (sections && item ? 'This section' : null)
                || list.dataset.editListLabel
                || (sections ? 'Page sections' : 'Items');
            // The page's sections panel is already titled "Page sections".
            if (sections && !item) heading.classList.add('le-repeats-title');

            const row = document.createElement('div');
            row.className = 'le-row';

            // How many the design holds, when the site says (data-edit-list-max/min). A
            // grid drawn for four stages with a fifth added breaks its rows; saying so
            // beats letting it.
            const count = currentOrder().length;
            const most = parseInt(list.dataset.editListMax ?? '', 10);
            /*
             * The last one can go too, where its section's panel can add one back (+ Add a button; owner, 13 Nov 2026:
             * "can't delete the second button"): what the design drew is kept, so nothing is lost. A list outside a
             * section keeps one, as there would be nowhere to add it back from.
             */
            const comesBack = !sections && Boolean(list.closest('[data-edit-section]'));
            const least = Number.isFinite(parseInt(list.dataset.editListMin ?? '', 10)) ? Math.max(0, parseInt(list.dataset.editListMin, 10)) : (comesBack ? 0 : 1);
            const full = Number.isFinite(most) && most > 0 && count >= most;
            const lowest = count <= least;

            /*
             * The page this card opens, when it opens one of the site's pages: a
             * product card, a journal card, a project card. `shared` when another
             * card in the list opens the same page, which is what a copied card
             * does until it has a page of its own. Not offered inside a card's
             * page that is itself being edited from a card (detail mode): one
             * window over the list is enough.
             */
            const builder = window.liveEditPages;
            const opens = !sections && item && builder?.pages?.length && !detailMode ? cardOpens(item, builder) : null;
            const shared = Boolean(opens) && [...list.children].some((other) => other !== item && other.dataset.editItem
                && [...other.querySelectorAll('a[href]')].some((a) => pageOfLink(a, builder.pages, pageBase(builder, window.location.href))?.id === opens[1].id));

            // With an item chosen, "Duplicate" below does exactly this (a copy right after it),
            // so offering both asked a novice to choose between two names for one thing.
            if (!sections && !list.hasAttribute('data-kit-container-blocks')) {
                const add = document.createElement('button');
                add.type = 'button';
                add.className = 'le-chip-btn';
                // named as every other list's add is ("+ Add item" stood beside "+ Add another" elsewhere)
                add.textContent = list.tagName === 'SELECT' ? '+ Add a choice' : photosOnly(list) ? '+ Add a photo' : itemNoun(list) ? `+ Add ${anOrA(itemNoun(list))} ${itemNoun(list)}` : '+ Add another';
                add.disabled = full && !list.hasAttribute('data-kit-posts');
                // named, and its action kept on it, so Ask AI (chat.js) runs exactly what a press runs
                add.dataset.act = 'add';
                add.leRun = () => {
                    // a list of blog posts adds a new post, never a copy of one (newPostForm)
                    if (list.hasAttribute('data-kit-posts') && window.liveEditPages?.posts) return newPostForm() ? 'form' : false;
                    const ids = currentOrder();
                    const at = item ? ids.indexOf(item.dataset.editItem) : ids.length - 1;
                    // named for the item it copies, as Duplicate's copy is (copyId): drawn from a place in the list, it
                    // became a copy of another item once the one before it was deleted, and lost its words on reload
                    const made = ids.length ? copyId(ids[at]) : 'n' + Date.now().toString(36);
                    ids.splice(at + 1, 0, made);
                    if (list.tagName !== 'SELECT') {
                        // a new one starts empty, ready to type (Duplicate is the copy): never another item's words
                        const source = ids.length > 1 ? [...list.children].find((child) => child.dataset.editItem === ids[at]) : null;
                        return (async () => {
                            if (source && !photosOnly(list)) {
                                const { copyOfItem } = await import('./content.js');
                                try { await blankTheAddedItem(copyOfItem(source, made), source, list); } catch (error) { notify(error.message); return false; }
                            }
                            const added = await saveOrder(ids, 'Added \u2713');
                            const fresh = added && [...document.querySelectorAll('[data-edit-list]')].find((one) => one.dataset.editList === list.dataset.editList)
                                ?.querySelector(`:scope > [data-edit-item="${CSS.escape(made)}"]`);
                            if (fresh && source && !photosOnly(list)) {
                                fresh.scrollIntoView({ block: 'center', behavior: 'smooth' });
                                editItemWords(fresh, { fresh: 'empty' });
                            }

                            return added;
                        })();
                    }

                    /*
                     * A dropdown's new choice opens with its words chosen, to be typed over, as Google Forms' Add
                     * option does: a copy of the last choice closed the panel and left "Something else" twice.
                     */
                    return saveOrder(ids, 'Added \u2713').then((added) => {
                        const key = list.dataset.editList;
                        const option = added && [...document.querySelectorAll('[data-edit-list]')].find((one) => one.dataset.editList === key)
                            ?.querySelector(`[data-edit-item="${CSS.escape(made)}"]`);
                        if (option) {
                            editText(option);
                            const box = drawerFields.querySelector('textarea, input[type="text"]');
                            box?.focus();
                            box?.select?.();
                        }

                        return added;
                    });
                };
                add.addEventListener('click', add.leRun);
                row.append(add);
            }

            // A section from the design's library, below this one, or at the end of the page.
            if (sections && canAddSections()) {
                const addSection = document.createElement('button');
                addSection.type = 'button';
                addSection.className = 'le-chip-btn';
                addSection.textContent = item ? '+ Add a section below' : '+ Add a section';
                // A window with room to see a section at its real size before
                // adding it, rather than a list squeezed into the panel.
                addSection.addEventListener('click', () => openSectionPicker({ list, after: item?.dataset.editItem ?? null }));
                row.append(addSection);
                // A form, named where it is looked for rather than inside the section library (owner, 7 Nov 2026).
                const forms = formsGroup();
                if (forms) {
                    const addForm = document.createElement('button');
                    addForm.type = 'button';
                    addForm.className = 'le-chip-btn';
                    addForm.textContent = item ? '+ Add a form below' : '+ Add a form';
                    addForm.addEventListener('click', () => openSectionPicker({ list, after: item?.dataset.editItem ?? null, only: forms }));
                    row.append(addForm);
                }
            }

            if (item) {
                const ids = currentOrder();
                const index = ids.indexOf(item.dataset.editItem);
                /*
                 * Moved where the button says (owner, 8 Nov 2026: "the move should be contextual to how each section or
                 * container works"): each direction is the card drawn that way, and the card takes its place (moves.js).
                 * In a grid of three reviews: left and right on its row, up and down in its column.
                 */
                const items = [...list.children].filter((child) => child.dataset.editItem);
                const rects = items.map((child) => child.getBoundingClientRect());
                const places = placesToMove(rects, items.indexOf(item));
                for (const [direction, label] of MOVE_LABELS) {
                    const to = places[direction];
                    if (to === undefined) continue;
                    const target = items[to].dataset.editItem;
                    const move = document.createElement('button');
                    move.type = 'button';
                    move.className = 'le-chip-btn';
                    move.textContent = label;
                    move.dataset.act = 'move';
                    move.dataset.to = target;
                    // the way it is drawn (up, left, right, down), for Ask AI's "move it left" (chatAct)
                    move.dataset.direction = direction;
                    move.leRun = () => {
                        const order = currentOrder();

                        return saveOrder(movedOrder(order, order.indexOf(item.dataset.editItem), order.indexOf(target)), sections ? 'Section moved \u2713' : 'Moved \u2713');
                    };
                    move.addEventListener('click', move.leRun);
                    row.append(move);
                }

                const canDuplicate = list.hasAttribute('data-kit-container-blocks') ? false : (!sections || item.dataset.editSectionDuplicate === 'true');
                if (canDuplicate) {
                    const duplicate = document.createElement('button');
                    duplicate.type = 'button';
                    duplicate.className = 'le-chip-btn';
                    // Duplicate copies; + Add beside it starts one empty (owner, 15 Dec 2026: "Duplicate copies, Add
                    // starts empty"; it had been one button, a copy, since the first-time owner walk of 7 Nov 2026)
                    duplicate.textContent = sections ? 'Duplicate section' : 'Duplicate';
                    duplicate.disabled = !sections && full && !list.hasAttribute('data-kit-posts');
                    duplicate.dataset.act = 'duplicate';
                    duplicate.addEventListener('click', duplicate.leRun = async () => {
                        const reordered = currentOrder();
                        const at = reordered.indexOf(item.dataset.editItem);
                        const id = copyId(item.dataset.editItem, sections);
                        duplicate.disabled = true;
                        // A card that opens a blog post of its own adds a new post, from a form of its own in the
                        // panel: never a copy of this post (newPostForm).
                        if (list.hasAttribute('data-kit-posts') && builder?.posts) {
                            duplicate.disabled = false;
                            const topic = item.querySelector('.tag, [data-field="tag"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

                            return newPostForm({ topic }) ? 'form' : false;
                        }
                        try {
                            // The copy's words first, so it is never drawn without them.
                            await storeTheCopysContent(item, id);
                        } catch (error) {
                            notify(error.message);
                            duplicate.disabled = false;

                            return;
                        }
                        reordered.splice(at + 1, 0, id);
                        const savedCopy = await saveOrder(reordered, sections ? 'Section duplicated \u2713' : 'Added \u2713');
                        // The new one, open with all its words, ready to type its own.
                        const added = !sections && list.querySelector(`:scope > [data-edit-item="${CSS.escape(id)}"]`);
                        if (added) {
                            added.scrollIntoView({ block: 'center', behavior: 'smooth' });
                            editItemWords(added, { fresh: true });
                        }

                        return savedCopy;
                    });
                    row.append(duplicate);
                }

                // A section the owner added can go again; the design's own are hidden instead.
                const addedId = sections ? item.dataset.editItem.replace(/^s-/, '') : '';
                if (sections && builder && addedId in (builder.added ?? {})) {
                    const remove = document.createElement('button');
                    remove.type = 'button';
                    remove.className = 'le-btn-danger';
                    remove.textContent = 'Remove this section';
                    remove.dataset.act = 'remove';
                    remove.addEventListener('click', remove.leRun = async () => {
                        // what happened is returned for Ask AI, which reports it: 'held' (a teammate has the page's
                        // layout), 'kept' (the owner pressed Keep it), or whether the save went through
                        if (!arrangementIsFree()) return 'held';
                        if (!await askTo({ title: 'Remove this section?', subtitle: 'What you wrote in it goes too. Undo brings it back.', yes: 'Remove section', no: 'Keep it' })) return 'kept';
                        try {
                            await saveSetting(builder.structureKey, addedWith(builder.added, addedId, null, builder.beside));

                            return await saveOrder(currentOrder().filter((id) => id !== item.dataset.editItem), 'Section removed ✓');
                        } catch (error) {
                            notify(error.message);

                            return false;
                        }
                    });
                    row.append(remove);
                } else if (sections) {
                    /*
                     * The design's own sections can be deleted too (owner, 7 Nov 2026: "there is no way to delete a
                     * section"). Every site builder people know offers Delete on any section (Wix, Squarespace,
                     * Shopify). Deleting takes it out of the page's arrangement, as deleting
                     * an item takes it out of its list, and "+ Add a section" offers the design's sections again later
                     * (Undo covers it only while it is unpublished). A page keeps at least one section.
                     */
                    const remove = document.createElement('button');
                    remove.type = 'button';
                    remove.className = 'le-btn-danger';
                    remove.textContent = 'Delete this section';
                    remove.disabled = lowest;
                    remove.dataset.act = 'remove';
                    remove.addEventListener('click', remove.leRun = async () => {
                        if (!arrangementIsFree()) return 'held';
                        if (!await askTo({ title: 'Delete this section?', subtitle: 'Undo brings it back, and you can add it again from + Section.', yes: 'Delete section', no: 'Keep it' })) return 'kept';

                        return saveOrder(currentOrder().filter((id) => id !== item.dataset.editItem), 'Section deleted ✓');
                    });
                    row.append(remove);
                }

                if (!sections) {
                    const remove = document.createElement('button');
                    remove.type = 'button';
                    remove.className = 'le-btn-danger';
                    remove.textContent = `Delete this ${itemNoun(list) ?? 'card'}`;
                    remove.disabled = lowest;
                    const deleteCard = async (message) => {
                        // a product's card in a list a collection's ticks draw: the product is unticked there too, or
                        // the page would draw it again (content.js applyOrder keeps ticked products the order omits)
                        const ticks = list.getAttribute('data-kit-ticked');
                        const gone = item.querySelector('[data-kit-product]')?.getAttribute('data-kit-product') ?? item.getAttribute('data-kit-product');
                        if (ticks && gone) {
                            // only this product leaves: the collection's ticks, or the products this list shows
                            const collection = (window.liveEditPages?.categories ?? []).find((one) => one.productsKey === ticks);
                            const had = Array.isArray(collection?.has) ? collection.has : [...list.querySelectorAll('[data-kit-product]')].map((one) => one.getAttribute('data-kit-product'));
                            const left = [...new Set(had)].filter((id) => id && id !== gone);
                            await saveSetting(ticks, JSON.stringify(left), 'products on this page');
                            if (Array.isArray(collection?.has)) collection.has.splice(0, collection.has.length, ...left);
                        }

                        return saveOrder(currentOrder().filter((id) => id !== item.dataset.editItem), message);
                    };
                    remove.dataset.act = 'remove';
                    remove.addEventListener('click', remove.leRun = async () => {
                        // A card that opens a page of its own offers that page too; a page other
                        // cards still open is theirs as well, so it is never offered.
                        if (opens && !shared) {
                            void deleteCardAndMaybeItsPage({ item, page: opens[1], builder, deleteCard });

                            return;
                        }
                        if (!await askTo({ title: `Delete this ${itemNoun(list) ?? 'card'}?`, subtitle: count === 1 ? `Undo brings it back, and + Add ${anOrA(itemNoun(list) ?? 'card')} ${itemNoun(list) ?? 'card'} in its section's panel adds one again.` : 'Undo brings it back.', yes: 'Delete', no: 'Keep it' })) return 'kept';

                        return deleteCard('Deleted \u2713');
                    });
                    row.append(remove);
                }
            }
            /*
             * At the top, under "Item 2 of 16", rather than after everything else.
             * Duplicating a product, moving it or deleting it is what somebody who
             * clicked a card most often came to do, and at the bottom of a long
             * panel it was below the fold, where it read as missing.
             */
            const block = document.createElement('div');
            block.className = 'le-item-actions';
            block.append(heading, row);
            /*
             * The space between them, from any one of them (owner, 7 Dec 2026: "make sure live edit plug-in can edit
             * them 100%"): a press lands on a card, never on the gap, so the list's own spacing is offered where its
             * cards are, as "The whole card" is in its Style. Only a list whose design spaces its cards ("gap").
             */
            if (!sections && item && list.dataset.style && stylePropsFor(list, declaredStyleProps(list.dataset.styleProps, window.liveEditStyleProps)).includes('gap')) {
                const spacing = el('button', 'le-chip-btn', `Space between the ${(list.dataset.editListLabel || 'cards').toLowerCase()}`);
                spacing.type = 'button';
                spacing.dataset.act = 'list-spacing';
                spacing.addEventListener('click', () => editStyle(list));
                row.append(spacing);
            }
            /*
             * The page's sections panel: every section on the page, in order, each
             * opening its own panel (move, duplicate, hide, add one below it). The
             * page's fields are not listed here, the way "Inside this" lists them
             * for a section: on a whole page that is dozens of headings and links.
             */
            if (sections && !item) {
                const order = document.createElement('div');
                order.className = 'le-section-rows';
                shownSections(list).forEach((section, index) => {
                    const open = document.createElement('button');
                    open.type = 'button';
                    open.className = 'le-chip-btn';
                    open.textContent = `${index + 1}. ${sectionName(section)}`;
                    open.title = 'Move, duplicate, delete or add a section below this one';
                    open.addEventListener('click', () => {
                        section.scrollIntoView({ block: 'start', behavior: 'smooth' });
                        switchToNode(section);
                    });
                    order.append(open);
                });
                if (order.childElementCount) {
                    const named = document.createElement('div');
                    named.className = 'le-section-heading';
                    named.textContent = 'On this page';
                    block.append(named, order);
                }
            }
            if (!sections && (full || (item && lowest)) && !list.hasAttribute('data-kit-posts')) {
                const why = document.createElement('p');
                why.className = 'le-hint';
                why.textContent = full
                    ? `This design holds ${most}. Replace one, or delete one to add another.`
                    : 'Keep at least one, so there is something to add another from.';
                block.append(why);
            }
            /*
             * A section's lists emptied to the last (its buttons all deleted): + Add a button brings back the design's
             * own first one, with the words it had (owner, 13 Nov 2026: "can't delete the second button").
             */
            if (sections && item) {
                const emptied = [...item.querySelectorAll('[data-edit-list]')].filter((inner) => inner.dataset.editListKind !== 'sections'
                    && inner.closest('[data-edit-section]') === item
                    && !inner.querySelector(':scope > [data-edit-item]')
                    && ((inner.dataset.editListDesigned ?? '').trim() || (inner.hasAttribute('data-kit-posts') && window.liveEditPages?.posts)));
                for (const inner of emptied) {
                    const noun = itemNoun(inner) ?? 'item';
                    const addBack = document.createElement('button');
                    addBack.type = 'button';
                    addBack.className = 'le-chip-btn le-add-back';
                    addBack.textContent = `+ Add ${anOrA(noun)} ${noun}`;
                    addBack.dataset.act = 'add-back';
                    addBack.addEventListener('click', addBack.leRun = async () => {
                        // every post deleted: a new one, written from a clean slate (newPostForm), never a sample back
                        if (inner.hasAttribute('data-kit-posts') && window.liveEditPages?.posts) return newPostForm() ? 'form' : false;
                        const first = inner.dataset.editListDesigned.trim().split(/\s+/)[0];
                        addBack.disabled = true;
                        try {
                            await saveListOrder(inner, [first]);
                            await settle('Added \u2713', inner.dataset.editList, JSON.stringify([first]), true);

                            return true;
                        } catch (error) {
                            notify(error.message);
                            addBack.disabled = false;

                            return false;
                        }
                    });
                    block.append(addBack);
                }
            }
            // The card's category when its words do not show it (choice.js): chosen from the filter's own options.
            // or a part's own settings when the card is one (a group of extras: how customers choose from it), said as the part says
            const partHint = item?.getAttribute('data-kit-part-hint') || undefined;
            let choicePicker = !sections && item ? renderChoice({ item, list, save: saveSetting, notify, hint: partHint }) : null;
            if (choicePicker && item.hasAttribute('data-kit-part-title')) {
                const heading = document.createElement('div');
                heading.className = 'le-section-heading';
                heading.textContent = item.getAttribute('data-kit-part-title');
                block.append(heading);
            }
            /*
             * A widget dragged into a container's column as a block (a countdown, tabs, a slider; owner, 29 Dec 2026: "to be
             * added into a container via drag and drop"): pressing it opens the block's panel, so the widget's own settings
             * (how the slider moves, what the clock does at zero) sit here, under its name, as they do on its own section.
             */
            const widget = !choicePicker && !sections && item?.parentElement?.hasAttribute('data-kit-container-blocks')
                ? [...item.querySelectorAll('[data-edit-choices][data-edit-choice]')].find((part) => part.closest('[data-edit-item]') === item) ?? null : null;
            if (widget) {
                choicePicker = renderChoice({ item: widget, list: widget, save: saveSetting, notify, hint: widget.getAttribute('data-kit-part-hint') || 'Visitors see the result on your website.' });
                if (choicePicker) {
                    const heading = document.createElement('div');
                    heading.className = 'le-section-heading';
                    heading.textContent = widget.getAttribute('data-kit-part-title') || item.getAttribute('data-label') || 'Settings';
                    block.append(heading);
                }
            }
            if (choicePicker) block.append(choicePicker);
            /*
             * A list drawn from the owner's own API (connected-list.js; owner, 14 Nov 2026: pricing "can be gotten from
             * the api url"): Get these from a link, or where a connected one comes from. Its rows come from the link,
             * so adding, moving and deleting them here would change nothing a visitor sees: those buttons go.
             */
            if (!sections && window.liveEditLists) {
                let connected = null;
                connected = renderConnectedList({
                    list,
                    label: list.dataset.editListLabel || 'This list',
                    notify,
                    askTo,
                    settle: (message) => settle(message, null, null, true),
                    // its own Save is the panel's only one while its steps are open (one obvious way)
                    // and the card's own words step aside until the steps close: one thing at a time
                    onForm: (open) => {
                        ui.drawerFoot.classList.toggle('le-hidden', open);
                        [...drawerFields.children].forEach((child) => {
                            if (!(connected && child.contains(connected)) && !child.classList.contains('le-connected') && !child.querySelector('.le-connected')) child.classList.toggle('le-hidden', open);
                        });
                    },
                });
                if (connected) {
                    if (connectionOf(list.dataset.editList)) {
                        row.replaceChildren();
                        block.querySelectorAll(':scope > .le-hint').forEach((hint) => hint.remove());
                    }
                    block.append(connected);
                }
            }
            /*
             * A section's data source (owner, 30 Nov 2026: "the moat is to make sure i can select a section and select
             * the data source"; "then you map it to the structure of the component"): the section's own panel offers Get
             * these from a link for each list of cards it holds, the same steps a card's panel has (the link, then each
             * part of a card matched to a field of the reply), so an owner who selects the section never has to find a
             * card first. Not a menu, a form, a table, a chart or a tab row: those are not records a link can fill.
             */
            if (sections && item && window.liveEditLists) {
                const ofTheSection = [...item.querySelectorAll('[data-edit-list]')].filter((inner) => inner.dataset.editListKind !== 'sections'
                    && !inner.dataset.editListPair
                    && !inner.closest('nav, header, footer, form, table, select, [data-chart], [data-kit-table], [data-search]')
                    && [...inner.children].filter((child) => child.dataset.editItem && child.querySelector('[data-edit^="setting:"]')).length >= 1);
                for (const inner of ofTheSection) {
                    let source = null;
                    source = renderConnectedList({
                        list: inner,
                        label: inner.dataset.editListLabel || 'This list',
                        notify,
                        askTo,
                        settle: (message) => settle(message, null, null, true),
                        onForm: (open) => {
                            ui.drawerFoot.classList.toggle('le-hidden', open);
                            [...drawerFields.children].forEach((child) => {
                                if (!(source && child.contains(source)) && !child.classList.contains('le-connected') && !child.querySelector('.le-connected')) child.classList.toggle('le-hidden', open);
                            });
                        },
                    });
                    if (source) block.append(source);
                }
            }
            /*
             * The card's own page. A product card, a journal card or a project
             * card opens a detail page; the panel opens that page over the list,
             * as itself, to be edited in place (editLinkedPage). A card copied
             * from another still opens the original's page, so before anything
             * on it is edited it is given a page of its own: a full copy of the
             * one it shared, which only it opens.
             */
            if (opens) {
                const [link, page] = opens;
                const editableLink = addressesOfTheCardsPage(item, link, page, builder)[0] ?? null;
                // The copy, not the card it was copied from: only an id the editor minted. A card's name says
                // nothing: design cards are often named apart from their page ("Unwanted hair" opens "Laser
                // hair removal"), two design cards can open one page, and owners rename cards.
                const isCopy = /^n[0-9a-z]+(?:_[A-Za-z0-9-]+)?$/.test(item.dataset.editItem);
                const separate = Boolean(shared && isCopy && editableLink && builder.pagesKey);
                const own = document.createElement('div');
                own.className = 'le-row';
                const editDetails = document.createElement('button');
                editDetails.type = 'button';
                // One main button per panel, and it is Save: this one opens a page, so it is outlined.
                editDetails.className = 'le-btn-outline';
                editDetails.textContent = separate ? 'Give it its own page' : 'Edit all details';
                editDetails.title = separate
                    ? `A copy of ${page.title} that only this card opens, edited here`
                    : `Opens ${page.title} here, to edit by clicking it`;
                editDetails.addEventListener('click', () => editLinkedPage({ page, link, item, builder, separate }));
                own.append(editDetails);
                if (!shared) {
                    const visit = document.createElement('button');
                    visit.type = 'button';
                    visit.className = 'le-chip-btn';
                    visit.textContent = 'Open the whole page →';
                    visit.title = `Opens ${page.title} in the editor`;
                    visit.addEventListener('click', () => { window.location.href = `${builder.editorBase}${page.id}`; });
                    own.append(visit);
                }
                const said = document.createElement('p');
                said.className = 'le-hint';
                said.textContent = separate
                    ? `This copy still opens ${page.title}. Give it its own page first: a copy of that page, with everything on it, that you can change without changing ${page.title}.`
                    : shared
                        ? `This card's link opens the “${page.title}” page, as another card's does: a change made there shows on both.`
                        : `This card opens ${page.title}. Edit all details shows that page here: click anything on it to change it.`;
                block.append(own, said);
            }
            const context = item ? drawerFields.querySelector('.le-item-context') : null;
            /*
             * Something inside a section was opened (its heading, a price): the section's own tools are folded into one
             * line at the end, "This section: Section 1 of 9 · ...", opened on a press. They took half a phone's panel
             * for a one-line edit (first-time owner walk, 7 Nov 2026). The section opened itself keeps them open.
             */
            if (sections && item && element !== item && as === null) {
                const fold = document.createElement('details');
                fold.className = 'le-fold';
                const summary = document.createElement('summary');
                summary.textContent = `This section${context ? `: ${context.textContent.replace(/^Section\s+/, '')}` : ''}`;
                fold.append(summary);
                context?.remove();
                heading.remove();
                fold.append(block);
                drawerFields.append(fold);

                return;
            }
            if (context) context.after(block);
            else if (item) drawerFields.prepend(block);
            else drawerFields.append(block);
        };

        /**
         * Run an element's own click with editing suspended for that moment.
         * A "Menu" toggle opens a panel; while every click edits, whatever it
         * reveals can never be reached. This lets the control do its job.
         */
        let passingThrough = false;
        const passThroughClick = (element) => {
            passingThrough = true;
            element.click();
            window.setTimeout(() => {
                passingThrough = false;
            }, 0);
        };

        /** Editing swallows the click, so offer the trip explicitly. */
        const appendVisitLink = (element) => {
            // A control that reveals something gets a way to run itself, so the
            // editor can reach what it opens.
            const control = interactiveTarget(element);
            // the page builder's own controls (Container style, Column layout, + Add a block) are not the page's: never
            // "Press “Style this container”" in the panel they open (page builder audit, 5 Dec 2026)
            if (control && !control.matches?.('.kit-layout__settings, .kit-layout__column-add, [class^="kit-layout__settings"]')) {
                const row = document.createElement('div');
                row.className = 'le-row';
                const open = document.createElement('button');
                open.type = 'button';
                open.className = 'le-chip-btn';
                const said = nameOfControl(control);
                open.textContent = said === '' ? 'Run this control' : `Press “${said}”`;
                open.title = 'Runs the control so you can edit what it reveals';
                open.addEventListener('click', () => {
                    closeDrawer(true);
                    // After this click has finished travelling, not inside it. Sites close an open
                    // menu on any click outside it, and this click, still bubbling to the document
                    // from the editor's own button, is one: the menu opened and shut in the same
                    // instant, so nothing a dropdown holds could ever be reached to edit.
                    window.setTimeout(() => passThroughClick(control), 0);
                });
                row.append(open);
                drawerFields.append(row);
            }

            const anchor = element.closest?.('a[href]');
            const href = anchor?.getAttribute('href');
            if (!href || href === '#' || href.startsWith('javascript:')) return;

            const row = document.createElement('div');
            row.className = 'le-row';
            const visit = document.createElement('button');
            visit.type = 'button';
            visit.className = 'le-chip-btn';
            visit.textContent = 'Open this link \u2192';
            visit.addEventListener('click', () => {
                // A host that keeps the visitor's address in the href and its own beside it
                // (data-editor-href) means the page in the editor, not the live one.
                // From a card's page in its window, the whole editor goes, not just the window.
                (detailMode ? window.top : window).location.href = anchor.dataset.editorHref || anchor.href;
            });
            row.append(visit);
            drawerFields.append(row);
        };

        /**
         * The rest of what this element offers, whatever brought us here.
         *
         * An element does not have ONE kind. A button is words and a
         * destination; a social icon is a drawing and a destination; a card is
         * a background, a style, and a row in a list. The drawer used to
         * decide what to show by running down a priority list — image, else
         * text, else drawing, else link, else style — and each branch then
         * built its own ending by hand. Seven endings, no two alike.
         *
         * Everything reported while this was being driven on a real template
         * came out of that one decision: a link that opened as a style box and
         * so had no address field, a group that opened with nothing in it at
         * all, a button whose link or whose words went missing depending on
         * which attribute won the race.
         *
         * So the priority list now chooses only ONE thing — which aspect the
         * panel is titled after and which a save writes — and every panel ends
         * here, where each remaining aspect is offered if the element has it.
         * Adding an aspect later means adding it once.
         */
        /*
         * One order for every panel: what was clicked first, ready to type into; then the card or
         * section it belongs to, with that item's actions; then style, folded. The item's actions led
         * the panel, so the words somebody clicked sat below five buttons, and on a phone the link
         * field was off screen. Delete goes last in its group, quiet, away from Duplicate.
         */
        const organisePanel = () => {
            const context = drawerFields.querySelector(':scope > .le-item-context');
            const actions = drawerFields.querySelector(':scope > .le-item-actions');
            if (!context || !actions) return;
            const group = document.createElement('section');
            group.className = 'le-group';
            group.setAttribute('aria-label', context.textContent);
            group.append(context, actions);
            const remove = [...actions.querySelectorAll('.le-btn-danger')];
            if (remove.length) {
                const end = document.createElement('div');
                end.className = 'le-row le-row-end';
                remove.forEach((button) => { button.classList.add('le-btn-quiet-danger'); end.append(button); });
                actions.append(end);
            }
            const fieldsEnd = drawerFields.querySelector(':scope > .le-style-group, :scope > .le-contents');
            drawerFields.insertBefore(group, fieldsEnd);
        };

        const finishPanel = (element, { styleKey = null, styleOn = element, linkElement = element } = {}) => {
            lastOpened = element;

            // The edit key belongs to a field, but customers think in whole
            // cards. Name the repeated item above the fields so they know
            // which product, project or section this drawer belongs to.
            const item = element.closest?.('[data-edit-item]');
            /*
             * A section of the page is a section, even when it is a table the owner added: that section's own
             * element carries data-kit-table, so it was taken for a cell and offered only its style ("Hide this
             * section"), never Move or Delete (owner, 8 Nov 2026: "it's the section holding table"; "that is not
             * having delete section"). A cell, row or column inside it is still the table's.
             */
            const aSection = element.dataset?.editItem !== undefined && element.parentElement?.dataset?.editListKind === 'sections';
            const inTable = !aSection && Boolean(element.closest?.('[data-kit-table]'));
            if (item && !inTable) {
                const list = item.parentElement;
                const items = list ? [...list.children].filter((child) => child.hasAttribute('data-edit-item')) : [item];
                const index = Math.max(0, items.indexOf(item)) + 1;
                const noun = list?.dataset.editListKind === 'sections' ? null : itemNoun(list);
                const kind = list?.dataset.editListKind === 'sections' ? 'Section' : noun ? `${noun[0].toUpperCase()}${noun.slice(1)}` : 'Card';
                // Its heading as the page reads it now, before the design's own label for it.
                const name = item.dataset.editItemLabel
                    || item.querySelector('h1, h2, h3, h4, h5, h6')?.textContent
                    || item.dataset.editSectionLabel
                    || item.getAttribute('aria-label');
                const context = document.createElement('div');
                context.className = 'le-section-heading le-item-context';
                const named = String(name ?? '').replace(/\s+/g, ' ').trim();
                // never "Photo 1 of 6 · 1 of 6"
                const said = named && !/^\d+ of \d+$/.test(named) ? ` · ${named.slice(0, 40)}` : '';
                context.textContent = `${kind} ${index} of ${items.length}${said}`;
                drawerFields.prepend(context);
            }

            if (linkElement?.dataset.editHref !== undefined) {
                appendLinkFields(linkElement);
            }

            appendVisitLink(element);

            const key = styleKey ?? styleOn.dataset.styleEdit ?? styleOn.dataset.style;
            const props = declaredStyleProps(styleOn.dataset.styleProps, window.liveEditStyleProps);

            if (key && props.length) {
                addStyleFields(key, props, styleOn);
            }

            appendHeardNotSeen(element);
            // A page's sections list is the whole page: its sections are listed instead (appendListControls).
            if (element.dataset?.editListKind !== 'sections') appendContents(element);
            if (inTable) appendTableControls(element);
            else appendListControls(element);
            organisePanel();
            setTrail(element.dataset.styleEdit ? (element.closest('[data-style]') ?? element.parentElement) : element);
            showTab('Edit');
            openDrawer();
        };

        /**
         * What to call one thing in that list.
         *
         * The words on the page beat any label we could invent — a client
         * looks for "Book a lesson", not for "Link". A social icon has no
         * words at all, though, and four rows reading "Link" are no more
         * useful than the empty panel they replaced, so the page is asked what
         * it calls the thing: the name it gives a screen reader, then the
         * brand in its own icon class.
         */
        /*
         * Words a screen reader says for this (", home" on a logo link), which the page keeps hidden while
         * editing: offered here, named for what they are, each opening its own field.
         */
        const appendHeardNotSeen = (element) => {
            if (heardNotSeen(element)) return;
            /*
             * Where they are kept: inside what was opened, and also beside it in two places an owner would look.
             * The link or button it sits in (a logo's ", home" beside its name: pressing the name opened the name,
             * and the link around it is no step in the trail); and, for a list, the hidden heading beside it in its
             * section (a portfolio's "Selected work" over a list of the same name: the trail keeps one of two
             * steps named alike, the list, so the section's panel was never reached). The Photographer, 7 Nov 2026.
             */
            const around = element.parentElement?.closest?.('a[href], button');
            // Not a page's list of sections: everything beside it is the header and footer, whose logo's
            // ", home" showed as two stray chips over the page's sections (first-time owner walk, 7 Nov 2026).
            const beside = element.matches?.('[data-edit-list]') && element.dataset.editListKind !== 'sections' && element.parentElement
                ? [...element.parentElement.children].filter((child) => child !== element) : [];
            // the page's own skip link, in the panel of anything in its header (it sits outside every part)
            const skips = element.closest?.('header, [role="banner"]') ? [...document.querySelectorAll('.skip-link[data-edit]')] : [];
            const spoken = [...new Set([element, around, ...beside, ...skips].filter(Boolean).flatMap((scope) => [scope, ...scope.querySelectorAll('[data-edit]')]))]
                .filter((node) => node !== element && node.matches?.('[data-edit]') && heardNotSeen(node) && node.textContent.trim() !== '');
            if (!spoken.length) return;
            const heading = document.createElement('div');
            heading.className = 'le-section-heading';
            heading.textContent = 'Read aloud by screen readers';
            const row = document.createElement('div');
            row.className = 'le-row';
            spoken.slice(0, 6).forEach((node) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'le-chip-btn';
                button.textContent = `“${node.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)}”`;
                button.setAttribute('aria-label', `Change what screen readers say: ${node.textContent.trim()}`);
                button.addEventListener('click', () => switchToNode(node));
                row.append(button);
            });
            drawerFields.append(heading, row);
        };

        const nameInside = (node) => {
            const words = [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.textContent).join(' ').replace(/\s+/g, ' ').trim()
                || [...node.querySelectorAll('*')].filter((child) => !child.children.length).map((child) => child.textContent).join(' ').replace(/\s+/g, ' ').trim()
                || String(node.textContent ?? '').replace(/\s+/g, ' ').trim();

            if (words) {
                return words.length > 60 ? `${words.slice(0, 58).replace(/\s+\S*$/, '')}…` : words;
            }

            const spoken = (node.getAttribute('aria-label') ?? node.getAttribute('title') ?? '').trim();

            if (spoken) {
                return spoken.slice(0, 28);
            }

            // "elementor-social-icon-facebook" / "fab fa-instagram" — the last
            // word of an icon class is the only name these ever carry.
            const brand = node.className.toString()
                .match(/(?:social-icon-|fa-|bi-|icon-)([a-z][a-z0-9-]{2,})/i)?.[1]
                ?? [...node.querySelectorAll('[class]')]
                    .map((child) => child.className.toString().match(/(?:social-icon-|fa-|bi-|icon-)([a-z][a-z0-9-]{2,})/i)?.[1])
                    .find(Boolean);

            if (brand) {
                return brand.charAt(0).toUpperCase() + brand.slice(1);
            }

            return labelForNode(node);
        };

        /**
         * What a container holds, so naming it is never a dead end.
         *
         * Clicking a section or a group opens it as a styleable box, and
         * plenty of them have nothing of their own to offer: the panel said
         * "Group", then "Nothing on this element can be restyled", and beneath
         * that a button to delete it. Everything a client actually wanted was
         * inside, one or two elements down, with no way to get there but
         * guessing where to click on the page.
         *
         * So the drawer lists them. Only the outermost editable things — the
         * ones a client would recognise — and each jumps to its own panel. It
         * adds nothing to the page and no affordance the design lacked; it
         * names what the scanner already found.
         */
        const appendContents = (element) => {
            const selector = '[data-edit], [data-edit-img], [data-edit-bg], [data-edit-href], [data-edit-icon], [data-edit-svg]';
            const inside = [...element.querySelectorAll(selector)]
                // Outermost only. A heading inside a card inside a group would
                // otherwise be offered three times over.
                .filter((node) => node.parentElement?.closest(selector) === null
                    || !element.contains(node.parentElement.closest(selector)))
                // Something a visitor cannot see is not something a client is
                // looking for: a theme's screen-reader labels and its closed
                // menus would otherwise crowd out the real content.
                .filter((node) => node !== element && node.getBoundingClientRect().width > 0);

            // A collection can be empty after its last row is removed, so it
            // has no page area to click. Keep its manager reachable from the
            // containing section. The source template remains in the page
            // file and is used when the owner adds the first row again.
            const lists = [...element.querySelectorAll('[data-edit-list]')]
                .filter((list) => !list.parentElement?.closest('[data-edit-list]')
                    && (mayEditLocked === true || !list.closest('[data-live-lock], [data-live-edit-lock]')));

            if (lists.length > 0) {
                const heading = document.createElement('div');
                heading.className = 'le-section-heading le-contents';
                heading.textContent = 'Repeated content';
                drawerFields.append(heading);

                const row = document.createElement('div');
                row.className = 'le-row';
                lists.slice(0, 24).forEach((list) => {
                    const count = [...list.children].filter((child) => child.hasAttribute('data-edit-item')).length;
                    const name = list.dataset.editListLabel
                        || list.getAttribute('aria-label')
                        || (list.dataset.editListKind === 'sections'
                            ? 'Page sections'
                            : list.closest('nav')
                                ? 'Navigation items'
                                : list.closest('footer') ? 'Footer items' : 'List items');
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'le-chip-btn';
                    button.textContent = `Manage ${name} (${count})`;
                    button.addEventListener('click', () => switchToNode(list));
                    row.append(button);
                });
                drawerFields.append(row);
            }

            if (inside.length === 0) {
                return;
            }

            // Every part is listed: a cut ("the first 24 of 26") hid the last
            // ones, and the owner could not reach them from here.
            const shown = inside;

            const heading = document.createElement('div');
            heading.className = 'le-section-heading';
            heading.textContent = inside.length > shown.length
                ? `Inside this: the first ${shown.length} of ${inside.length}`
                : 'Inside this';
            drawerFields.append(heading);

            // one a line, the whole name, 8px apart (owner, 8 Nov 2026: "all list items are properly spaced")
            const row = document.createElement('div');
            row.className = 'le-inside-list';

            shown.forEach((node) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'le-inside-item';
                button.textContent = nameInside(node);
                button.title = String(node.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
                button.addEventListener('click', () => switchToNode(node));
                row.append(button);
            });

            drawerFields.append(row);
        };

        /* ---------------------------------------------------------- charts and tables (data-panel.js) */

        // A list's order, drawn on the page the way the server will draw it (content.js).
        const applyOrderHere = async (list, ids) => {
            const { applyOrder } = await import('./content.js');
            applyOrder(document, { [list.dataset.editList]: JSON.stringify(ids) });
        };
        const dataDeps = () => ({
            ask: askTo,
            save: saveSetting,
            saveOrder: saveListOrder,
            refresh: (message) => settle(message, null, null, true),
            notify,
            applyOrder: applyOrderHere,
            renderChoice,
        });

        /** The options of a dropdown the owner can change: those marked with words of their own. */
        const choicesOfDropdown = (dropdown) => [...dropdown.querySelectorAll('option[data-edit]')];

        /**
         * A dropdown: its choices, each opening in the panel as words (editText), with a way back
         * to the rest. Only their words: which choices a form offers belongs to the form builder.
         */
        /*
         * A product's photos (a gallery whose slides are a list): every photo in the order shoppers see them, each
         * opening its own panel to replace, move or remove it, and + Add a photo. Owner, 2 Nov 2026, on a product with
         * three photos: "i see no where to add more or remove any ... if a novice can't know how to add more images or
         * remove from it then the info is useless". Pressing a thumbnail, or a photo of the gallery, leads here.
         */
        const galleryOf = (node) => {
            // Never a page's sections: they are a list too, so every photo in every section read as one photo of a
            // gallery of the page, offering "← All the photos" (first-time owner walk, 7 Nov 2026).
            const list = node?.closest?.('[data-edit-list]:not([data-edit-list-kind="sections"])');
            return list && [...list.children].some((item) => item.dataset.editItem && item.querySelector('img[data-edit-img]')) ? list : null;
        };
        // a list of photos and nothing else to read (a gallery), not cards that hold a photo among their words (rooms)
        const photosOnly = (list) => Boolean(galleryOf(list)) && [...list.children].filter((item) => item.dataset?.editItem)
            .every((item) => ![...item.querySelectorAll('[data-edit^="setting:"], [data-kit-record-edit]')].some((node) => !node.matches('img, picture, source') && (node.textContent ?? '').trim()));
        const editGallery = (list) => {
            current = { kind: 'gallery' };
            lastOpened = list;
            drawerTitle.textContent = list.dataset.editListLabel || 'Photos';
            drawerDelete.classList.add('le-hidden');
            const hint = document.createElement('p');
            hint.className = 'le-hint';
            hint.textContent = 'In the order shoppers see them. Press a photo to replace it, move it or remove it. A photo you add starts as a copy of the last one: press it to put yours in.';
            const grid = document.createElement('div');
            grid.className = 'le-gallery-photos';
            const photos = [...list.children].filter((item) => item.dataset.editItem)
                .map((item) => item.querySelector('img[data-edit-img]')).filter(Boolean);
            photos.forEach((photo, i) => {
                const open = document.createElement('button');
                open.type = 'button';
                open.className = 'le-gallery-photo';
                open.setAttribute('aria-label', `Photo ${i + 1} of ${photos.length}`);
                const shown = document.createElement('img');
                shown.src = photo.currentSrc || photo.getAttribute('src') || '';
                shown.alt = '';
                open.append(shown);
                open.addEventListener('click', () => editGalleryPhoto(photo, list));
                grid.append(open);
            });
            drawerFields.replaceChildren(hint, grid);
            appendListControls(list);
            setTrail(list);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
        };
        /** One photo of a gallery: its own panel (replace, move, remove), with the way back to all of them. */
        const editGalleryPhoto = (photo, list) => {
            editImage(photo);
            const back = document.createElement('button');
            back.type = 'button';
            back.className = 'le-chip-btn';
            back.textContent = '← All the photos';
            back.addEventListener('click', () => editGallery(list));
            drawerFields.prepend(back);
        };

        const editChoices = (dropdown) => {
            current = { kind: 'choices' };
            lastOpened = dropdown;
            const label = dropdown.closest('label')?.cloneNode(true);
            label?.querySelectorAll('select, input, textarea').forEach((inner) => inner.remove());
            drawerTitle.textContent = `Choices${label?.textContent.trim() ? `: ${label.textContent.replace(/\s+/g, ' ').trim()}` : ''}`;
            drawerDelete.classList.add('le-hidden');
            const hint = document.createElement('p');
            hint.className = 'le-hint';
            hint.textContent = 'The choices in this dropdown. Pick one to change its words.';
            const list = document.createElement('div');
            list.className = 'le-choices';
            choicesOfDropdown(dropdown).forEach((option) => {
                const open = document.createElement('button');
                open.type = 'button';
                open.className = 'le-chip-btn';
                open.dataset.choice = option.dataset.edit;
                open.textContent = option.textContent.replace(/\s+/g, ' ').trim() || '(no words)';
                open.addEventListener('click', () => {
                    editText(option);
                    const back = document.createElement('button');
                    back.type = 'button';
                    back.className = 'le-chip-btn';
                    back.textContent = '← All the choices';
                    back.addEventListener('click', () => editChoices(dropdown));
                    drawerFields.append(back);
                });
                list.append(open);
            });
            drawerFields.replaceChildren(hint, list);
            // A dropdown whose choices are a list: choices are added here, and each choice's own panel
            // moves, copies or removes it (appendListControls, as for any list's items).
            if (dropdown.dataset.editList) {
                hint.textContent = 'The choices in this dropdown. Pick one to change, move or remove it, or add another.';
                appendListControls(dropdown);
            }
            setTrail(dropdown);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
        };

        /** A chart's bar, point, slice or stage: its kind's fields and rules. */
        const editChartRow = (row) => {
            const chart = chartOf(row);
            current = { kind: 'chart' };
            lastOpened = row;
            drawerTitle.textContent = CHART_KINDS[chartKindOf(chart)]?.one ?? 'Item';
            drawerDelete.classList.add('le-hidden');
            drawerFields.replaceChildren(renderChartRow({ row, ...dataDeps() }));
            const back = document.createElement('button');
            back.type = 'button';
            back.className = 'le-chip-btn';
            back.textContent = '← The whole chart';
            back.addEventListener('click', () => editChart(chart));
            drawerFields.append(back);
            setTrail(chart);
            showTab('Edit');
            // Each field saves as it is changed (data-panel.js): no Save button to press.
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
        };

        /*
         * A card's words, all in one panel (first-time owner walk, 7 Nov 2026: a review's quote, name and car were each
         * their own panel with their own Save, about nine presses for one review). Each with its name, the page following
         * as it is typed, one Save changes; its move and delete below. Opened on a card just added, ready to type in.
         */
        /*
         * The card a word belongs to, when it belongs to one (owner, 8 Nov 2026: "If I click on card I should be able to
         * change its contents from the drawer"): an item of a list of cards on the page, not a section, a menu, a
         * gallery, a table, a chart or a form. Null otherwise, and the word opens on its own as before.
         */
        const cardOf = (node) => {
            const item = node?.closest?.('[data-edit-item]');
            const list = item?.parentElement;
            if (!item || !list?.dataset?.editList || list.dataset.editListKind === 'sections') return null;
            if (item.closest('nav, header, footer, form, table, select, [data-chart], [data-kit-table], [data-search]')) return null;
            if (galleryOf(item) && !item.querySelector('[data-edit^="setting:"]:not(img)')) return null;

            return item;
        };

        const editItemWords = (item, { fresh = false, focusOn = null } = {}) => {
            const list = item.parentElement;
            const words = [...item.querySelectorAll('[data-edit^="setting:"]')]
                .filter((node) => {
                    const outer = node.parentElement?.closest('[data-edit^="setting:"]');
                    // a part inside other words is a box of its own when those words have their own box (below)
                    return !outer || !item.contains(outer) || ownTextOf(outer).trim() !== '';
                })
                // words holding another part ("19 years <span>Sample</span>") are in too, by their own words, when they
                // have any: left out, a press on them opened the card on its first box (Maren Salon's team, 5 Dec 2026)
                .filter((node) => node.getBoundingClientRect().width > 0 && !heardNotSeen(node)
                    && (!node.querySelector('[data-edit]') || ownTextOf(node).trim() !== ''));
            // a card of one word is that word's own panel, as before
            if (!words.length || (focusOn && words.length < 2)) return false;
            current = { kind: 'item-words' };
            lastOpened = item;
            const noun = itemNoun(list);
            drawerTitle.textContent = noun ? `${noun[0].toUpperCase()}${noun.slice(1)}` : 'Card';
            drawerDelete.classList.add('le-hidden');
            drawerFields.replaceChildren();
            const hint = document.createElement('p');
            hint.className = 'le-hint';
            hint.textContent = fresh === 'empty'
                ? `Your new ${noun || 'item'} starts empty. Type its words and add its photo, then Save changes.`
                : fresh
                ? `Your new ${noun || 'item'} is a copy of the one before it. Type its own words, then Save changes.`
                : 'Type its words, then Save changes.';
            drawerFields.append(hint);
            const linkedParts = words.filter((node) => fromTheLink(node));
            if (linkedParts.length) {
                hint.textContent = `Parts marked "From your link" show what ${fromTheLink(linkedParts[0]).from} says, on your website and here when you publish: change them there. Type the rest, then Save changes.`;
            }
            const fields = words.map((node) => {
                const linked = fromTheLink(node);
                if (linked) {
                    // shown, never typed over: the published page fills it from the link (fromTheLink)
                    const row = document.createElement('div');
                    row.className = 'le-field le-from-link';
                    row.dataset.fromLink = linked.field;
                    const name = document.createElement('span');
                    name.textContent = node.dataset.editLabel ?? describeElement(node);
                    const said = document.createElement('p');
                    said.className = 'le-hint';
                    said.textContent = `From your link: ${linked.field}`;
                    row.append(name, said);
                    drawerFields.append(row);

                    return null;
                }
                const key = parseEditKey(node.dataset.edit).key;
                const was = shownWords(node, displayedValue({ editValue: node.dataset.editValue, ownText: ownTextOf(node), fullText: node.textContent }));
                const link = node.closest?.('a[href]') ?? null;
                const builder = window.liveEditPages ?? {};
                // the page a link leads to follows the words that name it, never the link's other words: a piece's
                // "27 cm across" under its name renamed its page to /products/27-cm-across/ (editor walk, Hearthwell,
                // 6 Dec 2026). The words matching the page's title name it; else the first words in the link.
                const pageOfThisLink = link ? pageOfLink(link, builder.pages ?? [], pageBase(builder, document.baseURI)) : null;
                // and never a page the design opens from several cards: each offer's "Request this offer" leads to
                // the one booking form (Aurelia, 7 Dec 2026), so retyping it renamed Contact & reservations
                const sameLinks = pageOfThisLink ? [...item.querySelectorAll('a[href]')].filter((a) => pageOfLink(a, builder.pages ?? [], pageBase(builder, document.baseURI))?.id === pageOfThisLink.id) : [];
                const linkedPage = pageOfThisLink && namesItsPage(node, link, words, pageOfThisLink, sameLinks)
                    && !pageSharedByCards(item, pageOfThisLink, builder.pages ?? [], pageBase(builder, document.baseURI)) ? pageOfThisLink : null;
                const previousRename = linkedPage
                    ? Object.entries(builder.pageSlugs ?? {}).find(([, change]) => change.to === linkedPage.id)
                    : null;
                const originalPageId = previousRename?.[0] ?? linkedPage?.id ?? null;
                let currentPageId = linkedPage?.id ?? null;
                const availablePages = (builder.taken ?? []).filter((address) => address !== linkedPage?.id && address !== originalPageId);
                const isCopy = /^n[0-9a-z]+(?:_[A-Za-z0-9-]+)?$/.test(item.dataset.editItem ?? '');
                const isSharedCopy = Boolean(isCopy && linkedPage && !linkedPage.made);
                const linkAddress = (candidate) => {
                    try {
                        return new URL(candidate.getAttribute('href') ?? '', document.baseURI).href;
                    } catch {
                        return candidate.getAttribute('href') ?? '';
                    }
                };
                const linkPeers = link?.dataset?.editHref
                    ? [...item.querySelectorAll('a[data-edit-href]')]
                        .filter((peer) => peer === link
                            || (link.dataset.linkPage && peer.dataset.linkPage === link.dataset.linkPage)
                            || linkAddress(peer) === linkAddress(link))
                        .map((peer) => ({ element: peer, key: peer.dataset.editHref, root: peer.dataset.editHrefRoot, openedHref: peer.getAttribute('href') ?? '' }))
                    : [];
                const hrefWithSlug = (href, slug) => {
                    const splitAt = [href.indexOf('?'), href.indexOf('#')].filter((index) => index >= 0).sort((a, b) => a - b)[0] ?? href.length;
                    const path = href.slice(0, splitAt);
                    const suffix = href.slice(splitAt);
                    if (!path || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) {
                        if (!/^https?:\/\//i.test(path)) return href;
                        try {
                            if (new URL(path).origin !== window.location.origin) return href;
                        } catch {
                            return href;
                        }
                    }
                    const pathname = /^https?:\/\//i.test(path) ? new URL(path).pathname : path;
                    const barePath = pathname.replace(/\/+$/, '');
                    const slash = barePath.lastIndexOf('/');
                    if (!slug || /\.[a-z0-9]{1,8}$/i.test(barePath)) return href;
                    const nextPath = `${barePath.slice(0, slash + 1)}${slug}${pathname.endsWith('/') ? '/' : ''}`;

                    return /^https?:\/\//i.test(path) ? `${new URL(path).origin}${nextPath}${suffix}` : `${nextPath}${suffix}`;
                };
                const wrap = document.createElement('label');
                wrap.className = 'le-field';
                // Named by what the design calls it (data-field "car": Car), never "Text" twice.
                wrap.append(node.dataset.editLabel ?? (node.hasAttribute('data-sample-note') ? 'Sample note' : nameForWords(describeElement(node), was, node)));
                const box = document.createElement('textarea');
                box.className = 'le-input le-textarea le-item-word';
                box.rows = was.length > 60 ? 3 : 1;
                box.value = was;
                // The page follows as it is typed, where the words are all the element holds.
                box.addEventListener('input', () => {
                    if (!node.children.length) node.textContent = box.value;
                    const renamedPage = !isSharedCopy && originalPageId && builder.pageSlugsKey && linkedPage && !linkedPage.made
                        ? renamedPageAddress(originalPageId, box.value, availablePages) ?? { from: originalPageId, to: originalPageId }
                        : null;
                    if (renamedPage) {
                        renamedPage.title = box.value.trim();
                        fields.find((field) => field.node === node).pageSlugChange = renamedPage;
                        linkPeers.forEach((peer) => peer.element.setAttribute('href', hrefWithSlug(peer.openedHref, renamedPage.to.split('/').pop())));
                        builder.pages = (builder.pages ?? []).map((page) => page.id === currentPageId || page.id === renamedPage.from || page.id === previousRename?.[1]?.to
                            ? { ...page, id: renamedPage.to, title: renamedPage.title, href: `${builder.editorBase ?? ''}${renamedPage.to}` }
                            : page);
                        currentPageId = renamedPage.to;
                        if (!(builder.taken ?? []).includes(renamedPage.to)) builder.taken = [...(builder.taken ?? []), renamedPage.to];
                    }
                    // unsaved: a redraw of the panel must not throw it away, and closing asks first
                    if (current) current.dirty = true;
                });
                wrap.append(box);
                drawerFields.append(wrap);

                // a page the owner made (their own post) is named by its card too: its heading and tab title follow,
                // at the address it has (owner, 12 Dec 2026: a post retitled on its card kept its old heading)
                const madePage = linkedPage?.made && !isSharedCopy ? linkedPage : null;

                return { node, key, was, box, linkPeers, builder, madePage };
            }).filter(Boolean);
            /*
             * The card's date, picked once (owner, 6 Dec 2026, "let's go" to one picker for a date written in four places):
             * a school calendar's card says one day as "7", "Sep", "Mon" and "Mon 7 Sep 2026". Picking a day writes it into
             * each of those boxes in the style it has (support.js withAnotherDate); the page follows, and Save changes
             * saves it like any other words. Not offered for a span ("19 Oct to 23 Oct"): its boxes stay the way to change it.
             */
            /*
             * Discard puts the page back: the card shows its words as they are typed (and a picked date), and nothing
             * undid that, so a discarded card kept showing the discarded words until a reload (6 Dec 2026). Each part's
             * words as they were when the panel opened.
             */
            const before = new Map(fields.map((field) => [field.node, field.node.textContent]));
            const when = item.querySelector('time[datetime]');
            const whenBefore = when?.getAttribute('datetime') ?? null;
            const restoreBefore = current.restore;
            current.restore = () => {
                before.forEach((words, node) => { if (node.isConnected && !node.children.length && node.textContent !== words) node.textContent = words; });
                if (when?.isConnected && whenBefore !== null) when.setAttribute('datetime', whenBefore);
                restoreBefore?.();
            };
            // its parts' words apart ("<span>19</span><span>Oct</span><span>to 23 Oct</span>" is not "19Octto 23 Oct")
            const whenWords = [...(when?.querySelectorAll('*') ?? [])].filter((node) => !node.children.length).map((node) => node.textContent).join(' ').replace(/\s+/g, ' ').trim() || (when?.textContent ?? '').trim();
            // the day its words say, as publishing reads it (the machine date is the template's until a publish)
            const firstDay = when ? dateShownIn(whenWords, when.getAttribute('datetime')) : null;
            if (when && firstDay && fields.some((field) => when.contains(field.node)) && !/(?:\bto\b|[–—]|\d\s*-\s*\d)/i.test(whenWords)) {
                const wrap = document.createElement('label');
                wrap.className = 'le-field le-item-date';
                wrap.append('Date');
                const pick = document.createElement('input');
                pick.type = 'date';
                pick.className = 'le-input';
                pick.value = firstDay;
                let shown = firstDay;
                pick.addEventListener('change', () => {
                    if (!/^\d{4}-\d{2}-\d{2}$/.test(pick.value) || pick.value === shown) return;
                    for (const field of fields) {
                        const next = withAnotherDate(field.box.value, shown, pick.value, { alone: when.contains(field.node) });
                        if (next !== field.box.value) {
                            field.box.value = next;
                            field.box.dispatchEvent(new Event('input', { bubbles: true }));
                        }
                    }
                    when.setAttribute('datetime', pick.value);
                    shown = pick.value;
                });
                wrap.append(pick, el('p', 'le-hint', 'Pick the day: its day, month and weekday change everywhere this card says them. Then Save changes.'));
                hint.after(wrap);
            }
            // Its photos, each replaced from here.
            const photos = [...item.querySelectorAll('img[data-edit-img]')].filter((img) => img.getBoundingClientRect().width > 0 && !fromTheLink(img));
            photos.forEach((img, i) => {
                const row = document.createElement('div');
                row.className = 'le-item-photo';
                const thumb = document.createElement('img');
                thumb.src = img.currentSrc || img.src;
                thumb.alt = '';
                const swap = document.createElement('button');
                swap.type = 'button';
                swap.className = 'le-chip-btn';
                swap.textContent = photos.length > 1 ? `Replace photo ${i + 1}` : 'Replace the photo';
                swap.addEventListener('click', () => switchToNode(img));
                row.append(thumb, swap);
                drawerFields.append(row);
            });
            // One Save, the panel's own at its foot (editor audit A11): it writes every word typed here.
            current.saveWords = async () => {
                const changed = fields.filter((field) => field.box.value !== field.was);
                for (const field of changed) {
                    await saveSetting(field.key, field.box.value);
                    for (const peer of field.linkPeers) {
                        if (!peer.key || !peer.element.isConnected) continue;
                        const href = peer.element.getAttribute('href') ?? '';
                        const savedHref = addressFromTheRoot(href, peer.root, pageBase(window.liveEditPages, document.baseURI));
                        await saveSetting(peer.key, savedHref);
                        peer.openedHref = href;
                    }
                    if (field.pageSlugChange && field.builder.pageSlugsKey) {
                        const changes = { ...(field.builder.pageSlugs ?? {}) };
                        if (field.pageSlugChange.to === field.pageSlugChange.from) {
                            delete changes[field.pageSlugChange.from];
                        } else {
                            changes[field.pageSlugChange.from] = { to: field.pageSlugChange.to, title: field.pageSlugChange.title };
                        }
                        await saveSetting(field.builder.pageSlugsKey, JSON.stringify(changes));
                        field.builder.pageSlugs = changes;
                    }
                    const named = field.box.value.trim();
                    if (field.madePage && named && field.builder.pagesKey && Array.isArray(field.builder.made)
                        && field.builder.made.some((page) => page.id === field.madePage.id && page.title !== named)) {
                        const made = field.builder.made.map((page) => page.id === field.madePage.id ? { ...page, title: named } : page);
                        await saveSetting(field.builder.pagesKey, JSON.stringify(made), `the name of ${named}`);
                        field.builder.made = made;
                        field.builder.pages = (field.builder.pages ?? []).map((page) => page.id === field.madePage.id ? { ...page, title: named } : page);
                    }
                    field.was = field.box.value;
                }

                return changed.length > 0;
            };
            // Style in one place: the word pressed (and where it goes, for a link), or the whole card.
            const styleFold = document.createElement('details');
            styleFold.className = 'le-fold le-item-style';
            const styleSummary = document.createElement('summary');
            styleSummary.textContent = 'Style';
            const styleRows = el('div', 'le-inside-list');
            const pressedWords = fields.find((field) => field.node === focusOn)?.node ?? null;
            if (pressedWords) {
                const link = pressedWords.closest('a[href]');
                const one = el('button', 'le-inside-item', link && item.contains(link) ? `“${shownWords(pressedWords, pressedWords.textContent).slice(0, 40)}”: style and where it goes` : `“${shownWords(pressedWords, pressedWords.textContent).slice(0, 40)}”`);
                one.type = 'button';
                one.addEventListener('click', () => { if (link && item.contains(link)) editLink(link); else { editText(pressedWords); offerTheFormBuilder(pressedWords); } });
                styleRows.append(one);
            }
            const whole = el('button', 'le-inside-item', `The whole ${noun || 'card'}: colour and spacing`);
            whole.type = 'button';
            whole.addEventListener('click', () => editStyle(item));
            styleRows.append(whole);
            styleFold.append(styleSummary, styleRows);
            drawerFields.append(styleFold);
            const own = [...drawerFields.children];
            listControlsFor(item, 'item');
            // Its words first, its move and delete after them.
            drawerFields.append(...[...drawerFields.children].filter((child) => !own.includes(child)));
            // Get these from a link, or where a connected list comes from: first, under the hint, where the owner
            // looks (owner, 30 Nov 2026: "i haven't seen it at all" when it sat under every word of the card)

            setTrail(item);
            showTab('Edit');
            openDrawer();
            // The box pressed takes the focus at once, and again once the drawer has settled its own, so typing at
            // any speed goes where the owner pressed.
            const first = fields.find((field) => field.node === focusOn) ?? fields[0];
            const focusIt = () => { first.box.focus(); if (fresh) first.box.select(); };
            focusIt();
            requestAnimationFrame(focusIt);
            setTimeout(focusIt, 120);

            return true;
        };

        /** What one thing in a list is called, from the list's own one-word name ("Reviews": "review"), or null. */
        // what a list's cards are each called (part-name.js, shared with Ask AI)

        /** A chart: its settings and its figures as a grid (the bar, point or slice pressed, ready to type in). */
        const editChart = (chart, focusRow = null) => {
            current = { kind: 'chart' };
            lastOpened = chart;
            drawerTitle.textContent = chart.querySelector('.kit-data__title, h2, h3')?.textContent.trim() || 'Chart';
            drawerDelete.classList.add('le-hidden');
            drawerFields.replaceChildren(renderChartPanel({ chart, ...dataDeps(), focusRow }));
            const section = chart.closest('[data-edit-item]');
            if (section) {
                const open = document.createElement('button');
                open.type = 'button';
                open.className = 'le-chip-btn';
                open.textContent = 'Move or delete this section';
                open.addEventListener('click', () => editStyle(section));
                drawerFields.append(open);
            }
            setTrail(chart);
            showTab('Edit');
            // Each field saves as it is changed (data-panel.js): no Save button to press.
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
            drawer.classList.add('is-grid');
            ui.root.classList.add('le-grid-open');
        };

        /** A table whose columns and rows are lists: edited as a grid. Null for any other table. */
        const gridTableOf = (node) => {
            if (node.closest?.('[data-chart-table]')) return null;
            const info = kitTableOf(node);

            return info?.head?.dataset?.editList && info.rowsList?.dataset?.editList ? info : null;
        };

        /** A table: the whole of it as a grid, opened on the cell that was pressed. */
        const editTable = (cell) => {
            const info = gridTableOf(cell);
            if (!info) return;
            current = { kind: 'table' };
            lastOpened = cell;
            drawerTitle.textContent = info.block.querySelector('.kit-data__title, h2, h3')?.textContent.trim() || 'Table';
            drawerDelete.classList.add('le-hidden');
            drawerFields.replaceChildren(renderTablePanel({ element: cell, ...dataDeps() }));
            /*
             * A table whose cells are links (The Speaker's keynote names, each opening its page; owner, 14 Nov 2026:
             * "Grid keeps the links"): the grid changes their words, and each one's address is changed here, with the
             * link panel every other link opens.
             */
            const links = [...info.table.querySelectorAll('tbody a[data-edit-href]')].filter((a) => a.closest('[data-edit-item]'));
            if (links.length) {
                const where = document.createElement('div');
                where.className = 'le-table-links';
                const heading = document.createElement('div');
                heading.className = 'le-section-heading';
                heading.textContent = 'Where each name goes';
                where.append(heading);
                for (const a of links) {
                    const row = document.createElement('div');
                    row.className = 'le-row le-table-link';
                    const name = document.createElement('span');
                    name.className = 'le-table-link-name';
                    name.textContent = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
                    const change = document.createElement('button');
                    change.type = 'button';
                    change.className = 'le-chip-btn';
                    change.textContent = 'Change link';
                    change.setAttribute('aria-label', `Change where ${name.textContent} goes`);
                    change.addEventListener('click', () => { lastOpened = a; editText(a, a, { asWords: true }); });
                    row.append(name, change);
                    where.append(row);
                }
                drawerFields.append(where);
            }
            const section = info.block.closest('[data-edit-item]');
            if (section) {
                const open = document.createElement('button');
                open.type = 'button';
                open.className = 'le-chip-btn';
                open.textContent = 'Move or delete this section';
                open.addEventListener('click', () => editStyle(section));
                drawerFields.append(open);
            }
            setTrail(info.block);
            showTab('Edit');
            // The grid has its own Save changes.
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
            // a table reads as a spreadsheet: wide, its names whole (editor audit B3)
            drawer.classList.add('is-grid');
            ui.root.classList.add('le-grid-open');
        };

        /** A picture saved by its address (a video's cover the host already stored as the site's own), or emptied. */
        const saveImageAddress = async (target, url, alt = '') => {
            const form = new FormData();
            form.append('target', target);
            if (url) form.append('url', url);
            else form.append('remove', '1');
            form.append('alt', alt);
            await request('/live-edit/image', { method: 'POST', body: form });
        };

        /** A YouTube or Vimeo link read by the host: the video's own page, its title and its cover stored as the site's own. */
        const lookUpVideo = async (link) => {
            const response = await request(`/live-edit/video?url=${encodeURIComponent(link)}`, { method: 'GET' });
            const data = await response.json();
            if (!data?.video?.link) throw new Error('That video could not be read. Check the link and try again.');

            return data.video;
        };

        /** A section's own Move or delete, under a video's or a map's panel, as a chart's has. */
        const sectionButtonFor = (element) => {
            const section = element.closest('[data-edit-item]');
            if (!section) return null;
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'le-chip-btn';
            open.textContent = 'Move or delete this section';
            open.addEventListener('click', () => editStyle(section));

            return open;
        };

        /** A video (embeds.js): Video link and Caption (optional), saved with the panel's own Save. */
        const editVideo = (figure) => {
            current = { kind: 'video' };
            lastOpened = figure;
            drawerTitle.textContent = 'Video';
            drawerDelete.classList.add('le-hidden');
            const panel = renderVideoPanel({
                figure,
                lookUp: lookUpVideo,
                save: (found, caption) => saveVideo(figure, found, caption, { saveSetting, saveImage: saveImageAddress }),
                done: (message) => { closeDrawer(true); void settle(message, null, null, true); },
            });
            drawerFields.replaceChildren(panel);
            const section = sectionButtonFor(figure);
            if (section) drawerFields.append(section);
            setTrail(figure);
            showTab('Edit');
            // the panel has its own Save
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
        };

        /** A map (embeds.js): Address and Button words, saved with the panel's own Save. */
        const editMap = (map) => {
            current = { kind: 'map' };
            lastOpened = map;
            drawerTitle.textContent = 'Map';
            drawerDelete.classList.add('le-hidden');
            const panel = renderMapPanel({
                map,
                save: async (chosen) => {
                    await saveMap(map, chosen, { saveSetting });
                    const markerProps = {};
                    if (chosen.markerColor && /^#[0-9a-f]{6}$/i.test(chosen.markerColor)) markerProps.pinColor = chosen.markerColor;
                    const buttonProps = {};
                    const sectionProps = {};
                    for (const [prop, value] of Object.entries({
                        background: chosen.directionsColor,
                        textColor: chosen.directionsTextColor,
                        radius: chosen.directionsRadius,
                        paddingX: chosen.directionsPaddingX,
                        paddingY: chosen.directionsPaddingY,
                        fontSize: chosen.directionsFontSize,
                    })) {
                        if (value === null || value === undefined || value === '') continue;
                        if (['background', 'textColor'].includes(prop) && !/^#[0-9a-f]{6}$/i.test(value)) continue;
                        buttonProps[prop] = value;
                    }
                    for (const [prop, value] of Object.entries({
                        paddingY: chosen.sectionPaddingY,
                        paddingX: chosen.sectionPaddingX,
                        marginY: chosen.sectionMarginY,
                        marginX: chosen.sectionMarginX,
                    })) {
                        if (value !== null && value !== undefined && value !== '') sectionProps[prop] = value;
                    }
                    const saveStyle = async (styleKey, styleProps) => {
                        if (!Object.keys(styleProps).length) return;
                        if (!styleKey) throw new Error('This map style cannot be changed here.');
                        const completeProps = { ...(window.liveEditStyles?.[styleKey] || {}), ...styleProps };
                        // Persist the button's settings together. The style endpoint replaces a style's
                        // prop set, so retain its other existing styles and send all controls together.
                        await request('/live-edit/style', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ key: styleKey, props: completeProps }),
                        });
                        window.liveEditStyles = { ...(window.liveEditStyles || {}), [styleKey]: completeProps };
                        const element = [...document.querySelectorAll('[data-style]')].find((node) => node.dataset.style === styleKey);
                        // A shown Google map has no editable SVG pin in the page; the saved pin colour
                        // is applied when its preview is shown again.
                        if (!element) return;
                        for (const [prop, value] of Object.entries(styleProps)) {
                            const cssProperty = {
                                pinColor: 'fill', background: 'background-color', textColor: 'color', radius: 'border-radius',
                                paddingX: 'padding-left', paddingY: 'padding-top', fontSize: 'font-size',
                                marginX: 'margin-left', marginY: 'margin-top',
                            }[prop];
                            const styledValue = ['radius', 'paddingX', 'paddingY', 'fontSize'].includes(prop) ? `${value}px` : value;
                            element.style.setProperty(cssProperty, ['marginX', 'marginY'].includes(prop) ? `${value}px` : styledValue, 'important');
                            if (prop === 'paddingX') element.style.setProperty('padding-right', styledValue, 'important');
                            if (prop === 'paddingY') element.style.setProperty('padding-bottom', styledValue, 'important');
                            if (prop === 'marginX') element.style.setProperty('margin-right', `${value}px`, 'important');
                            if (prop === 'marginY') element.style.setProperty('margin-bottom', `${value}px`, 'important');
                        }
                    };
                    await saveStyle(chosen.markerStyleKey, markerProps);
                    await saveStyle(chosen.directionsStyleKey, buttonProps);
                    await saveStyle(chosen.sectionStyleKey, sectionProps);
                },
                done: (message) => { closeDrawer(true); void settle(message, null, null, true); },
            });
            drawerFields.replaceChildren(panel);
            const section = sectionButtonFor(map);
            if (section) drawerFields.append(section);
            setTrail(map);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
        };

        /*
         * A shop's flash sale, as a whole (sale.js; owner, 8 Nov 2026: "sales card must be editable at once, not each
         * being editable one by one"; "just like we can edit tables, cards"; on the countdown, "it should open so that
         * it can be edited"). Every product the shop lists, read from its own page (drafts included), in the same grid
         * as a table: a tick for those on sale, its price, its sale price and % off, and one Starts and one Ends for
         * the whole sale. Opened from a word of a product's sale line, a card's sale, a countdown, the editor's "On
         * sale" label on a card, or the Shop tab, with the product pressed highlighted. Saved once, as the same words
         * the shop already reads on each product page, and taken back together by one Undo.
         */
        const SALE_BITS = '[data-kit-sale], [data-pick-sale], [data-card-sale], [data-card-was], [data-card-off], [data-sale-off], [data-kit-sale-now], [data-countdown-box], [data-cd], [data-cd-until]';
        const saleLineEditable = (line) => String(line?.querySelector?.('[data-kit-sale-price]')?.dataset?.edit ?? '').startsWith('setting:');
        /** A part of the page that shows a sale the owner sets as a whole, or null. */
        const saleBitOf = (node) => {
            let bit = node?.closest?.(SALE_BITS);
            // A product card marked data-sale-off (not on sale, LIVE-EDIT-STRUCTURE "Flash sales") is a card, not a
            // sale bit: its words open the card. Only a sale part inside it (its price, its "% off") opens the sale.
            while (bit && bit.matches('[data-sale-off]') && (bit.matches('[data-kit-product]') || bit.querySelector('[data-kit-product]'))) {
                bit = bit.parentElement?.closest?.(SALE_BITS) ?? null;
            }
            if (bit) return bit;
            const computed = computedOf(node);

            if (!computed) return null;
            const kind = computedKind(computed);
            if (kind === 'countdown') return computed;
            // A worked-out price is a sale's only on a product (its card or its page's buy box): Car Wash Auto before
            // 1.13.2 marked its service prices, copied from the price list, as `price`, and they opened the flash sale.
            return kind === 'price' && computed.closest('[data-kit-product]:not(button):not(a), [data-kit-sale]') ? computed : null;
        };
        const isCountdown = (node) => Boolean(node?.closest?.('[data-countdown-box], [data-cd], [data-cd-until]') || computedKind(computedOf(node)) === 'countdown');
        /** The product a card (or a product page's buy box) shows, by its shop id. */
        const productIdOf = (node) => node?.closest?.('[data-kit-product]:not(button):not(a)')?.dataset?.kitProduct ?? null;
        const pathOf = (href) => {
            try {
                return new URL(href, window.location.href).pathname.replace(/index\.html$/, '').replace(/\/+$/, '');
            } catch {
                return '';
            }
        };
        /*
         * Kept for this tab for ten minutes: reading every product page is a page load each (half a minute on a shop of
         * twenty products), and their sale words change only through the grid, which writes what it saved in here. The
         * page open now is always read as it is.
         */
        const SALE_KEPT = `live-edit:sale-products:${api?.site ?? window.location.host}`;
        const keptSale = () => {
            try {
                const kept = JSON.parse(sessionStorage.getItem(SALE_KEPT) ?? 'null');

                return kept && Date.now() - kept.at < 600000 && Array.isArray(kept.products) ? kept.products : null;
            } catch {
                return null;
            }
        };
        const keepSale = (products) => {
            try {
                if (products) sessionStorage.setItem(SALE_KEPT, JSON.stringify({ at: Date.now(), products: products.map(keptProduct) }));
                else sessionStorage.removeItem(SALE_KEPT);
            } catch { /* read again next time */ }
        };
        /*
         * Every product the shop lists, at once, in its order: [{ id, name, href, path, here, read }], where read is the
         * product's sale line, undefined while its page is still being read, or null when it has none (a gift card).
         * Known at once: the page open now and what was kept; the rest arrive one by one and are told to `saleHeard`.
         */
        let saleSlots = null;
        let saleDone = null;
        let stockAsked = null;
        const saleHeard = new Set();
        const startSaleReading = () => {
            if (saleSlots) return saleSlots;
            // the stock first: one quick question, asked before the product pages fill the host's queue
            stockAsked ??= loadStock();
            const listed = window.liveEditShop?.products ?? [];
            const here = pathOf(window.location.href);
            // a product page's own sale line, not one on a card sold by its card (those are their own products' rows)
            const onACard = (line) => Boolean(line.closest('[data-edit-item][data-kit-product]'));
            const lineIn = (doc) => [...doc.querySelectorAll('main [data-kit-sale], [data-kit-sale]')].find((line) => saleLineEditable(line) && !onACard(line)) ?? null;
            // a card's own sale line (a dish or a package sold by its card): read from the card on its page
            const cardLineIn = (doc, id) => {
                const card = doc.querySelector(`main [data-edit-item][data-kit-product="${CSS.escape(id)}"]`);
                const line = card?.querySelector('[data-kit-sale]');

                return line && saleLineEditable(line) && line.closest('[data-kit-product]') === card ? line : null;
            };
            const lineHere = lineIn(document);
            const kept = keptSale();
            const keptBy = new Map((kept ?? []).map((product) => [product.path, product]));
            // a gift card is neither put on sale nor counted (the host marks it, or its page does: data-gift)
            // one product per page: a card on a shared page (`shown`, The Speaker's books) has no page of its own to read
            saleSlots = listed.filter((product) => !product.gift && product.href).map((product) => {
                const path = pathOf(product.href);
                if (path === here && lineHere) return { ...product, path, here: true, read: readSale(lineHere) };
                if (keptBy.has(path)) return { ...keptBy.get(path), here: false };

                return { ...product, path, here: false, read: kept ? null : undefined };
            });
            // a product page the shop does not list still has its own row
            if (lineHere && !saleSlots.some((slot) => slot.here)) {
                saleSlots.unshift({ id: productIdOf(lineHere) ?? '', name: (document.querySelector('main h1, h1')?.textContent ?? '').replace(/\s+/g, ' ').trim() || 'This product', href: window.location.href, path: here, here: true, read: readSale(lineHere) });
            }
            /*
             * A product sold by its card alone (Ann's Kitchen's dishes): listed too, from whichever page the drawer is
             * on, with its stock, and said to have no sale price where its card's design draws none (owner, 16 Dec
             * 2026: "a shop is a shop irrespective of which page i'm on"; the grid said "None of your products can be
             * put on sale here" and hid them all).
             */
            for (const product of listed.filter((one) => !one.gift && !one.href && !one.copy)) {
                /*
                 * One whose card holds a sale line of its own (data-kit-sale on the card: Ann's Kitchen's dishes and
                 * packages) goes on sale like any product, from whichever page (owner, 16 Dec 2026: "we have discounts and
                 * we have packages"; "a general shop that would work for all ecommerce").
                 */
                const line = cardLineIn(document, String(product.id));
                const path = `${pathOf(product.shown ?? window.location.href)}#${product.id}`;
                if (line) saleSlots.push({ ...product, href: product.shown ?? window.location.href, path, here: false, read: readSale(line), card: String(product.id) });
                else if (product.shown && pathOf(product.shown) !== here) saleSlots.push(keptBy.has(path) ? { ...keptBy.get(path), here: false } : { ...product, href: product.shown, path, here: false, read: undefined, card: String(product.id) });
                else saleSlots.push({ ...product, path: '', here: false, read: null, noSale: true });
            }
            const slots = saleSlots;
            saleDone = (async () => {
                const waiting = slots.map((slot, i) => (slot.read === undefined ? i : null)).filter((i) => i !== null);
                if (waiting.length) {
                    let saved = null;
                    try { saved = (await readSavedContent())?.settings ?? null; } catch { saved = null; }
                    const { applyContent } = await import('./content.js');
                    let next = 0;
                    // one page read once, however many cards it holds (every dish on the menu)
                    const pages = new Map();
                    const pageOfSlot = (href) => {
                        if (!pages.has(href)) {
                            pages.set(href, fetch(href, { credentials: 'same-origin', headers: { Accept: 'text/html' } })
                                .then(async (response) => (response.ok ? response.text() : null)));
                        }

                        return pages.get(href);
                    };
                    // a few at a time, so what the owner presses meanwhile is not queued behind them
                    await Promise.all(Array.from({ length: Math.min(4, waiting.length) }, async () => {
                        while (next < waiting.length) {
                            const i = waiting[next];
                            next += 1;
                            try {
                                const html = await pageOfSlot(slots[i].href);
                                const doc = html ? new DOMParser().parseFromString(html, 'text/html') : null;
                                if (doc && saved) {
                                    try { applyContent(doc, saved); } catch { /* the page's own words, then */ }
                                }
                                const line = doc ? (slots[i].card ? cardLineIn(doc, slots[i].card) : lineIn(doc)) : null;
                                // a card with no sale line in this design: its stock alone
                                if (slots[i].card && !line) {
                                    slots[i].read = null;
                                    slots[i].noSale = true;
                                    saleHeard.forEach((heard) => heard(i));
                                    continue;
                                }
                                const gift = line?.closest('[data-kit-product]')?.hasAttribute('data-gift') || doc?.querySelector('main [data-gift][data-kit-product], main [data-giftcard]');
                                slots[i].read = line && !gift ? keptProduct({ read: readSale(line) }).read : null;
                            } catch {
                                slots[i].read = null;
                            }
                            saleHeard.forEach((heard) => heard(i));
                        }
                    }));
                }
                keepSale(slots.filter((slot) => slot.read));

                return slots.filter((slot) => slot.read);
            })();

            return saleSlots;
        };
        /** Every product with a sale line, once all are read. */
        const loadSaleProducts = () => {
            startSaleReading();

            return saleDone;
        };

        /**
         * A sale's words written as the Flash sale grid's Save writes them (flashSalePlan), each on its own product's
         * page part so History names it: the grid's and Ask AI's (set_sale; owner, 13 Dec 2026: "creating flash
         * sales" by chat) one way. Returns the keys, for one Undo.
         */
        const writeTheSale = async (slots, writes) => {
            const keys = [];
            for (const { key, value, name, what } of writes) {
                const plain = parseEditKey(key).key;
                // each named for History by its own product, not by what was pressed to open the grid
                const product = slots.find((slot) => slot.name === name);
                // its product page's own part of the page ("section:products-kemi-gingham-dress.sale"), so
                // History names the page; the unit is one the host accepts (LockUnit::DECLARED)
                const base = window.liveEditPages?.editorBase ?? '';
                const pageId = String(product?.href ?? '').startsWith(base) ? String(product.href).slice(base.length).replace(/^\/+|\/+$/g, '') : '';
                const unit = pageId ? `section:${pageId.replace(/\//g, '-')}.sale` : null;
                await patiently(() => request('/live-edit/setting', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(unit ? { 'X-Live-Edit-Unit': encodeURIComponent(unit), 'X-Live-Edit-Unit-Label': encodeURIComponent(name) } : {}),
                        ...(what ? { 'X-Live-Edit-What': encodeURIComponent(what) } : {}),
                    },
                    body: JSON.stringify({ key: plain, value, locale: window.liveEditLocale }),
                }));
                keys.push(plain);
            }

            return keys;
        };

        /** The host's stock (KeepsShopStock), or null where it keeps none: then the grid has no In stock column. */
        const loadStock = async () => {
            try {
                const response = await request('/live-edit/stock', { method: 'GET' });
                const stock = (await response.json())?.stock;

                return Array.isArray(stock) && stock.length ? stock : null;
            } catch {
                return null;
            }
        };

        const editFlashSale = async ({ pressed = null, productId = null, here = false, ends = false } = {}) => {
            current = { kind: 'flash-sale' };
            const opened = current;
            if (pressed) lastOpened = pressed;
            drawerTitle.textContent = 'Sale and stock';
            drawerDelete.classList.add('le-hidden');
            const reading = el('p', 'le-hint le-sale-reading', 'Loading your products…');
            reading.setAttribute('role', 'status');
            drawerFields.replaceChildren(reading);
            setTrail(pressed);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
            // wide enough for the grid's columns, as a spreadsheet wants; the bar moves aside
            drawer.classList.add('is-grid');
            ui.root.classList.add('le-grid-open');
            const slots = startSaleReading();
            // The stock is asked first, but a busy host can be slow to answer: the grid opens without its In stock
            // column rather than wait, and draws it once the answer comes (or says so, if the owner is typing).
            const waited = await Promise.race([stockAsked, new Promise((resolve) => window.setTimeout(() => resolve(undefined), 1500))]);
            if (current !== opened) return;
            const stock = waited === undefined ? null : waited;
            if (waited === undefined) {
                void stockAsked.then((late) => {
                    if (!Array.isArray(late) || current !== opened) return;
                    if (!current.dirty) {
                        void editFlashSale({ pressed, productId, here, ends });

                        return;
                    }
                    const ready = el('p', 'le-hint le-hint--callout', 'In stock is ready. Save or undo your changes here to see it.');
                    drawerFields.prepend(ready);
                });
            }
            const withStock = Array.isArray(stock);
            if (!slots.length || (!withStock && slots.every((slot) => slot.noSale))) {
                reading.textContent = slots.length
                    ? 'Your products’ cards have no sale price in this design, so they cannot go on sale, and this website does not count stock.'
                    : 'Your shop has no products yet. Add one under Your products, then put it on sale here.';

                return;
            }
            if (!withStock) drawerTitle.textContent = 'Flash sale';
            const today = todayIs();
            const loaded = () => slots.map((slot, i) => (slot.read ? i : null)).filter((i) => i !== null);
            const stockOfSlot = (slot) => (withStock ? stockFor(slot, stock) : { own: null, sizes: [] });
            const NO_SALE = 'No sale price on its card';
            const cellsOf = (slot) => {
                if (slot.noSale) {
                    const own = stockOfSlot(slot).own;

                    return ['', slot.name, NO_SALE, '', '', ...(withStock ? [own && own.quantity !== null && own.quantity !== undefined ? String(own.quantity) : ''] : [])];
                }
                if (!slot.read) return ['', slot.name, slot.read === undefined ? 'Loading…' : '', '', '', ...(withStock ? [''] : [])];
                const cells = saleRow(slot);
                const own = stockOfSlot(slot).own;

                return withStock ? [...cells, own && own.quantity !== null && own.quantity !== undefined ? String(own.quantity) : ''] : cells;
            };
            let picked = slots.findIndex((slot) => (productId ? slot.id === productId : here && slot.here));
            const latestEnd = () => loaded().map((i) => slots[i]).filter((slot) => slot.read.onSale).map((slot) => dayOf(slot.read.until.words)).filter(Boolean).sort().at(-1) ?? '';
            if (picked < 0 && ends) {
                const latest = latestEnd();
                picked = latest ? slots.findIndex((slot) => slot.read?.onSale && dayOf(slot.read.until.words) === latest) : -1;
            }
            // The sale's days, from what is known: the product pressed if it is on sale, else the products on sale, else
            // from today with no end.
            const daysNow = () => {
                const shared = picked >= 0 && slots[picked].read?.onSale ? slots[picked] : null;
                if (shared) return { from: dayOf(shared.read.from.words) ?? '', until: dayOf(shared.read.until.words) ?? '' };
                const onSale = loaded().map((i) => slots[i]).filter((slot) => slot.read.onSale);
                if (!onSale.length) return { from: today, until: '' };

                return { from: onSale.map((slot) => dayOf(slot.read.from.words)).filter(Boolean).sort()[0] ?? '', until: latestEnd() };
            };
            let daysAtFirst = daysNow();
            let daysChanged = false;

            const hint = el('p', 'le-hint', 'Tick a product to put it on sale, then type its sale price or its % off: the other fills itself. Everything ticked is on sale from Starts to Ends. Its page, its cards and your countdowns show it, and checkout charges the sale price only on those days.');
            const dayField = (label, value, empty) => {
                const wrap = el('label', 'le-field');
                const box = el('input', 'le-input le-sale-day');
                box.type = 'date';
                box.value = value;
                wrap.append(label, box, el('span', 'le-hint', empty));

                return { wrap, box };
            };
            const starts = dayField('Starts', daysAtFirst.from, 'Leave empty to start today');
            const endsOn = dayField('Ends', daysAtFirst.until, 'Leave empty for no end day');
            starts.box.name = 'starts';
            endsOn.box.name = 'ends';
            const days = el('div', 'le-sale-days');
            days.append(starts.wrap, endsOn.wrap);
            const endLine = el('p', 'le-hint le-hint--callout le-sale-ends');
            const sayTheEnd = () => {
                endLine.textContent = `${endSaid(endsOn.box.value || null, today)} Countdowns on your site count down to the last end day of your sale.`;
            };
            sayTheEnd();

            // A product's sizes, folded under it: their counts typed here, in what was typed by size.
            const sizeTyped = {};
            const unfolded = new Set();
            const summaryOf = (slot) => sizesSummary(stockOfSlot(slot).sizes, sizeTyped);

            const allOff = el('div', 'le-row le-sale-all');
            const allBox = el('input', 'le-input le-sale-all-box');
            allBox.type = 'text';
            allBox.inputMode = 'decimal';
            allBox.placeholder = '20';
            allBox.id = 'le-sale-all-box';
            const allLabel = el('label', 'le-label', 'Same % off for every ticked product');
            allLabel.htmlFor = allBox.id;
            const allAsk = el('div', 'le-hint le-hint--callout le-sale-ask');
            allAsk.hidden = true;

            const grid = renderDataGrid({
                heads: withStock ? [...SALE_HEADS, STOCK_HEAD] : SALE_HEADS,
                rows: slots.map(cellsOf),
                fixedColumns: true,
                fixedRows: true,
                numbered: false,
                kinds: withStock ? [...SALE_KINDS, 'count'] : SALE_KINDS,
                kindOf: (r, c) => {
                    const slot = slots[r];
                    if (slot.noSale) return [0, 3, 4].includes(c) || (c === 5 && !stockOfSlot(slot).own) ? 'blank' : null;
                    if (!slot.read) return [0, 3, 4, 5].includes(c) ? 'blank' : null;
                    if (c === 5 && !stockOfSlot(slot).own) return 'blank';

                    return null;
                },
                // a product with sizes: its stock in a few words, and the sizes opened under it to type each count
                renderCell: (r, c) => {
                    const slot = slots[r];
                    if (c !== 5 || !withStock || (!slot.read && !slot.noSale)) return null;
                    const { sizes } = stockOfSlot(slot);
                    if (!sizes.length) return null;
                    const open = el('button', 'le-sale-sizes-toggle');
                    open.type = 'button';
                    open.dataset.summaryRow = String(r);
                    open.setAttribute('aria-expanded', unfolded.has(r) ? 'true' : 'false');
                    open.setAttribute('aria-label', `${slot.name}: ${summaryOf(slot)}. ${unfolded.has(r) ? 'Hide' : 'Show'} its ${sizes.length} sizes`);
                    open.append(el('span', 'le-sale-sizes-said', summaryOf(slot)), glyphIcon(unfolded.has(r) ? 'chevronDown' : 'chevronRight'));
                    open.addEventListener('click', () => {
                        if (unfolded.has(r)) unfolded.delete(r);
                        else unfolded.add(r);
                        grid.redraw();
                        grid.querySelector(`[data-summary-row="${r}"]`)?.focus();
                    });

                    return open;
                },
                afterRow: (r) => {
                    const slot = slots[r];
                    if (!withStock || (!slot.read && !slot.noSale) || !unfolded.has(r)) return null;
                    const { sizes } = stockOfSlot(slot);
                    if (!sizes.length) return null;
                    const tr = el('tr', 'le-sale-sizes');
                    const td = el('td');
                    td.colSpan = withStock ? 6 : 5;
                    const list = el('div', 'le-sale-sizes-list');
                    list.setAttribute('role', 'group');
                    list.setAttribute('aria-label', `${slot.name}: in stock by size`);
                    sizes.forEach((row) => {
                        const key = sizeKey(row);
                        const item = el('label', 'le-sale-size');
                        const box = el('input', 'le-input le-sale-size-box');
                        box.type = 'text';
                        box.inputMode = 'numeric';
                        box.dataset.sizeKey = key;
                        box.value = sizeTyped[key] ?? (row.quantity === null || row.quantity === undefined ? '' : String(row.quantity));
                        box.setAttribute('aria-label', `${slot.name}, ${row.size}, in stock`);
                        const sold = () => item.classList.toggle('is-sold-out', box.value.trim() === '0');
                        sold();
                        box.addEventListener('input', () => {
                            sizeTyped[key] = box.value;
                            sold();
                            const said = grid.querySelector(`[data-summary-row="${r}"] .le-sale-sizes-said`);
                            if (said) said.textContent = summaryOf(slot);
                            grid.changed();
                        });
                        item.append(el('span', 'le-sale-size-name', row.size), box);
                        list.append(item);
                    });
                    td.append(list);
                    tr.append(td);

                    return tr;
                },
                hiddenRow: (r) => slots[r].read === null && !slots[r].noSale,
                mostRows: slots.length,
                rowNoun: 'product',
                picked: picked >= 0 ? picked : null,
                focus: picked >= 0 && !ends && slots[picked].read ? { row: picked, col: 3 } : null,
                onCell: (r, c, cells, done) => { if (slots[r].read && c !== 5) keepRowInStep(slots[r], c, cells, done); },
                onUndo: () => {
                    starts.box.value = daysAtFirst.from;
                    endsOn.box.value = daysAtFirst.until;
                    daysChanged = false;
                    for (const key of Object.keys(sizeTyped)) delete sizeTyped[key];
                    allAsk.hidden = true;
                    sayTheEnd();
                },
                onSave: async ({ rows }) => {
                    const ready = loaded();
                    const plan = flashSalePlan(ready.map((i) => slots[i]), ready.map((i) => rows[i]), { from: starts.box.value || null, until: endsOn.box.value || null, daysChanged });
                    const counted = withStock ? [...ready, ...slots.map((slot, i) => (slot.noSale ? i : null)).filter((i) => i !== null)] : [];
                    const items = withStock ? counted.flatMap((i) => {
                        const slot = slots[i];
                        const { own, sizes } = stockOfSlot(slot);

                        return [
                            ...(own ? [{ row: own, typed: rows[i][5], label: slot.name }] : []),
                            ...sizes.map((row) => ({ row, typed: sizeTyped[sizeKey(row)], label: `${slot.name}, ${row.size}` })),
                        ];
                    }) : [];
                    const counts = stockPlan(items);
                    if (plan.refused.length || counts.refused.length) return [...plan.refused, ...counts.refused];
                    if (current) current.dirty = false;
                    if (!plan.writes.length && !counts.changes.length) {
                        closeDrawer(true);

                        return [];
                    }
                    // Stock is the host's, kept at once (never a draft).
                    if (counts.changes.length) {
                        await request('/live-edit/stock', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ changes: counts.changes }),
                        });
                    }
                    const keys = await writeTheSale(slots, plan.writes);
                    // taken back together by one Undo
                    savedTogether(keys, 'Flash sale');
                    const waiting = slots.filter((slot) => slot.read === undefined).length;
                    keepSale(waiting ? null : withWrites(slots.filter((slot) => slot.read), plan.writes));
                    const changed = new Set(plan.writes.map((write) => write.name)).size;
                    const said = [
                        changed ? `Sale changed on ${changed} product${changed === 1 ? '' : 's'}.` : '',
                        counts.changes.length ? `Stock set for ${counts.changes.length}.` : '',
                        waiting ? `${waiting} product${waiting === 1 ? ' was' : 's were'} still loading and ${waiting === 1 ? 'was' : 'were'} left as ${waiting === 1 ? 'it was' : 'they were'}.` : '',
                    ].filter(Boolean).join(' ');
                    // the grid again, in place, where no sale is drawn by the design's own script as the page loads
                    if (!saleDrawnByTheDesign()) { saleSlots = null; void backAfterTheDrawer(`Saved ✓ ${said}`, () => editFlashSale({ pressed, productId, here, ends })); return []; }
                    // back in the grid after the reload (a sale is drawn by the design's own script as the page loads)
                    try { sessionStorage.setItem('le-open-tab', 'Sale and stock'); } catch { /* a convenience */ }
                    reloadWithToast(`Saved ✓ ${said}`);

                    return [];
                },
            });
            grid.classList.add('le-sale-grid');

            // One % off for the ticked products without a price of their own; asked before changing those that have one
            // (first-time owner walk, 8 Nov 2026: it silently replaced prices set one by one).
            const applyShare = (share, all) => {
                allAsk.hidden = true;
                grid.update((cells, r) => {
                    if (!slots[r].read || !cells[0]) return;
                    if (!all && String(cells[3] ?? '').trim()) return;
                    cells[4] = String(share);
                    keepRowInStep(slots[r], 4, cells, true);
                });
            };
            const apply = el('button', 'le-chip-btn', 'Apply to ticked');
            apply.type = 'button';
            apply.addEventListener('click', () => {
                const share = Number(allBox.value.replace(/[^\d.]/g, ''));
                if (!(share > 0 && share < 100)) {
                    notify('Type a % off from 1 to 99, then press Apply to ticked.');

                    return;
                }
                // those without a price get it at once; those with their own are asked about
                const own = ownPricesAmong(grid.rowsNow(), (r) => Boolean(slots[r].read));
                applyShare(share, false);
                if (!own) return;
                const both = el('div', 'le-row');
                const too = el('button', 'le-chip-btn', `Change them too`);
                too.type = 'button';
                too.addEventListener('click', () => applyShare(share, true));
                const keep = el('button', 'le-chip-btn', 'Keep their prices');
                keep.type = 'button';
                keep.addEventListener('click', () => applyShare(share, false));
                both.append(too, keep);
                allAsk.replaceChildren(el('p', null, `${own} ticked product${own === 1 ? ' has its' : 's have their'} own sale price. Change ${own === 1 ? 'it' : 'them'} to ${share}% off too?`), both);
                allAsk.hidden = false;
                too.focus();
            });
            allOff.append(allLabel, allBox, apply);
            [starts.box, endsOn.box].forEach((box) => box.addEventListener('input', () => {
                daysChanged = true;
                grid.changed();
                sayTheEnd();
            }));

            // The rest arrive as their pages are read; the grid can be used meanwhile.
            const waitingNow = () => slots.filter((slot) => slot.read === undefined).length;
            const sayReading = () => {
                const left = waitingNow();
                reading.hidden = left === 0;
                reading.textContent = `Still loading ${left} of ${slots.length} products. You can start now: they fill in as they arrive.`;
            };
            const heard = (i) => {
                if (current !== opened || !grid.isConnected) {
                    saleHeard.delete(heard);

                    return;
                }
                grid.setRow(i, cellsOf(slots[i]));
                if (!daysChanged) {
                    const now = daysNow();
                    if (now.from !== daysAtFirst.from || now.until !== daysAtFirst.until) {
                        daysAtFirst = now;
                        starts.box.value = now.from;
                        endsOn.box.value = now.until;
                        sayTheEnd();
                    }
                }
                sayReading();
            };
            saleHeard.add(heard);
            sayReading();

            // why a dish has no sale cells, said once under the grid rather than in every row
            const cardsOnly = slots.filter((slot) => slot.noSale).length;
            const noSaleSaid = cardsOnly ? el('p', 'le-hint le-sale-cards', `${cardsOnly === 1 ? '1 product is' : `${cardsOnly} products are`} sold by ${cardsOnly === 1 ? 'its card' : 'their cards'}, and this design draws no sale price on ${cardsOnly === 1 ? 'it' : 'them'}, so ${cardsOnly === 1 ? 'it cannot' : 'they cannot'} go on sale.${withStock ? ' Set ' + (cardsOnly === 1 ? 'its' : 'their') + ' stock here.' : ''} A product new since you last published gets its stock once you publish.`) : null;
            const after = el('p', 'le-hint le-sale-after', withStock
                ? 'Leave In stock empty if you do not count it. Paid orders take stock off for you. The sale is a draft until you press Publish, and Undo takes it back. Stock is saved as soon as you press Save changes: it is not a draft, so Publish and Undo do not change it.'
                : 'The sale is a draft until you press Publish, and Undo takes it back.');
            // nothing here can go on sale (every product sold by a card with no sale price): its stock alone, without the sale's days
            const saleAny = slots.some((slot) => !slot.noSale);
            if (!saleAny) drawerTitle.textContent = 'Stock';
            drawerFields.replaceChildren(...(saleAny ? [hint, days, endLine, allOff, allAsk] : []), reading, grid, ...(noSaleSaid ? [noSaleSaid] : []), after);
            // Words pressed that are the sale's own (its name, "until"): theirs to change, one press away.
            const words = pressed?.matches?.('[data-edit^="setting:"]') && !pressed.matches('[data-kit-sale-price], [data-kit-sale-from], [data-kit-sale-until]')
                && ownTextOf(pressed).trim() ? pressed : null;
            if (words) {
                const change = el('button', 'le-chip-btn le-sale-words', `Change the words “${ownTextOf(words).replace(/\s+/g, ' ').trim().slice(0, 30)}” ›`);
                change.type = 'button';
                change.addEventListener('click', () => { closeDrawer(true); editText(words, words, { asWords: true }); });
                drawerFields.append(change);
            }
            if (ends) endsOn.box.focus();
            else if (picked >= 0) grid.querySelector('tr.is-picked')?.scrollIntoView?.({ block: 'nearest' });
        };

        /*
         * A shop's products, as a whole (products.js; owner, 8 Nov 2026: "live edit should be sufficient to setup their
         * store"; customer case "do we have product categories, featured products, etc"). Shopify's Products list in the
         * editor's one grid: a row for each product and each of its sizes, with Photo, Name, Price, SKU, Collections,
         * Featured and Stock, and a Columns menu to show fewer. Opened from the Shop tab's Your products. Saved once,
         * as the words each product page already holds and the lists each collection and the home page already keep, and
         * taken back together by one Undo.
         */
        const PRODUCT_COLUMNS = 'live-edit:product-columns';
        /*
         * Product reads kept in this browser between visits (owner, 12 Nov 2026: "It should only make round trip if new
         * products are added"), so the grid opens without reading every product page again. A kept read is used while
         * everything it was read from is unchanged; what makes it read again (LIVE-EDIT-STRUCTURE.md, "The Products
         * grid", Kept reads):
         *   - the build: a new version of the design or a republish (`build` from the host's Shop tab, which also
         *     changes when the editor reads pages differently);
         *   - the words: any change, by anyone, on any device, to its name, price, SKU, sizes, photo or list of sizes
         *     (watchedBy, against the saved content read when the grid opens);
         *   - the product: a new one is read, one gone is dropped;
         *   - age: thirty days at most; anything that cannot be read is read again.
         * Kept per website; saves made in the grid are written into it (keepWithWrites), so they cost no read.
         */
        const PRODUCTS_KEPT = `live-edit:products:${api?.site ?? window.location.host}`;
        const PRODUCTS_KEPT_FOR = 30 * 24 * 3600 * 1000;
        const productsBuild = () => String(window.liveEditShop?.build ?? '');
        const keptProductEntries = () => {
            try {
                const kept = JSON.parse(localStorage.getItem(PRODUCTS_KEPT) ?? 'null');

                return kept && kept.v === 2 && kept.build === productsBuild() && Date.now() - kept.at < PRODUCTS_KEPT_FOR && kept.entries && typeof kept.entries === 'object' ? kept.entries : {};
            } catch {
                return {};
            }
        };
        const keptProductReads = () => Object.fromEntries(Object.entries(keptProductEntries()).map(([path, entry]) => [path, entry?.read ?? null]));
        const keepProductEntries = (entries) => {
            try {
                if (entries) localStorage.setItem(PRODUCTS_KEPT, JSON.stringify({ v: 2, at: Date.now(), build: productsBuild(), entries }));
                else localStorage.removeItem(PRODUCTS_KEPT);
            } catch { /* read again next time */ }
        };
        /** Every product the shop sells, each with its page in the editor: the design's and the owner's own. */
        const everyProduct = () => {
            const drawn = new Map((window.liveEditPages?.catalogue?.drawn ?? []).map((one) => [one.id, one.href]));

            return [
                ...(window.liveEditShop?.products ?? []).filter((product) => product.href || product.shown).map((product) => ({
                    ...product,
                    href: product.href ?? product.shown,
                    shownOnly: !product.href,
                })),
                ...(window.liveEditPages?.catalogue?.items ?? []).filter((item) => drawn.has(item.id)).map((item) => ({ id: item.id, name: item.name, href: drawn.get(item.id), own: true })),
            ].map((product) => ({ ...product, path: pathOf(product.href), cachePath: `${pathOf(product.href)}${product.shownOnly ? `#${product.id}` : ''}` }));
        };
        /** Each product's page read (drafts included), a few at a time; `heard(done)` after each. */
        const readProductPages = async (products, heard = () => {}) => {
            const kept = keptProductEntries();
            const here = pathOf(window.location.href);
            let saved;
            let applyContent;
            let done = 0;
            const waiting = [];
            // the site's words now (one request), to tell a kept read that still holds from one that does not
            try { saved = (await readSavedContent())?.settings ?? null; } catch { saved = null; }
            products.forEach((product) => {
                if (product.path === here && document.querySelector('main [data-kit-product]')) {
                    product.read = keptRead(product.shownOnly ? readShownProduct(document, product.id, window.location.href) : readProduct(document, window.location.href));
                    product.watch = watchedBy(document, product.read, saved ?? {});
                } else if (saved && kept[product.cachePath] !== undefined && stillHolds(kept[product.cachePath].watch, saved)) {
                    product.read = kept[product.cachePath].read;
                    product.watch = kept[product.cachePath].watch;
                } else {
                    waiting.push(product);
                }
                if (product.read !== undefined) done += 1;
            });
            heard(done);
            if (waiting.length) {
                ({ applyContent } = await import('./content.js'));
                let next = 0;
                await Promise.all(Array.from({ length: Math.min(4, waiting.length) }, async () => {
                    while (next < waiting.length) {
                        const product = waiting[next];
                        next += 1;
                        try {
                            const response = await fetch(product.href, { credentials: 'same-origin', headers: { Accept: 'text/html' } });
                            const doc = response.ok ? new DOMParser().parseFromString(await response.text(), 'text/html') : null;
                            if (doc && saved) {
                                try { applyContent(doc, saved); } catch { /* the page's own words, then */ }
                            }
                            product.read = doc ? keptRead(product.shownOnly ? readShownProduct(doc, product.id, product.href) : readProduct(doc, product.href)) : null;
                            product.watch = doc ? watchedBy(doc, product.read, saved ?? {}) : {};
                        } catch {
                            product.read = null;
                        }
                        done += 1;
                        heard(done);
                    }
                }));
            }
            keepProductEntries(Object.fromEntries(products.filter((product) => product.read !== undefined).map((product) => [product.cachePath, { read: product.read, watch: product.watch ?? {} }])));

            return products;
        };
        /** Kept reads with the words just saved written in, so the grid opens at once after the page reloads. */
        const keepWithWrites = (products, writes) => {
            const by = new Map(writes.map(({ key, value }) => [key, value]));
            const put = (word) => (word?.key && by.has(word.key) ? { ...word, words: by.get(word.key) } : word);
            const watchNow = (watch) => Object.fromEntries(Object.entries(watch ?? {}).map(([key, was]) => [key, by.has(`setting:${key}`) ? String(by.get(`setting:${key}`)) : (by.has(key) ? String(by.get(key)) : was)]));
            keepProductEntries(Object.fromEntries(products.filter((product) => product.read !== undefined).map((product) => [product.cachePath, { watch: watchNow(product.watch), read: product.read && {
                ...product.read,
                name: put(product.read.name),
                price: put(product.read.price),
                sku: put(product.read.sku),
                sizes: product.read.sizes.map((size) => {
                    const labelPart = put(size.labelPart);
                    return { ...size, label: labelPart?.words ?? size.label, labelPart, price: put(size.price), sku: put(size.sku) };
                }),
            } }])));
        };
        /** A new collection, made like the shop's own (pages.js renderNewCategory), asked first if the grid holds changes. */
        const newCollectionFrom = async (grid, including = null) => {
            if (grid?.isChanged?.()) {
                const first = await askTo({ title: 'Save your changes first?', subtitle: 'A new category opens its own page. Your changes in this grid are saved first, so nothing is lost.', yes: 'Save and continue', no: 'Keep editing', danger: false });
                if (!first) return;
                try { sessionStorage.setItem('le-then-new-collection', including ?? ''); } catch { /* opened from the Shop tab instead */ }
                await grid.saveNow();
                if (grid.isChanged()) {
                    try { sessionStorage.removeItem('le-then-new-collection'); } catch { /* nothing kept */ }
                }

                return;
            }
            if (current) current.dirty = false;
            openNewCategory(null, { including });
        };

        // Collection names and removal belong beside product management, in a compact table in the drawer.
        /*
         * A collection renamed or deleted, from the products grid's Manage collections or from the Shop tab (shops step
         * 3 slice 3, owner 9 Dec 2026: "can i delete collections now?"). `back`: the tab to open again after the page
         * is asked again ('Shop' from the Shop tab).
         */
        const renameCollection = async (category, title, { back = null } = {}) => {
            const builder = window.liveEditPages;
            if (category.made) {
                const next = (builder.made ?? []).map((page) => page.id === category.id ? { ...page, title } : page);
                await saveSetting(builder.pagesKey, JSON.stringify(next), `the ${title} category name`);
                builder.made = next;
            } else {
                if (!builder.pageSlugsKey) throw new Error('Category addresses cannot be updated on this page.');
                const previous = builder.pageSlugs?.[category.id];
                const currentId = previous?.to ?? category.id;
                const occupied = (builder.taken ?? []).filter((id) => id !== category.id && id !== currentId);
                const address = renamedPageAddress(category.id, title, occupied)
                    ?? (currentId !== category.id ? { to: currentId } : renamedPageAddress(category.id, `${title} category`, occupied));
                if (!address) throw new Error('That category name cannot be used as an address.');
                const nextId = address.to;
                const changes = { ...(builder.pageSlugs ?? {}), [category.id]: { to: nextId, title } };
                await saveSetting(builder.pageSlugsKey, JSON.stringify(changes), `the ${title} category name and address`);
                builder.pageSlugs = changes;
            }
            savedTogether([category.made ? builder.pagesKey : builder.pageSlugsKey], 'Category');
            await backAfterTheDrawer(`Category renamed to ${title}. Its old address will keep working.`, back);
        };
        /*
         * The products only this collection holds: a product also in another collection is never deleted with it.
         * The shop's own collection (every product) and the collections this one sits inside do not count as another.
         */
        const onlyInCollection = (category) => {
            const all = window.liveEditPages?.categories ?? [];
            const others = all.filter((other) => other !== category && other.id !== 'shop'
                && !String(category.id).startsWith(`${other.id}/`) && Array.isArray(other.has));
            const has = Array.isArray(category.has) ? category.has : [];

            return {
                alone: has.filter((id) => !others.some((other) => other.has.includes(id))),
                shared: has.filter((id) => others.some((other) => other.has.includes(id))),
                elsewhere: (id) => others.find((other) => other.has.includes(id))?.title ?? '',
            };
        };
        const productNamed = (id) => (window.liveEditShop?.products ?? []).find((one) => one.id === id)?.name
            ?? (window.liveEditPages?.catalogue?.items ?? []).find((one) => one.id === id)?.name ?? id;
        const deleteCollection = async (category, { products = false, back = null } = {}) => {
            const builder = window.liveEditPages;
            const { alone } = onlyInCollection(category);
            let gone = 0;
            if (products && alone.length) {
                const records = await productRecords().catch(() => ({ products: [] }));
                for (const id of alone) {
                    const product = (records.products ?? []).find((one) => one.id === id)
                        ?? (window.liveEditShop?.products ?? []).find((one) => one.id === id)
                        ?? { id };
                    await deleteProduct(product);
                    gone += 1;
                }
            }
            await deletePage({ page: { id: category.id, title: category.title }, builder, save: saveSetting });
            if (!category.made && builder.pageSlugs?.[category.id] && builder.pageSlugsKey) {
                const changes = { ...builder.pageSlugs };
                delete changes[category.id];
                await saveSetting(builder.pageSlugsKey, Object.keys(changes).length ? JSON.stringify(changes) : '', `the address for ${category.title}`);
                builder.pageSlugs = changes;
            }
            savedTogether([category.made ? builder.pagesKey : builder.removedKey, (!category.made && builder.pageSlugsKey) ? builder.pageSlugsKey : null].filter(Boolean), 'Category');
            await backAfterTheDrawer(gone
                ? `“${category.title}” and ${gone === 1 ? 'its product are' : `its ${gone} products are`} deleted.`
                : `“${category.title}” deleted. Its products are still in your shop.`, back);
        };
        /* Asked first: keep its products (as it starts) or delete them too; one also in another collection always stays. */
        const askToDeleteCollection = async (category, { back = null } = {}) => {
            const { alone, shared, elsewhere } = onlyInCollection(category);
            let products = false;
            const shows = el('div', 'le-collection-delete');
            if (alone.length) {
                const choice = (value, words) => {
                    const label = el('label', 'le-check le-collection-delete-choice');
                    const radio = el('input');
                    radio.type = 'radio';
                    radio.name = 'le-collection-products';
                    radio.checked = !value;
                    radio.addEventListener('change', () => { products = value; });
                    label.append(radio, document.createTextNode(` ${words}`));

                    return label;
                };
                const named = alone.length <= 3 ? `: ${alone.map(productNamed).join(', ')}` : '';
                shows.append(
                    choice(false, 'Keep its products in your shop'),
                    choice(true, `Delete ${alone.length === 1 ? 'its product' : `its ${alone.length} products`} too${named}`),
                );
            }
            if (shared.length) {
                shows.append(el('p', 'le-hint', shared.length === 1
                    ? `${productNamed(shared[0])} is also in ${elsewhere(shared[0])}, so it stays.`
                    : `${shared.length} of its products are also in another category, so they stay.`));
            }
            const yes = await askTo({
                title: `Delete “${category.title}”?`,
                subtitle: alone.length || shared.length ? 'Its page and the links to it go when you publish.' : 'It has no products. Its page and the links to it go when you publish.',
                yes: 'Delete category',
                no: 'Keep it',
                shows: shows.childNodes.length ? shows : null,
            });
            if (!yes) return;
            try {
                await deleteCollection(category, { products, back });
            } catch (error) { notify(error?.message || 'The category could not be deleted.'); }
        };
        /*
         * Start with an empty shop (owner, 9 Dec 2026: "sample product are just for templates not to be empty"; "there
         * should be a possibility of starting afresh a new product and collection from ground up"): every product with a
         * page of its own and every product the owner added go, and every collection but the shop's own, which is left
         * empty: the shop page stays, ready for the first product. One save for each list, not one for each product. A
         * product sold as a card on a page shared with others (a gift card on the Gift cards page) stays: its page is
         * not its own to delete.
         */
        const anEmptyShop = async () => {
            const builder = window.liveEditPages;
            const categories = builder?.categories ?? [];
            const main = mainShopCollection(categories);
            const records = await productRecords().catch(() => ({ products: [] }));
            const own = builder?.catalogue?.items ?? [];
            const listed = window.liveEditShop?.products ?? [];
            const pageOf = (product) => {
                const record = (records.products ?? []).find((one) => one.id === product.id);
                const at = pathOf(record?.href ?? product.href ?? '');
                if (!record?.page && !product.href) return null;

                return (builder?.pages ?? []).find((one) => one.id === record?.page || (at && pathOf(one.href ?? '') === at)) ?? null;
            };
            /*
             * Start afresh takes the template's samples only (owner, 15 Dec 2026: "a link to start afresh and that
             * removes sample data"): a product the owner added (their catalogue, a card they added: `copy`) and a
             * collection they made stay.
             */
            const designed = listed.filter((product) => !own.some((one) => one.id === product.id) && !product.copy);
            // a product sold by its card has no page of its own: the page that lists it (a menu) is never deleted with it
            const isACard = (product) => Boolean(product.places?.length || product.copy);
            const going = designed.filter((product) => !isACard(product)).map((product) => ({ product, page: pageOf(product) })).filter((one) => one.page);
            /*
             * A product sold by its card (Ann's Kitchen's dishes, its packages on two pages) and a copy of one: out of
             * every list it is an item of (TheShopTheyRun `places`, a copy's own `list` and `item`), one save a list.
             */
            const cards = designed.filter((product) => product.places?.length);
            const staying = designed.filter((product) => !going.some((one) => one.product.id === product.id) && !cards.includes(product));
            const collections = categories.filter((category) => !category.made && category !== main && !String(main?.id ?? '').startsWith(`${category.id}/`));
            const sampleIds = new Set(designed.map((product) => String(product.id)));

            // the code the design offers on its pages (FIRSTPLATE) goes with the samples, its line saved empty
            const dealFields = (window.liveEditShop?.fields ?? []).filter((field) => field.lineKeys?.length && (field.label === 'Promo code' || field.label === 'Promo discount'));
            const deal = dealFields.length ? { name: dealFields.find((field) => field.label === 'Promo code')?.value || 'the code on your pages', lines: [...new Set(dealFields.flatMap((field) => [...field.lineKeys, ...(field.keys ?? [])]))] } : null;

            return { builder, main, own: [], going, cards, staying, collections, sampleIds, deal };
        };
        const startWithAnEmptyShop = async (plan, { chat = false } = {}) => {
            const { builder, main, own, going, cards = [], collections } = plan;
            const keys = [];
            const saveOnce = async (key, value, what) => { await saveSetting(key, value, what); keys.push(key); };
            // the cards out of their lists: each list saved once, without any of them
            const lists = window.liveEditShop?.lists ?? {};
            const out = new Map();
            for (const product of cards) {
                for (const { list, item } of product.places ?? []) {
                    if (!out.has(list)) out.set(list, new Set());
                    out.get(list).add(item);
                }
            }
            for (const [list, items] of out) {
                const order = lists[list]?.order ?? [];
                await saveOnce(list, JSON.stringify(order.filter((id) => !items.has(id))), 'every product taken out of your shop');
            }
            if (own.length && builder.catalogue?.key) {
                await saveOnce(builder.catalogue.key, '[]', 'your products removed from your shop');
                builder.catalogue.items.splice(0);
            }
            const madeGone = collections.filter((category) => category.made).map((category) => category.id);
            const designGone = [
                ...going.map((one) => one.page).filter((page) => deletablePage(page, builder) === 'design').map((page) => page.id),
                ...collections.filter((category) => !category.made).map((category) => category.id),
            ];
            const madePages = going.map((one) => one.page).filter((page) => deletablePage(page, builder) === 'made').map((page) => page.id);
            if (designGone.length && builder.removedKey) {
                const removed = [...new Set([...(builder.removed ?? []), ...designGone])];
                await saveOnce(builder.removedKey, JSON.stringify(removed), 'the sample products and categories deleted');
                builder.removed = removed;
            }
            if ((madeGone.length || madePages.length) && builder.pagesKey) {
                const gone = new Set([...madeGone, ...madePages]);
                const made = (builder.made ?? []).filter((entry) => !gone.has(entry.id));
                await saveOnce(builder.pagesKey, JSON.stringify(made), 'pages deleted with the shop');
                for (const id of gone) await saveOnce(`structure:page:${id}`, '', 'a page deleted with the shop');
                builder.made = made;
            }
            const theirs = (ids) => ids.filter((id) => !plan.sampleIds?.has(String(id)));
            for (const category of [main].filter((one) => one?.productsKey && Array.isArray(one.has) && theirs(one.has).length !== one.has.length)) {
                const kept = theirs(category.has);
                await saveOnce(category.productsKey, JSON.stringify(kept), `products in ${category.title}`);
                category.has.splice(0, category.has.length, ...kept);
            }
            if (builder.featured?.key && Array.isArray(builder.featured.has) && theirs(builder.featured.has).length !== builder.featured.has.length) {
                const kept = theirs(builder.featured.has);
                await saveOnce(builder.featured.key, JSON.stringify(kept), 'products on your home page');
                builder.featured.has = kept;
            }
            const slugs = { ...(builder.pageSlugs ?? {}) };
            const before = Object.keys(slugs).length;
            for (const category of collections) delete slugs[category.id];
            if (builder.pageSlugsKey && Object.keys(slugs).length !== before) {
                await saveOnce(builder.pageSlugsKey, Object.keys(slugs).length ? JSON.stringify(slugs) : '', 'category addresses');
                builder.pageSlugs = slugs;
            }
            for (const line of plan.deal?.lines ?? []) await saveOnce(line, '', 'the sample code taken off your pages');
            savedTogether([...new Set(keys)], 'Start afresh');
            // by chat, the chat draws the page again once its answer is shown
            if (chat) return;
            await backAfterTheDrawer('The samples are gone, ready for your own products. Press + Add a product to add the first.', 'Shop');
        };
        const askToStartWithAnEmptyShop = async ({ chat = false } = {}) => {
            let plan;
            try { plan = await anEmptyShop(); } catch (error) { notify(error?.message || 'Your shop could not be read.'); return false; }
            const count = plan.going.length + plan.own.length + plan.cards.length;
            // nothing it could delete: every product a card on a page shared with others (Ann's Kitchen's dishes on
            // its menu, novice walk, 10 Dec 2026), said instead of a dialog that changed nothing
            if (!count && !plan.collections.length && !plan.deal) {
                notify(plan.staying.length ? 'Your products are cards on your pages, not pages of their own. Press a product’s pencil to open its page, then delete its card there.' : 'There are no samples left: everything in your shop is yours.');

                return false;
            }
            const shows = el('div', 'le-collection-delete');
            const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
            if (count || plan.collections.length) shows.append(el('p', null, [count ? many(count, 'sample product') : '', plan.collections.length ? many(plan.collections.length, 'sample category', 'sample categories') : ''].filter(Boolean).join(' and ') + (plan.going.length || plan.collections.length ? ' go, with their pages.' : ' go from your pages.') + ' Anything you added stays.'));
            // a shop of cards keeps its groups (Ann's Kitchen's Rice meals, Soups and swallow), each empty, ready for its own
            if (plan.cards.length && !plan.going.length) shows.append(el('p', 'le-hint', 'Your pages and their groups stay, empty, ready for your own. Add a product puts one in the group you choose.'));
            if (plan.deal) shows.append(el('p', null, `The sample code ${plan.deal.name} comes off your pages.`));
            if (window.liveEditShop?.delivery?.choices?.length) shows.append(el('p', 'le-hint', 'Your delivery choices stay, so customers can still check out: change or remove them in Delivery.'));
            if (plan.main) shows.append(el('p', 'le-hint', `Your shop page (“${plan.main.title}”) stays, empty, ready for your own.`));
            if (plan.staying.length) {
                shows.append(el('p', 'le-hint', `${plan.staying.map((product) => product.name).join(', ')} ${plan.staying.length === 1 ? 'stays: it is' : 'stay: they are'} sold on a page shared with other things. Delete ${plan.staying.length === 1 ? 'it' : 'them'} there if you do not sell ${plan.staying.length === 1 ? 'it' : 'them'}.`));
            }
            const yes = await askTo({
                title: 'Start afresh?',
                subtitle: 'The template’s samples go. Nothing changes on your live website until you publish.',
                yes: 'Remove the samples',
                no: 'Keep them',
                shows,
            });
            if (!yes) return false;
            try {
                await startWithAnEmptyShop(plan, { chat });
            } catch (error) { notify(error?.message || 'The samples could not be removed.'); return false; }

            return true;
        };
        const renderCollectionManager = (grid, manager) => {
            const builder = window.liveEditPages;
            const categories = builder?.categories ?? [];
            const scroll = el('div', 'le-table-scroll le-products-collections-scroll');
            const table = el('table', 'le-table le-products-collections-table');
            const head = el('tr');
            for (const title of ['Category', 'Address', '']) {
                const th = el('th', null, title);
                th.scope = 'col';
                head.append(th);
            }
            const thead = el('thead');
            thead.append(head);
            const tbody = el('tbody');
            table.append(thead, tbody);
            scroll.append(table);
            manager.replaceChildren(scroll);
            if (!categories.length) {
                manager.append(el('p', 'le-hint', 'There are no categories to manage yet.'));
                return;
            }
            for (const category of categories) {
                const row = el('tr');
                const name = el('td', 'le-products-collection-name', category.title);
                let publicPath = category.id;
                try {
                    const pathname = category.href ? new URL(category.href, window.location.href).pathname : '';
                    const shopPath = pathname.match(/\/shop(?:\/|$).*/)?.[0];
                    if (shopPath) publicPath = shopPath.replace(/^\/+|\/+$/g, '');
                } catch { /* the stable collection address is still available below */ }
                const address = el('td', 'le-products-collection-address', `/${String(publicPath).replace(/^\/+|\/+$/g, '')}/`);
                const actions = el('td', 'le-table-actions');
                const rename = el('button', 'le-link-btn', 'Rename');
                rename.type = 'button';
                rename.setAttribute('aria-label', `Rename ${category.title}`);
                rename.addEventListener('click', () => {
                    if (grid?.isChanged?.()) {
                        void askTo({ title: 'Save your changes first?', subtitle: 'Save the product changes in this grid before renaming a category.', yes: 'Save changes', no: 'Keep editing', danger: false }).then((yes) => { if (yes) void grid.saveNow(); });
                        return;
                    }
                    const input = el('input', 'le-input le-products-collection-edit');
                    input.value = category.title;
                    input.maxLength = 120;
                    input.setAttribute('aria-label', `New name for ${category.title}`);
                    name.replaceChildren(input);
                    const save = el('button', 'le-link-btn', 'Save');
                    save.type = 'button';
                    save.addEventListener('click', async () => {
                        const title = input.value.trim();
                        if (!title) { notify('Enter a category name.'); input.focus(); return; }
                        if (title === category.title) { renderCollectionManager(grid, manager); return; }
                        try {
                            await renameCollection(category, title);
                        } catch (error) { notify(error?.message || 'The category name could not be saved.'); }
                    });
                    const cancel = el('button', 'le-link-btn', 'Cancel');
                    cancel.type = 'button';
                    cancel.addEventListener('click', () => renderCollectionManager(grid, manager));
                    actions.replaceChildren(save, cancel);
                    input.addEventListener('keydown', (event) => { if (event.key === 'Enter') save.click(); if (event.key === 'Escape') cancel.click(); });
                    input.focus(); input.select();
                });
                const remove = el('button', 'le-btn-danger', 'Delete');
                remove.type = 'button';
                remove.setAttribute('aria-label', `Delete ${category.title}`);
                remove.addEventListener('click', () => void askToDeleteCollection(category));
                actions.append(rename, remove);
                row.append(name, address, actions);
                tbody.append(row);
            }
        };

        /*
         * One product, one form (shops step 3, product-form.js): its record (photos, name, price, SKU, description,
         * options and the price of each choice), its collections and whether the home page shows it, saved as one
         * change. The records come from the host (window.liveEditShop.records: every product's saved record, else
         * the one read off its page), read once and kept until a save reloads the page.
         */
        let recordsAsked = null;
        let recordIds = null;
        // products sold by their card alone: only their name, price and photo are the form's; the card's other words stay the page's
        let cardIds = null;
        const productRecords = () => {
            recordsAsked ??= (async () => {
                // the host's own address, beside the page (as a download's attach is), not the content API's
                const response = await fetch(window.liveEditShop.records, { credentials: 'same-origin', headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' } });
                if (!response.ok) throw new Error('Your products could not be read. Reload the page and try again.');

                const answer = await response.json();
                recordIds = new Set((answer.products ?? []).map((one) => one.id));
                cardIds = new Set((answer.products ?? []).filter((one) => one.card).map((one) => one.id));
                // what Ask AI is told of the shop's products (chat-page.js productsOf): the forms' own records
                window.liveEditShop.recordsRead = answer;

                return answer;
            })().catch((error) => { recordsAsked = null; throw error; });

            return recordsAsked;
        };
        const productFormsHere = () => Boolean(window.liveEditShop?.records);
        // the chat reads them before it asks (chat.js), so a product changed by chat is the one its form holds
        if (window.liveEditShop?.records) window.liveEditShop.readRecords = () => productRecords();
        let productFormFrom = null;
        /** Out of the shop: the owner's own product as the Shop tab's Remove does; a design's, its page removed. */
        const deleteProduct = async (product) => {
            // a card the owner added (a copy, TheShopTheyRun::copiesOf), or a product sold by its card alone (a dish, a
            // treatment): out of its list, as Delete this item does
            if ((product.copy || product.card) && product.list && Array.isArray(product.order)) {
                await saveSetting(product.list, JSON.stringify(product.order.filter((id) => id !== product.item)));

                return;
            }
            const builder = window.liveEditPages;
            const own = (builder?.catalogue?.items ?? []).find((one) => one.id === product.id);
            if (own) {
                await removeOwnProduct(own);
            } else {
                const at = pathOf(product.href ?? '');
                const page = (builder?.pages ?? []).find((one) => one.id === product.page || (at && pathOf(one.href ?? '') === at))
                    ?? { id: String(product.page ?? '').replace(/\.html$/, ''), title: product.record?.name ?? '' };
                await deletePage({ page, builder, save: saveSetting });
                for (const collection of builder?.categories ?? []) {
                    if (collection.productsKey && Array.isArray(collection.has) && collection.has.includes(product.id)) {
                        const has = collection.has.filter((id) => id !== product.id);
                        await saveSetting(collection.productsKey, JSON.stringify(has), `products in ${collection.title}`);
                        collection.has.splice(0, collection.has.length, ...has);
                    }
                }
            }
            const featured = builder?.featured;
            if (featured?.key && Array.isArray(featured.has) && featured.has.includes(product.id)) {
                const has = featured.has.filter((id) => id !== product.id);
                await saveSetting(featured.key, JSON.stringify(has), 'products on your home page');
                featured.has = has;
            }
        };
        const openProductForm = async (productId, { pressed = null } = {}) => {
            // where the owner opened it from, to be back there after Save or Delete product: Your products, the Shop tab
            const from = current?.kind === 'products-list' ? 'Your products'
                : (current?.kind === 'product' ? productFormFrom : (drawer.classList.contains('is-open') && drawerTab === 'Shop' ? 'Shop' : null));
            productFormFrom = from;
            current = { kind: 'product', id: productId };
            const opened = current;
            if (pressed) lastOpened = pressed;
            drawerTitle.textContent = 'Product';
            drawerDelete.classList.add('le-hidden');
            const reading = el('p', 'le-hint', 'Loading…');
            reading.setAttribute('role', 'status');
            drawerFields.scrollTop = 0;
            drawerFields.replaceChildren(reading);
            // no trail of the card's parts: the form is the product, whichever part was pressed
            setTrail(null);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
            let answer;
            try {
                answer = await productRecords();
            } catch (error) {
                if (current === opened) reading.textContent = error.message;

                return;
            }
            if (current !== opened) return;
            const product = (answer.products ?? []).find((one) => one.id === productId);
            if (!product) {
                // a gift card has no record: it is edited on its own page, where the Shop tab's Edit always went
                const listed = (window.liveEditShop?.products ?? []).find((one) => one.id === productId);
                const href = listed?.href ?? listed?.shown ?? (window.liveEditPages?.catalogue?.drawn ?? []).find((one) => one.id === productId)?.href;
                if (href && !pressed) {
                    window.location.href = href;

                    return;
                }
                /*
                 * Pressed before the shop's records were read (a gift voucher's name): its words are edited where
                 * they are. The records are read now, so the same press opens them, not an empty product form.
                 */
                if (pressed?.isConnected && recordIds && !recordIds.has(productId)) {
                    current = null;
                    closeDrawer();
                    pressed.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

                    return;
                }
                reading.textContent = 'This product is edited where it is on the page: click its words or photo there.';

                return;
            }
            const holder = el('div', 'le-product-holder');
            const builder = window.liveEditPages;
            const saved = [];
            // the record as Save wrote it, for its photos on the page
            let savedRecord = null;
            /*
             * A product sold by its card alone: the rest of its card in the form too (card-parts.js), what it serves,
             * what is in it, the extras it takes, read from the card on this page (owner, 14 Dec 2026, Ann's Kitchen:
             * "where are the items in the package"). The card pressed, else the first on the page.
             */
            const listed = (window.liveEditShop?.products ?? []).find((one) => one.id === productId) ?? {};
            // its card in a page: by its product, else by the list and item the host lists it at (a card in a collection
            // made in the editor, whose product is named after the card it was drawn from)
            const cardIn = (root) => root.querySelector(`main [data-edit-item][data-kit-product="${CSS.escape(productId)}"]`)
                ?? (listed.list && listed.item ? (() => {
                    const item = [...root.querySelectorAll('[data-edit-list]')].find((list) => list.dataset.editList === listed.list)
                        ?.querySelector(`:scope > [data-edit-item="${CSS.escape(listed.item)}"]`);

                    return item ? (item.matches('[data-kit-product]') ? item : item.querySelector('[data-kit-product]') ?? item) : null;
                })() : null);
            /*
             * Its card on another page (a dish on the menu, opened from the home page): read there, so its form is whole
             * wherever the owner is (owner, 16 Dec 2026: "a shop is a shop irrespective of which page i'm on").
             */
            const cardAway = async () => {
                const at = listed.shown;
                if (!at || pathOf(at) === pathOf(window.location.href)) return null;
                try {
                    const response = await fetch(at, { credentials: 'same-origin', headers: { Accept: 'text/html' } });
                    if (!response.ok) return null;
                    const root = new DOMParser().parseFromString(await response.text(), 'text/html');
                    await pagesForChoices(root);
                    const card = cardIn(root);

                    return card ? { card, root } : null;
                } catch {
                    return null;
                }
            };
            const here = product.card
                ? (pressed?.closest?.(`[data-edit-item][data-kit-product="${CSS.escape(productId)}"]`) ?? cardIn(document))
                : null;
            const away = product.card && !here ? await cardAway() : null;
            const cardHere = here ?? away?.card ?? null;
            const { copyOfItem } = cardHere ? await import('./content.js') : {};
            if (current !== opened) return;
            /*
             * The shop's own words (data-kit-shop-thing): a kitchen's form says Dish, Package or Extra, not Product, in its
             * title, its fields and its buttons (owner, 16 Dec 2026: "package edit should say package edit"; "not product";
             * "same as extras"; "dish is the language here not product"; "product can be good for others but it's not a food
             * language"). What a package is made of is said in the word of the shop's first section (a kitchen's dishes).
             */
            const thing = cardHere ? shopThingOf(cardHere) : 'product';
            const partThing = (() => {
                if (thing === 'product') return 'product';
                try {
                    const said = [...collectionsForTheShop().collections].filter((one) => one.thing && one.shopSection).sort((a, b) => (a.shopOrder ?? 99) - (b.shopOrder ?? 99));

                    return said[0]?.thing || thing;
                } catch {
                    return thing;
                }
            })();
            drawerTitle.textContent = thing.charAt(0).toUpperCase() + thing.slice(1);
            // back to where it was opened from: the Shop tab in a shop that has its own words, else Your products
            const backToShop = thing !== 'product' && drawerTabs.Shop;
            const back = el('button', 'le-link-btn le-product-back', backToShop ? '← Back to your shop' : '← Your products');
            back.type = 'button';
            back.addEventListener('click', () => {
                if (!backToShop) { void openProductsList(); return; }
                current = null;
                showTab('Shop');
                openDrawer();
            });
            drawerFields.replaceChildren(back, holder);
            const more = cardHere ? renderCardParts({
                card: cardHere,
                root: away?.root ?? document,
                record: product.card ?? {},
                focusOn: pressed,
                copyOf: copyOfItem,
                newId: (source) => copyId(source),
                save: async (key, value, what) => {
                    await saveSetting(key, value, `${what} of ${product.record?.name ?? 'the product'}`);
                    saved.push(key);
                },
                pageOf: (address) => {
                    const page = pageOfLink({ getAttribute: () => address }, builder?.pages ?? [], pageBase(builder, document.baseURI));

                    return page?.title ?? null;
                },
                // its groups of extras, each with its extras and prices, set up here (extrasHost)
                extras: window.liveEditPages ? extrasHost({ root: away?.root ?? document, awayAt: away ? listed.shown : null }) : null,
                thing,
            }) : null;
            if (more) current.restore = () => more.restore();
            renderProductForm({
                container: holder,
                product,
                more,
                thing,
                partThing,
                // one of the shop's own prices, to write a bare figure's currency like it
                priceSample: shopPriceSample(document, window.liveEditShop),
                // the shop's products, for what a package or bundle is made from (Made from)
                shopProducts: (window.liveEditShop?.recordsRead?.products ?? []).map((one) => ({ id: String(one.id), name: one.record?.name ?? '', price: one.record?.price ?? '' })),
                collections: choosableCollections(builder?.categories ?? []).map((one) => ({ id: one.id, title: one.title, productsKey: one.productsKey, has: one.has })),
                featured: builder?.featured?.key ? builder.featured : null,
                save: async (key, value) => {
                    await saveSetting(key, value, product.record?.name ?? 'the product');
                    saved.push(key);
                    if (key === product.key) try { savedRecord = JSON.parse(value); } catch { /* not a record */ }
                    await theShopListSays(key, value);
                },
                upload: async (file) => {
                    const body = new FormData();
                    body.append('file', file);
                    const response = await request('/live-edit/upload', { method: 'POST', body });

                    return (await response.json()).url;
                },
                // its video, up to 5 MB, beside its photos (owner, 16 Dec 2026), where the host keeps a product's video
                uploadVideo: answer.video === false ? null : async (file) => {
                    const body = new FormData();
                    body.append('file', file);
                    const response = await request('/live-edit/upload-video', { method: 'POST', body });

                    return (await response.json()).url;
                },
                ask: askTo,
                notify,
                // Remove background on each photo, where the site's AI can do it (credits.clean)
                cleanPhoto: credits?.clean ? removeTheBackground : null,
                // The page is drawn again by the design's own script (its prices, sale badges, filters, counts), so it
                // is asked again, faded across where the page allows it, and the owner is back where they were.
                done: (message) => {
                    savedTogether([...new Set(saved)], 'Product');
                    // in place where the design draws nothing of a sale itself as the page loads (owner, 16 Dec 2026:
                    // "nothing done on the drawer should reload for better UX")
                    // its photo on its cards straight away, as the host draws it from the record (owner, 17 Dec 2026:
                    // "while editing dish upload a photo needs publush to show and always asking for reloading")
                    const photosShown = () => showTheSavedPhotos(document, productId, savedRecord?.photos, answer.photoBase ?? '');
                    if (!saleDrawnByTheDesign()) { void backAfterTheDrawer(message, from, photosShown); return; }
                    sessionStorage.setItem('tb_editing', '1');
                    if (from) try { sessionStorage.setItem('le-open-tab', from); } catch { /* a convenience */ }
                    reloadWithToast(message);
                },
                // a card whose list the editor cannot find is deleted on its page (Delete this item)
                remove: product.card && !(product.list && product.item) ? null : async () => {
                    await deleteProduct(product);
                    const said = `${product.record?.name || 'The product'} is deleted from your shop.`;
                    sessionStorage.setItem('tb_editing', '1');
                    if (from) try { sessionStorage.setItem('le-open-tab', from); } catch { /* a convenience */ }
                    // on its own page, which is gone with it: to the shop, which shows what is left
                    const shop = product.href && pathOf(product.href) === pathOf(window.location.href)
                        ? (builder?.categories ?? []).find((one) => one.id === 'shop')?.href ?? builder?.editorBase ?? null
                        : null;
                    if (shop) {
                        sessionStorage.setItem('tb_toast', said);
                        window.location.href = shop;

                        return;
                    }
                    await backAfterTheDrawer(said, from);
                },
                join: answer.join,
                limits: answer.limits,
                photoBase: answer.photoBase ?? '',
            });
            /*
             * Where it sits in its list (a dish in its course, a package among the packages): Move, as every card's panel
             * has it. A press anywhere on a card sold by its card alone opens this form, so its list's own Move was out
             * of reach and a dish could not be put earlier or later in its course (Ann's Kitchen editor walk, 14 Dec
             * 2026; still so on 0.26.14, 18 Dec). Only the moves: the form has Delete, and a new one comes from the Shop
             * tab's Add, never a copy of this card's record.
             */
            if (here?.dataset?.editItem !== undefined && here.parentElement?.dataset?.editList) {
                const before = drawerFields.querySelector(':scope > .le-item-actions');
                listControlsFor(here, 'item');
                const block = drawerFields.querySelector(':scope > .le-item-actions');
                const moves = block && block !== before ? [...block.querySelectorAll('button[data-act="move"]')] : [];
                if (block && block !== before) block.remove();
                const place = placeOfCard(here, thing, moves);
                if (place) holder.append(place);
            }
            /*
             * Its collection, where the page draws its collections (data-kit-collection): chosen like Shopify's product
             * organisation, and moved with its record (moveToACollection).
             */
            const inCollections = shopCollectionsOnThePage();
            const its = inCollections.find((one) => one.products.some((one2) => one2.id === productId));
            if (its && inCollections.length > 1) {
                const box = el('div', 'le-field le-product-collection');
                const label = el('label', 'le-label', 'Category');
                const choice = el('select', 'le-input le-product-collection-choice');
                choice.id = 'le-product-collection';
                label.htmlFor = choice.id;
                for (const one of inCollections) {
                    const option = el('option', null, one.title);
                    option.value = one.key;
                    choice.append(option);
                }
                choice.value = its.key;
                const move = el('button', 'le-btn-outline le-product-collection-move', 'Move to this category');
                move.type = 'button';
                move.hidden = true;
                choice.addEventListener('change', () => { move.hidden = choice.value === its.key; });
                move.addEventListener('click', async () => {
                    move.disabled = true;
                    move.textContent = 'Moving…';
                    try {
                        const { to } = await moveToACollection(productId, choice.value);
                        backToTheShop(`${product.record?.name ?? 'The product'} is in “${to}” now ✓`);
                    } catch (error) {
                        notify(error.message);
                        move.disabled = false;
                        move.textContent = 'Move to this category';
                    }
                });
                box.append(label, choice, el('p', 'le-hint', 'The category customers find it in. Moving it keeps its photos, options and price.'), move);
                holder.prepend(box);
            }
        };
        /*
         * An own product's name and price, as its record now says them, in the shop's own list too: the Shop tab reads
         * that list (owner, 9 Dec 2026: renamed "Scratch out", the shop page said so and the Shop tab "Scratch out 2").
         */
        const theShopListSays = async (key, value) => {
            const catalogue = window.liveEditPages?.catalogue;
            const id = String(key).startsWith('shop.product:') ? String(key).slice('shop.product:'.length) : null;
            const item = id && catalogue?.key ? (catalogue.items ?? []).find((one) => one.id === id) : null;
            let record = null;
            try { record = JSON.parse(value); } catch { return; }
            if (!item || !record) return;
            const name = String(record.name ?? '').trim();
            const price = String(record.price ?? '').trim();
            if ((!name || name === item.name) && (!price || price === item.price)) return;
            const items = catalogue.items.map((one) => (one.id === id ? { ...one, ...(name ? { name } : {}), ...(price ? { price } : {}) } : one));
            await saveSetting(catalogue.key, JSON.stringify(items), `${name || item.name} in your shop`);
            catalogue.items.splice(0, catalogue.items.length, ...items);
        };
        /** Every product with its first photo, name and price (Edit products in the Shop tab), each opening its form. */
        const openProductsList = async () => {
            current = { kind: 'products-list' };
            const opened = current;
            drawerTitle.textContent = 'Products';
            drawerDelete.classList.add('le-hidden');
            const reading = el('p', 'le-hint', 'Loading your products…');
            reading.setAttribute('role', 'status');
            drawerFields.scrollTop = 0;
            drawerFields.replaceChildren(reading);
            setTrail(null);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
            let answer;
            try {
                answer = await productRecords();
            } catch (error) {
                if (current === opened) reading.textContent = error.message;

                return;
            }
            if (current !== opened) return;
            const back = el('button', 'le-link-btn le-product-back', '← Shop');
            back.type = 'button';
            back.addEventListener('click', () => { showTab('Shop'); openDrawer(); });
            const holder = el('div');
            drawerFields.replaceChildren(back, holder);
            renderProductsList({
                container: holder,
                products: answer.products ?? [],
                open: (product) => void openProductForm(product.id),
                // Add a product stays the Shop tab's (a name, a price and a photo, then this form for the rest)
                add: window.liveEditPages?.catalogue?.key && (window.liveEditPages.catalogue.likes ?? []).length ? () => { showTab('Shop'); openDrawer(); window.setTimeout(() => drawerFields.querySelector('.le-shop-add-product')?.click(), 0); } : null,
                alike: answer.alike ?? [],
                photoBase: answer.photoBase ?? '',
                giftCards: (window.liveEditShop?.products ?? []).filter((one) => one.gift && !(answer.products ?? []).some((record) => record.id === one.id)),
                removeGift: async (gift) => {
                    const name = gift.name || 'This gift card';
                    if (!await askTo({ title: `Delete “${name}”?`, subtitle: 'Its page goes, and its card in your shop. Nothing changes on your live website until you publish.', yes: 'Delete gift card', no: 'Keep it' })) return;
                    try {
                        await deleteProduct(gift);
                    } catch (error) {
                        notify(error.message);

                        return;
                    }
                    await backAfterTheDrawer(`${name} is deleted from your shop.`, 'Your products');
                },
            });
        };
        /** The product a click on the page is about: its record's parts, else a card, or the name, price or photos on its page. */
        const productPressed = (pressedOn) => {
            if (!productFormsHere() || !pressedOn?.closest) return null;
            /*
             * A styled choice: its radio is an invisible input stretched over the label (Arch Lash's treatments), so
             * the press lands on the input. It is a press on the product name the label holds.
             */
            const covered = pressedOn.matches?.('input') ? pressedOn.closest('label')?.querySelector('[data-kit-name]') : null;
            const target = covered ?? pressedOn;
            const marked = target.closest('[data-kit-record]');
            if (marked) return { id: marked.getAttribute('data-kit-record'), node: marked };
            const holder = target.closest('[data-kit-product]:not(button):not(a)');
            if (!holder || holder.closest('[data-gift], [data-giftcard]') || holder.querySelector('[data-gift]')) return null;
            if (recordIds && !recordIds.has(holder.getAttribute('data-kit-product'))) return null;
            // its own name, price or photo, even where its card is a button or a booking row's label (a voucher, a
            // treatment; owner, 10 Dec 2026: "just like only on shop can products be edited")
            const own = target.closest('[data-kit-name], [data-kit-price], [data-kit-sku], [data-kit-about], img, picture');
            if (own && holder.contains(own) && !own.closest('[data-kit-variant], [data-variant-row], [data-kit-sale], [data-kit-computed], select, textarea')) {
                return { id: holder.getAttribute('data-kit-product'), node: own };
            }
            /*
             * A product sold by its card alone: any part of its card opens its form, which holds the whole card
             * (card-parts.js); its Add to basket button and words worked out by the design stay as they were.
             */
            if (cardIds?.has(holder.getAttribute('data-kit-product'))) {
                if (target.closest('button, [data-kit-action], select, textarea, input, [data-kit-computed]:not([data-kit-from-page])')) return null;
                if (!holder.closest('[data-edit-item]') || holder.closest('[data-edit-item]') !== holder) return null;

                return { id: holder.getAttribute('data-kit-product'), node: target.closest('[data-edit], [data-edit-item]') ?? holder };
            }
            // a choice, a cart button, a sale's price: theirs, not the record's (a row that is itself the product is its)
            const theirs = target.closest('[data-kit-variant], [data-variant-row], button, input, select, textarea, label, [data-kit-sale]');
            if (theirs && (theirs === holder ? false : holder.contains(theirs) || !theirs.contains(holder))) return null;
            // the link to its page is the card; Add to bag and the rest are not
            const action = target.closest('[data-kit-action]');
            if (action && !/(^|\s)commerce\.product(\s|$)/.test(action.getAttribute('data-kit-action') ?? '')) return null;
            const card = Boolean(holder.closest('[data-item]'));
            const part = target.closest('[data-kit-name], [data-kit-price], [data-kit-sku], [data-kit-about], img, h1, picture');
            if (!card && !part) return null;

            return { id: holder.getAttribute('data-kit-product'), node: part ?? holder };
        };
        // read as editing starts, so a click on a product knows whether it has a form
        new MutationObserver(() => {
            if (productFormsHere() && document.body.classList.contains('editing')) void productRecords().catch(() => {});
        }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

        const editProducts = async ({ pressed = null, productId = null } = {}) => {
            current = { kind: 'products' };
            const opened = current;
            if (pressed) lastOpened = pressed;
            drawerTitle.textContent = 'Products';
            drawerDelete.classList.add('le-hidden');
            const reading = el('p', 'le-hint le-sale-reading', 'Loading your products…');
            reading.setAttribute('role', 'status');
            drawerFields.scrollTop = 0;
            drawerFields.replaceChildren(reading);
            setTrail(pressed);
            showTab('Edit');
            ui.drawerFoot.classList.add('le-hidden');
            openDrawer();
            drawer.classList.add('is-grid');
            ui.root.classList.add('le-grid-open');
            // wider than the sale's: seven columns, the product's name whole
            drawer.classList.add('is-products');
            const all = everyProduct();
            if (!all.length) {
                reading.textContent = 'Your shop has no products yet. Add one in the Shop tab.';

                return;
            }
            stockAsked ??= loadStock();
            await readProductPages(all, (done) => {
                if (current === opened) reading.textContent = `Loading your products: ${done} of ${all.length}…`;
            });
            // The stock is the host's; a slow answer opens the grid without its Stock column.
            const waited = await Promise.race([stockAsked, new Promise((resolve) => window.setTimeout(() => resolve(undefined), 2500))]);
            if (current !== opened) return;
            const stock = Array.isArray(waited) ? waited : null;
            const products = all.filter((product) => product.read);
            if (!products.length) {
                reading.textContent = 'None of your product pages could be read. Reload the page and try again.';

                return;
            }
            const collections = choosableCollections(window.liveEditPages?.categories ?? []);
            const featured = window.liveEditPages?.featured?.key ? window.liveEditPages.featured : null;
            const canMake = Boolean(window.liveEditPages && (window.liveEditPages.categories ?? []).some((c) => (c.copies ?? []).length));
            const rows = gridRows(products);
            const why = {
                collections: collections.length || canMake ? null : 'Your shop has no categories.',
                featured: featured ? null : 'Your home page has no row of products to feature them in. Add one from + Section on your home page.',
                stock: stock ? null : 'Stock is counted once your shop is published.',
            };
            const offered = COLUMNS.map((column) => column.id).filter((id) => !why[id]);
            let kept = null;
            try { kept = JSON.parse(localStorage.getItem(PRODUCT_COLUMNS) ?? 'null'); } catch { kept = null; }
            let shown = shownColumns(kept, offered);
            const picked = productId ? rows.findIndex((row) => row.kind === 'product' && products[row.p].id === productId) : -1;
            const opens = new Set();
            const lastPrice = new Map();

            const hint = el('p', 'le-hint', 'Edit products and sizes below. Save changes to update your shop, cards and checkout.');
            const tools = el('div', 'le-row le-products-tools');
            const collectionsManager = el('div', 'le-products-collection-manager');
            collectionsManager.hidden = true;
            const columnsButton = el('button', 'le-chip-btn le-products-columns-btn', 'Columns');
            columnsButton.type = 'button';
            columnsButton.setAttribute('aria-expanded', 'false');
            const columnsMenu = el('fieldset', 'le-products-columns');
            columnsMenu.hidden = true;
            columnsMenu.append(el('legend', 'le-label', 'Show these columns'));
            const applyColumns = (grid) => {
                COLUMNS.forEach((column) => grid.classList.toggle(`is-hide-${column.id}`, !shown.includes(column.id)));
            };
            for (const column of COLUMNS.filter((one) => !one.always)) {
                const line = el('label', `le-check${why[column.id] ? ' is-off' : ''}`);
                const tick = el('input');
                tick.type = 'checkbox';
                tick.value = column.id;
                tick.checked = shown.includes(column.id);
                tick.disabled = Boolean(why[column.id]);
                // a choice of how the grid looks, not a change to the shop: never "unsaved"
                ['input', 'change'].forEach((type) => tick.addEventListener(type, (event) => event.stopPropagation()));
                tick.addEventListener('change', () => {
                    shown = offered.filter((id) => id === 'name' || (id === column.id ? tick.checked : shown.includes(id)));
                    try { localStorage.setItem(PRODUCT_COLUMNS, JSON.stringify(shown)); } catch { /* shown as chosen until the page reloads */ }
                    applyColumns(grid);
                });
                line.append(tick, document.createTextNode(` ${column.head}`));
                if (why[column.id]) line.append(el('span', 'le-hint', why[column.id]));
                columnsMenu.append(line);
            }
            columnsButton.addEventListener('click', () => {
                columnsMenu.hidden = !columnsMenu.hidden;
                columnsButton.setAttribute('aria-expanded', String(!columnsMenu.hidden));
            });
            tools.append(columnsButton);
            const manage = el('button', 'le-chip-btn le-products-manage-collections', 'Manage categories');
            manage.type = 'button';
            manage.setAttribute('aria-expanded', 'false');
            manage.addEventListener('click', () => {
                if (grid.isChanged()) {
                    void askTo({ title: 'Save your changes first?', subtitle: 'Save the product changes in this grid before managing categories.', yes: 'Save changes', no: 'Keep editing', danger: false }).then((yes) => { if (yes) void grid.saveNow(); });
                    return;
                }
                collectionsManager.hidden = !collectionsManager.hidden;
                manage.setAttribute('aria-expanded', String(!collectionsManager.hidden));
                manage.textContent = collectionsManager.hidden ? 'Manage categories' : 'Hide categories';
                if (!collectionsManager.hidden) renderCollectionManager(grid, collectionsManager);
            });
            tools.append(manage);
            if (canMake) {
                const make = el('button', 'le-chip-btn le-products-new-collection', '+ New category');
                make.type = 'button';
                make.addEventListener('click', () => void newCollectionFrom(grid));
                tools.append(make);
            }

            const wordOf = (row, column) => {
                const read = products[row.p].read;
                if (row.kind === 'size') {
                    const size = read.sizes[row.s];
                    return column === 'name' ? size.labelPart : size[column] ?? null;
                }

                return read?.[column] ?? null;
            };
            // An SKU another row has: red, said in the cell, never refused (Shopify lets one repeat).
            const markShared = (table) => {
                const body = table.tBodies[0];
                if (!body) return;
                const said = [...body.rows].map((tr) => {
                    const cell = tr.cells[COL.sku];

                    return (cell?.querySelector('input')?.value ?? cell?.querySelector('.le-figures-read')?.textContent ?? '').trim();
                });
                const shared = sharedSkus(said);
                [...body.rows].forEach((tr, r) => {
                    const cell = tr.cells[COL.sku];
                    if (!cell) return;
                    const taken = shared.has(r);
                    cell.classList.toggle('is-taken', taken);
                    const box = cell.querySelector('input');
                    let note = cell.querySelector('.le-sku-taken');
                    if (taken && !note) {
                        note = el('span', 'le-sku-taken', SKU_TAKEN);
                        note.id = `le-sku-taken-${r}`;
                        cell.append(note);
                    } else if (!taken) note?.remove();
                    if (box) {
                        box.toggleAttribute('aria-invalid', taken);
                        if (taken) box.setAttribute('aria-describedby', note.id);
                        else box.removeAttribute('aria-describedby');
                    }
                });
            };

            const grid = renderDataGrid({
                heads: COLUMNS.map((column) => column.head),
                rows: rows.map((row) => rowCells(row, products, { collections, featured, stock })),
                fixedColumns: true,
                fixedRows: true,
                numbered: false,
                kinds: COLUMNS.map((column) => column.kind),
                nameColumn: COL.name,
                kindOf: (r, c) => {
                    const row = rows[r];
                    const product = products[row.p];
                    if (row.kind === 'size') {
                        if ([COL.photo, COL.collections, COL.featured].includes(c)) return 'blank';
                        if (c === COL.name && !product.read.sizes[row.s].labelPart?.key) return 'read';
                        if (c === COL.stock) return stock && stockOfSize(product, product.read.sizes[row.s], stock) ? null : 'blank';
                    } else if (c === COL.stock) {
                        return stock && stockFor(product, stock).own && !product.read.sizes.length ? null : 'blank';
                    } else if (c === COL.featured && !featured) {
                        return 'blank';
                    }
                    if ([COL.name, COL.price, COL.sku].includes(c)) {
                        const word = wordOf(row, ['name', 'price', 'sku'][[COL.name, COL.price, COL.sku].indexOf(c)]);
                        if (!word?.key) return word?.words ? 'read' : 'blank';
                    }

                    return null;
                },
                renderCell: (r, c, value) => {
                    const row = rows[r];
                    const product = products[row.p];
                    if (c === COL.options) {
                        const control = el('button', `le-chip-btn le-product-option-action${row.kind === 'size' ? ' le-product-option-remove' : ''}`);
                        control.type = 'button';
                        const size = row.kind === 'size' ? product.read.sizes[row.s] : null;
                        const listKey = size?.listKey || product.read.sizes.find((one) => one.listKey)?.listKey;
                        const itemId = size?.itemId || null;
                        control.textContent = row.kind === 'product' ? 'Add option' : 'Remove';
                        control.disabled = !listKey || (row.kind === 'size' && !itemId);
                        control.setAttribute('aria-label', row.kind === 'product' ? `Add an option to ${product.name}` : `Remove ${size?.label ?? 'option'} from ${product.name}`);
                        control.title = control.disabled ? 'This product page has no editable options list.' : control.getAttribute('aria-label');
                        control.addEventListener('click', async () => {
                            if (grid.isChanged()) {
                                const leave = await askTo({ title: 'Leave without saving?', subtitle: 'Your changes in this grid are not saved yet.', yes: 'Leave', no: 'Keep editing' });
                                if (!leave) return;
                            }
                            if (row.kind === 'size' && !await askTo({
                                title: 'Remove this size?',
                                subtitle: `${size.label} will be removed from ${product.name}. You can undo this change before publishing.`,
                                yes: 'Remove size',
                                no: 'Keep it',
                            })) return;
                            // The grid reads each product from its own page. The list editor acts on the page in the
                            // browser, so visit that product first when this row belongs to another page.
                            const productUrl = new URL(product.href, window.location.href);
                            if (productUrl.pathname !== window.location.pathname) {
                                try {
                                    sessionStorage.setItem('le-product-option-action', JSON.stringify({
                                        phase: 'edit', key: listKey,
                                        action: row.kind === 'product' ? 'add' : 'remove',
                                        confirmed: row.kind === 'size',
                                        ...(itemId ? { item_id: itemId } : {}), returnHref: window.location.href,
                                    }));
                                    sessionStorage.setItem('tb_editing', '1');
                                } catch { /* this browser keeps the current page */ }
                                window.location.href = product.href;
                                return;
                            }
                            const result = await chatAct({ type: 'list', key: listKey, action: row.kind === 'product' ? 'add' : 'remove', confirmed: row.kind === 'size', ...(itemId ? { item_id: itemId } : {}) });
                            if (!result?.ok) { ui.toast(result?.error || 'That option could not be changed.'); return; }
                            await backAfterTheDrawer(row.kind === 'product' ? `An option was added to ${product.name}. Edit its name, price and SKU in this grid.` : `An option was removed from ${product.name}.`, () => editProducts({ pressed }));
                        });

                        return control;
                    }
                    if (row.kind !== 'product') return null;
                    if (c === COL.photo) {
                        if (!value) return null;
                        // its photos are changed on its page, where they are: the photo opens it
                        const open = el('a', 'le-product-photo');
                        open.href = product.href;
                        open.title = `Open ${product.name} to change its photos`;
                        open.setAttribute('aria-label', `Open ${product.name} to change its photos`);
                        const img = el('img');
                        img.src = value;
                        img.alt = '';
                        img.loading = 'lazy';
                        open.append(img);
                        open.addEventListener('click', (event) => {
                            if (!grid.isChanged()) return;
                            event.preventDefault();
                            void askTo({ title: 'Leave without saving?', subtitle: 'Your changes in this grid are not saved yet.', yes: 'Leave', no: 'Keep editing' }).then((go) => {
                                if (go) { current = null; window.location.href = product.href; }
                            });
                        });

                        return open;
                    }
                    if (c === COL.collections && (collections.length || canMake)) {
                        const wrap = el('div', 'le-product-collections');
                        const toggle = el('button', 'le-product-collections-toggle');
                        toggle.type = 'button';
                        toggle.dataset.collectionsRow = String(r);
                        toggle.setAttribute('aria-expanded', opens.has(r) ? 'true' : 'false');
                        const words = el('span', 'le-product-collections-said', collectionsSaid(value, collections));
                        const sayToggle = () => toggle.setAttribute('aria-label', `${product.name}: categories, ${words.textContent}. ${opens.has(r) ? 'Hide' : 'Choose'}`);
                        sayToggle();
                        toggle.append(words, glyphIcon(opens.has(r) ? 'chevronDown' : 'chevronRight'));
                        wrap.append(toggle);
                        const list = el('div', 'le-product-collections-list');
                        list.setAttribute('role', 'group');
                        list.setAttribute('aria-label', `${product.name}: categories`);
                        list.hidden = !opens.has(r);
                        let ids = collectionsOfCell(value);
                        for (const collection of collections) {
                            const line = el('label', 'le-check');
                            const tick = el('input');
                            tick.type = 'checkbox';
                            tick.value = collection.id;
                            tick.checked = ids.includes(collection.id);
                            tick.addEventListener('change', () => {
                                ids = tick.checked ? [...ids, collection.id] : ids.filter((id) => id !== collection.id);
                                const cell = collectionsCell(collections.map((one) => one.id).filter((id) => ids.includes(id)));
                                grid.setCell(r, COL.collections, cell);
                                words.textContent = collectionsSaid(cell, collections);
                                sayToggle();
                            });
                            line.append(tick, document.createTextNode(` ${collection.title}`));
                            list.append(line);
                        }
                        if (canMake) {
                            const make = el('button', 'le-link-btn le-product-new-collection', '+ New category');
                            make.type = 'button';
                            make.setAttribute('aria-label', `Make a new category with ${product.name} in it`);
                            make.addEventListener('click', () => void newCollectionFrom(grid, product.id));
                            list.append(make);
                        }
                        toggle.addEventListener('click', () => {
                            if (opens.has(r)) opens.delete(r);
                            else opens.add(r);
                            list.hidden = !opens.has(r);
                            toggle.setAttribute('aria-expanded', String(opens.has(r)));
                            sayToggle();
                            toggle.lastChild?.replaceWith(glyphIcon(opens.has(r) ? 'chevronDown' : 'chevronRight'));
                        });
                        wrap.append(list);

                        return wrap;
                    }

                    return null;
                },
                afterDraw: (table) => {
                    const body = table.tBodies[0];
                    [...(body?.rows ?? [])].forEach((tr, r) => tr.classList.toggle('is-size', rows[r]?.kind === 'size'));
                    markShared(table);
                },
                mostRows: rows.length,
                rowNoun: 'product',
                picked: picked >= 0 ? picked : null,
                focus: picked >= 0 ? { row: picked, col: COL.price } : null,
                onCell: (r, c, cells, done) => {
                    const row = rows[r];
                    if (c !== COL.price || !done) return;
                    const word = wordOf(row, 'price');
                    const before = lastPrice.has(r) ? lastPrice.get(r) : word?.words ?? '';
                    const written = priceAsWritten(cells[c], word?.words || products[row.p].read.price.words);
                    if (written !== null) cells[c] = written;
                    lastPrice.set(r, cells[c]);
                    // a product's sizes priced as it was follow it, shown at once
                    if (row.kind === 'product' && written !== null) {
                        const now = grid.rowsNow();
                        const moved = keepSizesInStep(rows, (i) => now[i], r, before, written);
                        if (moved.length) {
                            window.setTimeout(() => grid.update((sizeCells, i) => {
                                if (moved.includes(i)) {
                                    sizeCells[COL.price] = now[i][COL.price];
                                    lastPrice.set(i, now[i][COL.price]);
                                }
                            }), 0);
                        }
                    }
                },
                onSave: async ({ rows: cells }) => {
                    const plan = productsPlan(products, rows, cells, { collections, featured, stock });
                    const counts = stockPlan(plan.stock);
                    if (plan.refused.length || counts.refused.length) return [...plan.refused, ...counts.refused];
                    if (current) current.dirty = false;
                    if (!plan.writes.length && !plan.lists.length && !counts.changes.length) {
                        closeDrawer(true);

                        return [];
                    }
                    if (counts.changes.length) {
                        await request('/live-edit/stock', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ changes: counts.changes }),
                        });
                    }
                    const keys = [];
                    const base = window.liveEditPages?.editorBase ?? '';
                    for (const { key, value, name, what } of plan.writes) {
                        const plain = parseEditKey(key).key;
                        const product = products.find((one) => one.name === name);
                        const pageId = String(product?.href ?? '').startsWith(base) ? String(product.href).slice(base.length).replace(/^\/+|\/+$/g, '') : '';
                        const unit = pageId ? `section:${pageId.replace(/\//g, '-')}.product` : null;
                        await patiently(() => request('/live-edit/setting', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                ...(unit ? { 'X-Live-Edit-Unit': encodeURIComponent(unit), 'X-Live-Edit-Unit-Label': encodeURIComponent(name) } : {}),
                                ...(what ? { 'X-Live-Edit-What': encodeURIComponent(what) } : {}),
                            },
                            body: JSON.stringify({ key: plain, value, locale: window.liveEditLocale }),
                        }));
                        keys.push(plain);
                    }
                    for (const { key, value, title } of plan.lists) {
                        await patiently(() => saveSetting(key, value, `the products in ${title}`));
                        keys.push(key);
                    }
                    const catalogue = window.liveEditPages?.catalogue;
                    if (catalogue?.key && Array.isArray(catalogue.items)) {
                        const renamed = new Map();
                        for (const product of products.filter((one) => one.own && one.read?.name?.key)) {
                            const nameKey = parseEditKey(product.read.name.key).key;
                            const write = plan.writes.find((one) => parseEditKey(one.key).key === nameKey);
                            if (write) renamed.set(product.id, write.value);
                        }
                        if (renamed.size) {
                            const items = catalogue.items.map((item) => renamed.has(item.id) ? { ...item, name: renamed.get(item.id) } : item);
                            await patiently(() => saveSetting(catalogue.key, JSON.stringify(items), 'product names'));
                            catalogue.items.splice(0, catalogue.items.length, ...items);
                            keys.push(catalogue.key);
                        }
                    }
                    savedTogether(keys, 'Products');
                    keepWithWrites(all, plan.writes);
                    const changed = new Set(plan.writes.map((write) => write.name)).size;
                    const said = [
                        changed ? `${changed} product${changed === 1 ? '' : 's'} changed.` : '',
                        plan.lists.length ? `${plan.lists.map((list) => list.title).join(', ')} updated.` : '',
                        counts.changes.length ? `Stock set for ${counts.changes.length}.` : '',
                    ].filter(Boolean).join(' ');
                    if (!saleDrawnByTheDesign()) { void backAfterTheDrawer(`Saved ✓ ${said}`, () => editProducts({ pressed })); return []; }
                    sessionStorage.setItem('tb_editing', '1');
                    try { sessionStorage.setItem('le-open-tab', 'Products'); } catch { /* a convenience */ }
                    reloadWithToast(`Saved ✓ ${said}`);

                    return [];
                },
            });
            grid.classList.add('le-products-grid');
            applyColumns(grid);
            grid.addEventListener('input', (event) => {
                if (event.target?.dataset?.col === String(COL.sku)) markShared(grid.querySelector('table'));
            });
            const after = el('p', 'le-hint le-sale-after', stock
                ? 'Changes are a draft until you press Publish, and Undo takes them all back. Stock is saved as soon as you press Save changes: it is not a draft, so Publish and Undo do not change it. Leave Stock empty if you do not count it.'
                : 'Changes are a draft until you press Publish, and Undo takes them all back.');
            drawerFields.replaceChildren(hint, tools, columnsMenu, collectionsManager, grid, after);
            if (picked >= 0) grid.querySelector('tr.is-picked')?.scrollIntoView?.({ block: 'nearest' });
        };

        /*
         * The editor's own label on every card (and product page) whose product is on sale: "On sale · ₦49,950 · ends
         * 31 Dec", "Sale starts 12 Nov", or "Sale ended", in the corner, never on the published page (owner, 8 Nov 2026:
         * "we should be able to know this is a card containing a sales product"). Pressing it opens the sale.
         */
        const saleLabels = el('div', 'le-sale-labels');
        ui.shadow.append(saleLabels);
        let labelled = [];
        const placeSaleLabels = () => {
            const editing = document.body.classList.contains('editing');
            saleLabels.hidden = !editing;
            if (!editing) return;
            labelled.forEach(({ node, label }) => {
                const rect = node.getBoundingClientRect();
                // out of the way of the outline and its name while that thing is pointed at
                const shown = rect.width > 4 && rect.height > 4 && rect.bottom > 0 && rect.top < window.innerHeight && hovered !== node && !node.contains(hovered);
                label.hidden = !shown;
                if (!shown) return;
                // a product page's price: above it, never over its words (the struck price); a card: in its own top
                // corner, over its photo, so nothing beside the card is covered
                const tall = label.offsetHeight || 22;
                const above = rect.top - tall - 4;
                const overPrice = node.matches('[data-kit-price]');
                label.style.top = `${overPrice && above >= 8 ? above : Math.max(0, rect.top + 8)}px`;
                label.style.left = `${Math.min(Math.max(4, overPrice ? rect.left : rect.left + 8), window.innerWidth - (label.offsetWidth || 200) - 4)}px`;
            });
        };
        const drawSaleLabels = async () => {
            if (!window.liveEditShop?.products?.length && !document.querySelector('[data-kit-sale]')) return;
            let products;
            try {
                products = await loadSaleProducts();
            } catch {
                return;
            }
            const today = todayIs();
            const byId = new Map(products.filter((product) => product.id).map((product) => [product.id, product]));
            const holders = [...document.querySelectorAll('[data-kit-product]:not(button):not(a)')]
                .filter((node) => !node.parentElement?.closest('[data-kit-product]:not(button):not(a)') && !node.querySelector('[data-kit-sale]'));
            // the product page open now: its label on its own price
            const here = products.find((product) => product.here);
            const lineHere = here && [...document.querySelectorAll('[data-kit-sale]')].find(saleLineEditable);
            const ownHere = lineHere ? (ownPriceOf(lineHere) ?? lineHere) : null;
            labelled = [...holders, ...(ownHere ? [ownHere] : [])].flatMap((node) => {
                const product = node === ownHere ? here : byId.get(node.dataset.kitProduct);
                const said = product && saleLabel(product.read, today);
                if (!said) return [];
                const label = el('button', `le-sale-label${said === 'Sale ended' ? ' is-ended' : ''}`, said);
                label.type = 'button';
                label.title = 'Edit the flash sale';
                label.addEventListener('click', (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    void editFlashSale({ pressed: node, productId: product.id || null, here: product.here });
                });

                return [{ node, label }];
            });
            saleLabels.replaceChildren(...labelled.map(({ label }) => label));
            placeSaleLabels();
        };
        window.addEventListener('scroll', () => requestAnimationFrame(placeSaleLabels), { passive: true });
        document.addEventListener('pointerover', () => requestAnimationFrame(placeSaleLabels), { passive: true });
        window.addEventListener('resize', () => requestAnimationFrame(placeSaleLabels));
        // Read once editing starts (a visitor's page view never reads every product).
        let labelsDrawn = false;
        const whenEditing = () => {
            if (!labelsDrawn && document.body.classList.contains('editing')) {
                labelsDrawn = true;
                void drawSaleLabels();
            }
            requestAnimationFrame(placeSaleLabels);
        };
        new MutationObserver(whenEditing).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        setTimeout(whenEditing, 600);

        /** A table's cell: the row and the column it sits in, kept in step. */
        const appendTableControls = (element) => {
            const block = renderTableControls({ element, ...dataDeps() });
            if (!block) return;
            // A cell's own words come first, ready to type in; its row and column controls follow them.
            const words = drawerFields.querySelector('textarea[name="value"]');
            const field = words?.closest('.le-field');
            if (field) {
                field.after(block);
            } else {
                drawerFields.prepend(block);
            }
        };

        const editStyle = (element) => {
            current = { kind: 'style' };
            // A chip carries data-style-edit; a styleable element carries data-style.
            const styleKey = element.dataset.styleEdit ?? element.dataset.style;
            // a list is called what its design calls it ("People"), never "List"
            drawerTitle.textContent = element.dataset.editLabel ?? (element.dataset.editList !== undefined ? element.dataset.editListLabel : null) ?? describeElement(element);
            drawerFields.replaceChildren();
            drawerDelete.classList.add('le-hidden');
            finishPanel(element, { styleKey });
        };

        const editList = (list) => {
            current = { kind: 'list' };
            const name = list.dataset.editListLabel
                || list.getAttribute('aria-label')
                || (list.dataset.editListKind === 'sections'
                    ? 'Page sections'
                    : list.closest('nav')
                        ? 'Navigation items'
                        : list.closest('footer') ? 'Footer items' : 'List items');
            drawerTitle.textContent = name;
            drawerFields.replaceChildren();
            drawerDelete.classList.add('le-hidden');
            finishPanel(list);
        };

        /**
         * Pick a new icon by looking at icons, not by typing a class name.
         *
         * Each choice is drawn with the element's own classes and only the name
         * swapped, so what the grid shows is exactly what the page will show.
         */
        /**
         * Which of the theme's icons this element's font can actually draw.
         *
         * A theme usually pins one face of an icon font to a class ("Font
         * Awesome 5 Free" at weight 400, say), and that face holds only some of
         * the names the stylesheet defines. Offering the rest would fill the
         * picker with blank squares that stay blank once chosen, so each glyph
         * is measured first and only those that actually put ink down are
         * offered.
         */
        /** The face an element's ::before actually draws with. */
        const iconFontOf = (element) => {
            const before = getComputedStyle(element, '::before');

            return `${before.fontStyle} ${before.fontWeight} 20px ${before.fontFamily}`;
        };

        /**
         * Which of an element's classes decide the face it draws with.
         *
         * Found by experiment rather than by knowing the theme: each class is
         * taken off a hidden copy in turn, and the ones that change the face are
         * the ones that chose it. That is what lets an icon be moved between a
         * theme's own variants without naming any of them.
         */
        const faceClassesOf = (element, nameToken) => {
            const probe = element.cloneNode(false);
            probe.removeAttribute('data-edit-icon');
            Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none' });
            (element.parentNode ?? document.body).append(probe);

            const face = iconFontOf(probe);
            const responsible = [];
            [...probe.classList].forEach((name) => {
                if (name === nameToken) return;
                probe.classList.remove(name);
                if (iconFontOf(probe) !== face) responsible.push(name);
                probe.classList.add(name);
            });
            probe.remove();

            return responsible;
        };

        /**
         * The class list that puts `name` on this element using another
         * variant's face: the element's own face classes give way to theirs,
         * and everything the theme used for decoration stays.
         */
        const classListUsing = (element, variant, name, was) => classListWith(
            [...element.classList],
            name,
            was,
            faceClassesOf(element, was),
            faceClassesOf(variant, variant.dataset.editIconCurrent)
        );

        const drawableIn = (icons, font) => {
            const context = document.createElement('canvas').getContext('2d');
            context.font = font;

            return icons.filter(({ glyph }) => {
                const measured = context.measureText(glyph);
                // A name the face does not draw still has an advance width, so
                // only the ink the glyph actually puts down settles it.
                return (measured.actualBoundingBoxAscent || 0) + (measured.actualBoundingBoxDescent || 0) > 0;
            });
        };

        /**
         * Pick a new icon by looking at icons, not by typing a class name.
         *
         * The glyphs are drawn with the element's own icon font rather than by
         * borrowing the theme's stylesheet, which would drag the theme's
         * styling into this panel along with it.
         */
        const editIcon = async (element) => {
            const was = element.dataset.editIconCurrent;
            current = { kind: 'icon', key: element.dataset.editIcon.replace(/^setting:/, ''), value: was, element };
            drawerTitle.textContent = 'Icon';
            drawerFields.replaceChildren();
            drawerDelete.classList.add('le-hidden');

            const font = iconFontOf(element);
            const catalogue = await iconCatalogue();
            // The drawer may have moved on while the stylesheets were read.
            if (current?.element !== element) return;

            // A theme often pins one face of its icon font to each class it
            // uses, so the page itself shows what else is reachable: every
            // distinct face among its icons is offered, and choosing from one
            // brings that variant's classes along.
            const faces = new Map([[font, null]]);
            document.querySelectorAll('[data-edit-icon]').forEach((other) => {
                const face = iconFontOf(other);
                if (!faces.has(face)) faces.set(face, other);
            });

            const icons = orderedIcons(
                [...faces].map(([face, variant]) => ({ face, variant, icons: drawableIn(catalogue, face) }))
            );

            if (icons.length === 0) {
                const hint = document.createElement('div');
                hint.className = 'le-hint';
                hint.textContent = 'This theme loads its icons from somewhere this page cannot read, so they cannot be listed. Type the icon name instead.';
                const field = document.createElement('label');
                field.className = 'le-field';
                field.append('Icon name');
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'le-input';
                input.value = was ?? '';
                input.addEventListener('input', () => {
                    current.value = input.value.trim();
                    current.dirty = true;
                });
                field.append(input, hint);
                drawerFields.append(field);
                finishPanel(element);

                return;
            }

            // What the theme had here, to rebuild from on every pick and to put
            // back if the panel is closed without saving.
            const untouched = element.className;
            current.restore = () => {
                element.className = untouched;
                element.dataset.editIconCurrent = was;
            };

            const search = document.createElement('input');
            search.type = 'search';
            search.className = 'le-input';
            search.placeholder = `Search ${icons.length} icons\u2026`;

            const grid = document.createElement('div');
            grid.className = 'le-icon-grid';

            const more = document.createElement('div');
            more.className = 'le-hint';

            const LIMIT = 400;
            const draw = (filter) => {
                const term = filter.trim().toLowerCase().replace(/\s+/g, '-');
                const shown = term ? icons.filter(({ name }) => name.includes(term)) : icons;
                grid.replaceChildren();
                shown.slice(0, LIMIT).forEach(({ name, glyph, face, variant }) => {
                    const choice = document.createElement('button');
                    choice.type = 'button';
                    choice.className = 'le-icon-choice';
                    choice.title = name.replace(/^[a-z]+-/, '').replace(/-/g, ' ');
                    choice.classList.toggle('is-current', name === was);
                    choice.style.font = face;
                    choice.textContent = glyph;
                    choice.addEventListener('click', () => {
                        // Always build from the theme's own classes, so picking
                        // twice does not stack one variant on top of another.
                        element.className = untouched;
                        element.dataset.editIconCurrent = was;
                        // Show the change on the page straight away.
                        const value = variant ? classListUsing(element, variant, name, was) : name;
                        if (variant) element.className = value;
                        else element.classList.replace(was, name);
                        element.dataset.editIconCurrent = name;
                        current.value = value;
                        current.dirty = true;
                        grid.querySelectorAll('.le-icon-choice').forEach((other) => other.classList.remove('is-current'));
                        choice.classList.add('is-current');
                    });
                    grid.append(choice);
                });
                if (shown.length === 0) {
                    const empty = document.createElement('div');
                    empty.className = 'le-hint';
                    empty.textContent = 'No icon matches that name.';
                    grid.append(empty);
                }
                // Say so rather than stopping silently, which reads as "that is
                // all there is".
                more.textContent = shown.length > LIMIT
                    ? `Showing ${LIMIT} of ${shown.length}. Type to narrow it down.`
                    : '';
            };

            search.addEventListener('input', () => draw(search.value));
            draw('');
            drawerFields.append(search, grid, more);
            finishPanel(element);
        };

        /**
         * Swap an inline drawing.
         *
         * The page is the catalogue, as it is for an icon font: whatever
         * drawings the theme already uses are the ones that will look right in
         * it. Pasting one is there for anything else, and the server rebuilds
         * whatever arrives from an allowed list before it reaches a page.
         */
        const editDrawing = async (element) => {
            const was = element.outerHTML;
            current = { kind: 'setting', key: element.dataset.editSvg.replace(/^setting:/, ''), element };
            drawerTitle.textContent = element.dataset.editLabel ?? 'Drawing';
            drawerFields.replaceChildren();
            drawerDelete.classList.add('le-hidden');
            const loading = document.createElement('div');
            loading.className = 'le-hint';
            loading.textContent = 'Loading the icon library…';
            drawerFields.append(loading);

            // The broad icon set is a separate small chunk. Fetch it only when
            // somebody opens this picker; normal page views and opening other
            // edit fields do no extra work or network requests.
            const iconLibraryUrl = new URL('./icon-library.js', import.meta.url).href;
            const { iconLibrary = [] } = await import(iconLibraryUrl).catch(() => ({}));
            if (current?.element !== element) return;
            drawerFields.replaceChildren();

            // Put back the drawing that is on the page now, not `element`: choosing one replaces the node, so
            // the original is detached, and setting outerHTML on a detached node throws. That throw, from the
            // drawer closing after a save, sent every saved drawing down the reload fallback.
            const restore = () => {
                const live = document.querySelector(`[data-edit-svg="${element.dataset.editSvg}"]`);
                if (live?.isConnected) live.outerHTML = was;
            };
            current.restore = restore;

            // One of each distinct drawing on the page, the current one first. Icon-sized ones only: a map, a
            // chart or a diagram (words of its own, or bigger than an icon) is not something to put in its place.
            const seen = new Set();
            const drawings = [];
            document.querySelectorAll('svg').forEach((svg) => {
                const markup = svg.outerHTML;
                const shape = markup.replace(/\s+(class|style|width|height|data-[\w-]+)="[^"]*"/g, '');
                const box = svg.getBoundingClientRect();
                if (seen.has(shape) || box.width < 4) return;
                if (svg !== element && (box.width > 96 || box.height > 96 || svg.querySelector('text, image, foreignObject'))) return;
                seen.add(shape);
                drawings.push(markup);
            });

            const chooseDrawing = (markup, choice) => {
                current.value = markup;
                current.dirty = true;
                // Show the change on the page straight away, keeping its size,
                // editor identity, and accessibility information.
                const live = document.querySelector(`[data-edit-svg="${element.dataset.editSvg}"]`) ?? element;
                // A drawing copied from the page has no xmlns (HTML writes none): read as XML without it, it became a
                // plain element in no namespace, which draws nothing and has no dataset (svg.js, withSvgNamespace).
                const next = new DOMParser().parseFromString(withSvgNamespace(markup), 'image/svg+xml').documentElement;
                ['class', 'width', 'height', 'style', 'role', 'aria-label', 'aria-hidden', 'focusable', 'data-edit-svg', 'data-edit-label']
                    .forEach((name) => {
                        if (live.hasAttribute(name)) next.setAttribute(name, live.getAttribute(name));
                    });
                live.replaceWith(next);
                choice?.parentElement?.querySelectorAll('.le-icon-choice').forEach((other) => other.classList.remove('is-current'));
                choice?.classList.add('is-current');
            };

            const libraryHeading = document.createElement('div');
            libraryHeading.className = 'le-section-heading';
            libraryHeading.textContent = `Icon library (${iconLibrary.length})`;

            const librarySearch = document.createElement('input');
            librarySearch.type = 'search';
            librarySearch.className = 'le-input';
            librarySearch.placeholder = 'Search the icon library…';
            librarySearch.setAttribute('aria-label', 'Search the icon library');

            const libraryGrid = document.createElement('div');
            libraryGrid.className = 'le-icon-grid';

            const libraryHint = document.createElement('div');
            libraryHint.className = 'le-hint';

            const drawLibrary = (query = '') => {
                const term = query.trim().toLowerCase();
                const matches = iconLibrary.filter(({ name }) => name.toLowerCase().includes(term));
                libraryGrid.replaceChildren();
                matches.forEach(({ name, markup }) => {
                    const choice = document.createElement('button');
                    choice.type = 'button';
                    choice.className = 'le-icon-choice';
                    choice.title = name;
                    choice.setAttribute('aria-label', name);
                    choice.innerHTML = markup;
                    const drawn = choice.firstElementChild;
                    drawn?.setAttribute('width', '20');
                    drawn?.setAttribute('height', '20');
                    choice.addEventListener('click', () => chooseDrawing(markup, choice));
                    libraryGrid.append(choice);
                });
                libraryHint.textContent = matches.length ? '' : 'No library icons match that name.';
            };

            librarySearch.addEventListener('input', () => drawLibrary(librarySearch.value));
            drawLibrary();

            const pageHeading = document.createElement('div');
            pageHeading.className = 'le-section-heading';
            pageHeading.textContent = drawings.length ? 'Drawings on this site' : 'No drawings on this site';

            const grid = document.createElement('div');
            grid.className = 'le-icon-grid';

            drawings.slice(0, 120).forEach((markup, index) => {
                const choice = document.createElement('button');
                choice.type = 'button';
                choice.className = 'le-icon-choice';
                choice.title = `Drawing ${index + 1} from this site`;
                choice.setAttribute('aria-label', choice.title);
                choice.innerHTML = markup;
                const drawn = choice.firstElementChild;
                if (drawn) {
                    drawn.removeAttribute('class');
                    drawn.setAttribute('width', '20');
                    drawn.setAttribute('height', '20');
                }
                choice.classList.toggle('is-current', markup === was);
                choice.classList.toggle('is-light', /(?:fill|stroke|color)\s*[=:]\s*["']?\s*(?:#fff\b|#ffffff\b|white\b)/i.test(markup) && !/(?:fill|stroke)\s*=\s*["']?\s*(?:#0|#1|#2|#3|black|currentColor)/i.test(markup));
                choice.addEventListener('click', () => {
                    chooseDrawing(markup, choice);
                });
                grid.append(choice);
            });

            const pasteWrap = document.createElement('label');
            pasteWrap.className = 'le-field le-divided';
            pasteWrap.append('Or paste an SVG');
            const paste = document.createElement('textarea');
            paste.className = 'le-input le-prose';
            paste.placeholder = '<svg viewBox="0 0 24 24">…</svg>';
            paste.addEventListener('input', () => {
                if (paste.value.trim() === '') return;
                current.value = paste.value.trim();
                current.dirty = true;
            });
            const note = document.createElement('div');
            note.className = 'le-hint';
            note.textContent = 'Anything that could run or fetch is stripped before it is saved.';
            pasteWrap.append(paste, note);

            const heading = document.createElement('div');
            heading.className = 'le-section-heading';
            heading.textContent = 'Use a custom SVG';

            drawerFields.append(libraryHeading, librarySearch, libraryGrid, libraryHint, pageHeading, grid, heading, pasteWrap);
            finishPanel(element);
        };

        const editImage = (element) => {
            if (saidFromTheLink(element)) return;
            // A background reuses the image endpoint — it's a setting holding a URL,
            // rendered as a CSS background rather than an <img>. It skips the alt/
            // title fields (a background isn't a content image).
            const isBackground = element.dataset.editKind === 'background';
            current = { kind: 'image', target: element.dataset.editImg ?? element.dataset.editBg, element };
            drawerTitle.textContent = element.dataset.editLabel ?? (element.hasAttribute('data-video-open') ? 'Video poster' : (isBackground ? 'Background photo' : 'Photo'));
            drawerFields.replaceChildren();
            drawerDelete.classList.add('le-hidden');
            const slide = element.closest?.('[data-slide][data-edit-slide-caption]');
            const captionMarker = slide?.dataset.editSlideCaption ?? '';
            const captionKey = captionMarker.startsWith('setting:') ? captionMarker.slice('setting:'.length) : '';

            const preview = document.createElement('div');
            preview.className = 'le-preview';
            const previewImg = document.createElement('img');
            previewImg.alt = '';
            previewImg.className = '';
            /*
             * What the page is showing right now, not what it showed when it
             * was tagged.
             *
             * `data-edit-preview` is written by the mapper at tag time and is
             * the right thing to fall back to - a lazily-loaded image's own
             * `src` can still be a placeholder when somebody clicks it. But
             * read alone it goes stale the moment a picture is replaced, and
             * then the drawer shows the client the picture they have just
             * got rid of. Reported from a real site: it reads as a save that
             * did not take, and the natural response is to replace it again.
             */
            const showing = isBackground
                ? currentImageOf(element)
                : (element.currentSrc || element.getAttribute('src') || '');

            const usable = showing && !showing.startsWith('data:') ? showing : '';
            const currentSrc = usable || element.dataset.editPreview;
            if (currentSrc) {
                previewImg.src = currentSrc;
                preview.append(previewImg);
            } else {
                preview.textContent = 'No image yet';
            
            }
            /**
             * Say when a picture will lose most of itself in this spot.
             *
             * A spot keeps its shape, so a wide photograph in a tall one is cut
             * rather than squashed. For a file we store, the owner is handed the
             * crop tool and chooses what to keep. For a free photograph or a
             * pasted address there is nothing of ours to cut, so the middle is
             * taken and nothing said: a 1080x608 photograph in a 4:5 spot loses
             * 55% of its width, and the owner finds out by looking at the page.
             *
             * We cannot crop what we do not hold, but we can say so while they
             * can still choose a different picture.
             */
            const sayIfItWillBeCut = (src) => {
                drawerFields.querySelectorAll('.le-will-cut').forEach((said) => said.remove());

                const spot = whatIsThereNow(current.element);

                if (!spot || !src || src.startsWith('blob:')) {
                    return;
                }

                const measuring = new Image();
                measuring.onload = () => {
                    const fit = howMuchSurvives({ width: measuring.naturalWidth, height: measuring.naturalHeight }, spot);

                    // A third is the point where somebody notices; below that it is a different picture.
                    if (!fit || fit.lost < 33) {
                        return;
                    }

                    const said = el(
                        'div',
                        'le-hint le-hint--warn le-will-cut',
                        `This spot is a different shape, so about ${fit.lost}% of this picture is cut off its ${fit.cut}. A picture shaped more like the spot keeps more of itself.`,
                    );
                    drawerFields.prepend(said);
                };
                measuring.src = src;
            };

            /*
             * The page shows the picture chosen, not only this panel (first-time owner walk, 7 Nov 2026: the hero kept
             * the old photo until a reload, while the panel said "This is a preview"). A srcset or a <picture>'s sources
             * outrank src, so they are set aside while it is previewed; all of it is put back on Discard, and replaced
             * by what was saved on Save, as words are.
             */
            let pagePutBack = null;
            const previewOnThePage = (src) => {
                const target = current?.element;
                if (!target?.isConnected) return;
                if (!pagePutBack) {
                    const isImage = target.tagName === 'IMG';
                    const sources = isImage && target.parentElement?.tagName === 'PICTURE'
                        ? [...target.parentElement.children].filter((child) => child.tagName === 'SOURCE') : [];
                    const was = isImage
                        ? { src: target.getAttribute('src'), srcset: target.getAttribute('srcset'), sizes: target.getAttribute('sizes'), sources: sources.map((source) => [source, source.getAttribute('srcset')]) }
                        : { background: target.style.backgroundImage };
                    pagePutBack = () => {
                        if (!target.isConnected) return;
                        if (!isImage) { target.style.backgroundImage = was.background; return; }
                        for (const [name, value] of [['src', was.src], ['srcset', was.srcset], ['sizes', was.sizes]]) {
                            if (value === null) target.removeAttribute(name); else target.setAttribute(name, value);
                        }
                        was.sources.forEach(([source, value]) => { if (value !== null) source.setAttribute('srcset', value); });
                    };
                    const restoreBefore = current.restore;
                    current.restore = () => { pagePutBack?.(); restoreBefore?.(); };
                }
                if (target.tagName === 'IMG') {
                    target.removeAttribute('srcset');
                    target.removeAttribute('sizes');
                    if (target.parentElement?.tagName === 'PICTURE') {
                        [...target.parentElement.children].filter((child) => child.tagName === 'SOURCE').forEach((source) => source.setAttribute('srcset', src));
                    }
                    target.src = src;
                } else {
                    target.style.backgroundImage = `url("${String(src).replace(/"/g, '%22')}")`;
                }
            };
            const showPreview = (src) => {
                preview.replaceChildren(previewImg);
                previewImg.src = src;
                sayIfItWillBeCut(src);
                previewOnThePage(src);
            };

            const fileWrap = uploadWidget({
                onFile: (file) => showPreview(URL.createObjectURL(file)),
            });

            const urlWrap = document.createElement('label');
            urlWrap.className = 'le-field';
            urlWrap.append('Or paste an image URL');
            const urlInput = document.createElement('input');
            urlInput.type = 'url';
            urlInput.placeholder = 'https://...';
            urlInput.className = 'le-input';
            urlInput.addEventListener('change', () => {
                const value = urlInput.value.trim();
                if (value) showPreview(value.startsWith('http') ? value : `https://${value}`);
            });
            urlWrap.append(urlInput);

            const note = document.createElement('div');
            note.className = 'le-hint';
            note.textContent = 'Nothing changes on your site until you publish.';

            const textInput = (name, label, value, hint) => {
                const w = document.createElement('label');
                w.className = 'le-field le-divided';
                w.append(label);
                // two lines that grow, so a description is read whole, never cut at the box's edge
                const input = document.createElement('textarea');
                input.rows = 2;
                input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${input.scrollHeight + 2}px`; });
                input.dataset.imgAttr = name;
                input.value = value ?? '';
                // What it said when the panel opened, so saving can tell a
                // field somebody typed in from one they only looked at.
                input.dataset.imgAttrWas = value ?? '';
                input.className = 'le-input';
                w.append(input);
                if (hint) {
                    const h = document.createElement('span');
                    h.className = 'le-hint';
                    h.textContent = hint;
                    w.append(h);
                }
                return w;
            };

            /*
             * The three ways to get a picture, in the order worth trying.
             *
             * The drawer could already take a file or a pasted address, which
             * covers somebody who has the photograph and somebody who has the
             * link. It covered nobody who has neither — which is most people,
             * and the reason a half-finished site has a grey rectangle where
             * the hero should be. These open the picker on the right tab and
             * hand what is chosen back to the fields below, so it saves the
             * same way a pasted address does.
             */
            const ways = el('div', 'le-ways');

            /**
             * Mark the drawer as holding a picture that has not been saved.
             *
             * One line, above the fields, removed when the drawer moves on.
             * It exists because the preview is convincing: the page shows the
             * new picture the moment it is chosen, and without a word saying
             * otherwise that is indistinguishable from having saved it.
             */
            const staged = () => {
                drawerFields.querySelectorAll('.le-staged').forEach((held) => held.remove());

                const said = el(
                    'div',
                    'le-hint le-staged',
                    'This is a preview. Press Save changes to keep it.',
                );

                drawerFields.prepend(said);
            };

            /**
             * Choose which part of a picture to keep.
             *
             * Automatic fitting takes the middle. That is right most of the
             * time and wrong in the one way that matters - a face or a product
             * off to one side is exactly what the middle cuts off - and it is
             * the only thing about fitting a client ever needs to overrule.
             *
             * The rectangle is locked to the shape of the spot, because the
             * spot's shape is not negotiable: the design decides it, and a free
             * rectangle would only let somebody choose a shape that then gets
             * cropped again. What they are choosing is where, not what shape.
             *
             * Measured in the file's own pixels on the way out, since the
             * picture here is scaled to fit a panel and the server has never
             * seen that panel.
             *
             * Resolves to a rectangle, or null for "the whole picture", which
             * is the same as never having opened this.
             */
            const chooseTheCrop = (file, ratio) => new Promise((settle) => {
                const sheet = ui.modal({
                    title: 'Which part of the picture?',
                    subtitle: 'The shape is the spot it has to fill. Drag to choose what stays in it.',
                });

                const stage = el('div', 'le-crop-stage');
                stage.style.cssText = 'position:relative;display:inline-block;max-width:100%;line-height:0;touch-action:none;';

                const shot = document.createElement('img');
                shot.alt = '';
                shot.style.cssText = 'max-width:100%;max-height:52vh;display:block;';
                shot.src = URL.createObjectURL(file);

                const frame = el('div', 'le-crop-frame');
                frame.style.cssText = 'position:absolute;border:2px solid #fff;box-shadow:0 0 0 9999px rgba(0,0,0,.45);cursor:move;';

                stage.append(shot, frame);
                sheet.body.append(stage);

                const row = el('div', 'le-row');
                row.style.marginTop = '14px';
                const use = el('button', 'le-btn-publish', 'Use this part');
                use.type = 'button';
                const whole = el('button', 'le-btn-outline', 'Whole picture');
                whole.type = 'button';
                row.append(use, whole);
                sheet.body.append(row);

                // Where the frame sits, in the displayed picture's pixels.
                let at = { x: 0, y: 0, width: 0, height: 0 };

                const paint = () => {
                    frame.style.left = `${at.x}px`;
                    frame.style.top = `${at.y}px`;
                    frame.style.width = `${at.width}px`;
                    frame.style.height = `${at.height}px`;
                };

                const startCentred = () => {
                    at = biggestThatFits({ width: shot.clientWidth, height: shot.clientHeight }, ratio);
                    paint();
                };

                shot.addEventListener('load', startCentred);

                // Dragging moves it and never lets it leave the picture: a
                // rectangle half off the edge is a crop with a transparent
                // strip down one side, which nobody chose on purpose.
                let from = null;

                frame.addEventListener('pointerdown', (event) => {
                    from = { x: event.clientX, y: event.clientY, at: { ...at } };
                    frame.setPointerCapture(event.pointerId);
                    event.preventDefault();
                });

                frame.addEventListener('pointermove', (event) => {
                    if (!from) return;

                    at = movedWithin(
                        from.at,
                        { x: event.clientX - from.x, y: event.clientY - from.y },
                        { width: shot.clientWidth, height: shot.clientHeight },
                    );
                    paint();
                });

                frame.addEventListener('pointerup', () => { from = null; });

                const finish = (rectangle) => {
                    URL.revokeObjectURL(shot.src);
                    sheet.close();
                    settle(rectangle);
                };

                use.addEventListener('click', () => {
                    // Into the file's own pixels. The picture on screen was
                    // scaled to fit a panel the server has never seen.
                    finish(inSourcePixels(at, shot.clientWidth, shot.naturalWidth));
                });

                /*
                 * The whole picture, and it has to be distinguishable from
                 * dismissing this sheet.
                 *
                 * Both used to resolve to null, and null means "no rectangle
                 * chosen", which the server reads as "take the middle of it,
                 * cut to the shape of the spot". So a button labelled Whole
                 * picture cropped the picture, and a client who uploaded a
                 * 4000px photograph into a 644px slot got 644px of its middle.
                 * Reported as exactly that: upload is limited to the size that
                 * was there before, and only on upload, because a free
                 * photograph is pointed at rather than stored and never passes
                 * through any of this.
                 */
                whole.addEventListener('click', () => finish(WHOLE_PICTURE));
            });

            const takeChosen = ({ url, file, credit, alt, creditBy, creditUrl, creditSource, creditSourceUrl }) => {
                // A crop belongs to the picture it was drawn on. Cleared
                // first, so one chosen for the last picture cannot be sent
                // with this one.
                current.crop = null;

                if (file) {
                    const transfer = new DataTransfer();
                    transfer.items.add(file);
                    fileWrap.querySelector('input[type=file]').files = transfer.files;
                    showPreview(URL.createObjectURL(file));

                    /*
                     * Only for a file we are going to store.
                     *
                     * A pasted address and a free photograph are pointed at
                     * rather than kept, so there is nothing of ours to cut -
                     * and a crop tool that silently does nothing is worse than
                     * one that was never offered.
                     */
                    const spot = whatIsThereNow(current.element);

                    if (spot) {
                        void chooseTheCrop(file, spot.width / spot.height)
                            .then((rectangle) => { current.crop = rectangle; });
                    }
                } else if (url) {
                    urlInput.value = url;
                    showPreview(url);
                }

                // A description somebody else already wrote beats an empty
                // field, and the alt box is saved whether or not it was
                // touched.
                const altBox = drawerFields.querySelector('[data-img-attr="alt"]');
                if (alt && altBox && altBox.value.trim() === '') altBox.value = alt;

                // Who took it, carried into the fields the save sends. Not the
                // tooltip: a licence obligation that only appears on hover is
                // not met, and it was the platform carrying that gap on behalf
                // of every client.
                current.credit = {
                    credit: credit ?? '',
                    creditBy: creditBy ?? '',
                    creditUrl: creditUrl ?? '',
                    creditSource: creditSource ?? '',
                    creditSourceUrl: creditSourceUrl ?? '',
                };

                // Which picture this credit is FOR, recorded beside it.
                //
                // The panel can move on between choosing a photograph and the
                // save going out, and a credit that arrives attached to a
                // different picture is a false statement about who took that
                // one. Naming the subject here means the save can refuse
                // rather than guess.
                current.creditFor = current.target;

                showCredit(current.credit);

                /*
                 * Said out loud, because the page has just changed.
                 *
                 * Choosing a picture repaints the element so somebody can see
                 * what they picked - and a page that changes in front of you
                 * reads as a change that happened. It has not: the picture is
                 * sitting in this drawer's fields and goes nowhere until Save
                 * is pressed, which is the same rule every other edit follows.
                 *
                 * Reported from a real site as the editor applying a picture
                 * immediately. Nothing was applied. Nothing said so either,
                 * which is the part that was wrong.
                 */
                staged();

                /*
                 * And nothing else. This used to end with `ui.saveButton.click()`.
                 *
                 * Choosing a picture saved it, closed the drawer and put it on
                 * the page, which is not how any other edit in this product
                 * behaves - words are typed, looked at, and saved when the
                 * person is ready. Reported from a real site as "it auto
                 * closes the drawer and affects the change immediately", and
                 * reading the code twice I claimed it only staged, because I
                 * stopped reading one line short of the click.
                 *
                 * It also made the crop impossible: choosing a file opens the
                 * crop panel and the save went out before anybody had drawn a
                 * rectangle, so the crop was never sent at all.
                 */
            };

            // One button, and the choosing happens in the one place it is
            // being done. Three buttons here made the panel ask which method
            // before it asked what picture, which is the wrong question
            // first: somebody knows they want a different picture long before
            // they know where it is coming from.
            /*
             * Who took this picture.
             *
             * Shown rather than stored silently, because on most of these the
             * client is under an obligation to name the photographer wherever
             * the picture appears, and somebody who cannot see the credit
             * cannot know they have one to honour.
             */
            const creditLine = el('p', 'le-credit');

            const showCredit = (held) => {
                const text = (held?.credit ?? '').trim();
                creditLine.textContent = text;
                creditLine.hidden = text === '';
            };

            showCredit({
                credit: attributeOf(element, 'data-edit-credit', 'editCredit'),
            });

            // Outlined: Save is the panel's one main button.
            // nothing to replace yet (a new photo block): it says what pressing it does
            const replace = el('button', 'le-btn-outline le-wide', isBackground ? 'Replace background' : (currentSrc ? 'Replace photo' : 'Choose a photo'));
            replace.type = 'button';
            replace.addEventListener('click', () => openImagePicker(element, takeChosen, 'Free photos', isBackground ? 'background' : 'image'));
            ways.append(replace);

            // The file box and the address box are the plumbing the save
            // reads; the picker fills them. Kept in the panel and out of
            // sight, so there is one save path rather than two.
            fileWrap.hidden = true;
            urlWrap.hidden = true;

            drawerFields.append(preview, creditLine, ways, fileWrap, urlWrap, note);

            if (current.target.startsWith('setting:') && !isBackground) {
                drawerFields.append(
                    // What the picture says right now, not what a host
                    // happened to write into a data attribute. Only a page
                    // rendered by Blade ever set those, so on every other kind
                    // of site both fields opened empty — and an empty field is
                    // sent on save, so opening the drawer to change the
                    // picture silently wiped the description of it.
                    textInput('alt', 'Describe the photo', attributeOf(element, 'alt', 'editAlt'), 'In a few words, for people who cannot see it and for Google.'),
                    // Hover words, only where the photo already has some: a field most owners never need is a field
                    // they have to wonder about (first-time owner walk, 7 Nov 2026). Saving sends only what was typed.
                    ...(String(attributeOf(element, 'title', 'editTitle') ?? '').trim()
                        ? [textInput('imgTitle', 'Words shown when the mouse is over it', attributeOf(element, 'title', 'editTitle'), 'Optional.')]
                        : []),
                );
            }

            if (slide && captionKey) {
                const original = slide.getAttribute('data-cap') ?? '';
                const captionField = document.createElement('label');
                captionField.className = 'le-field le-divided';
                captionField.append('Slide caption');
                const captionInput = document.createElement('textarea');
                captionInput.className = 'le-input';
                captionInput.rows = 2;
                captionInput.value = original;
                captionInput.dataset.slideCaptionKey = captionKey;
                captionField.append(captionInput);
                const captionHint = document.createElement('span');
                captionHint.className = 'le-hint';
                captionHint.textContent = 'Shown by the slideshow when this photo is active.';
                captionField.append(captionHint);
                drawerFields.append(captionField);

                const captionOutput = slide.closest('[data-slider]')?.querySelector('[data-cap-out]');
                let lastPreview = original;
                const previewCaption = (value) => {
                    slide.setAttribute('data-cap', value);
                    if (captionOutput && (captionOutput.textContent === original || captionOutput.textContent === lastPreview)) {
                        captionOutput.textContent = value;
                    }
                    lastPreview = value;
                };
                captionInput.addEventListener('input', () => {
                    current.dirty = true;
                    previewCaption(captionInput.value);
                });
                current.caption = { slide, key: captionKey, original, input: captionInput, output: captionOutput };
                current.restore = () => {
                    slide.setAttribute('data-cap', original);
                    if (captionOutput && captionOutput.textContent === lastPreview) captionOutput.textContent = original;
                };
            }

            if (current.target.startsWith('setting:') && !onlyPartOfABlock(element)) {
                const removeButton = document.createElement('button');
                removeButton.type = 'button';
                removeButton.textContent = isBackground ? 'Remove background' : 'Remove photo';
                // the panel's one way of removing, as Delete this text and Delete this card are (an underlined red link here
                // and an outlined red button on the next panel read as two different kinds of action)
                removeButton.className = 'le-btn-danger le-start';
                removeButton.addEventListener('click', async () => {
                    const prompt = isBackground
                        ? 'Remove this background? The section keeps its layout and colour.'
                        : 'Remove this photo? The section keeps its layout; you can add a new photo any time.';
                    if (!await askTo({ title: isBackground ? 'Remove this background?' : 'Remove this photo?', subtitle: prompt.replace(/^[^?]*\?\s*/, ''), yes: 'Remove', no: 'Keep it' })) return;
                    const f = new FormData();
                    f.append('target', current.target);
                    f.append('remove', '1');
                    await request('/live-edit/image', { method: 'POST', body: f });
                    // gone from the page as the published page leaves it (hidden, its layout kept), without a reload
                    // (owner, 5 Dec 2026: "make sure no reload happens when on drawer changing anything")
                    const gone = element;
                    if (await refreshInPlace()) {
                        if (isBackground) {
                            gone.style.backgroundImage = 'none';
                        } else if (gone?.tagName === 'IMG') {
                            gone.removeAttribute('srcset');
                            gone.setAttribute('hidden', '');
                            gone.style.display = 'none';
                        }
                        closeDrawer(true);
                        ui.toast('Removed \u2713');

                        return;
                    }
                    reloadWithToast('Removed \u2713');
                });
                drawerFields.append(removeButton);
            }
            finishPanel(element);
        };

        // Links are content while editing. Their click opens the text and URL
        // fields; only an explicit dropdown control may run its menu behavior.
        const editableAnchor = (target) => {
            const anchor = target?.closest?.('a[data-edit], a[data-edit-href]') ?? null;

            return anchor && (mayEditLocked === true || !anchor.closest('[data-live-lock]')) ? anchor : null;
        };
        const navigable = (anchor) => {
            const href = anchor?.getAttribute('href') ?? '';
            return href !== '' && href !== '#' && !href.startsWith('javascript:');
        };
        /*
         * The words on a menu's trigger ("Capabilities", "Firm"). Its click is kept for the menu, so
         * the owner can open it and reach the links inside; pressing the words could therefore never
         * edit them, and every dropdown's label was the one thing on the page nobody could change.
         * The pencil handle offers them instead, the way it offers a link's address.
         */
        const editableLabel = (target) => {
            const trigger = dropdownTriggerFrom(target);
            if (!trigger || trigger.matches('a[data-edit], a[data-edit-href]')) return null;
            if (mayEditLocked !== true && trigger.closest('[data-live-lock]')) return null;
            const words = trigger.matches('[data-edit^="setting:"]') ? trigger : trigger.querySelector('[data-edit^="setting:"]');

            return words && words.textContent.trim() !== '' ? words : null;
        };

        let handleTarget = null;
        let overHandle = false;
        let hideTimer = null;

        const cancelHide = () => {
            if (hideTimer) {
                clearTimeout(hideTimer);
                hideTimer = null;
            }
        };
        const scheduleHide = () => {
            cancelHide();
            hideTimer = setTimeout(() => {
                if (!overHandle) hideHandle();
            }, 140);
        };

        const positionHandle = (anchor) => {
            // Already parked on this link and visible — don't re-show, or the
            // handle flickers as the pointer crosses the link's own children.
            if (anchor === handleTarget && !linkHandle.classList.contains('hidden')) return;
            handleTarget = anchor;
            const trigger = anchor.matches('a[href]') ? null : dropdownTriggerFrom(anchor);
            linkHandle.setAttribute('aria-label', trigger ? 'Edit this label' : 'Edit this link');
            if (trigger) {
                // Above the trigger, clear of it: on a short label ("Firm") a handle on its corner sat over
                // the middle of the button, and the press meant for the menu landed on the handle instead.
                const box = trigger.getBoundingClientRect();
                // The handle is position: fixed, so it is placed in the viewport's own coordinates: adding the
                // scroll offset drew it off screen on any scrolled page, and it is the only way to an icon's link.
                linkHandle.style.top = `${Math.max(2, box.top - 24)}px`;
                linkHandle.style.left = `${box.left + box.width / 2 - 13}px`;
            } else {
                const rect = anchor.getBoundingClientRect();
                // A link ending in an icon (an arrow): on its corner the handle covered the icon on a short link,
                // so pressing the arrow opened the link, never the icon picker (The Architect's "View Projects",
                // 7 Nov 2026). Above the link, clear of it, as for a menu's label.
                const holdsADrawing = Boolean(anchor.querySelector('[data-edit-svg], [data-edit-icon]'));
                linkHandle.style.top = `${Math.max(2, rect.top - (holdsADrawing ? 28 : 10))}px`;
                linkHandle.style.left = `${rect.right - (holdsADrawing ? 26 : 10)}px`;
            }
            linkHandle.classList.add('is-visible');
        };
        const hideHandle = () => {
            linkHandle.classList.remove('is-visible');
            handleTarget = null;
        };

        /**
         * What a click here will actually edit. The hover preview calls the same
         * function, so the box it draws is exactly what you get when you click.
         */
        const resolveTarget = (node) => {
            if (!node?.closest) return null;
            if (mayEditLocked !== true && node.closest('[data-live-lock]')) return null;
            const chip = node.closest('[data-style-edit]');
            if (chip) return { element: chip, kind: 'style' };
            /*
             * A video from YouTube or Vimeo, or a map to an address (embeds.js): pressed anywhere, it opens its own
             * panel (Video link and Caption; Address and Button words), as Wix's and Squarespace's blocks do.
             */
            /*
             * Buttons and tiles drawn from a shop's collections (a menu's course buttons, the home's course tiles, a
             * row of package kinds; data-kit-opens-collections): pressed, they open Collections in the Shop tab at the
             * one pressed, where it is renamed, filled or deleted (owner, 15 Dec 2026: "still seen as text and not
             * existing collectons"), never a text box that would say one thing while the collection says another.
             */
            // the words on a product that say its collection (a package's "Promos"): pressed, its card opens as its
            // name does, where its form's Collection changes it
            const saysItsCollection = node.closest('[data-kit-collection-name]');
            const itsName = saysItsCollection?.closest('[data-edit-item]')?.querySelector('[data-kit-name]');
            if (itsName && itsName !== node) return resolveTarget(itsName);
            const opensCollections = node.closest('[data-kit-opens-collections]');
            if (opensCollections) {
                const pressed = node.closest('a, button, li') ?? node;
                const name = ((pressed.querySelector?.('[data-kit-collection-label]') ?? pressed).textContent ?? '').replace(/\s+/g, ' ').trim();

                // its page in the editor (data-editor-href, or worked out as the host does), never the address the browser makes of
                // a relative link: on the home page at .../edit, "menu/#rice" is .../menu/, a page nothing answers (owner,
                // 16 Dec 2026: "this happens when you go to the honmpage and clkc on group of categeries")
                const link = pressed.closest('a[href]');
                const page = link ? (link.dataset.editorHref || window.liveEditEditorAddress?.(link.getAttribute('href')) || link.href) : null;

                return { element: opensCollections, kind: 'collections', focus: name, page, box: opensCollections, label: 'Categories: press to change them' };
            }
            const embed = embedOf(node);
            if (embed) return { element: embed.element, kind: embed.kind, box: embed.element, label: embed.kind === 'video' ? 'Video: press to change it' : 'Map: press to change it' };
            /*
             * A chart (data-kit.js): a bar, point, slice or stage, drawn or in its table, is one of
             * its rows, opened in the kind's own words; anywhere else on the drawing is the chart.
             * Its title, readout and headings are words like any others, below.
             */
            /*
             * A search over a collection (kit-search.js): its results, filters and box are drawn from the
             * collection, so pressing them opens the search's own panel; its words are words, below.
             */
            const searched = node.closest('[data-search]');
            if (searched && !node.closest('[data-edit]') && node.closest('[data-kit-computed="search"], .kit-search__box, .kit-search__filters, [data-search-results], [data-search-record]')) {
                return { element: searched, kind: 'search', label: searched.getAttribute('data-label') || 'Search' };
            }
            const chart = chartOf(node);
            if (chart && chartKindOf(chart) && !node.closest('[data-chart-units], .kit-data__head, figcaption, summary, thead')) {
                const row = chartRowOf(node);
                if (row) return { element: row, kind: 'chart-row', box: node.closest('[data-chart-item]') ?? row, label: chartItemContext(chart, row) };
                const plot = node.closest('[data-chart-plot]');
                if (plot) return { element: chart, kind: 'chart', box: plot, label: `${CHART_KINDS[chartKindOf(chart)].one}s: the chart` };
            }
            // A picture you click ON, so it is the nearest thing and wins.
            const image = node.closest('[data-edit-img]');
            if (image) return { element: image, kind: 'image' };
            const icon = node.closest('[data-edit-icon]');
            if (icon) return { element: icon, kind: 'icon' };
            const drawing = node.closest('[data-edit-svg]');
            if (drawing) return { element: drawing, kind: 'svg' };
            /*
             * A sale, wherever it shows (a product's sale line, a card's sale price, a countdown): it opens the whole
             * sale as a grid, never "Counted for you" (owner, 8 Nov 2026: "when clicked, instead of displaying counted
             * for you, it takes me to a place where I can edit it as a whole").
             */
            const sale = saleBitOf(node);
            if (sale && (!sale.closest('[data-kit-sale]') || saleLineEditable(sale.closest('[data-kit-sale]')))) {
                // Its own words (the sale line's, or a countdown's "Ends in", "days"): the grid offers "Change the words".
                const words = node.closest('[data-kit-sale] [data-edit], [data-countdown-box] [data-edit^="text"]');

                return {
                    element: words ?? sale,
                    kind: 'sale',
                    box: words ?? sale,
                    label: isCountdown(sale) ? 'Countdown: press to change the sale' : 'Sale: press to change the sale',
                };
            }
            // A post's date (the host marks it data-kit-post-date): its settings, on a calendar, never words to type
            const postDate = node.closest('[data-kit-post-date]');
            if (postDate && window.liveEditPages?.postSettings?.posts?.[postDate.getAttribute('data-kit-post-date')]) {
                return { element: postDate, kind: 'post-date', box: postDate, label: 'Date: press to pick it on a calendar' };
            }
            /*
             * A post's own category, on its own page: its details, in the post drawer with the rest of them, never a
             * box of words called "Tag" (owner, 14 Dec 2026: "the blog details was removed from the drawer and left
             * the user confused on how to edit the details").
             */
            /*
             * A post's card in a list of posts: that post's drawer, never the card's own panel, which showed its date
             * twice, once as words and once on a calendar (owner, 14 Dec 2026: "when you click on the blog it opens
             * old drawer"; "i saw two dates on a drawer"). A card's photo still opens the photo picker.
             */
            const card = node.closest('[data-edit-item]');
            const cardDate = card && !node.closest('img, [data-edit-img], picture, video') ? card.querySelector('[data-kit-post-date]') : null;
            const cardPost = cardDate?.getAttribute('data-kit-post-date');
            if (cardPost && cardPost !== window.liveEditPages?.postSettings?.page && window.liveEditPages?.postSettings?.posts?.[cardPost]
                && cardDate.closest('[data-edit-item]') === card) {
                const focus = node.closest('.tag, [data-field="tag"]') ? 'category' : 'title';
                return { element: card, kind: 'post-details', focus, page: cardPost, box: card, label: 'Post: press to change its details' };
            }
            /*
             * And its tags: every detail of a post at its top opens the one post drawer, at that detail, but its title
             * and excerpt, typed where they are as in WordPress (and in the drawer too).
             */
            const ownPost = window.liveEditPages?.postSettings?.page;
            if (ownPost && window.liveEditPages.postSettings.posts?.[ownPost] && node.closest('main')) {
                const inACardList = (el) => el.closest('[data-edit-list]:not([data-edit-list-kind="sections"])');
                const tagList = node.closest('main [data-edit-list]:not([data-edit-list-kind="sections"])');
                const detail = [
                    ['category', node.closest('main .tag[data-edit], main [data-field="tag"][data-edit]'), 'Category'],
                ].find(([, el]) => el && !inACardList(el));
                if (detail) {
                    return { element: detail[1], kind: 'post-details', focus: detail[0], box: detail[1], label: `${detail[2]}: press to change the post\u2019s details` };
                }
                if (tagList?.querySelector(':scope > [data-edit-item][data-field="tag"], :scope > [data-edit-item] > [data-field="tag"]:only-child')
                    && !tagList.parentElement?.closest('[data-edit-list]:not([data-edit-list-kind="sections"])')) {
                    return { element: tagList, kind: 'post-details', focus: 'tags', box: tagList, label: 'Tags: press to change the post\u2019s details' };
                }
            }
            // A number the template works out (data-kit-computed): it is explained,
            // not typed over, because the next page load would count it again.
            const computed = computedOf(node);
            if (computed) return { element: computed, kind: 'computed' };
            /*
             * A dropdown's choices. A closed <select> draws no box for its options, so none of them
             * could be pressed, and the press landed on the words around the dropdown (its label).
             * The dropdown itself opens its choices, each in the panel like any other words.
             */
            const dropdown = node.closest('select');
            if (dropdown && choicesOfDropdown(dropdown).length > 0) return { element: dropdown, kind: 'choices' };
            /*
             * A form the owner shapes (forms.js): its boxes, and its questions once the builder holds them,
             * open the form builder at that question. Its heading, button and messages stay words.
             */
            const shaped = formsAreShaped() ? node.closest('form[data-kit-form]') : null;
            if (shaped) {
                const field = node.closest('[data-kit-form-field]');
                const control = node.closest('input, textarea, select');
                if (control || (field && !node.closest('[data-edit]'))) {
                    const key = field?.dataset.kitFormField ?? (control?.getAttribute('name') ?? '').replace(/\[\]$/, '');

                    return { element: shaped, kind: 'form', field: key || null, box: field ?? control, label: 'A question: press to shape this form' };
                }
            }
            /*
             * A table's cell: pressing anywhere in it edits its words. The words sit in a span on one side of the cell
             * ("$0" at its right), so a press beside them took the cell as an item, with its row and column controls
             * and nothing to type in (owner, 7 Nov 2026: "it's difficult to edit table").
             */
            const cell = node.closest?.('td, th');
            /*
             * A table the owner can grow (its columns and rows are lists): pressing any cell opens the whole table as
             * a grid, on that cell (owner, 7 Nov 2026: "It should be easy to update the components... used by novice").
             */
            if (cell && gridTableOf(cell)) return { element: cell, kind: 'table', box: gridTableOf(cell).table, label: 'Table: press to edit it as a grid' };
            if (cell && !node.closest('[data-edit]')) {
                const words = cell.querySelectorAll('[data-edit^="setting:"]');
                if (words.length === 1) return { element: words[0], kind: 'text' };
            }
            const text = node.closest('[data-edit]');
            if (text) return { element: text, kind: 'text' };
            /*
             * A background you click INSIDE, so it must lose to anything
             * nearer — the same rule as a styleable box below, and for the
             * same reason, but it took a real page to notice.
             *
             * A hero section is a full-screen container with a picture behind
             * it and the headline sitting on top. Checked before the text, it
             * swallowed every click anywhere in it: somebody clicking the
             * words they wanted to change got an image uploader instead, with
             * nothing to say why. Which is close to the worst thing this
             * product can do to somebody who has never used it before.
            */
            const background = node.closest('[data-edit-bg]');
            if (background) return { element: background, kind: 'image' };
            const link = node.closest('[data-edit-href]:not([data-edit])');
            if (link) return { element: link, kind: 'link' };
            // Any styleable box, checked last so content wins over its container.
            const box = node.closest('[data-style]:not([data-style-edit])');
            if (box) return { element: box, kind: 'style' };

            return null;
        };

        // What a counted number tells the owner who clicks it.
        const COMPUTED_SAYS = {
            count: 'This number counts itself from the products on this page. Add or remove a product and it changes.',
            collection: 'This counts the products in the category it links to and shows the lowest price. Change that category and it follows.',
            choices: 'These choices come from your products’ own words. Change a product’s type, cloth or colour on its card and the choices follow.',
            gallery: 'This shows the product’s photos. Press a photo to replace, move or remove it, or open the product’s photos to add one.',
            'bag-count': 'This counts what the shopper has in their bag, on every page. It is worked out for each visitor, so there is nothing to type here.',
            bag: 'This line is the shopper’s bag: each product’s name, size and price come from what they added on its page. To change them, edit the product’s page.',
            product: 'This card shows the product its link leads to: its photo, name and price come from that product’s own page. To show another product, change the card’s “See the product” link; to change the words, edit the product’s page.',
            // A price copied from the price list on another page (Car Wash's services and its "from" price).
            'price-list': 'This price comes from your price list. Change it there and every place that shows it follows.',
            time: 'This time is worked out from your opening hours, for the day the visitor looks. Change the hours where they are listed and it follows.',
            date: 'This date is worked out for each visitor, so there is nothing to type here.',
            // a post's "7 min read": its words, at 230 a minute (the host counts them; owner, 12 Dec 2026: "5 min read
            // or what is auto calculated", "can't be edited")
            'reading-time': 'This is worked out from the post’s words, about 230 a minute. Write the post and it follows when you publish.',
            rating: 'This rating is worked out from the reviews. Approve or remove a review and it follows.',
            reviews: 'This counts the reviews. Approve or remove a review and it follows.',
            sku: 'This shows the code of the size the shopper picks. Change each size’s code on the size itself.',
            category: 'This shows the product’s category, taken from the page it sits in.',
            // a blog's filter button for a category its posts are in (the host: withAButtonForEveryCategory)
            'post-category': 'This filter button is made for you from your posts’ categories. Give a post a new category and its button appears; when no post is in it any more, it goes.',
            total: 'This total is worked out from what the shopper chose, so there is nothing to type here.',
            // Anything else a template works out: never a sentence about products where there are none.
            price: 'This price is worked out from your prices elsewhere on your website, such as your price list. Change it there and it follows.',
            filled: 'This is filled in for you from elsewhere on your website, so there is nothing to type here.',
        };
        /*
         * A worked-out part whose source is on another page (data-kit-from-page, a link relative to the website): said,
         * with the one button that goes there, so "change it there" is a press away, not a page to find (owner, 8 Nov 2026:
         * Car Wash's service prices said they were "counted from the products on this page").
         */
        const explainComputed = (element) => {
            const kind = computedKind(element);
            const says = COMPUTED_SAYS[kind] ?? (kind === 'count' ? COMPUTED_SAYS.count : COMPUTED_SAYS.filled);
            const from = element.closest('[data-kit-from-page]')?.getAttribute('data-kit-from-page');
            if (!from) {
                ui.toast(says, 7000);
                return;
            }
            // On this page (a #part, like the opening hours): taken there, with nothing to confirm.
            if (from.startsWith('#')) {
                const there = document.getElementById(from.slice(1));
                if (there) {
                    there.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    ui.toast(says, 7000);
                    return;
                }
            }
            const handle = ui.modal({ title: kind === 'price-list' ? 'Set on your price list' : 'Set on another page' });
            const text = document.createElement('p');
            text.className = 'le-hint';
            text.textContent = says;
            const go = document.createElement('button');
            go.type = 'button';
            go.className = 'le-btn';
            go.textContent = kind === 'price-list' ? 'Open the price list' : 'Open that page';
            go.addEventListener('click', () => {
                sessionStorage.setItem('tb_editing', '1');
                leaving.allow();
                // The page's own link to it carries the editor's address (data-editor-href) where the host adds one.
                const target = new URL(from, window.location.href).pathname.replace(/index\.html$/, '');
                const same = [...document.querySelectorAll('a[href]')].find((a) => new URL(a.href, window.location.href).pathname.replace(/index\.html$/, '') === target);
                window.location.href = same?.dataset.editorHref || same?.href || new URL(from, window.location.href).href;
            });
            handle.body.append(text);
            handle.foot.hidden = false;
            handle.foot.append(go);
            go.focus();
        };
        /*
         * What is really under the pointer when a link has been stretched over
         * a whole card.
         *
         * "The whole card opens the page" is usually built by giving the card's
         * link a transparent ::after that covers the card (Bootstrap calls it a
         * stretched link). For a visitor that is right. For an owner it put the
         * link in front of everything they could see: every press on the date,
         * the photo, the title or the icon landed on the link, so only the
         * link's own words could be edited. A press that lands on a link but
         * outside the link's own box hit its overlay, so the element beneath it
         * is the one meant.
         */
        const beneathStretchedLink = (event) => {
            const node = event.target;
            const link = node?.closest?.('a[href]');
            if (!link || typeof event.clientX !== 'number' || !document.elementsFromPoint) return node;
            const inside = [...link.getClientRects()].some((r) => event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom);
            if (inside) return node;
            const below = document.elementsFromPoint(event.clientX, event.clientY)
                .find((el) => el !== link && !link.contains(el) && !el.contains(link) && !ui.root.contains(el) && el !== ui.root);

            return below ?? node;
        };

        /* ---------------------------------------------------------- forms the owner shapes (form-builder.js) */

        // Only where the host hands the builder over: our hosted templates, on a plan that has it.
        const formsAreShaped = () => Boolean(window.liveEditForms);
        const FORM_REOPEN = 'le_form_reopen';

        /** A form's builder, on the form as the host handed it (or as its markup has it). */
        const openFormBuilder = (formElement, field = null) => {
            const key = formElement.dataset.kitForm;
            const instance = formElement.closest('[data-component^="form."]') ?? formElement;
            const handed = window.liveEditForms?.forms?.[key]
                ?? { ...seedForm(instance), key, settingKey: `form:${key}`, saved: false };
            if (!handed?.fields) return;
            if (!document.body.classList.contains('editing')) setEditing(true);
            closeDrawer(true);
            const handle = ui.modal({
                title: `Form: ${handed.label || formElement.dataset.kitFormLabel || 'Your form'}`,
                subtitle: 'The questions visitors answer, drawn in your website’s own style. Saved as a draft until you publish.',
                size: 'is-medium',
            });
            handle.card.classList.add('le-form-builder');
            renderFormBuilder({
                ui: handle,
                form: handed,
                types: window.liveEditForms?.types ?? FORM_TYPES.filter((type) => type !== 'file'),
                open: field,
                save: (definition) => saveSetting(handed.settingKey, JSON.stringify(definition)),
                saved: () => {
                    // The host draws the form in the template's own kit: the page is opened again, the builder with it.
                    try {
                        sessionStorage.setItem(FORM_REOPEN, key);
                        sessionStorage.setItem('tb_editing', '1');
                    } catch { /* the page still opens, without the builder */ }
                    window.location.reload();
                },
            });

            return handle;
        };

        /** On a form's words (its heading, a label not yet the builder's): the way to its questions. */
        const offerTheFormBuilder = (element) => {
            const shaped = formsAreShaped() ? element.closest?.('form[data-kit-form]') : null;
            if (!shaped) return;
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'le-chip-btn';
            open.textContent = 'Edit this form’s questions';
            open.addEventListener('click', () => openFormBuilder(shaped, element.closest('[data-kit-form-field]')?.dataset.kitFormField ?? null));
            drawerFields.append(open);
        };

        // A form on the page: a handle at its corner opens its builder. Only where the host handed the builder over.
        if (formsAreShaped()) {
            const formHandle = document.createElement('button');
            formHandle.type = 'button';
            formHandle.className = 'le-form-handle';
            formHandle.textContent = 'Edit form';
            formHandle.setAttribute('aria-label', 'Edit this form’s questions');
            linkHandle.parentNode?.append(formHandle);
            let formHandleFor = null;
            formHandle.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                if (formHandleFor) openFormBuilder(formHandleFor);
            });
            document.addEventListener('pointerover', (event) => {
                if (!document.body.classList.contains('editing') || event.target === formHandle) return;
                const shaped = event.target.closest?.('form[data-kit-form]');
                if (!shaped) {
                    if (!ui.root.contains(event.target)) formHandle.classList.remove('is-visible');

                    return;
                }
                formHandleFor = shaped;
                const rect = shaped.getBoundingClientRect();
                formHandle.style.top = `${Math.max(rect.top, 64) + 6}px`;
                formHandle.style.left = `${Math.max(8, Math.min(rect.right - 110, window.innerWidth - 118))}px`;
                formHandle.classList.add('is-visible');
            });
            window.addEventListener('scroll', () => formHandle.classList.remove('is-visible'), { passive: true });
        }

        /*
         * Back from adding a video or a map: the link or the address typed in the add window saved into it, now that the
         * page draws it, with its panel's own saves (embeds.js), and the page brought to it.
         */
        try {
            const waiting = sessionStorage.getItem(EMBED_PENDING);
            if (waiting) {
                sessionStorage.removeItem(EMBED_PENDING);
                const pending = JSON.parse(waiting);
                window.setTimeout(async () => {
                    const section = document.querySelector(`[data-edit-item="${CSS.escape(String(pending.item ?? ''))}"]`);
                    const embed = section?.querySelector(pending.kind === 'video' ? '[data-kit-video]' : '[data-kit-map]');
                    if (!embed) return;
                    try {
                        if (pending.kind === 'video') await saveVideo(embed, pending.found, null, { saveSetting, saveImage: saveImageAddress });
                        else await saveMap(embed, { address: pending.address }, { saveSetting });
                        embed.scrollIntoView({ block: 'center' });
                        void settle(pending.kind === 'video' ? 'Video added ✓' : 'Map added ✓', null, null, true);
                    } catch (error) {
                        notify(error.message || 'It was added. Press it to set its link or address.');
                    }
                }, 300);
            }
        } catch { /* nothing waiting */ }

        // Back from a save: the builder opens again on the form, as drawn now.
        try {
            const again = sessionStorage.getItem(FORM_REOPEN);
            if (again) {
                sessionStorage.removeItem(FORM_REOPEN);
                const shaped = [...document.querySelectorAll('form[data-kit-form]')].find((form) => form.dataset.kitForm === again);
                if (shaped && formsAreShaped()) {
                    window.setTimeout(() => {
                        shaped.scrollIntoView({ block: 'center' });
                        openFormBuilder(shaped);
                        ui.toast?.('Form saved. It is a draft until you publish.', 5000);
                    }, 400);
                }
            }
        } catch { /* nothing to open again */ }

        const openTarget = ({ element, kind, field = null, focus = null, page = null }) => {
            // A section a teammate is working on does not open; it says who.
            if (team && !team.beforeEdit(element, { onRefused: () => closeDrawer(true) })) return;
            // What the change is called in History; never a reason not to open the panel.
            try { team?.setWhat(describeElement(element)); } catch { /* named later, or not at all */ }
            if (kind === 'form') {
                openFormBuilder(element, field);

                return;
            }
            if (kind === 'post-date') { void postSettingsForm({ page: element.getAttribute('data-kit-post-date'), focus: 'date' }); return; }
            if (kind === 'collections') { openCollections(focus, page); return; }
            if (kind === 'post-details') { void postSettingsForm({ page: page ?? window.liveEditPages?.postSettings?.page, focus: focus ?? 'category' }); return; }
            if (kind === 'search') editSearch(element);
            else if (kind === 'video') editVideo(element);
            else if (kind === 'map') editMap(element);
            else if (kind === 'chart-row') editChart(chartOf(element), element);
            else if (kind === 'chart') editChart(element);
            else if (kind === 'table') editTable(element);
            else if (kind === 'image') { const list = galleryOf(element); if (list) editGalleryPhoto(element, list); else editImage(element); }
            else if (kind === 'icon') void editIcon(element);
            else if (kind === 'svg') editDrawing(element);
            else if (kind === 'text' && cardOf(element) && editItemWords(cardOf(element), { focusOn: element })) { /* the whole card, in one panel */ }
            else if (kind === 'text') { editText(element); offerTheFormBuilder(element); }
            else if (kind === 'choices') { editChoices(element); offerTheFormBuilder(element); }
            else if (kind === 'link' && cardOf(element) && editItemWords(cardOf(element), { focusOn: element.matches('[data-edit^="setting:"]') ? element : element.querySelector('[data-edit^="setting:"]') ?? element })) { /* its card, with where it goes one press away */ }
            else if (kind === 'link') editLink(element);
            else if (kind === 'sale') void editFlashSale({ pressed: element, productId: productIdOf(element), here: Boolean(element.closest('[data-kit-sale]')), ends: isCountdown(element) });
            else if (kind === 'computed' && computedKind(element) === 'gallery' && galleryOf(element)) editGallery(galleryOf(element));
            else if (kind === 'computed') explainComputed(element);
            else if (cardOf(element) === element && editItemWords(element)) { /* a card pressed between its words */ }
            else editStyle(element);
        };

        // Outline what is under the pointer and name it, so choosing the right
        // element is not guesswork.
        let hoverFrame = null;
        let hovered = null;
        const hideHover = () => { hovered = null; ui.hoverBox.classList.remove('is-visible'); };
        const showHover = (element, label = null) => {
            hovered = element;
            const rect = element.getBoundingClientRect();
            if (rect.width < 4 || rect.height < 4) {
                hideHover();

                return;
            }
            Object.assign(ui.hoverBox.style, {
                top: `${rect.top}px`,
                left: `${rect.left}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
            });
            ui.hoverBox.classList.toggle('is-flipped', rect.top < 26);
            ui.hoverLabel.textContent = label ?? (computedOf(element) === element ? 'Counted for you' : (element.dataset.editLabel ?? describeElement(element)));
            ui.hoverBox.classList.add('is-visible');
        };

        document.addEventListener('pointermove', (event) => {
            if (!document.body.classList.contains('editing')) {
                hideHover();

                return;
            }
            if (event.target === ui.root || ui.root.contains(event.target)) {
                hideHover();

                return;
            }
            // a post being written has its own tools on its words and pictures: no outline or name over them
            if (event.target.closest?.('.le-prose-writing, .le-line-writing, [data-le-chrome]')) {
                hideHover();

                return;
            }
            if (hoverFrame) return;
            hoverFrame = requestAnimationFrame(() => {
                hoverFrame = null;
                const target = resolveTarget(beneathStretchedLink(event));
                if (target) showHover(target.box ?? target.element, target.label);
                else hideHover();
            });
        });
        // The box follows what it names when the page moves under it (a scroll, the panel opening and
        // bringing the element into view); left where it was drawn, it outlined empty page.
        let followFrame = null;
        const follow = () => {
            if (!hovered || followFrame) return;
            followFrame = requestAnimationFrame(() => {
                followFrame = null;
                if (hovered?.isConnected) showHover(hovered);
                else hideHover();
            });
        };
        document.addEventListener('scroll', follow, true);
        window.addEventListener('resize', follow);
        document.addEventListener('pointerleave', hideHover);

        /*
         * "+ Add a section" on the page itself (section-inserter.js): on the line
         * between the two sections nearest the pointer, and after the last
         * section, on every page with a list of sections. Drawn in the overlay,
         * so the page does not move to make room for it.
         */
        let insertHere = null;
        let insertEnd = null;
        const insertFrame = { id: null };
        const aWindowIsOpen = () => Boolean(ui.shadow?.querySelector('.le-scrim'));
        const insertingNow = () => canAddSections() && document.body.classList.contains('editing') && !aWindowIsOpen();
        const drawInsert = (handle, at) => {
            if (!handle) return;
            if (!at) {
                handle.line.classList.remove('is-visible');

                return;
            }
            Object.assign(handle.line.style, { top: `${at.top}px`, left: `${at.left}px`, width: `${at.width}px` });
            if (handle.form) handle.form.hidden = !formsGroup();
            handle.line.classList.add('is-visible');
        };
        const endList = () => shownSectionLists().at(-1) ?? null;
        const drawEndInsert = () => {
            const list = insertingNow() ? endList() : null;
            const sections = list ? shownSections(list) : [];
            if (!list) {
                insertEnd = null;
            } else {
                const box = (sections.at(-1) ?? list).getBoundingClientRect();
                // After the last section, or at the top of a page that has none yet.
                insertEnd = { list, after: null, top: sections.length ? box.bottom : box.top, left: box.left, width: box.width };
            }
            drawInsert(ui.sectionInsertEnd, insertEnd);
        };
        const hideInserts = () => {
            insertHere = null;
            drawInsert(ui.sectionInsert, null);
            drawInsert(ui.sectionInsertEnd, null);
        };
        document.addEventListener('pointermove', (event) => {
            if (!insertingNow()) {
                hideInserts();

                return;
            }
            const path = event.composedPath?.() ?? [];
            // On the button itself: it stays where it is, so it can be pressed.
            if ([ui.sectionInsert?.button, ui.sectionInsertEnd?.button, ui.sectionInsert?.form, ui.sectionInsertEnd?.form].some((b) => b && path.includes(b))) return;
            if (event.target === ui.root || ui.root.contains(event.target)) {
                insertHere = null;
                drawInsert(ui.sectionInsert, null);

                return;
            }
            if (insertFrame.id) return;
            insertFrame.id = requestAnimationFrame(() => {
                insertFrame.id = null;
                const under = sectionUnder(event.target);
                const at = under ? insertionNear(under.list, under.section, event.clientY) : null;
                // The line after the last section is already drawn, with its own button.
                insertHere = at && !(at.last && at.list === insertEnd?.list) ? at : null;
                drawInsert(ui.sectionInsert, insertHere);
                drawEndInsert();
            });
        });
        /*
         * A section dragged from the Add panel: the line shows where it would go, between two sections, and dropping it
         * opens the add window on it, pointed there, to set it up and Add (as + between two sections does).
         */
        let sectionDropAt = null;
        const endSectionDrag = () => {
            draggedPaletteSection = null;
            sectionDropAt = null;
            drawer.style.pointerEvents = '';
            [ui.sectionInsert, ui.sectionInsertEnd].forEach((handle) => handle?.line.classList.remove('is-drop-guide'));
            drawInsert(ui.sectionInsert, null);
        };
        /*
         * A block dropped between two sections, not in a column (owner, 29 Dec 2026, direction A: "Drag it between
         * sections and a container is made for it"): a single container is added there, and the block goes in it once
         * the page is drawn again with it (le-block-for-container, at load).
         */
        blockBetweenSections = async (palette, event) => {
            const under = sectionUnder(event.target);
            const at = under ? insertionNear(under.list, under.section, event.clientY) : null;
            drawInsert(ui.sectionInsert, null);
            const single = (window.liveEditPages?.library ?? []).find((section) => section.from === 'kit.layout.container');
            const builder = window.liveEditPages;
            if (!at || !single || !canAddSections() || !arrangementIsFree()) return;
            event.preventDefault();
            const id = newAddedId();
            try {
                await saveSetting(builder.structureKey, addedWith(builder.added, id, single.from, builder.beside, null));
                await saveListOrder(at.list, orderWith(blockIdsIn(at.list), `s-${id}`, at.after));
                try { sessionStorage.setItem('le-block-for-container', JSON.stringify({ container: `s-${id}`, source: palette.sourceId, label: palette.label })); } catch { /* a convenience */ }
                reloadWithToast(`${palette.label} added ✓`);
            } catch (error) {
                notify(error.message || 'That block could not be added there. Try again.');
            }
        };
        document.addEventListener('dragover', (event) => {
            if (draggedPaletteBlock && !listUnder(event.target)) {
                const under = sectionUnder(event.target);
                const at = under ? insertionNear(under.list, under.section, event.clientY) : null;
                if (!at) return;
                event.preventDefault();
                if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
                drawInsert(ui.sectionInsert, at);

                return;
            }
            if (!draggedPaletteSection) return;
            const under = sectionUnder(event.target);
            const at = under ? insertionNear(under.list, under.section, event.clientY) : null;
            sectionDropAt = at ?? (endList() ? { list: endList(), after: null } : null);
            if (!sectionDropAt) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
            drawInsert(ui.sectionInsert, at);
        });
        document.addEventListener('drop', (event) => {
            if (!draggedPaletteSection) return;
            const section = draggedPaletteSection;
            const at = sectionDropAt;
            endSectionDrag();
            if (!at) return;
            event.preventDefault();
            closeDrawer(true);
            openSectionPicker({ list: at.list, after: at.after, chosen: section.from });
        });
        document.addEventListener('dragend', () => { if (draggedPaletteSection) endSectionDrag(); });
        const followInserts = () => {
            insertHere = null;
            drawInsert(ui.sectionInsert, null);
            drawEndInsert();
        };
        document.addEventListener('scroll', followInserts, true);
        window.addEventListener('resize', followInserts);
        document.addEventListener('pointerleave', () => { insertHere = null; drawInsert(ui.sectionInsert, null); });
        ui.sectionInsert?.button.addEventListener('click', (event) => {
            event.stopPropagation();
            const at = insertHere;
            hideInserts();
            if (at) openSectionPicker({ list: at.list, after: at.after });
        });
        ui.sectionInsertEnd?.button.addEventListener('click', (event) => {
            event.stopPropagation();
            const list = insertEnd?.list ?? endList();
            hideInserts();
            if (list) openSectionPicker({ list, after: null });
        });
        // "+ Add a form" beside it on the same line, where the website has forms to add.
        ui.sectionInsert?.form?.addEventListener('click', (event) => {
            event.stopPropagation();
            const at = insertHere;
            hideInserts();
            if (at) openSectionPicker({ list: at.list, after: at.after, only: formsGroup() });
        });
        ui.sectionInsertEnd?.form?.addEventListener('click', (event) => {
            event.stopPropagation();
            const list = insertEnd?.list ?? endList();
            hideInserts();
            if (list) openSectionPicker({ list, after: null, only: formsGroup() });
        });
        /*
         * The bar's "+ Section": the add window, at the end of the page (first-time owner walk, 7 Nov 2026: it
         * opened the page's list of sections, and adding was one more press away). The list of sections is still
         * there from any section's own panel.
         */
        const refreshSectionsButton = () => {
            // one Add panel (direction A): + Section is its Sections tab, so the bar shows + Add alone
            if (ui.sectionsButton) ui.sectionsButton.hidden = true;
            if (ui.formButton) ui.formButton.hidden = !(canAddSections() && formsGroup() && shownSectionLists().length);
            refreshContainerBlockControls();
            if (document.body.classList.contains('editing')) drawEndInsert();
            else hideInserts();
        };
        ui.sectionsButton?.addEventListener('click', () => {
            if (!document.body.classList.contains('editing')) setEditing(true);
            onceItIsSafe(() => {
                openDrawer();
                addPane = 'sections';
                showTab('Add');
            });
        });
        ui.pageBuilderButton?.addEventListener('click', () => {
            if (!document.body.classList.contains('editing')) setEditing(true);
            onceItIsSafe(() => {
                openDrawer();
                showTab('Add');
            });
        });
        ui.formButton?.addEventListener('click', () => {
            if (!document.body.classList.contains('editing')) setEditing(true);
            const list = endList();
            if (list) openSectionPicker({ list, after: null, only: formsGroup() });
        });
        refreshSectionsButton();
        new MutationObserver(refreshSectionsButton).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        // Pictures and fonts arriving move where the last section ends.
        window.addEventListener('load', refreshSectionsButton);

        let bgTarget = null;
        const hideBgHandle = () => {
            bgHandle.classList.remove('is-visible');
            bgTarget = null;
        };
        const showBgHandle = (element) => {
            bgTarget = element;
            const rect = element.getBoundingClientRect();
            bgHandle.style.top = `${Math.max(rect.top, 8) + 8}px`;
            bgHandle.style.left = `${rect.left + 8}px`;
            bgHandle.classList.add('is-visible');
        };
        bgHandle.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (bgTarget) {
                if (bgTarget.hasAttribute('data-edit-bg')) editImage(bgTarget);
                else editStyle(bgTarget);
            }
            hideBgHandle();
        });

        document.addEventListener('pointerover', (event) => {
            if (!document.body.classList.contains('editing')) return;
            const withBackground = event.target.closest?.('[data-edit-bg], [data-has-bg]');
            if (withBackground && (mayEditLocked === true || !withBackground.closest('[data-live-lock]'))) showBgHandle(withBackground);
            const anchor = editableAnchor(event.target);
            const label = anchor ? null : editableLabel(event.target);
            if ((anchor && navigable(anchor)) || label) {
                cancelHide();
                positionHandle(anchor ?? label);
            }
        });
        document.addEventListener('pointerout', (event) => {
            if (!document.body.classList.contains('editing')) return;
            // Staying on the same link (crossing its children) or moving onto the
            // handle itself is not a leave — keep it up.
            if (event.relatedTarget === linkHandle) return;
            if (handleTarget && (editableAnchor(event.relatedTarget) ?? editableLabel(event.relatedTarget)) === handleTarget) return;
            scheduleHide();
        });
        // Track the handle's own hover explicitly instead of racing :hover.
        linkHandle.addEventListener('pointerenter', () => {
            overHandle = true;
            cancelHide();
        });
        linkHandle.addEventListener('pointerleave', () => {
            overHandle = false;
            scheduleHide();
        });
        linkHandle.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!handleTarget) return;
            const target = handleTarget;
            if (target.dataset.edit !== undefined) editText(target);
            else editLink(target);
            hideHandle();
        });

        /*
         * Pressing the words while not editing used to do nothing at all.
         *
         * No panel, no outline, no word: the page simply did not answer. It is
         * the first thing anybody tries on an editor, and the product's reply
         * was silence, which reads as broken rather than as off. It caught me
         * twice on a site I had been editing all day.
         *
         * So it says where the switch is, and points at it. Only for things
         * that are not links or buttons: pressing a link while not editing is
         * somebody looking around their own site, and the site should take
         * them there rather than lecture them. Once every few seconds, because
         * a nudge that repeats on every press is worse than the silence.
         */
        let nudgedAt = 0;
        const sayHowToEdit = (event) => {
            if (Date.now() - nudgedAt < 6000) return;
            if (event.target === ui.root || ui.root.contains(event.target)) return;
            if (event.target.closest?.('a[href], button, input, select, textarea, [data-live-create]')) return;

            const target = resolveTarget(event.target);
            if (!target) return;

            nudgedAt = Date.now();
            ui.toast('Press “Edit site” to change anything on this page.', 5000);
            toggleButton?.classList.add('is-asked');
            setTimeout(() => toggleButton?.classList.remove('is-asked'), 2200);
        };

        /*
         * While editing, a dropdown with choices to change does not open its own list: that list is
         * drawn by the browser, outside the page, where nothing in it can be pressed to edit. Its
         * press opens the choices in the panel instead (editChoices).
         */
        document.addEventListener('mousedown', (event) => {
            if (!document.body.classList.contains('editing') || passingThrough) return;
            const dropdown = event.target?.closest?.('select');
            if (dropdown && !ui.root.contains(dropdown) && choicesOfDropdown(dropdown).length > 0) event.preventDefault();
        }, true);

        document.addEventListener(
            'click',
            (event) => {
                if (!document.body.classList.contains('editing')) {
                    sayHowToEdit(event);

                    return;
                }
                // A control was asked to run itself; leave this click alone.
                if (passingThrough) return;
                // Clicks inside the overlay retarget to its shadow host.
                if (event.target === ui.root || ui.root.contains(event.target)) return;
                if (event.target.closest('[data-live-create]')) return;
                // A post's words are written where they are (prose-editor.js), its +, menu and bar are its own; a
                // part of the design kept in the post (data-prose-island) still opens as before.
                if (event.target.closest?.('[data-le-chrome]')) return;
                if (writingIn(event.target)) return;
                /*
                 * The business's own facts (logo, name, phone, WhatsApp, email, address) are set once in Branding and
                 * shown wherever the template marks them (TEMPLATE-BRANDING.md, "Business details"). Pressing one opens
                 * Branding at that field: editing this one copy would be overwritten by the brand at publish, and the
                 * other copies would keep the old value (owner, 2 Nov 2026).
                 */
                const branded = event.target.closest?.(BRANDED);
                if (branded) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    showTab('Brand');
                    openDrawer();
                    const field = BRAND_FIELDS.find(([marker]) => branded.hasAttribute(marker))?.[1];
                    window.setTimeout(() => {
                        const input = field ? drawer.querySelector(`[data-brand-field="${field}"]`) : null;
                        (input ?? drawer.querySelector('.le-brand-type input'))?.focus();
                    }, 0);
                    return;
                }

                // A shop's term (a delivery price, the free-delivery threshold, the code on offer, a booking's deposit, a
                // gift card's amount): the Shop tab, at its part.
                // (a gift card's amount can sit under its own radio, laid over its whole label: Oxbow Hem's amounts)
                const overAnAmount = event.target.matches?.('input[type="radio"], input[type="checkbox"]')
                    ? [...(event.target.closest('label')?.querySelectorAll('[data-kit-gift-amount]') ?? [])] : [];
                const term = !shopTermsHere() ? null : event.target.closest?.(SHOP_TERMS) ?? (overAnAmount.length === 1 ? overAnAmount[0] : null);
                if (term && drawerTabs.Shop) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    showTab('Shop');
                    openDrawer();
                    const key = String(term.getAttribute('data-edit') || '').replace(/^setting:/, '');
                    window.setTimeout(() => {
                        const input = [...drawer.querySelectorAll('[data-shop-keys]')].find((box) => key && box.dataset.shopKeys.split(' ').includes(key));
                        const named = term.matches('[data-kit-deal-code], [data-kit-deal-percent]') ? 'offers'
                            : term.matches('[data-kit-deposit]') ? 'pay' : term.matches('[data-kit-gift-amount]') ? 'gift-cards' : 'delivery';
                        const part = drawer.querySelector(`[data-shop-part="${named}"]`);
                        revealInTheShop(input ?? part);
                        (input ?? part)?.scrollIntoView?.({ block: 'center' });
                        input?.focus();
                    }, 0);
                    return;
                }

                // Through a link stretched over a card to what is really there; the
                // link is not followed either way.
                const pressed = beneathStretchedLink(event);
                if (pressed !== event.target) event.preventDefault();
                // A product's card, photo, name or price: its form, the one place a product changes (shops step 3).
                const productHere = productPressed(pressed);
                if (productHere) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    void openProductForm(productHere.id, { pressed: productHere.node });
                    return;
                }
                const target = resolveTarget(pressed);
                const anchor = pressed.closest?.('a[href]');
                /*
                 * A menu's trigger does two jobs while editing: its press still opens the menu, so the
                 * links inside can be reached, and its words open in the panel to be changed. Owners
                 * pressed "Shop" or "Capabilities" to rename it and got only the menu; a pencil on hover
                 * was too easy to miss. The editor opens after the press has reached the site, so the
                 * menu is open behind it; a link trigger is not followed.
                 */
                const dropdown = dropdownTriggerFrom(pressed);
                /*
                 * A trigger that is only a drawing (a phone's menu button) has nothing else to edit, and the menu it
                 * opens is often a full-screen dialog that covered the panel: the press opened the menu and the
                 * drawing could never be changed. Its press edits the drawing; the panel offers to press the button
                 * ("Press “Open menu”") for the menu's own links.
                 */
                const drawingOnly = dropdown && target && ['image', 'icon', 'svg'].includes(target.kind) && target.element !== dropdown
                    && dropdown.contains(target.element) && dropdown.textContent.trim() === '';
                if (drawingOnly) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    openTarget(target);
                    return;
                }
                if (dropdown) {
                    if (dropdown.matches('a[href]')) event.preventDefault();
                    // A menu that opens on hover is already open when it is pressed, and the press closes
                    // it; while editing, the press is for its words, so the menu is put back open.
                    const wasOpen = dropdown.getAttribute('aria-expanded') === 'true';
                    window.setTimeout(() => {
                        if (wasOpen && dropdown.getAttribute('aria-expanded') === 'false') passThroughClick(dropdown);
                    }, 0);
                    // A drawing or picture inside the trigger (a menu's icon) is its own thing to edit: the press
                    // landed on it, so it opens, rather than the label beside it, which left icons unreachable.
                    if (target && ['image', 'icon', 'svg'].includes(target.kind) && target.element !== dropdown && dropdown.contains(target.element)) {
                        window.setTimeout(() => { openedFromATrigger = dropdown; openTarget(target); }, 0);
                        return;
                    }
                    const isLink = dropdown.matches('a[data-edit], a[data-edit-href]');
                    const words = isLink
                        ? (dropdown.matches('[data-edit^="setting:"]') ? dropdown : dropdown.querySelector('[data-edit^="setting:"]'))
                        : editableLabel(pressed);
                    if (words) window.setTimeout(() => { openedFromATrigger = dropdown; isLink ? editText(words, dropdown) : editText(words); }, 0);
                    else if (isLink && dropdown.dataset.editHref !== undefined) window.setTimeout(() => editLink(dropdown), 0);
                    return;
                }
                if (anchor && navigable(anchor)) {
                    event.preventDefault();
                    event.stopImmediatePropagation();
                    // A link can contain independently editable content such as
                    // an SVG icon. Keep that nearer target actionable; only use
                    // the anchor as a text target when the click did not land on
                    // a separate editable element.
                    const linkText = target?.kind === 'text'
                        ? target.element
                        : target
                            ? null
                            : anchor.matches('[data-edit]')
                                ? anchor
                                : null;
                    // a link's words in a card open the whole card, where it goes one press away
                    if (linkText && cardOf(linkText) && editItemWords(cardOf(linkText), { focusOn: linkText })) { /* the card */ }
                    else if (linkText) editText(linkText, anchor);
                    else if (target) openTarget(target);
                    else if (anchor.dataset.editHref !== undefined) editLink(anchor);

                    return;
                }
                if (!target) return;
                event.preventDefault();
                /*
                 * Immediate, because the host has listeners of its own.
                 *
                 * stopPropagation() stops the event reaching other NODES and
                 * leaves listeners already bound to this one to run anyway.
                 * Livewire's wire:navigate binds to the document just as this
                 * does, so a card wrapped in a link navigated away while the
                 * editor was opening the paragraph inside it - the click was
                 * cancelled and the page left regardless.
                 *
                 * Reported as "you detect the link but there is no way to
                 * edit the text", which is what it looks like from the
                 * outside: the words are tagged, the click resolves to them,
                 * and the page is gone before anybody sees the drawer.
                 */
                event.stopImmediatePropagation();
                openTarget(target);
            },
            true
        );

        document.addEventListener('keydown', (event) => {
            /*
             * Not through an open picker.
             *
             * Escape dismisses whatever is on top, and the picker is a modal
             * over the drawer. This closed both: the picture somebody had just
             * chosen was staged in the drawer's own fields, so closing it threw
             * the choice away - and the page still showed the preview, which
             * made it look as though the change had been applied rather than
             * lost.
             */
            if (event.key === 'Escape' && ui.shadow.querySelector('.le-scrim')) return;

            if (event.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
            if (!document.body.classList.contains('editing')) return;
            if (event.key !== 'Enter' && event.key !== ' ') return;
            if (ui.shadow.activeElement) return;
            const focused = document.activeElement;
            // words being written where they are (a post's title, its body) take their own Space and Enter
            if (focused?.isContentEditable || writingIn(focused)) return;
            if (focused?.matches('[data-edit-img], [data-edit-bg]')) {
                event.preventDefault();
                editImage(focused);
            } else if (focused?.matches('[data-edit]') && !focused.matches('button, a')) {
                event.preventDefault();
                editText(focused);
            }
        });

        /*
         * Unsaved changes (unsaved.js, CONVENTIONS.md change 4): the panel's words not saved, or a Brand
         * or SEO panel whose Save is waiting. Closing the tab or reloading gets the browser's own
         * question; leaving from inside the editor gets ours, "You have unsaved changes. Leave without
         * saving?", Leave or Stay. Nothing is asked when nothing is unsaved.
         */
        function anythingUnsaved() {
            if (current?.dirty) return true;
            // a post's words not yet saved (they save a moment after the owner stops typing)
            if ([...writing.values()].some((handle) => handle.dirty)) return true;

            return [...ui.shadow.querySelectorAll('.le-drawer.is-open :is(.le-brand-actions, .le-seo-actions) .le-btn:not(:disabled)')]
                .some((button) => button.getClientRects().length > 0);
        }
        function askLeaving() {
            return askTo({ title: LEAVE_QUESTION.title, subtitle: LEAVE_QUESTION.subtitle, yes: LEAVE_QUESTION.leave, no: LEAVE_QUESTION.stay });
        }
        leaving = guardLeaving({ win: window, isUnsaved: anythingUnsaved, ask: askLeaving, roots: [document, ui.shadow] });

        toggleButton?.addEventListener('click', () => {
            const enteringEditMode = !document.body.classList.contains('editing');
            // Closing the editor with a panel not saved: asked, as leaving is (unsaved.js).
            if (!enteringEditMode && anythingUnsaved()) {
                askLeaving().then((yes) => {
                    if (!yes) return;
                    closeDrawer(true);
                    setEditing(false);
                });

                return;
            }
            setEditing(enteringEditMode);
            if (enteringEditMode) startWalkthrough();
        });

        ui.brandButton?.addEventListener('click', () => {
            if (!document.body.classList.contains('editing')) setEditing(true);

            showTab('Brand');
            openDrawer();
        });

        ui.shopButton?.addEventListener('click', () => {
            if (!document.body.classList.contains('editing')) setEditing(true);

            showTab('Shop');
            openDrawer();
        });

        ui.searchButton?.addEventListener('click', () => {
            if (!document.body.classList.contains('editing')) setEditing(true);
            showTab('Search');
            openDrawer();
        });

        // Pages first, as Wix and Squarespace have it; a page with something unsaved in the panel asks before it goes.
        ui.pagesButton?.addEventListener('click', () => {
            if (!current?.dirty) {
                openPages();

                return;
            }
            askLeaving().then((yes) => {
                if (!yes) return;
                closeDrawer(true);
                openPages();
            });
        });

        ui.changesButton?.addEventListener('click', () => {
            // Somebody asking what they have changed is asking about editing,
            // so turn it on rather than showing them an empty answer.
            if (!document.body.classList.contains('editing')) setEditing(true);

            showTab('Changes');
            openDrawer();
        });

        const walkthroughStorageKey = `live-edit:walkthrough:${window.liveEditApi?.site ?? window.location.host}`;
        const walkthroughWasCompleted = () => {
            try { return window.localStorage.getItem(walkthroughStorageKey) === '1'; } catch { return false; }
        };
        const completeWalkthrough = () => {
            try { window.localStorage.setItem(walkthroughStorageKey, '1'); } catch { /* Help remains available if storage is disabled. */ }
        };
        /*
         * The guide. It points, it never does: each step rings the real control on the page or in the
         * bar and says what it does, and the person presses it themselves. The old tour opened an
         * editor on a link it chose, refused Next until that edit was saved or cancelled, sat in the
         * top corner over the site's own menus and ended by asking for a publish. A beginner could
         * not tell the tour from the editor, or get out of either.
         *
         * So: a small card docked above the bar, clear of the header; Next and Back always work; a
         * step that asks for something ("click any words") notices when it is done; Hide folds the
         * card to a pill and Esc (or End) closes it. The first visit gets the short version; Help
         * keeps a guide per feature.
         */
        const startWalkthrough = (replay = false, guideId = 'getting-started') => {
            if ((!replay && walkthroughWasCompleted()) || ui.shadow.querySelector('.le-walkthrough')) return;
            if (!document.body.classList.contains('editing')) setEditing(true);

            const shown = (node) => {
                if (!node?.getClientRects?.().length || node.closest('[data-live-edit-ui], [aria-hidden="true"], .skip-link')) return false;
                const style = window.getComputedStyle(node);
                const rect = node.getBoundingClientRect();
                return style.visibility !== 'hidden' && Number(style.opacity) > 0 && rect.width > 1 && rect.height > 1;
            };
            const first = (selector, test = () => true) => [...document.querySelectorAll(selector)].find((node) => shown(node) && test(node)) ?? null;
            const find = {
                words: () => first('main h1[data-edit], main h2[data-edit], main [data-edit] h1, main [data-edit] h2', (n) => n.textContent.trim() !== '')
                    ?? first('main [data-edit]', (n) => n.textContent.trim() !== ''),
                link: () => first('main a[data-edit-href]'),
                image: () => first('main [data-edit-img]'),
                background: () => first('[data-edit-bg]'),
                // a card: an item with its own heading or photo, not the first item of any list (on Maren Salon that was
                // the hero's Book an appointment button, ringed under "Cards can be moved and copied")
                card: () => first('[data-edit-list]:not([data-edit-list-kind="sections"]) > [data-edit-item]', (n) => !n.matches('a, button') && Boolean(n.querySelector('h2, h3, h4, img, [data-edit-img]')))
                    ?? first('[data-edit-list]:not([data-edit-list-kind="sections"]) > [data-edit-item]'),
            };
            const inBar = (name) => {
                const control = ui[name];
                return control && !control.hidden && shown(control) ? control : null;
            };
            const tab = (name) => Object.assign(() => {
                if (!drawerTabs[name]) return null;
                // Only opened when nothing is being edited, so a guide never throws away somebody's words.
                if (!current?.dirty) { showTab(name); openDrawer(); }
                return drawerTabs[name];
            }, { available: () => Boolean(drawerTabs[name]) });
            // Before anything is saved the bar says Published, not Publish: the step says what it will become.
            const noCredits = window.liveEditChat?.balance?.balance === 0;
            const askAiStep = { point: Object.assign(() => inBar('chatDock'), { available: () => Boolean(inBar('chatDock')) }), title: 'Tell Ask AI what to change', copy: 'Type or say what you want here, like: change the heading to Fresh bread every morning. It changes your page at once, and Undo takes it back.' };
            const publishStep = { point: () => inBar('publishButton') ?? inBar('toolbar'), title: 'Nothing is live until you publish', copy: 'Everything you save is a draft only you can see. Once you have saved a change, this button says Publish with how many are waiting: press it and visitors see them.' };
            const menuLink = () => first('header nav a[data-edit], header nav a[data-edit-href], nav a[data-edit], nav a[data-edit-href]');
            const menuTrigger = () => first('header [aria-expanded], nav [aria-expanded]');
            const section = () => first('[data-edit-list-kind="sections"] > [data-edit-item]');

            /*
             * Setting up a shop, in the order an owner needs it: how customers pay, the WhatsApp
             * number, delivery, then the products (the first one, its sizes, more of them, their
             * categories), then the bag tried as a customer, publishing and where orders arrive.
             * Each step rings the real thing: a part of the Shop tab, a product card, the bar.
             * A step for something this site does not have is left out; a step for something on
             * another page (the product cards, from the home page) says where to find it.
             */
            const shopConfig = window.liveEditShop ?? {};
            const shopPart = (heading) => Object.assign(() => {
                const opened = tab('Shop')();
                if (!opened) return null;
                return [...drawerFields.querySelectorAll('.le-shop-section')]
                    .find((part) => part.querySelector('.le-shop-heading')?.textContent.startsWith(heading)) ?? opened;
            }, { available: () => Boolean(drawerTabs.Shop) });
            const whatsappField = Object.assign(() => {
                if (!tab('Shop')()) return null;
                return drawerFields.querySelector('.le-shop-section input[type="tel"]')?.closest('.le-field') ?? null;
            }, { available: () => Boolean(drawerTabs.Shop) && (shopConfig.fields ?? []).some((f) => f.kind === 'whatsapp') });
            const sells = () => Boolean(drawerTabs.Shop || document.querySelector('[data-kit-product]'));
            const productCard = Object.assign(
                () => first('[data-edit-list]:not([data-edit-list-kind="sections"]) > [data-edit-item]', (n) => Boolean(n.querySelector('[data-kit-product]')) || n.matches('[data-kit-product]'))
                    ?? first('[data-kit-product]'),
                { available: sells },
            );
            const bag = Object.assign(
                () => first('[data-kit-action="commerce.view-bag"]') ?? inBar('previewButton'),
                { available: sells },
            );
            const dashboard = Object.assign(
                () => { const mark = ui.shadow.querySelector('a.le-mark'); return mark && shown(mark) ? mark : null; },
                { available: () => Boolean(window.liveEditEditor?.console) },
            );
            const onTheShopPage = 'Your product cards are on your shop page: open it from your menu, then press Next or Back to see this step there.';

            // examples in the shop's own currency (a CA$ shop is never told "Lagos" and "₦3,000": owner, 15 Dec 2026)
            const shopSays = (() => {
                const sample = shopPriceSample(document, window.liveEditShop);
                const naira = !sample || /₦|NGN/.test(sample);
                return { place: naira ? 'Lagos' : 'In town', price: (n) => (naira ? `₦${n.toLocaleString('en-NG')}` : priceLike(String(n / 1000), sample)) };
            })();
            const guides = {
                'getting-started': [
                    /*
                     * The chat first (owner, 12 Nov 2026: "you're chatting with your website page / Not looking for
                     * what to click"); clicking stays the next step, for those who like to do it themselves.
                     */
                    // With no AI credits the chat answers with a price list, so clicking comes first and Ask AI last,
                    // saying it uses credits (first-time owner walk, 4 Dec 2026: a Free owner's first try asked to pay).
                    ...(noCredits ? [] : [askAiStep]),
                    { point: find.words, waitFor: 'editor', title: noCredits ? 'Click any words to change them' : 'Or click any words to change them', copy: 'Try it now: click the words ringed in blue. Their editor opens on the right.', done: 'That is the editor. Change the words, then press Save changes. Photos and links work the same way.' },
                    // the buttons by the names the card's panel gives them (+ Add another, Delete this card), where they are
                    { point: find.card, title: 'Cards can be moved and copied', copy: 'Click a card: its panel holds all its words, and at the bottom the buttons to move it, add another like it and delete it.' },
                    // on a shop, the shop (first-time owner walk on Oxbow Hem, 4 Dec 2026: the guide never named it)
                    ...(sells() ? [{ point: Object.assign(() => inBar('shopButton') ?? tab('Shop')(), { available: () => Boolean(drawerTabs.Shop) }), title: 'Your shop in one place', copy: 'Shop holds your products, delivery, how customers pay and discount codes. Start with How customers pay: put your own WhatsApp number in, so orders reach you.' }] : []),
                    { point: tab('Brand'), title: 'Your name, logo and colours, once', copy: 'The Brand tab holds what every page shares, such as your logo, contact details, colours and fonts. Change them here and every page follows.' },
                    ...(noCredits ? [{ ...askAiStep, title: 'Ask AI can change it for you', copy: 'Type or say what you want here, like: change the heading to Fresh bread every morning. Each message uses one AI credit; you can add credits from the chat.' }] : []),
                    publishStep,
                ],
                text: [
                    { point: find.words, waitFor: 'editor', title: 'Click the words you want to change', copy: 'The editor opens on the right. Type, then press Save changes.', done: 'Type your new words and press Save changes. It is saved as a draft.' },
                    { point: find.link, title: 'Links work the same way', copy: 'Click a link to change its words and where it goes. A menu label has a small pencil above it when you point at it.' },
                    publishStep,
                ],
                image: [
                    { point: find.image, waitFor: 'editor', title: 'Click a photo to replace it', copy: 'Choose one of yours, a free photo, or ask for a new one, then save.', done: 'Pick the new photo and press Save changes.' },
                    publishStep,
                ],
                background: [
                    { point: find.background, title: 'Backgrounds have their own button', copy: 'Point at a section with a photo behind it and press the photo button in its corner.' },
                    publishStep,
                ],
                brand: [
                    { point: tab('Brand'), title: 'Your colours and fonts', copy: 'Pick seven colours and two fonts; the whole site follows. It warns you if words become hard to read.' },
                    publishStep,
                ],
                shop: [
                    { point: tab('Shop'), title: 'Your shop in one place', copy: 'Your products and categories, your delivery choices and prices, how customers pay and your discount codes. The same words as on your pages.' },
                    publishStep,
                ],
                'shop-setup': [
                    { point: shopPart('How customers pay'), title: 'First, how customers pay', copy: 'The Shop tab lists the ways your checkout takes payment. Customers fill in their details, then choose one of these.' },
                    { point: whatsappField, title: 'Your WhatsApp number', copy: 'Type it with the country code, digits only, then press Save shop details. WhatsApp orders arrive there as a message listing what the customer chose.' },
                    { point: shopPart('Delivery'), title: 'Your delivery choices', copy: `Give each delivery choice the name your customers know ("${shopSays.place}, 1 to 2 days") and its price ("${shopSays.price(3000)}"). The bag reads the figures, so it adds delivery by itself. Tick Customers can pay when it arrives on the choices where you take cash or transfer at the door.` },
                    { point: productCard, title: 'Make your first product yours', copy: `Click a product card and change its name, price and photo. A price needs its figure ("${shopSays.price(15000)}"): the bag and checkout read it.`, elsewhere: onTheShopPage },
                    { point: productCard, title: 'Sizes, colours and the story', copy: 'In the product\'s panel, press Edit all details. Its own page opens over the shop: click a size, colour, photo or word there to change it, then press Done.', elsewhere: onTheShopPage },
                    { point: shopPart('Your products'), title: 'Your products, all at once', copy: 'Edit products opens every product and size in one grid: prices, SKUs, categories, Featured and stock, saved once. Add a product adds one: a name, a price, an SKU if you use them, a photo and its categories.' },
                    { point: shopPart('Categories'), title: 'Your categories', copy: 'Each category is a page of products. Choose products ticks which products it shows (nothing is deleted). New category makes one: give it a name and tick its products, and it opens with that name in its heading and menu. Copy starts one like another.' },
                    { point: bag, title: 'Try your bag as a customer', copy: 'Press Preview, add a product to the bag and go through checkout the way a customer would. Check the prices, delivery and offers add up.', elsewhere: 'Your bag opens from your site\'s header on the shop and product pages.' },
                    publishStep,
                    { point: dashboard, title: 'Where your orders arrive', copy: 'Orders paid online are listed in your dashboard under Orders. Press this mark to open your dashboard in a new tab.' },
                ],
                seo: [
                    { point: tab('SEO'), title: 'How this page looks in search', copy: 'Set the page title, its search description and the picture shown when it is shared.' },
                    publishStep,
                ],
                pages: [
                    { point: () => inBar('pagesButton'), title: 'Add a page', copy: 'Press Pages to see every page in menu order. Add page starts one from a page your design already has: give it a name, and it opens ready to edit.' },
                ],
                languages: [
                    { point: () => (ui.languagePicker && !ui.languagePicker.hidden ? ui.languagePicker : null), title: 'Choose a language', copy: 'Pick the language you are editing. Each language keeps its own words.' },
                    { point: find.words, title: 'Then edit as usual', copy: 'Click words on the page to write them in that language.' },
                ],
                review: [
                    { point: tab('Changes'), title: 'Everything you saved', copy: 'Each draft change is listed here. Open one to see it, or undo it.' },
                    { point: () => inBar('undoButton'), title: 'Undo and redo', copy: 'Undo takes back your latest unpublished change; redo puts it back.' },
                ],
                preview: [
                    { point: () => inBar('previewButton'), title: 'See it as a visitor', copy: 'Preview shows the page without the editor, so you can check it before publishing.' },
                    publishStep,
                ],
                menu: [
                    { point: menuLink, title: 'Click a menu word to change it', copy: 'Its panel changes the words and where the link goes. Your visitors see the same menu on every page.' },
                    { point: menuTrigger, title: 'Menus that open', copy: 'Press a menu with an arrow. It opens, and its own words open for editing; every link inside it can then be clicked and changed too.' },
                    publishStep,
                ],
                sections: [
                    { point: section, title: 'Your page is made of sections', copy: 'Click a section\'s edge or its handle to choose it. Its panel can move it up or down, copy it or delete it.' },
                    { point: section, title: 'Deleted by mistake?', copy: 'Undo brings it straight back. Later, + Add a section offers the design\'s sections again.' },
                    publishStep,
                ],
            };
            // A guide for one of the site's own lists ("Add to Products"), from help.js.
            const ownList = String(guideId).startsWith('list:') ? helpListGuides().find((g) => g.id === guideId) : null;
            if (ownList) guides[guideId] = [...ownList.steps, publishStep];
            // Only steps this site has: no Brand step without a Brand tab, no Publish step where saving is publishing.
            const steps = (guides[guideId] ?? guides['getting-started'])
                .filter((step) => (step.point.available ? step.point.available() : step.point() !== null));
            if (!steps.length) return;

            const card = el('section', 'le-walkthrough');
            card.setAttribute('role', 'region');
            card.setAttribute('aria-label', 'Live Edit guide');
            const head = el('div', 'le-walkthrough-head');
            const progress = el('div', 'le-walkthrough-progress');
            const hide = el('button', 'le-walkthrough-hide', 'Hide');
            hide.type = 'button';
            hide.title = 'Fold the guide away; press it again to come back';
            head.append(progress, hide);
            const heading = el('h2');
            const copy = el('p');
            copy.setAttribute('aria-live', 'polite');
            const actions = el('div', 'le-walkthrough-actions');
            const finish = el('button', 'le-walkthrough-end', 'End guide');
            finish.type = 'button';
            const back = el('button', 'le-btn-outline', 'Back');
            back.type = 'button';
            const next = el('button', 'le-btn', 'Next');
            next.type = 'button';
            actions.append(finish, back, next);
            card.append(head, heading, copy, actions);
            const pill = el('button', 'le-walkthrough-pill');
            pill.type = 'button';
            pill.hidden = true;
            ui.shadow.append(card, pill);

            let index = 0;
            let target = null;
            const clearTarget = () => {
                target?.removeAttribute('data-live-edit-tour-focus');
                target = null;
            };
            // A step that asks for something notices when it is done: the drawer opening on the page's words.
            const watcher = new MutationObserver(() => {
                const step = steps[index];
                if (step?.waitFor === 'editor' && drawer.classList.contains('is-open') && drawerTab === 'Edit' && current && current.kind !== 'list') {
                    copy.textContent = step.done;
                    next.classList.add('is-ready');
                    // done: the example it pointed at stops being marked, so what the owner clicked is plainly the
                    // part being changed (owner, 12 Nov 2026: the box stayed round the name while the introduction was open)
                    clearTarget();
                }
            });
            watcher.observe(drawer, { attributes: true, attributeFilter: ['class'] });
            const end = () => {
                clearTarget();
                watcher.disconnect();
                document.removeEventListener('keydown', onKey, true);
                completeWalkthrough();
                card.remove();
                pill.remove();
            };
            const onKey = (event) => {
                if (event.key === 'Escape' && (card.matches(':focus-within') || ui.shadow.activeElement && card.contains(ui.shadow.activeElement))) {
                    event.stopPropagation();
                    end();
                }
            };
            document.addEventListener('keydown', onKey, true);
            const fold = (folded, focus = true) => {
                card.hidden = folded;
                pill.hidden = !folded;
                pill.textContent = `Guide · ${index + 1} of ${steps.length}`;
                if (focus) (folded ? pill : next).focus();
            };
            const show = () => {
                const step = steps[index];
                clearTarget();
                next.classList.remove('is-ready');
                back.disabled = index === 0;
                next.textContent = index === steps.length - 1 ? 'Done' : 'Next';
                progress.textContent = `Step ${index + 1} of ${steps.length}`;
                heading.textContent = step.title;
                copy.textContent = step.copy;
                target = step.point();
                card.classList.remove('le-walkthrough-top');
                if (!target) {
                    copy.textContent = step.elsewhere ? `${step.copy} ${step.elsewhere}` : `${step.copy} (It is not on this page; you will find it on another one.)`;
                    return;
                }
                target.setAttribute('data-live-edit-tour-focus', '');
                const onThePage = !ui.toolbar.contains(target) && !drawer.contains(target);
                // On a phone the drawer's sheet would cover what the step points at on the page; it
                // gives way, unless somebody is in the middle of changing something in it.
                if (onThePage && window.matchMedia?.('(max-width: 760px)').matches && drawer.classList.contains('is-open') && !current?.dirty) closeDrawer(true);
                if (onThePage) target.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
                // A part of the drawer further down (Delivery, under How customers pay) is brought into view.
                else if (drawer.contains(target)) target.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
                // On a phone the card sits over the bar; pointing at the bar, it moves to the top.
                card.classList.toggle('le-walkthrough-top', ui.toolbar.contains(target) && Boolean(window.matchMedia?.('(max-width: 760px)').matches));
            };
            back.addEventListener('click', () => { if (index > 0) { index -= 1; show(); } });
            next.addEventListener('click', () => {
                if (index === steps.length - 1) { end(); return; }
                index += 1;
                show();
            });
            finish.addEventListener('click', end);
            hide.addEventListener('click', () => fold(true));
            // the chat opening folds the guide without taking the cursor out of the chat's box
            card.addEventListener('le-fold', () => { if (!card.hidden) fold(true, false); });
            pill.addEventListener('click', () => fold(false));
            show();
        };
        const helpListGuides = () => listGuides(document, { canMakePages: Boolean(window.liveEditPages) });
        /*
         * Help, for somebody who has never edited a website. It opens on what this kind of site is
         * for and where to begin (a shop starts in its Shop tab, a school with its news and dates),
         * then a guide for each of the site's own lists, the feature guides, and the questions people
         * ask. Every guide points at the real thing on the page; see help.js for the content.
         */
        const showHelpMenu = () => {
            /*
             * "?" always answers. It returned early whenever a guide card was in the page, and a guide
             * set aside with Hide stays there (hidden, its pill offering to resume it), so for most
             * owners the help button did nothing at all. A second press closes help; a guide step that
             * is showing gives way to help, and its pill still resumes it.
             */
            const open = ui.shadow.querySelector('.le-help-menu');
            if (open) { open.remove(); return; }
            ui.shadow.querySelectorAll('.le-walkthrough:not(.le-help-menu)').forEach((guide) => { guide.hidden = true; });
            const profile = profileFor(window.liveEditSite, { hasShop: Boolean(drawerTabs.Shop) });
            const card = document.createElement('section');
            card.className = 'le-walkthrough le-help-menu';
            card.setAttribute('role', 'dialog');
            card.setAttribute('aria-label', 'Live Edit help and guides');
            const progress = el('div', 'le-walkthrough-progress', 'Live Edit help');
            const heading = el('h2', null, profile.title);
            const copy = el('p', null, profile.intro);
            const finish = el('button', 'le-walkthrough-end', 'Close help');
            finish.type = 'button';
            const actions = el('div', 'le-walkthrough-actions');
            actions.append(finish);

            const features = {
                'getting-started': { title: 'The two minute tour', detail: 'How editing works, from your first click to publishing.' },
                text: { title: 'Change words or a link', detail: 'Click any words on the page, type, and save.' },
                image: { title: 'Replace a picture', detail: 'Use your own, a free photo, or ask for a new one.' },
                ...(document.querySelector('header nav a, nav a') ? { menu: { title: 'Change your menu', detail: 'Rename menu links, change where they go, and edit menus that open.' } } : {}),
                ...(document.querySelector('[data-edit-list-kind="sections"]') ? { sections: { title: 'Move, copy or hide a section', detail: 'Rearrange the parts of a page.' } } : {}),
                ...(document.querySelector('[data-edit-bg]') ? { background: { title: 'Change a background picture', detail: 'Replace the picture behind a section.' } } : {}),
                ...(window.liveEditBrand?.tokens?.length ? { brand: { title: 'Your colours and fonts', detail: 'Restyle the whole site from one place.' } } : {}),
                ...(drawerTabs.Shop || document.querySelector('[data-kit-product]') ? { 'shop-setup': { title: 'Set up your shop', detail: 'Step by step: payment, delivery, your products and their categories, then your first order.' } } : {}),
                ...(drawerTabs.Shop ? { shop: { title: 'Run your shop', detail: 'Your products and categories, delivery choices, how customers pay and discount codes.' } } : {}),
                ...(drawerTabs.SEO ? { seo: { title: 'How you look in search', detail: 'A page\'s title, its search description and its sharing picture.' } } : {}),
                ...(window.liveEditPages ? { pages: { title: 'Add a page', detail: 'Start from a page your site already has.' } } : {}),
                ...(!ui.languagePicker.hidden ? { languages: { title: 'Edit another language', detail: 'Switch languages and write each one.' } } : {}),
                review: { title: 'Check or undo your changes', detail: 'See everything you saved, and take any of it back.' },
                ...(!ui.previewButton.hidden ? { preview: { title: 'Preview and publish', detail: 'See the page as a visitor would, then publish.' } } : {}),
            };
            const lists = helpListGuides();
            const shown = new Set();
            const option = (id, title, detail) => {
                shown.add(id);
                const button = el('button', 'le-help-option');
                button.type = 'button';
                button.append(el('span', 'le-help-option-title', title), el('span', 'le-help-option-detail', detail));
                button.addEventListener('click', () => { card.remove(); startWalkthrough(true, id); });
                return button;
            };
            const group = (title, buttons) => {
                if (!buttons.length) return null;
                const box = el('div', 'le-help-group');
                const options = el('div', 'le-help-options');
                options.append(...buttons);
                box.append(el('h3', 'le-help-group-title', title), options);
                return box;
            };

            // Any site that sells starts with setting its shop up, whatever kind of site it is.
            const startIds = features['shop-setup'] && !profile.start.includes('shop-setup') ? ['shop-setup', ...profile.start] : profile.start;
            const startHere = group('Start here', startIds.flatMap((id) => {
                if (id === 'lists') return lists.slice(0, 2).map((g) => option(g.id, g.title, g.detail));
                return features[id] ? [option(id, features[id].title, features[id].detail)] : [];
            }));
            // The six an owner most likely wants, and the rest a press away: a big home page has a dozen.
            const rest = lists.filter((g) => !shown.has(g.id));
            const yourLists = group('Your lists', rest.slice(0, 6).map((g) => option(g.id, g.title, g.detail)));
            if (yourLists && rest.length > 6) {
                const more = el('button', 'le-help-more', `Show ${rest.length - 6} more lists`);
                more.type = 'button';
                more.addEventListener('click', () => {
                    yourLists.querySelector('.le-help-options').append(...rest.slice(6).map((g) => option(g.id, g.title, g.detail)));
                    more.remove();
                });
                yourLists.append(more);
            }
            const everythingElse = group('Everything else', Object.entries(features).filter(([id]) => !shown.has(id)).map(([id, f]) => option(id, f.title, f.detail)));

            const questions = [...(profile.key === 'shop' ? [] : profile.questions), ...commonQuestions({
                hasPublish: !ui.publishButton?.hidden,
                hasPages: Boolean(window.liveEditPages),
                hasBrand: Boolean(window.liveEditBrand?.tokens?.length),
            })];
            const faq = el('div', 'le-help-group le-help-faq');
            faq.append(el('h3', 'le-help-group-title', 'Common questions'));
            for (const { q, a } of questions) {
                const item = document.createElement('details');
                const summary = el('summary', null);
                summary.append(el('span', 'le-faq-q', q), el('span', 'le-faq-chevron'));
                summary.lastChild.setAttribute('aria-hidden', 'true');
                item.append(summary, el('p', null, a));
                faq.append(item);
            }

            /*
             * A header that stays put while the guides scroll under it, with a close button where
             * every window has one; the questions owners actually ask straight after "Start here",
             * not under every guide on the page.
             */
            // A site that sells gets its own questions, whatever kind of site it is, unless its profile already asks them.
            const sells = Boolean(drawerTabs.Shop || document.querySelector('[data-kit-product]'));
            let shopFaq = null;
            if (sells || profile.key === 'shop') {
                shopFaq = el('div', 'le-help-group le-help-faq');
                shopFaq.append(el('h3', 'le-help-group-title', 'Your shop'));
                // A shop profile's own questions join them, without asking the same thing twice.
                const asked = shopQuestions();
                if (profile.key === 'shop') {
                    const said = new Set(asked.map(({ q }) => q.toLowerCase()));
                    asked.push(...profile.questions.filter(({ q }) => !said.has(q.toLowerCase())));
                }
                for (const { q, a } of asked) {
                    const item = document.createElement('details');
                    const summary = el('summary', null);
                    summary.append(el('span', 'le-faq-q', q), el('span', 'le-faq-chevron'));
                    summary.lastChild.setAttribute('aria-hidden', 'true');
                    item.append(summary, el('p', null, a));
                    shopFaq.append(item);
                }
            }
            const top = el('div', 'le-help-head');
            const titles = el('div', 'le-help-titles');
            titles.append(progress, heading);
            const close = el('button', 'le-close', '×');
            close.type = 'button';
            close.setAttribute('aria-label', 'Close help');
            close.addEventListener('click', () => card.remove());
            top.append(titles, close);
            const body = el('div', 'le-help-body');
            body.append(copy, ...[startHere, shopFaq, faq, yourLists, everythingElse].filter(Boolean), actions);
            card.append(top, body);
            ui.shadow.append(card);
            finish.addEventListener('click', () => card.remove());
            card.addEventListener('keydown', (event) => { if (event.key === 'Escape') { event.stopPropagation(); card.remove(); } });
            card.querySelector('.le-help-option')?.focus();
        };
        ui.helpButton?.addEventListener('click', showHelpMenu);

        /*
         * Ask AI (chat.js; LIVE-EDIT-STRUCTURE.md section 13): the chat beside the page. Its changes are saved by the
         * server as drafts and shown here the way any saved draft is (settle); a photo opens that picture's own panel
         * and Publish the editor's own window, so the chat has no second way of doing either.
         */
        if (ui.chatButton) {
            /*
             * The chat's code is not in the editor's bundle: it is fetched on the first press of Ask AI (ask-ai.js,
             * built on its own), so an editor that never asks loads nothing more (owner, 12 Nov 2026: "lightweight,
             * stupidly fast"). Once fetched it is the browser's, under the runtime's versioned address.
             */
            let askAi = null;
            const loadAskAi = () => (askAi ??= import('./ask-ai.js').then((module) => {
                const chatStyle = document.createElement('style');
                chatStyle.textContent = module.CHAT_CSS;
                ui.shadow?.append(chatStyle);

                return module;
            }).catch((error) => {
                askAi = null;
                throw error;
            }));

            /*
             * What the chat does, done the way a person does it (owner, 12 Nov 2026: "the chat is built on the live
             * edit"; "make no mistakes updating a wrong path"). Each change opens the same panel a press opens, fills
             * the same field and presses the same Save, or runs the same list button; so the words around formatted
             * parts, rich text, prices, a list drawn twice, a copy's own words, team locks, plan limits and History all
             * behave as they do for a press. The server only says what to do.
             */
            const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
            const byKey = (attr, key) => {
                const named = CSS.escape(`setting:${key}`);
                // a link's address is marked as its key is saved: "setting:tpl:abc" or the Kit's bare "tpl:abc"
                const bare = attr === 'data-edit-href' ? `, [${attr}="${CSS.escape(key)}"]` : '';
                const all = [...document.querySelectorAll(`[${attr}="${named}"]${bare}`)].filter((element) => !element.closest('#live-edit-ui'));

                return all.find((element) => element.getClientRects().length > 0) ?? all[0] ?? null;
            };
            const heldBySomeoneElse = (element) => {
                const where = team?.available ? team.unitOf(element) : null;
                const lock = where ? team.lockOn(where.unit) : null;
                // who "you" are not known yet (the first answer not in, or turned away): a part is never said to be
                // someone else's then (owner, 12 Nov 2026: Ask AI said the hero was being edited by someone else while
                // the owner was alone); the server still refuses a part a teammate really holds
                const you = team?.you?.id ?? null;

                return lock && you !== null && lock.holder !== you ? { label: where.label ?? lock.label ?? 'that part', name: lock.name ?? 'A teammate' } : null;
            };
            const refusedFor = (element) => {
                // a part of a list from a link shows the link's value: Ask AI says so, as the panel does
                const linked = fromTheLink(element);
                if (linked) return { ok: false, error: fromTheLinkWords(linked) };
                const held = heldBySomeoneElse(element);

                return held ? { ok: false, locked: held, error: `${held.name} is editing ${held.label} right now.` } : null;
            };
            const pressSave = async () => {
                // a "Too many requests" is waited out by request() itself, as for a press
                const result = await save();
                closeDrawer(true);

                return result ?? { ok: false, error: 'That could not be saved.' };
            };
            chatAct = async (action) => {
                if (!document.body.classList.contains('editing')) setEditing(true);
                /*
                 * A download's file, attached to the message ("this is the cookbook PDF"): sent exactly as the Shop tab's
                 * Upload the file sends it (attachADownload), with the same refusals, and said in the same words.
                 */
                if (action.type === 'download') {
                    const product = (window.liveEditShop?.products ?? []).find((one) => one.id === action.product && one.download);
                    if (!product || !window.liveEditShop?.downloads?.attach) return { ok: false, error: 'That product is not sold as a download on this website.' };
                    if (!(action.file instanceof Blob)) return { ok: false, error: 'That file did not come through. Please add it again with the + beside the message box.' };
                    try {
                        const file = action.file instanceof File ? action.file : new File([action.file], action.name || 'download', { type: action.file.type || 'application/octet-stream' });
                        const kept = await attachADownload(product, file);

                        return { ok: true, said: downloadAttachedWords(product.name, kept), file: kept, final: true };
                    } catch (error) {
                        return { ok: false, error: error.message || 'That did not upload. Please try again.' };
                    }
                }
                if (action.type === 'field' && action.kind === 'text') {
                    const element = byKey('data-edit', action.key);
                    if (!element) return { ok: false, error: 'That part is not on this page any more.' };
                    const refused = refusedFor(element);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(element, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(element) ?? { label: 'that part', name: 'A teammate' } };
                    try { team?.setWhat(describeElement(element)); } catch { /* named later */ }
                    editText(element, element, { asWords: true });
                    await settled();
                    const box = drawerFields.querySelector('textarea[name=value]');
                    if (!box) { closeDrawer(true); return { ok: false, error: 'That part has no words to change.' }; }
                    box.value = action.value;
                    box.dispatchEvent(new Event('input', { bubbles: true }));

                    return pressSave();
                }
                if (action.type === 'field' && action.kind === 'link') {
                    const element = byKey('data-edit-href', action.key);
                    if (!element) return { ok: false, error: 'That link is not on this page any more.' };
                    const refused = refusedFor(element);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(element, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(element) ?? { label: 'that part', name: 'A teammate' } };
                    editLink(element);
                    await settled();
                    const field = drawerFields.querySelector('input[data-link-field=href]');
                    if (!field) { closeDrawer(true); return { ok: false, error: 'That link cannot be changed here.' }; }
                    if (typeof action.page_id === 'string') {
                        // one of the site's own pages, chosen by name in Goes to, as a person does (it writes the
                        // address the right way for where this page sits)
                        const picker = drawerFields.querySelector('select.le-page-pick');
                        if (!picker || ![...picker.options].some((option) => option.value === action.page_id)) { closeDrawer(true); return { ok: false, error: 'That page is not on this website.' }; }
                        picker.value = action.page_id;
                        picker.dispatchEvent(new Event('change', { bubbles: true }));
                    } else if (typeof action.value === 'string' && action.value !== '') {
                        field.value = action.value;
                        field.dispatchEvent(new Event('input', { bubbles: true }));
                        field.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                    if (typeof action.new_tab === 'boolean') {
                        const tab = drawerFields.querySelector('input[data-link-field=target]');
                        // the design keeps no tab choice for this link: said, rather than a change that does nothing
                        if (!tab) { closeDrawer(true); return { ok: false, error: 'This design does not let that link open in a new tab.' }; }
                        if (tab.checked !== action.new_tab) {
                            tab.checked = action.new_tab;
                            tab.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    }
                    if (current) current.dirty = true;

                    return pressSave();
                }
                if (action.type === 'icon') {
                    /*
                     * An icon chosen by name ("a phone icon") with the icon picker a click opens: its search is typed
                     * in, the best match pressed, and Save (the comprehensive walk, 14 Nov 2026: icons were a gap on
                     * Halvermoor University and Ilé Àdìrẹ).
                     */
                    const element = byKey('data-edit-icon', action.key);
                    if (!element) return { ok: false, error: 'That icon is not on this page any more.' };
                    const refused = refusedFor(element);
                    if (refused) return refused;
                    await editIcon(element);
                    const search = drawerFields.querySelector('input[type=search]');
                    if (!search) { closeDrawer(true); return { ok: false, error: 'This site\u2019s icons cannot be listed here, so pick one by clicking it.' }; }
                    const wanted = String(action.icon ?? '').trim().toLowerCase();
                    search.value = wanted;
                    search.dispatchEvent(new Event('input', { bubbles: true }));
                    await new Promise((resolve) => setTimeout(resolve, 50));
                    const choices = [...drawerFields.querySelectorAll('.le-icon-choice')].filter((choice) => choice.getClientRects().length > 0 || !choice.hidden);
                    const pick = choices.find((choice) => choice.title.toLowerCase() === wanted) ?? choices[0];
                    if (!pick) { closeDrawer(true); return { ok: false, error: `There is no icon like \u201C${action.icon}\u201D in this site\u2019s icons.` }; }
                    pick.click();
                    if (current) current.dirty = true;

                    return pressSave();
                }
                if (action.type === 'image') {
                    /*
                     * A photo the owner uploaded in the chat, put in place the way the picture's own panel does it:
                     * the file goes into its upload box and its Save sends it (owner, 12 Nov 2026: "Click should only
                     * come up if it's uploading a file"). Drafts, credits for free photos, Undo and History as a press.
                     */
                    const named = CSS.escape(`setting:${action.key}`);
                    const all = [...document.querySelectorAll(`[data-edit-img="${named}"], [data-edit-bg="${named}"]`)].filter((element) => !element.closest('#live-edit-ui'));
                    const picture = all.find((element) => element.getClientRects().length > 0) ?? all[0];
                    if (!picture) return { ok: false, error: 'That photo is not on this page any more.' };
                    if (!(action.file instanceof Blob)) return { ok: false, error: 'That photo did not come through. Please add it again.' };
                    const refused = refusedFor(picture);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(picture, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(picture) ?? { label: 'that part', name: 'A teammate' } };
                    openNode(picture);
                    await settled();
                    const box = drawerFields.querySelector('input[type=file]');
                    if (!box) { closeDrawer(true); return { ok: false, error: 'That photo cannot be changed here.' }; }
                    const carried = new DataTransfer();
                    carried.items.add(action.file instanceof File ? action.file : new File([action.file], action.name || 'photo.jpg', { type: action.file.type || 'image/jpeg' }));
                    box.files = carried.files;
                    box.dispatchEvent(new Event('change', { bubbles: true }));
                    if (current) current.dirty = true;

                    return pressSave();
                }
                if (action.type === 'style') {
                    /*
                     * How a part looks (colour, size, spacing), set with the part's own style controls in its panel and
                     * saved with its Save, as a person would (owner, 12 Nov 2026: Ask AI should do style, size and
                     * spacing too). "" ticks "Use default" / chooses "As designed".
                     */
                    const element = (action.field && (byKey('data-edit', action.field) || byKey('data-edit-img', action.field) || byKey('data-edit-bg', action.field)))
                        || document.querySelector(`[data-style="${CSS.escape(action.key)}"]`);
                    if (!element) return { ok: false, error: 'That part is not on this page any more.' };
                    const refused = refusedFor(element);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(element, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(element) ?? { label: 'that part', name: 'A teammate' } };
                    if (element.hasAttribute('data-edit') && !element.hasAttribute('data-edit-img')) editText(element, element, { asWords: true });
                    else openNode(element);
                    await settled();
                    for (const [prop, value] of Object.entries(action.props ?? {})) {
                        const control = drawerFields.querySelector(`[data-style-prop="${CSS.escape(prop)}"]`);
                        if (!control) { closeDrawer(true); return { ok: false, error: 'That part cannot change that here.' }; }
                        if (control.type === 'color') {
                            const asDesigned = control.parentElement?.querySelector('.le-default input[type=checkbox]');
                            if (value === '') {
                                if (asDesigned) asDesigned.checked = true;
                            } else {
                                control.value = value;
                                if (asDesigned) asDesigned.checked = false;
                            }
                        } else {
                            control.value = value;
                        }
                        control.dispatchEvent(new Event('input', { bubbles: true }));
                        control.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                    if (current) current.dirty = true;

                    return pressSave();
                }
                if (action.type === 'sale') {
                    /*
                     * A flash sale by chat or voice (owner, 13 Dec 2026: "creating flash sales etc"): the products named
                     * put on sale (a sale price or a % off), their days set, or their sale ended, planned and written
                     * exactly as the Flash sale grid's Save does (flashSalePlan, writeTheSale), one Undo. The checkout
                     * charges it as before (the website's TheSaleOnAProduct). Other products' sales are left as they are.
                     */
                    if (!window.liveEditShop?.products?.length) return { ok: false, error: 'This website has no shop products to put on sale.' };
                    let all;
                    try { all = await loadSaleProducts(); } catch { return { ok: false, error: 'The shop\'s products could not be read. Please try again.' }; }
                    const asked = saleAsked(all, action);
                    if (asked.missing.length) return { ok: false, error: `${asked.missing.join(', ')} ${asked.missing.length === 1 ? 'has' : 'have'} no sale line in this shop (or is not one of its products).` };
                    if (!asked.slots.length) return { ok: false, error: action.on === false ? 'No product is on sale now.' : 'This shop has no products that can go on sale.' };
                    const { slots, plan } = asked;
                    if (plan.refused.length) return { ok: false, error: plan.refused.join(' ') };
                    if (!plan.writes.length) return { ok: false, error: 'Nothing to change: the sale is already like that.' };
                    let keys;
                    try { keys = await writeTheSale(slots, plan.writes); } catch (error) { return { ok: false, error: error.message || 'The sale could not be saved.' }; }
                    savedTogether(keys, 'Flash sale');
                    keepSale(null);

                    return { ok: true, reload: true };
                }
                /*
                 * A shop's collections drawn on its page (data-kit-collection: a kitchen's courses and its groups of
                 * extras) by chat or voice, done as the Shop tab's Collections does it (owner, 15 Dec 2026: "Let's
                 * standardize our shops like shopify and co would"): made, renamed, deleted, a product added to one or
                 * moved to another.
                 */
                if (['collection_here_add', 'collection_rename', 'collection_delete', 'collection_move'].includes(action.type)
                    || (action.type === 'product_add' && action.collection_key)) {
                    const collections = shopCollectionsOnThePage();
                    const named = (key) => collections.find((one) => one.key === key) ?? null;
                    try {
                        if (action.type === 'collection_here_add') {
                            if (collections.some((one) => one.title.toLowerCase() === String(action.name).trim().toLowerCase())) return { ok: false, error: `You already have a category called ${action.name}.` };
                            await newAGroupCollection(String(action.name).trim(), { chat: true, place: String(action.place ?? '') });
                        } else if (action.type === 'collection_rename') {
                            const collection = named(action.collection_key);
                            if (!collection) return { ok: false, error: 'That category is not on this page any more.' };
                            await renameAGroupCollection(collection, String(action.name).trim(), { chat: true });
                        } else if (action.type === 'collection_delete') {
                            const collection = named(action.collection_key);
                            if (!collection) return { ok: false, error: 'That category is not on this page any more.' };
                            if (!await deleteAGroupCollection(collection, { chat: true })) return { ok: false, error: `${collection.title} is kept.`, final: true };
                        } else if (action.type === 'collection_move') {
                            await moveToACollection(action.product, action.collection_key);
                        } else {
                            await addACard({ name: action.name, price: action.price, group: action.collection_key });
                        }
                    } catch (error) {
                        return { ok: false, error: error.message || 'That could not be changed.' };
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'collection_add') {
                    /*
                     * A new collection by chat or voice (owner, 13 Dec 2026: "fix the missing pieces"): made as the New
                     * collection window makes it (pages.js makeCategory), like the shop's first collection, with the
                     * products named in it; then the new page opens, as Create collection does.
                     */
                    const config = window.liveEditPages;
                    const categories = (config?.categories ?? []).filter((category) => (category.copies ?? []).length);
                    const like = firstLike(categories);
                    if (!config || !like) return { ok: false, error: 'This design has no category to start one like.' };
                    const known = shopProducts();
                    const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
                    const chosen = (action.products ?? []).map((wanted) => known.find((product) => same(product.id, wanted)) ?? known.find((product) => same(product.name, wanted)));
                    const missing = (action.products ?? []).filter((wanted, i) => !chosen[i]);
                    if (missing.length) return { ok: false, error: `${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} not one of this shop's products.` };
                    const told = categories.some((category) => typeof category.inMenu === 'boolean');
                    let id;
                    try {
                        id = await makeCategory({
                            config,
                            like,
                            title: action.name,
                            products: [...new Set(chosen.map((product) => product.id))],
                            menu: action.in_menu ?? (!told || categories.some((category) => category.inMenu)),
                            save: saveSetting,
                            discard: (key) => request('/live-edit/changes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, kind: 'setting' }) }),
                        });
                    } catch (error) {
                        return { ok: false, error: error.message || 'That category could not be made.' };
                    }

                    return { ok: true, goTo: `${config.editorBase}${id}` };
                }
                if (action.type === 'product_add') {
                    if (!window.liveEditPages?.catalogue) return { ok: false, error: 'This website has no product catalogue.' };
                    try {
                        const shopPanel = renderShop();
                        if (typeof shopPanel?.addProduct !== 'function') return { ok: false, error: 'Products cannot be added on this website.' };
                        const product = await shopPanel.addProduct(action);
                        return { ok: true, product };
                    } catch (error) {
                        return { ok: false, error: error.message || 'That product could not be added.' };
                    }
                }
                if (action.type === 'product_change') {
                    /*
                     * A product changed by chat or voice (shops step 4, owner 13 Nov 2026: "clicks, chat and voice"):
                     * the record its form holds, changed as the form would change it (productChanged, the form's own
                     * checks), saved as Save product saves it, one Undo. Delete asks first, as the form's does.
                     */
                    if (!window.liveEditShop?.records) return { ok: false, error: 'This website has no products to change.' };
                    let answer;
                    try { answer = await productRecords(); } catch (error) { return { ok: false, error: error.message }; }
                    const product = (answer.products ?? []).find((one) => one.id === action.product);
                    if (!product) return { ok: false, error: 'That product is not in your shop any more.' };
                    const name = product.record?.name || 'the product';
                    const builder = window.liveEditPages;
                    if (action.delete) {
                        if (product.card && !(product.list && product.item)) return { ok: false, error: `${name} is deleted on its page: press its card, then Delete.` };
                        if (!await askTo({ title: `Delete ${name}?`, subtitle: 'It leaves your shop: its page, its cards and every category. Undo brings it back.', yes: 'Delete product', no: 'Keep it' })) return { ok: false, error: `${name} is kept.`, final: true };
                        try { await deleteProduct(product); } catch (error) { return { ok: false, error: error.message || 'It could not be deleted.' }; }

                        return { ok: true, reload: true };
                    }
                    let photo = null;
                    let video = null;
                    // an attached video is its one video, sent as its form's Video part sends it (MP4 or WebM, up to 5 MB)
                    const aVideo = action.file instanceof Blob && (/^video\//.test(action.file.type || '') || /\.(mp4|webm)$/i.test(action.name || ''));
                    if (aVideo) {
                        if (answer.video === false || (product.card && !product.card.video)) return { ok: false, error: `${name} has no place for a video on this website.` };
                        if (!/^video\/(mp4|webm)$/.test(action.file.type || '') && !/\.(mp4|webm)$/i.test(action.name || '')) return { ok: false, error: 'Choose an MP4 or WebM video.' };
                        if (action.file.size > PRODUCT_VIDEO_BYTES) return { ok: false, error: `That video is ${(action.file.size / 1048576).toFixed(1)} MB. A product’s video can be up to 5 MB.` };
                        try {
                            const body = new FormData();
                            body.append('file', action.file instanceof File ? action.file : new File([action.file], action.name || 'video.mp4', { type: action.file.type || 'video/mp4' }));
                            video = (await (await request('/live-edit/upload-video', { method: 'POST', body })).json()).url;
                        } catch (error) {
                            return { ok: false, error: error.message || 'That video did not upload. Please add it again.' };
                        }
                    } else if (action.file instanceof Blob) {
                        try {
                            const body = new FormData();
                            body.append('file', action.file instanceof File ? action.file : new File([action.file], action.name || 'photo.jpg', { type: action.file.type || 'image/jpeg' }));
                            photo = (await (await request('/live-edit/upload', { method: 'POST', body })).json()).url;
                        } catch (error) {
                            return { ok: false, error: error.message || 'That photo did not upload. Please add it again.' };
                        }
                    } else if (action.attachment) {
                        return { ok: false, error: 'That photo did not come through. Please add it again.' };
                    }
                    // Remove background by chat or voice (clean_photo, by its place): the form's own button, then saved
                    let startFrom = product.record ?? {};
                    const { clean_photo: cleanAt, ...otherChanges } = action.changes ?? {};
                    if (cleanAt) {
                        const before = startFrom.photos?.[cleanAt - 1];
                        if (!before) return { ok: false, error: `${name} has no photo ${cleanAt}.` };
                        if (!credits?.clean) return { ok: false, error: 'Removing backgrounds is not switched on for this website yet.' };
                        try {
                            const after = await removeTheBackground(photoShown(before, answer.photoBase ?? ''));
                            startFrom = photoSwapped(JSON.parse(JSON.stringify(startFrom)), before, after);
                        } catch (error) {
                            return { ok: false, error: error.message };
                        }
                    }
                    const changed = productChanged(startFrom, { ...otherChanges, ...(photo ? { photo } : {}), ...(video ? { video } : {}) }, { join: answer.join, limits: answer.limits });
                    if (changed.error) return { ok: false, error: changed.error };
                    // its card's settings, as the form's Details ticks them, checked against the card's own choices
                    const card = Array.isArray(action.changes?.card_settings) && action.changes.card_settings.length ? productCardOf(String(product.id)) : null;
                    if (card === null && action.changes?.card_settings?.length) return { ok: false, error: `${name} has no card on this page to set: open the page it is sold on.` };
                    const settingsChanged = card ? cardSettingsChanged(card, action.changes.card_settings) : null;
                    if (settingsChanged?.error) return { ok: false, error: settingsChanged.error };
                    // as the Products grid refuses it: a product with no card for the home page (a kitchen's extra)
                    if (action.changes?.on_home_page === true && Array.isArray(builder?.featured?.can) && !builder.featured.can.includes(product.id) && !builder.featured.has?.includes(product.id)) {
                        return { ok: false, error: `${name} can't go on your home page: it is only sold with another product.` };
                    }
                    const keys = [];
                    try {
                        await saveSetting(product.key, JSON.stringify(changed.record), name);
                        keys.push(product.key);
                        await theShopListSays(product.key, JSON.stringify(changed.record));
                        // its collections, as the form's ticks: only those that changed
                        const wanted = Array.isArray(action.changes?.collections) ? new Set(action.changes.collections.map((title) => title.toLowerCase())) : null;
                        for (const collection of wanted ? [...choosableCollections(builder?.categories ?? []), ...rowCollections(builder?.rows)] : []) {
                            const was = collection.has.includes(product.id);
                            const now = wanted.has(String(collection.title).toLowerCase());
                            if (was === now) continue;
                            const has = now ? [...collection.has, product.id] : collection.has.filter((id) => id !== product.id);
                            await saveSetting(collection.productsKey, JSON.stringify(has), `products in ${collection.title}`);
                            collection.has.splice(0, collection.has.length, ...has);
                            keys.push(collection.productsKey);
                        }
                        const featured = builder?.featured;
                        if (typeof action.changes?.on_home_page === 'boolean' && featured?.key && Boolean(featured.has?.includes(product.id)) !== action.changes.on_home_page) {
                            const has = action.changes.on_home_page ? [...(featured.has ?? []), product.id] : featured.has.filter((id) => id !== product.id);
                            await saveSetting(featured.key, JSON.stringify(has), 'products on your home page');
                            featured.has = has;
                            keys.push(featured.key);
                        }
                        if (settingsChanged) {
                            await saveSetting(settingsChanged.key, JSON.stringify(settingsChanged.values), `settings of ${name}`);
                            for (const [attribute, value] of Object.entries(settingsChanged.values)) card.setAttribute(attribute, value);
                            keys.push(settingsChanged.key);
                        }
                        // what it holds, said on its card too (a package's "What's in it", data-kit-made-from): its product
                        // lines follow, its typed lines stay, as its form's list writes them (made-from.js)
                        if (Array.isArray(action.changes?.parts)) keys.push(...await cardLinesFollowParts(product, product.record?.parts ?? [], changed.record.parts ?? []));
                    } catch (error) {
                        return { ok: false, error: error.message || `${name} could not be saved.` };
                    }
                    savedTogether(keys, 'Product');
                    product.record = changed.record;
                    product.saved = true;

                    return { ok: true, reload: true };
                }
                if (action.type === 'shop_codes') {
                    /*
                     * A discount code made, changed, ended or turned on again by chat or voice (STORE-THEMES.md 6c, the
                     * AI tools): the host plans the whole list as the Shop tab's Offers saves it (one setting, its key
                     * from the host), so the tab shows the same codes; it works on the website once published.
                     */
                    const key = String(action.key ?? '');
                    if (!key || typeof action.value !== 'string') return { ok: false, error: 'The codes could not be saved. Try again.' };
                    try {
                        await saveSetting(key, action.value, 'Discount codes');
                    } catch (error) {
                        return { ok: false, error: error.message || 'The codes could not be saved.' };
                    }
                    const offers = window.liveEditShop?.offers;
                    if (offers?.key === key) {
                        try { offers.list = JSON.parse(action.value); } catch { /* drawn again on the next load */ }
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'shop_term') {
                    /*
                     * A shop's term (a delivery price, free delivery over, the code on offer, WhatsApp for orders) saved
                     * as the Shop tab saves it: to every copy at once, so the page says what the bag charges.
                     */
                    const shop = window.liveEditShop;
                    if (!shop) return { ok: false, error: 'This website has no shop.' };
                    const value = String(action.value ?? '').trim();
                    const field = (shop.fields ?? []).find((f) => f.label === action.term);
                    const choice = (shop.delivery?.choices ?? []).find((c) => `Delivery: ${c.name}` === action.term);
                    const keys = field ? (field.keys ?? [field.key]) : choice ? (choice.priceKeys ?? []) : [];
                    if (!keys.length || !value) return { ok: false, error: 'That is not one of this shop\'s terms.' };
                    try {
                        // WhatsApp for orders is kept as the Shop tab keeps it: the number inside the link
                        for (const key of keys) await saveSetting(key, field?.kind === 'whatsapp' ? withWhatsappNumber(field.value, value) : value);
                    } catch (error) {
                        return { ok: false, error: error.message || 'The shop details could not be saved.' };
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'container_block_add' || action.type === 'container_block_move') {
                    const layouts = [...document.querySelectorAll('.kit-layout')];
                    const layout = layouts.find((candidate) => (candidate.getAttribute('data-instance') || candidate.getAttribute('data-edit-section')) === action.container);
                    const lists = layout ? [...layout.querySelectorAll('.kit-layout__column [data-kit-container-blocks][data-edit-list]')] : [];
                    const destination = lists.find((list) => list.dataset.editList === action.column);
                    if (!layout || !destination || !layout.contains(destination)) return { ok: false, error: 'That column is not in this container any more.' };
                    if (action.type === 'container_block_add') {
                        // what the drawer offers here: its own blocks, and the widgets the website sends (a countdown, tabs, a slider)
                        const supported = builderBlocks().flatMap((group) => group.blocks.map((block) => block.kind));
                        if (!supported.includes(action.block) || !layout.querySelector(`template[data-kit-block-prototype="${CSS.escape(action.block)}"]`)) return { ok: false, error: 'That block cannot be added here.' };
                        const before = action.after && [...destination.children].some((item) => item.dataset.editItem === action.after) ? action.after : null;
                        const id = await addContainerBlock(destination, `block-${action.block}`, action.label || blockLabel(action.block), before);
                        return id ? { ok: true, reload: true } : { ok: false, error: 'That block could not be added. Try again.' };
                    }
                    const source = lists.find((list) => list.dataset.editList === action.from_column);
                    const item = source && [...source.children].find((child) => child.dataset.editItem === action.item);
                    if (!source || source === destination || !item || item.closest('.kit-layout') !== layout) return { ok: false, error: 'That block is no longer in this container.' };
                    const sourceIds = blockIdsIn(source).filter((id) => id !== action.item);
                    const destinationIds = blockIdsIn(destination);
                    const beforeIndex = action.after ? destinationIds.indexOf(action.after) + 1 : destinationIds.length;
                    destinationIds.splice(beforeIndex < 0 ? destinationIds.length : beforeIndex, 0, action.item);
                    try {
                        await saveListOrder(source, sourceIds);
                        await saveListOrder(destination, destinationIds);
                        await settle('Block moved ✓', destination.dataset.editList, JSON.stringify(destinationIds), true);
                        return { ok: true, reload: true };
                    } catch (error) {
                        return { ok: false, error: error.message || 'That block could not be moved. Try again.' };
                    }
                }
                if (action.type === 'add_section') {
                    /*
                     * A section (or a form) from the design's own library added where it is asked for, by the picker
                     * a click opens: its row chosen by name, its place chosen, Add pressed (owner, 13 Nov 2026: chat
                     * does what a click does). The page is drawn again once the answer is shown.
                     */
                    const list = document.querySelector('[data-edit-list-kind="sections"]') ?? shownSectionLists(document)[0];
                    if (!list) return { ok: false, error: 'Sections cannot be added on this page.' };
                    /*
                     * A section Ask AI built (the host's build_section, kept for the website before this answer): its
                     * entry joins the add window's list, then it is chosen and added like any section there.
                     */
                    const builtEntry = action.built && typeof action.built === 'object' && typeof action.built.from === 'string' ? action.built : null;
                    if (builtEntry && window.liveEditPages && !(window.liveEditPages.library ?? []).some((entry) => entry.from === builtEntry.from)) {
                        window.liveEditPages.library = [...(window.liveEditPages.library ?? []), builtEntry];
                    }
                    let addedSection = null;
                    const handle = openSectionPicker({ list, after: action.after ?? null, only: action.form ? formsGroup() : null, added: (section) => { addedSection = section; } });
                    if (!handle) return { ok: false, error: 'Sections cannot be added on this page.' };
                    await settled();
                    const wanted = String(action.name ?? '').toLowerCase();
                    const rows = [...ui.shadow.querySelectorAll('.le-modal .le-library-item')];
                    const row = rows.find((r) => (r.querySelector('.le-library-name')?.textContent ?? '').toLowerCase() === wanted)
                        ?? rows.find((r) => (r.querySelector('.le-library-name')?.textContent ?? '').toLowerCase().includes(wanted));
                    if (!row) { handle.close?.(); return { ok: false, error: `This design has no section called “${action.name}”.` }; }
                    row.click();
                    await settled();
                    // a video's link or a map's address, typed into the add window's box as the owner would (embeds.js)
                    const asked = ui.shadow.querySelector('.le-modal .le-embed-value');
                    if (asked) {
                        asked.value = String(action.link ?? action.address ?? '');
                        asked.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                    const where = ui.shadow.querySelector('.le-modal select.le-browser-where-pick');
                    if (where && action.after) {
                        where.value = action.after === 'top' ? AT_THE_TOP : action.after;
                        where.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                    const add = ui.shadow.querySelector('.le-modal .le-browser-add');
                    if (!add || add.disabled) { handle.close?.(); return { ok: false, error: 'That section cannot be added just now (the plan may not include it).' }; }
                    add.click();
                    // what the window says when it cannot add it (a link that is not a video) is the answer, as it is to a click
                    const refusedHere = () => {
                        const note = ui.shadow.querySelector('.le-modal .le-browser-note');

                        return note && !note.hidden && note.textContent.trim() ? note.textContent.trim() : null;
                    };
                    for (let i = 0; i < 80 && !addedSection && !refusedHere(); i++) await new Promise((resolve) => setTimeout(resolve, 250));
                    if (!addedSection && refusedHere()) { const said = refusedHere(); handle.close?.(); return { ok: false, error: said }; }
                    if (!addedSection) { handle.close?.(); return { ok: false, error: 'That section could not be added just now.' }; }

                    return { ok: true, reload: true };
                }
                /*
                 * A post's settings (chat and voice as the Post settings panel: postSettingsForm): the panel opened on the
                 * post, filled as asked, and saved, so a press and a sentence do one thing.
                 */
                if (action.type === 'post') {
                    const waitFor = async (find, seconds) => {
                        for (let i = 0; i < seconds * 4; i++) {
                            const found = find();
                            if (found) return found;
                            await new Promise((resolve) => setTimeout(resolve, 250));
                        }
                        return null;
                    };
                    if (!(await postSettingsForm({ page: String(action.page_id ?? ''), fromChat: true }))) return { ok: false, error: 'That is not one of your posts.' };
                    const form = await waitFor(() => drawerFields.querySelector('.le-post-settings[data-ready]'), 15);
                    if (!form) return { ok: false, error: 'The post’s settings could not be opened.' };
                    if (action.status) form.querySelector(`input[type=radio][value="${CSS.escape(action.status)}"]`)?.click();
                    if (action.at) {
                        const [day, time] = String(action.at).split('T');
                        form.querySelector('.le-post-when input[type=date]').value = day ?? '';
                        form.querySelector('.le-post-when input[type=time]').value = (time ?? '').slice(0, 5);
                    }
                    if (action.date) form.querySelector('.le-post-date input[type=date]').value = action.date;
                    if (typeof action.title === 'string' && action.title.trim()) {
                        const name = form.querySelector('.le-field:not([hidden]) > input[maxlength="160"]');
                        if (!name) return { ok: false, error: 'This post has no title to set here.' };
                        name.value = action.title.trim().slice(0, 160);
                    }
                    if (typeof action.tags === 'string') {
                        const tags = [...form.querySelectorAll('.le-field:not([hidden]) > input')].find((input) => input.placeholder === 'postgres, go, performance');
                        if (!tags) return { ok: false, error: 'This blog’s posts have no tags; a post has a category instead.' };
                        tags.value = action.tags;
                    }
                    if (action.category) {
                        const pick = form.querySelector('.le-new-post-category:not([hidden]) select');
                        if (!pick) return { ok: false, error: 'This post has no category to set.' };
                        const known = [...pick.options].find((option) => option.value.toLowerCase() === String(action.category).toLowerCase());
                        pick.value = known ? known.value : '\u0000new';
                        pick.dispatchEvent(new Event('change'));
                        if (!known) form.querySelector('.le-new-post-category input').value = String(action.category).slice(0, 40);
                    }
                    if (typeof action.excerpt === 'string') {
                        const about = form.querySelector('.le-field:not([hidden]) > input[maxlength="240"]');
                        if (!about) return { ok: false, error: 'This post has no excerpt to set.' };
                        about.value = action.excerpt.slice(0, 240);
                    }
                    form.querySelector('button[type=submit]').click();
                    const said = await waitFor(() => { const words = form.querySelector('.le-new-post-said')?.textContent ?? ''; return words && words !== 'Saving…' ? words : null; }, 30);

                    return said && !/could not|not allowed|try again|pick the day/i.test(said) ? { ok: true, said, reload: true } : { ok: false, error: said || 'That could not be saved.' };
                }
                if (action.type === 'page') {
                    /*
                     * A page added, renamed, put in or out of the menu, moved, copied or deleted, with the Pages list's
                     * own buttons and the New page window (owner, 13 Nov 2026: chat does what a click does). A delete
                     * asks first in its own window. A new page is gone to once the answer is shown.
                     */
                    const waitFor = async (find, seconds) => {
                        for (let i = 0; i < seconds * 4; i++) {
                            const found = find();
                            if (found) return found;
                            await new Promise((resolve) => setTimeout(resolve, 250));
                        }
                        return null;
                    };
                    const closeWindow = () => ui.shadow.querySelector('.le-modal .le-close')?.click();
                    if (action.do === 'add') {
                        let madeAt = null;
                        if (!openNewPage((href) => { madeAt = href; })) return { ok: false, error: 'Pages cannot be added on this website.' };
                        await settled();
                        const wanted = String(action.kind ?? '').toLowerCase();
                        const cards = [...ui.shadow.querySelectorAll('.le-modal .le-start')];
                        const card = cards.find((c) => (c.querySelector('.le-start-name')?.textContent ?? '').toLowerCase().startsWith(wanted)) ?? cards.find((c) => (c.querySelector('.le-start-name')?.textContent ?? '').toLowerCase().includes(wanted));
                        if (!card) {
                            const start = legalPageStart(window.liveEditPages, wanted);
                            if (!start) {
                                closeWindow();
                                return { ok: false, error: `This design has no authored page like “${action.kind}”. Choose an existing page to start from.` };
                            }

                            const config = window.liveEditPages;
                            const pageCopy = legalPageCopy(start, action.title, config.taken ?? []);
                            if (!pageCopy || !config.pagesKey || !config.editorBase) {
                                closeWindow();
                                return { ok: false, error: 'That page could not be made here.' };
                            }
                            const { id, title: titleText, added } = pageCopy;
                            const made = [...(config.made ?? []), { id, title: titleText, menu: false }];
                            try {
                                await saveSetting(`structure:page:${id}`, JSON.stringify({ added }));
                                await saveSetting(config.pagesKey, JSON.stringify(made));
                            } catch (error) {
                                closeWindow();
                                return { ok: false, error: error.message || 'That page could not be saved.' };
                            }
                            config.made = made;
                            config.taken = [...(config.taken ?? []), id];
                            config.pages = [...(config.pages ?? []), { id, title: titleText, href: `${config.editorBase}${id}`, made: true }];
                            sessionStorage.setItem('tb_editing', '1');
                            closeWindow();

                            return { ok: true, goTo: `${config.editorBase}${id}` };
                        }
                        card.click();
                        await settled();
                        const title = ui.shadow.querySelector('.le-modal input.le-name-title');
                        const create = ui.shadow.querySelector('.le-modal .le-create-page');
                        if (!title || !create) { closeWindow(); return { ok: false, error: 'That page could not be made here.' }; }
                        title.value = String(action.title ?? '').slice(0, 120);
                        title.dispatchEvent(new Event('input', { bubbles: true }));
                        create.click();
                        const href = await waitFor(() => madeAt, 30);
                        closeWindow();
                        if (!href) return { ok: false, error: 'That page could not be made just now.' };

                        return { ok: true, goTo: href };
                    }
                    const page = (window.liveEditPages?.pages ?? []).find((p) => String(p.id ?? '') === String(action.page_id ?? ''));
                    if (!page) return { ok: false, error: 'That page is not on this website.' };
                    if (!openPages()) return { ok: false, error: 'This website has no Pages list.' };
                    await settled();
                    const row = await waitFor(() => ui.shadow.querySelector(`.le-modal .le-page-row[data-page="${CSS.escape(String(page.id))}"]`), 5);
                    const press = (selector) => {
                        const button = row?.querySelector(selector);
                        if (!button || button.disabled) return false;
                        button.click();
                        return true;
                    };
                    let pressed = false;
                    if (action.do === 'rename') {
                        if (press('.le-page-rename-btn')) {
                            await settled();
                            const box = ui.shadow.querySelector('.le-modal input.le-page-rename');
                            if (box) {
                                box.value = String(action.title ?? '').slice(0, 120);
                                box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
                                pressed = true;
                            }
                        }
                    } else if (action.do === 'menu') {
                        const box = row?.querySelector('.le-page-menu input');
                        if (box && !box.disabled) {
                            if (box.checked !== Boolean(action.in_menu)) {
                                box.checked = Boolean(action.in_menu);
                                box.dispatchEvent(new Event('change', { bubbles: true }));
                            }
                            pressed = true;
                        }
                    } else if (action.do === 'move') {
                        pressed = press(action.by < 0 ? '.le-page-up' : '.le-page-down');
                    } else if (action.do === 'duplicate') {
                        pressed = press('.le-page-duplicate');
                    } else if (action.do === 'delete') {
                        pressed = press('.le-page-delete');
                        if (pressed) {
                            // asked first, in its own window: the answer is the owner's
                            const asking = () => [...ui.shadow.querySelectorAll('.le-modal-title')].some((t) => t.textContent.trim().startsWith('Delete'));
                            await waitFor(asking, 5);
                            await waitFor(() => !asking(), 300);
                            await settled();
                            if (ui.shadow.querySelector(`.le-modal .le-page-row[data-page="${CSS.escape(String(page.id))}"]`)) { closeWindow(); return { ok: false, kept: true, error: 'Kept as it was.' }; }
                        }
                    }
                    if (!pressed) { closeWindow(); return { ok: false, error: action.do === 'delete' ? 'That page cannot be deleted.' : action.do === 'rename' ? 'That page cannot be renamed.' : 'That cannot be done to that page.' }; }
                    // the list saves as it goes; give it a moment, then close it and draw the page again (the menu)
                    await new Promise((resolve) => setTimeout(resolve, 1200));
                    closeWindow();

                    return { ok: true, reload: true };
                }
                if (action.type === 'open') {
                    /*
                     * A tab, a panel or another page, opened by pressing the editor's own button for it (owner,
                     * 13 Nov 2026: "even open branding tab"; "or open shop catalog"). Another page is gone to once the
                     * answer is shown (chat.js), the way the Pages list goes there.
                     */
                    const bar = { brand: ui.brandButton, pages: ui.pagesButton, preview: ui.previewButton, add_section: ui.pageBuilderButton, add_form: ui.formButton, search: ui.searchButton };
                    const tabs = { brand: 'Brand', seo: 'SEO', shop: 'Shop', search: 'Search', changes: 'Changes', history: 'Changes' };
                    /*
                     * A shop's theme (Go Live's Themes, STORE-THEMES.md 7e: "Ask AI ('change my theme to Headroom
                     * Culture') opens the same Try"): its Try theme page, gone to once the answer is shown, as a page is.
                     * Only an address on this host: the chat never sends the owner anywhere else.
                     */
                    if (action.what === 'theme') {
                        let to = null;
                        try { to = new URL(String(action.href ?? ''), window.location.href); } catch { to = null; }
                        if (!to || to.origin !== window.location.origin) return { ok: false, error: 'That theme cannot be opened from here.' };

                        return { ok: true, goTo: to.href };
                    }
                    if (action.what === 'page') {
                        const page = (window.liveEditPages?.pages ?? []).find((p) => String(p.id ?? '') === String(action.page_id ?? ''));
                        if (!page || !window.liveEditPages?.editorBase) return { ok: false, error: 'That page is not on this website.' };

                        return { ok: true, goTo: `${window.liveEditPages.editorBase}${page.id}` };
                    }
                    const button = bar[action.what];
                    if (button && !button.hidden) {
                        button.click();
                        return { ok: true };
                    }
                    const tab = ui.drawerTabs?.[tabs[action.what]];
                    if (!tab) return { ok: false, error: 'This website has no such tab.' };
                    openDrawer();
                    tab.click();
                    if (action.what === 'history') ui.drawerSubtabs?.History?.click();

                    return { ok: true };
                }
                if (action.type === 'start_afresh') {
                    // the Shop tab's Start afresh, its question and all: the samples go only on the owner's yes
                    if (!window.liveEditPages) return { ok: false, error: 'This website has no shop samples to remove.' };
                    if (!await askToStartWithAnEmptyShop({ chat: true })) return { ok: false, error: 'The samples are kept.', final: true };

                    return { ok: true, reload: true };
                }
                if (action.type === 'undo') {
                    // the bar's own Undo and Redo: the latest change taken back, or put back
                    const button = action.which === 'redo' ? ui.redoButton : ui.undoButton;
                    if (!button || button.disabled) return { ok: false, error: action.which === 'redo' ? 'There is nothing to redo.' : 'There is nothing to undo.' };
                    await (action.which === 'redo' ? redoLast() : undoLast());

                    return { ok: true };
                }
                if (action.type === 'picture') {
                    /*
                     * A picture changed as a person changes it (owner, 13 Nov 2026: chat does what a click does; the
                     * coverage walk on The Speaker: 64 photos only took an attached photo): Replace image, then Free
                     * photos searched with their words or Generate with AI made from them (its credits, as the button
                     * says), the first one picked; or the description box; then the panel's Save.
                     */
                    const named = CSS.escape(`setting:${action.key}`);
                    const all = [...document.querySelectorAll(`[data-edit-img="${named}"], [data-edit-bg="${named}"]`)].filter((node) => !node.closest('#live-edit-ui'));
                    const picture = all.find((node) => node.getClientRects().length > 0) ?? all[0];
                    if (!picture) return { ok: false, error: 'That picture is not on this page any more.' };
                    const refused = refusedFor(picture);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(picture, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(picture) ?? { label: 'that part', name: 'A teammate' } };
                    openNode(picture);
                    await settled();
                    const waitFor = async (find, seconds) => {
                        for (let i = 0; i < seconds * 4; i++) {
                            const found = find();
                            if (found) return found;
                            await new Promise((resolve) => setTimeout(resolve, 250));
                        }
                        return null;
                    };
                    if (action.find || action.make) {
                        const replace = [...drawerFields.querySelectorAll('button')].find((b) => /^(Replace (photo|image|background)|Choose a photo)$/.test(b.textContent.trim()));
                        if (!replace) { closeDrawer(true); return { ok: false, error: 'That picture cannot be replaced here.' }; }
                        replace.click();
                        await settled();
                        const tab = [...ui.shadow.querySelectorAll('.le-modal-tab')].find((b) => b.textContent.trim() === (action.make ? 'Generate with AI' : 'Free photos'));
                        if (!tab) { closeDrawer(true); return { ok: false, error: action.make ? 'Making a picture is not set up on this website.' : 'Free photos are not set up on this website.' }; }
                        tab.click();
                        await settled();
                        if (action.make) {
                            const box = ui.shadow.querySelector('.le-modal textarea.le-textarea');
                            const go = [...ui.shadow.querySelectorAll('.le-modal button')].find((b) => b.textContent.trim().startsWith('Make a picture'));
                            if (!box || !go || go.disabled) { closeDrawer(true); return { ok: false, error: 'A picture cannot be made just now: check your AI credits.' }; }
                            box.value = String(action.make).slice(0, 600);
                            box.dispatchEvent(new Event('input', { bubbles: true }));
                            go.click();
                        } else {
                            const search = ui.shadow.querySelector('.le-modal input.le-search[type=search]');
                            if (!search) { closeDrawer(true); return { ok: false, error: 'Free photos are not set up on this website.' }; }
                            search.value = String(action.find).slice(0, 120);
                            search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
                        }
                        const pick = await waitFor(() => ui.shadow.querySelector('.le-modal .le-grid .le-pick'), action.make ? 150 : 25);
                        if (!pick && !ui.shadow.querySelector('.le-modal .le-grid')) {
                            // the owner closed the window before choosing: kept, as a person closing it keeps it
                            closeDrawer(true);
                            return { ok: false, kept: true, error: 'Kept the picture as it was.' };
                        }
                        if (!pick) {
                            ui.shadow.querySelector('.le-modal .le-close')?.click();
                            closeDrawer(true);
                            return { ok: false, error: action.make ? 'No picture came back. Your credits were given back.' : `No free photo was found for “${action.find}”.` };
                        }
                        /*
                         * The owner chooses, as they do by hand (owner, 13 Nov 2026: "it went ahead and choose a random
                         * image"): the search done or the pictures made, the choices are left in front of them, and the
                         * one they press is used. Closing the window keeps the picture as it was.
                         */
                        const address = drawerFields.querySelector('input[type=url]');
                        const file = drawerFields.querySelector('input[type=file]');
                        const before = address?.value ?? '';
                        const open = () => Boolean(ui.shadow.querySelector('.le-modal .le-grid'));
                        await waitFor(() => !open(), 600);
                        await settled();
                        const chose = (address && address.value && address.value !== before) || (file?.files?.length ?? 0) > 0;
                        if (!chose) { closeDrawer(true); return { ok: false, kept: true, error: 'Kept the picture as it was.' }; }
                    }
                    if (typeof action.description === 'string') {
                        const alt = drawerFields.querySelector('[data-img-attr="alt"]');
                        if (alt) {
                            alt.value = action.description.slice(0, 250);
                            alt.dispatchEvent(new Event('input', { bubbles: true }));
                        } else if (!action.find && !action.make) {
                            closeDrawer(true);
                            return { ok: false, error: 'That picture has no description to change here.' };
                        }
                    }
                    if (current) current.dirty = true;

                    return pressSave();
                }
                if (action.type === 'form') {
                    /*
                     * A form's questions changed with the builder's own functions and rules, then saved as its Save does
                     * (the form's setting); the host draws the form again, so the page is drawn again.
                     */
                    const element = document.querySelector(`form[data-kit-form="${CSS.escape(action.key)}"]`);
                    if (!element || !formsAreShaped()) return { ok: false, error: 'That form is not on this page any more.' };
                    const refused = refusedFor(element);
                    if (refused) return refused;
                    const instance = element.closest('[data-component^="form."]') ?? element;
                    const handed = window.liveEditForms?.forms?.[action.key] ?? { ...seedForm(instance), key: action.key, settingKey: `form:${action.key}`, saved: false };
                    if (!handed?.fields) return { ok: false, error: 'That form cannot be changed here.' };
                    const result = changeForm(handed, action.changes);
                    if (result.refused) return { ok: false, error: result.refused };
                    try {
                        await saveSetting(handed.settingKey ?? `form:${action.key}`, JSON.stringify(formDefinitionOf(result.form)));
                    } catch (error) {
                        return { ok: false, error: error.message || 'That form could not be saved.' };
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'connect') {
                    /*
                     * A list from the owner's own link (connected-list.js), the way a click does it: the list's panel,
                     * Get these from a link, the link typed in and Check the link pressed. The panel is left open with
                     * each part pre-matched, for the owner to look over and Save: their choices are never made for
                     * them, and an access key is typed there, never in the chat.
                     */
                    const list = document.querySelector(`[data-edit-list="${CSS.escape(action.key)}"]`);
                    if (!list) return { ok: false, error: 'That list is not on this page any more.' };
                    const refused = refusedFor(list);
                    if (refused) return refused;
                    editList(list);
                    await settled();
                    if (window.liveEditLists?.offered === false) return { ok: false, error: 'Dynamic pricing and blog posts from a link come with the Pro plan.' };
                    const open = drawerFields.querySelector('[data-act="connected-open"]') ?? drawerFields.querySelector('.le-connected button');
                    if (!open) { closeDrawer(true); return { ok: false, error: 'This list cannot be filled from a link.' }; }
                    open.click();
                    await settled();
                    const url = drawerFields.querySelector('[data-connected="url"]');
                    const look = drawerFields.querySelector('[data-act="connected-look"]');
                    if (!url || !look) return { ok: false, error: 'This list cannot be filled from a link.' };
                    url.value = action.url;
                    const found = await look.leRun();
                    const said = drawerFields.querySelector('.le-connected [role="status"]')?.textContent ?? '';

                    return found ? { ok: true, waiting: true, said } : { ok: false, error: said || 'That link could not be read.' };
                }
                if (action.type === 'video' || action.type === 'map') {
                    /*
                     * A video's link or a map's address, changed with its own panel's Save (embeds.js), as when the owner
                     * presses it and types: the same refusal ("Paste a link to a YouTube or Vimeo video.") is the answer.
                     */
                    const marked = action.type === 'video'
                        ? document.querySelector(`[data-kit-video-link][data-edit-href="${CSS.escape(action.key)}"], [data-kit-video-link][data-edit-href="setting:${CSS.escape(action.key)}"]`)
                        : document.querySelector(`[data-kit-map-address][data-edit="setting:${CSS.escape(action.key)}"], [data-kit-map-address][data-edit="${CSS.escape(action.key)}"]`);
                    const embed = marked?.closest(action.type === 'video' ? '[data-kit-video]' : '[data-kit-map]');
                    if (!embed) return { ok: false, error: `That ${action.type} is not on this page any more.` };
                    const refused = refusedFor(embed);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(embed, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(embed) ?? { label: `that ${action.type}`, name: 'A teammate' } };
                    let saidDone = null;
                    const panel = action.type === 'video'
                        ? renderVideoPanel({ figure: embed, lookUp: lookUpVideo, save: (found, caption) => saveVideo(embed, found, caption, { saveSetting, saveImage: saveImageAddress }), done: (message) => { saidDone = message; } })
                        : renderMapPanel({ map: embed, save: (chosen) => saveMap(embed, chosen, { saveSetting }), done: (message) => { saidDone = message; } });
                    const notSaved = action.type === 'video'
                        ? await panel.leSave({ link: action.link, caption: action.caption ?? undefined })
                        : await panel.leSave({ address: action.address, words: action.words ?? undefined });
                    if (notSaved?.length) return { ok: false, error: String(notSaved[0]) };

                    return { ok: true, reload: true, said: saidDone };
                }
                if (action.type === 'part_setting') {
                    /*
                     * A part's own setting as the owner asked (a group of extras made Required, "up to 2"): the panel
                     * under its heading sets the same attribute and saves the same key (clicks, chat and voice, one way).
                     */
                    const part = [...document.querySelectorAll('[data-edit-choices][data-edit-choice]')].find((node) => choiceKeyOf(node) === action.key);
                    if (!part) return { ok: false, error: 'That part is not on this page any more.' };
                    const refused = refusedFor(part);
                    if (refused) return refused;
                    const plain = (text) => String(text ?? '').trim().toLowerCase();
                    const choices = choicesOfList(part);
                    const choice = choices.find((one) => plain(one.label) === plain(action.setting)) ?? (choices.length === 1 ? choices[0] : null);
                    if (!choice) return { ok: false, error: `It has no setting called ${action.setting}. Its settings are ${choices.map((one) => one.label).join(', ')}.` };
                    const options = optionsForChoice(choice, document);
                    const option = options.find((one) => plain(one.label) === plain(action.choice) || plain(one.value) === plain(action.choice));
                    if (!option) return { ok: false, error: `${choice.label} has no choice called ${action.choice}. Its choices are ${options.map((one) => one.label).join(', ')}.` };
                    const was = part.getAttribute(choice.attr) ?? '';
                    part.setAttribute(choice.attr, option.value);
                    try {
                        await saveSetting(action.key, JSON.stringify(Object.fromEntries(choices.map((one) => [one.attr, part.getAttribute(one.attr) ?? '']))), action.label || choice.label);
                    } catch (error) {
                        part.setAttribute(choice.attr, was);
                        return { ok: false, error: error.message };
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'chart') {
                    /*
                     * A chart as the owner asked it to be: its grid's own Save (data-panel.js renderChartPanel), which
                     * works out the bars, slices or points that changed, as when they type into it.
                     */
                    const rowsList = document.querySelector(`tbody[data-edit-list="${CSS.escape(action.key)}"]`);
                    const chart = rowsList?.closest('[data-chart]');
                    if (!chart) return { ok: false, error: 'That chart is not on this page any more.' };
                    const refused = refusedFor(chart);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(chart, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(chart) ?? { label: 'that chart', name: 'A teammate' } };
                    editChart(chart);
                    await settled();
                    const grid = drawerFields.querySelector('.le-data');
                    if (typeof grid?.leSave !== 'function') { closeDrawer(true); return { ok: false, error: 'That chart cannot be changed here.' }; }
                    try {
                        const notSaved = await grid.leSave({ heads: action.columns ?? null, rows: action.rows });
                        if (notSaved?.length) { closeDrawer(true); return { ok: false, error: String(notSaved[0]) }; }
                    } catch (error) {
                        closeDrawer(true);
                        return { ok: false, error: error.message || 'That chart could not be saved.' };
                    }
                    closeDrawer(true);

                    return { ok: true };
                }
                if (action.type === 'table') {
                    /*
                     * A table as the owner asked it to be: the grid's own Save (data-panel.js), which works out the
                     * cells, rows and columns that changed, as when they type into it.
                     */
                    const rows = document.querySelector(`tbody[data-edit-list="${CSS.escape(action.key)}"]`);
                    const cell = rows?.closest('[data-kit-table]')?.querySelector('td, th');
                    if (!cell) return { ok: false, error: 'That table is not on this page any more.' };
                    const refused = refusedFor(cell);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(cell, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(cell) ?? { label: 'that table', name: 'A teammate' } };
                    editTable(cell);
                    await settled();
                    const grid = drawerFields.querySelector('.le-data');
                    if (typeof grid?.leSave !== 'function') { closeDrawer(true); return { ok: false, error: 'That table cannot be changed here.' }; }
                    try {
                        const notSaved = await grid.leSave({ heads: action.columns, rows: action.rows });
                        if (notSaved?.length) { closeDrawer(true); return { ok: false, error: String(notSaved[0]) }; }
                    } catch (error) {
                        closeDrawer(true);
                        return { ok: false, error: error.message || 'That table could not be saved.' };
                    }
                    closeDrawer(true);

                    return { ok: true };
                }
                if (action.type === 'seo') {
                    // the page's title and description in Google, saved as the SEO tab's Save saves them
                    const seo = window.liveEditSeo;
                    const fields = [];
                    if (typeof action.title === 'string' && seo?.title?.key) fields.push([seo.title.key, action.title]);
                    if (typeof action.description === 'string' && seo?.descriptionKey) fields.push([seo.descriptionKey, action.description]);
                    if (!fields.length) return { ok: false, error: 'This page has no SEO to change here.' };
                    try {
                        for (const [key, value] of fields) await saveSetting(key, value);
                    } catch (error) {
                        return { ok: false, error: error.message || 'Your SEO details could not be saved.' };
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'brand') {
                    /*
                     * A palette, a pair of fonts or one colour, as Brand's own buttons set them (brandChoices), saved
                     * as Brand's Save saves them; the page is drawn again once the answer is shown, as Brand does.
                     */
                    if (!window.liveEditBrand?.tokens?.length) return { ok: false, error: 'This website has no Brand tab.' };
                    const chosen = brandChoices(window.liveEditBrand, { palette: action.palette, fonts: action.fonts, colours: action.colours ?? {} });
                    if (chosen.refused) return { ok: false, error: chosen.refused };
                    try {
                        for (const [key, value] of Object.entries(chosen.values)) await saveSetting(key, value);
                    } catch (error) {
                        return { ok: false, error: error.message || 'Your brand could not be saved.' };
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'business') {
                    /*
                     * A business detail (name, phone, WhatsApp, email, address), saved as Brand saves it: one setting,
                     * shown on every page that marks it (owner, 13 Nov 2026: business details are changed in Brand,
                     * never one copy). The page is drawn again to show every copy.
                     */
                    const identity = window.liveEditBrand?.identity ?? {};
                    const known = [identity.nameKey, identity.logoKey, ...(identity.contacts ?? []).map((contact) => contact.key)].filter(Boolean);
                    if (!known.includes(action.key)) return { ok: false, error: 'That business detail is not set up on this website.' };
                    let value = String(action.value ?? '');
                    // the logo: the photo attached to the message, uploaded as Brand's own Upload your logo does, or ''
                    // for the design's own logo back
                    if (action.key === identity.logoKey && action.attachment) {
                        if (!(action.file instanceof Blob)) return { ok: false, error: 'That photo did not come through. Please add it again.' };
                        try {
                            const body = new FormData();
                            body.append('file', action.file instanceof File ? action.file : new File([action.file], action.name || 'logo.png', { type: action.file.type || 'image/png' }));
                            value = (await (await request('/live-edit/upload', { method: 'POST', body })).json()).url;
                        } catch (error) {
                            return { ok: false, error: error.message || 'Your logo could not be uploaded.' };
                        }
                    }
                    try {
                        await request('/live-edit/setting', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: action.key, value }) });
                    } catch (error) {
                        return { ok: false, error: error.message || 'That could not be saved.' };
                    }

                    return { ok: true, reload: true };
                }
                if (action.type === 'delete') {
                    /*
                     * A paragraph, heading or button taken off the page, with the Delete in its own panel (owner,
                     * 13 Nov 2026: "still not possible to delete a paragraph"): asked first, as a person is, and Undo
                     * or History brings it back.
                     */
                    const element = byKey('data-edit', action.key) || byKey('data-edit-img', action.key) || byKey('data-edit-bg', action.key);
                    if (!element) return { ok: false, error: 'That part is not on this page any more.' };
                    const refused = refusedFor(element);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(element, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(element) ?? { label: 'that part', name: 'A teammate' } };
                    if (element.hasAttribute('data-edit') && !element.hasAttribute('data-edit-img')) editText(element, element, { asWords: true });
                    else openNode(element);
                    await settled();
                    const button = drawerFields.querySelector('[data-act="delete-part"]');
                    if (!button?.leRun) { closeDrawer(true); return { ok: false, error: 'That part cannot be deleted here.' }; }
                    // asked first, as a press is (owner, 13 Nov 2026: "it's good to ask for confirmation")
                    const done = await button.leRun();
                    if (done === 'kept') { closeDrawer(true); return { ok: false, kept: true, error: 'Kept as it was.' }; }

                    return done ? { ok: true } : { ok: false, error: 'That could not be deleted just now. Please try again.' };
                }
                if (action.type === 'list') {
                    const list = document.querySelector(`[data-edit-list="${CSS.escape(action.key)}"]`);
                    if (!list) return { ok: false, error: 'That list is not on this page any more.' };
                    const item = action.item_id ? list.querySelector(`:scope > [data-edit-item="${CSS.escape(action.item_id)}"]`) : null;
                    const target = item ?? list;
                    const productOptions = Boolean(list.closest('[data-kit-product]') && list.querySelector('[data-kit-variant]'));
                    const optionIds = () => [...list.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem);
                    const refused = refusedFor(target);
                    if (refused) return refused;
                    if (team && !team.beforeEdit(target, { onRefused: () => closeDrawer(true) })) return { ok: false, locked: heldBySomeoneElse(target) ?? { label: 'that part', name: 'A teammate' } };
                    // Edit products already asked the owner before sending this removal. Save the list directly, so
                    // opening the variant's panel does not ask a second time to delete the same card.
                    if (productOptions && action.action === 'remove' && item && action.confirmed) {
                        if (optionIds().length <= 1) return { ok: false, error: 'A product needs at least one option.' };
                        try { await saveListOrder(list, optionIds().filter((id) => id !== item.dataset.editItem)); } catch (error) { return { ok: false, error: error.message || 'That option could not be removed.' }; }
                        return { ok: true };
                    }
                    openNode(target);
                    await settled();
                    const buttons = [...drawerFields.querySelectorAll('[data-act]')];
                    let button = null;
                    if (action.action === 'add') {
                        // "add another" after an item is the item's own add (a copy to change); at the end, the list's
                        // a new one, empty, beside the item or at the end; "duplicate" is the copy
                        button = buttons.find((b) => b.dataset.act === 'add') ?? buttons.find((b) => b.dataset.act === 'duplicate');
                    } else if (action.action === 'duplicate' || action.action === 'remove') {
                        button = buttons.find((b) => b.dataset.act === action.action);
                    } else if (['move_up', 'move_down', 'move_left', 'move_right'].includes(action.action)) {
                        /*
                         * The panel's own button for that way, by where the card is drawn: in a grid left and right go
                         * along its row, up and down to the row above or below (owner, 13 Nov 2026, the coverage walk:
                         * 143 grids on The Speaker moved by list order, which is not what the panel does).
                         */
                        const way = action.action.slice(5);
                        button = buttons.find((b) => b.dataset.act === 'move' && b.dataset.direction === way);
                    }
                    // Product pages can draw their options list inside a custom buy box whose panel does not expose
                    // the generic list buttons. Keep the same saved order format and confirmation as the regular list.
                    if (!button && productOptions && action.action === 'add') {
                        const ids = optionIds();
                        const maximum = parseInt(list.dataset.editListMax ?? '', 10);
                        if (Number.isFinite(maximum) && maximum > 0 && ids.length >= maximum) return { ok: false, error: 'This product already has the maximum number of options.' };
                        ids.push(`n${Date.now().toString(36)}`);
                        try { await saveListOrder(list, ids); } catch (error) { return { ok: false, error: error.message || 'That option could not be added.' }; }
                        return { ok: true };
                    }
                    if (!button && productOptions && action.action === 'remove' && item) {
                        if (optionIds().length <= 1) return { ok: false, error: 'A product needs at least one option.' };
                        if (!action.confirmed && !await askTo({ title: 'Remove this option?', subtitle: 'Undo brings it back.', yes: 'Remove option', no: 'Keep it' })) return { ok: false, kept: true, error: 'Kept as it was.' };
                        try { await saveListOrder(list, optionIds().filter((id) => id !== item.dataset.editItem)); } catch (error) { return { ok: false, error: error.message || 'That option could not be removed.' }; }
                        return { ok: true };
                    }
                    if (!button && (action.action === 'move_up' || action.action === 'move_down')) {
                        const order = [...list.children].filter((child) => child.dataset.editItem).map((child) => child.dataset.editItem);
                        const want = order[order.indexOf(action.item_id) + (action.action === 'move_up' ? -1 : 1)];
                        button = buttons.find((b) => b.dataset.act === 'move' && b.dataset.to === want);
                    }
                    if (!button || button.disabled || typeof button.leRun !== 'function') {
                        closeDrawer(true);

                        // said as the panel says it: full for an add, its fewest for a remove, the end for a move
                        const why = !button?.disabled ? 'That cannot be done to this list.'
                            : action.action === 'remove' ? 'That list keeps as few as its design allows.'
                                : ['add', 'duplicate'].includes(action.action) ? 'That list is as long as its design allows.'
                                    : 'It cannot move further that way.';

                        return { ok: false, error: why };
                    }
                    listRefusal = null;
                    // the items there before, so the one an add makes is known afterwards (its words below)
                    const had = itemIdsOf(list);
                    const done = await button.leRun();
                    closeDrawer(true);
                    /*
                     * "Add Saturday 2pm for Ngozi": an add that says its words fills them in, as + Add then typing does
                     * (one turn, so the chat's one Undo takes back the new item and its words together; new-item-words.js).
                     */
                    const words = Array.isArray(action.words) ? action.words : [];
                    if (done !== false && done !== 'kept' && done !== 'held' && ['add', 'duplicate'].includes(action.action)
                        && (words.some((one) => typeof one === 'string' && one.trim() !== '') || (action.clear ?? []).length)) {
                        await settled();
                        const made = newItemIn(document.querySelector(`[data-edit-list="${CSS.escape(action.key)}"]`), had);
                        if (!made) return { ok: false, error: 'The new item was added, but its words could not be filled in. Tell me what it should say.' };
                        for (const { key, value } of wordsForNewItem(made, words)) {
                            const filled = await chatAct({ type: 'field', kind: 'text', key, value });
                            if (!filled?.ok) return filled ?? { ok: false, error: 'That could not be saved.' };
                        }
                        const editableParts = [...made.querySelectorAll('[data-edit^="setting:"]')]
                            .filter((part) => part.closest('[data-edit-item]') === made && !part.querySelector('[data-edit^="setting:"]'));
                        for (const index of (action.clear ?? [])) {
                            const key = editableParts[index]?.getAttribute('data-edit')?.slice('setting:'.length);
                            if (!key) continue;
                            const cleared = await chatAct({ type: 'field', kind: 'text', key, value: '' });
                            if (!cleared?.ok) return cleared ?? { ok: false, error: 'That could not be saved.' };
                        }
                    }
                    if (done === false && listRefusal?.sectionLocked) return { ok: false, locked: heldBySomeoneElse(target) ?? { label: 'that part', name: 'A teammate' } };
                    if (done === false && listRefusal?.message) return { ok: false, error: listRefusal.message, status: listRefusal.status ?? null };
                    if (done === 'kept') return { ok: false, kept: true, error: 'Kept as it was.' };
                    if (done === 'held') return { ok: false, locked: heldBySomeoneElse(target) ?? { label: 'the page layout', name: 'A teammate' }, error: 'A teammate is changing this page\'s layout right now.' };

                    return done === false ? { ok: false, error: 'That could not be saved.' } : { ok: true };
                }

                return { ok: false, error: 'That cannot be done from the chat yet.' };
            };

            /*
             * Undo, the editor's own way: before the chat acts, what is already waiting to publish is noted (the
             * Changes list) with the site's words; after, every change the chat made first is taken back (as the
             * Changes list's own Undo does) and any it changed again is put back as it was. A copy's own words and a
             * list drawn twice go with it, because they are changes the chat made.
             */
            const chatSnapshot = async () => {
                const [changes, content] = await Promise.all([
                    request('/live-edit/changes', { method: 'GET' }).then((r) => r.json()).catch(() => ({ changes: [] })),
                    readSavedContent().catch(() => ({})),
                ]);

                return {
                    drafted: (changes?.changes ?? []).map((change) => ({ key: change.key, kind: change.kind })),
                    settings: content?.settings ?? {},
                    styles: content?.styles ?? {},
                };
            };
            const chatUndoPlan = (before, after) => {
                const was = new Set(before.drafted.map((change) => `${change.kind}:${change.key}`));
                const revert = [];
                const restore = [];
                for (const change of after.drafted) {
                    if (!was.has(`${change.kind}:${change.key}`)) {
                        revert.push(change);
                    } else if (change.kind === 'style' && Object.hasOwn(before.styles, change.key)
                        && JSON.stringify(before.styles[change.key]) !== JSON.stringify(after.styles[change.key] ?? {})) {
                        restore.push({ kind: 'style', key: change.key, value: before.styles[change.key] });
                    } else if (change.kind === 'setting' && Object.hasOwn(before.settings, change.key)
                        && before.settings[change.key] !== (after.settings[change.key] ?? null)) {
                        // put back only what is known to have been there: a host that keeps its own words (WordPress)
                        // does not give them here, and writing back an empty value would wipe the owner's earlier edit
                        restore.push({ kind: 'setting', key: change.key, value: before.settings[change.key] });
                    }
                }

                return { revert, restore };
            };
            const chatUndo = async ({ revert = [], restore = [] }) => {
                for (const change of revert) {
                    await request('/live-edit/changes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: change.key, kind: change.kind }) });
                }
                for (const change of restore) {
                    if (change.kind === 'style') {
                        await request('/live-edit/style', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: change.key, props: change.value }) });
                    } else {
                        await saveSetting(change.key, change.value);
                    }
                }
            };
            // the parts a teammate holds now, so the chat does not try them (team.js)
            const chatBusy = async () => {
                if (!team?.available) return [];
                // who "you" are, asked first when not known yet, so your own part is never listed as a teammate's
                if (!team.you?.id) await team.refresh().catch(() => null);
                if (!team.you?.id) return [];
                const held = [];
                for (const section of document.querySelectorAll('[data-edit-section], [data-style]')) {
                    const busy = heldBySomeoneElse(section);
                    if (busy && !held.some((one) => one.label === busy.label)) held.push(busy);
                }

                return held;
            };

            // for the editor walk only (bin/templates/editor-walk/chat-parity.mjs): the chat's own reader, actions and
            // Undo, so every template can be checked to save what a press saves. Never set on a real page.
            if (window.__liveEditWalk) {
                window.__liveEditChat = {
                    page: async () => (await loadAskAi()).pageForTheChat(document),
                    act: chatAct,
                    snapshot: chatSnapshot,
                    undoPlan: chatUndoPlan,
                    undo: chatUndo,
                    panelHolds: async (key) => {
                        const element = byKey('data-edit', key);
                        if (!element) return null;
                        editText(element, element, { asWords: true });
                        await settled();
                        const held = drawerFields.querySelector('textarea[name=value]')?.value ?? null;
                        closeDrawer(true);

                        return held;
                    },
                };
            }
            /*
             * What the chat just changed, shown where the owner is looking (owner, 12 Nov 2026: "how see how easy is
             * it for a novice"; the walk found "Done" said about a part below the screen, so the change looked like it
             * had not happened). The page scrolls the part into the space the chat leaves free (above it on a phone)
             * and rings it in blue once, as Google Docs takes you to a comment.
             */
            let changeShownAt = 0;
            const showChanged = (action) => {
                const pictureFor = (key) => {
                    const named = CSS.escape(`setting:${key}`);
                    const all = [...document.querySelectorAll(`[data-edit-img="${named}"], [data-edit-bg="${named}"]`)].filter((node) => !node.closest('#live-edit-ui'));
                    return all.find((node) => node.getClientRects().length > 0) ?? all[0] ?? null;
                };
                let element = null;
                if (action.type === 'field') element = byKey(action.kind === 'link' ? 'data-edit-href' : 'data-edit', action.key);
                else if (action.type === 'image') element = pictureFor(action.key);
                else if (action.type === 'style') {
                    element = (action.field && (byKey('data-edit', action.field) || pictureFor(action.field)))
                        || document.querySelector(`[data-style="${CSS.escape(action.key)}"]`);
                } else if (action.type === 'list') {
                    const list = document.querySelector(`[data-edit-list="${CSS.escape(action.key)}"]`);
                    const item = action.item_id ? list?.querySelector(`:scope > [data-edit-item="${CSS.escape(action.item_id)}"]`) : null;
                    const items = list ? [...list.children].filter((child) => child.hasAttribute('data-edit-item')) : [];
                    if (action.action === 'add' || action.action === 'duplicate') element = item?.nextElementSibling ?? items.at(-1) ?? list;
                    else if (action.action === 'remove') element = list;
                    else element = item ?? list;
                }
                if (!element?.isConnected || !element.getClientRects().length) return;
                const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                // one change at a time is scrolled to (the first of several); each is ringed
                if (Date.now() - changeShownAt > 1500) {
                    const panel = ui.shadow.querySelector('.le-chat:not([hidden])')?.getBoundingClientRect();
                    // the chat across the screen (a phone): the space above it; beside the page (wider): the window
                    const across = panel && panel.width > window.innerWidth * 0.7;
                    const top = 72;
                    const bottom = across ? Math.max(top + 80, panel.top - 12) : window.innerHeight - 104;
                    const rect = element.getBoundingClientRect();
                    if (rect.top < top || rect.bottom > bottom) {
                        const room = bottom - top;
                        const want = rect.height >= room ? top : top + (room - rect.height) / 2;
                        window.scrollBy({ top: rect.top - want, behavior: calm ? 'auto' : 'smooth' });
                    }
                }
                changeShownAt = Date.now();
                element.setAttribute('data-live-edit-chat-changed', '');
                setTimeout(() => element.removeAttribute('data-live-edit-chat-changed'), 2600);
            };
            const chatActAndShow = async (action) => {
                const done = await chatAct(action);
                if (done?.ok && !done.unchanged) {
                    try { showChanged(action); } catch { /* showing it is a help, never a failure */ }
                }

                return done;
            };
            const chatWith = (module) => module.createChat({
                shadow: ui.shadow,
                // the always-there chat box steps aside while the conversation is open, and comes back when it closes
                shown: (open) => {
                    if (ui.chatDock) ui.chatDock.hidden = open;
                    // one teacher at a time: the guide folds to its pill while the owner is chatting
                    if (open) ui.shadow.querySelector('.le-walkthrough')?.dispatchEvent(new CustomEvent('le-fold'));
                },
                request,
                site: window.liveEditApi?.site ?? '',
                selected: () => current?.element ?? null,
                act: chatActAndShow,
                snapshot: chatSnapshot,
                undoPlan: chatUndoPlan,
                undo: chatUndo,
                busy: chatBusy,
                showSaved: (message, { reload = false } = {}) => (reload ? reloadWithToast(message) : settle(message, null, null, true)),
                openPhoto: (key) => {
                    const named = CSS.escape(`setting:${key}`);
                    const picture = document.querySelector(`[data-edit-img="${named}"], [data-edit-bg="${named}"]`);
                    if (!picture) {
                        ui.toast('That photo is not on this page any more.');
                        return;
                    }
                    if (!document.body.classList.contains('editing')) setEditing(true);
                    picture.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    openNode(picture);
                },
                openPublish: () => {
                    if (ui.publishButton?.disabled) {
                        ui.toast('Nothing is waiting to publish.');
                        return;
                    }
                    ui.publishButton?.click();
                },
            });
            let chat = null;
            const theChat = async () => {
                if (chat) return chat;
                ui.chatButton.setAttribute('aria-busy', 'true');
                try {
                    chat = chatWith(await loadAskAi());
                } finally {
                    ui.chatButton.removeAttribute('aria-busy');
                }

                return chat;
            };
            // the panel's "Ask AI about this": the chat opens, pointed at the part whose panel it is
            askAiAbout = async (element, say = null) => {
                try {
                    const it = await theChat();
                    it.openAbout(element, say);
                } catch {
                    ui.toast('Ask AI could not load. Check your connection and try again.');
                }
            };
            ui.chatButton.addEventListener('click', async () => {
                if (!document.body.classList.contains('editing')) setEditing(true);
                try {
                    const opened = !chat;
                    const it = await theChat();
                    // the first press opens it; later presses open or close it
                    if (opened) it.open(); else it.toggle();
                } catch {
                    ui.toast('Ask AI could not load. Check your connection and try again.');
                }
            });
            // open again after the page was drawn again (an Undo, a reload): the conversation is where it was. Read
            // from the chat's own note in this tab, so a chat that was not open costs nothing on load. One note for the
            // whole website, as the chat keeps it (chat.js memoryKey), never one a page: read a page's, it never opened
            // again, and an answer that drew the page again (a product, a business detail, Undo) vanished with it.
            const wasOpen = (() => {
                try {
                    return JSON.parse(sessionStorage.getItem(`le-chat:${window.liveEditApi?.site ?? ''}`) || 'null')?.open === true;
                } catch {
                    return false;
                }
            })();
            if (wasOpen) {
                if (ui.chatDock) ui.chatDock.hidden = true;
                theChat().then((it) => it.open()).catch(() => { if (ui.chatDock) ui.chatDock.hidden = false; });
            }

            /*
             * The always-there chat box (chrome.js .le-ask-dock), the way into Ask AI (owner, 12 Nov 2026: "I've seen
             * even chatgpt sites just having a chatbox"): clicking into it opens the conversation in its place with the
             * cursor in its box, so typing carries on there; Enter sends what was typed; the mic opens it listening.
             */
            if (ui.chatDock) {
                // its mic only where something can hear (the chat's own rule: OpenAI over WebRTC, or the browser's own)
                ui.chatDockMic.hidden = !((window.liveEditChat?.voice !== false && navigator.mediaDevices?.getUserMedia && typeof window.RTCPeerConnection === 'function')
                    || window.SpeechRecognition || window.webkitSpeechRecognition);
                const fromTheBox = async (how = {}) => {
                    const typed = ui.chatDockInput.value;
                    ui.chatDockInput.value = '';
                    if (!document.body.classList.contains('editing')) setEditing(true);
                    try {
                        const it = await theChat();
                        it.openWith(typed, how);
                    } catch {
                        ui.chatDockInput.value = typed;
                        ui.toast('Ask AI could not load. Check your connection and try again.');
                    }
                };
                ui.chatDock.addEventListener('submit', (event) => { event.preventDefault(); fromTheBox({ send: true }); });
                ui.chatDockInput.addEventListener('focus', () => fromTheBox());
                ui.chatDockMic.addEventListener('click', () => fromTheBox({ talk: true }));
            }
        }

        /*
         * Publishing, where the site holds edits back. The host says so by
         * declaring how many changes are waiting; without that the buttons stay
         * hidden and the editor behaves as it always did.
         */
        /*
         * A server-rendered page declares this in its layout, before anything
         * here runs. A static page learns it from the content it fetches,
         * which has not arrived yet — so reading it once at boot left the
         * Publish button permanently disabled on exactly the sites that have
         * no other way to put work live.
         */
        const whenPublishingKnown = (use) => {
            if (window.liveEditPublishing) {
                use(window.liveEditPublishing);

                return;
            }

            // On a slow host the content answers after pageSettled has stopped waiting (5s): keep looking, so the
            // Publish button still appears when it arrives (9 Nov 2026: it stayed hidden on every reload of a shop
            // whose product pages were being read).
            let used = false;
            const once = () => {
                if (used || !window.liveEditPublishing) return false;
                used = true;
                use(window.liveEditPublishing);

                return true;
            };
            pageSettled().then(() => {
                if (once()) return;
                document.addEventListener('live-edit:content', once, { once: true });
                const started = Date.now();
                const look = setInterval(() => {
                    if (once() || Date.now() - started > 120000) clearInterval(look);
                }, 1000);
            });
        };

        whenPublishingKnown((publishing) => {
            let pending = publishing.pending ?? 0;
            const showPending = () => {
                ui.publishButton.hidden = false;
                // Always available now. It used to be hidden unless the host
                // could issue a shareable link, but the thing it mostly does
                // is take our own furniture off the page so somebody can look
                // at their site, and every host can do that.
                ui.previewButton.hidden = false;
                // The word stays put and the number appears beside it. The
                // label used to be rewritten to "Publish 3", which moved the
                // button's width on every save and made the one control
                // somebody aims at a moving target.
                ui.publishLabel.textContent = pending > 0 ? 'Publish' : 'Published';
                ui.publishCount.textContent = String(pending);
                ui.publishCount.hidden = pending === 0;
                ui.publishButton.disabled = pending === 0;
                ui.publishButton.title = pending > 0
                    ? `Put ${pending} change${pending === 1 ? '' : 's'} live`
                    : 'Nothing is waiting to be published';
                /*
                 * Somebody whose grant does not include "Can publish": the familiar "submit for
                 * review" (WordPress's Contributor, Google Docs' suggesting) instead of a Publish
                 * that the server refuses with "Could not publish… try again in a moment".
                 */
                ui.publishButton.classList.toggle('is-for-review', mayPublish === false);
                ui.publishButton.removeAttribute('aria-label');
                if (mayPublish === false && pending > 0) {
                    // "Ask to publish", or "Review" where the bar is folded on a phone; one name for both.
                    const long = el('span', 'le-review-long', 'Ask to publish');
                    const short = el('span', 'le-review-short', 'Review');
                    ui.publishLabel.replaceChildren(long, short);
                    ui.publishButton.setAttribute('aria-label', `Ask to publish, ${pending} change${pending === 1 ? '' : 's'} saved`);
                    ui.publishButton.title = `${pending} change${pending === 1 ? ' is' : 's are'} saved. Someone who can publish puts them live.`;
                }
            };
            publishRightKnown.add(showPending);
            document.addEventListener('live-edit:pending', (event) => {
                if (typeof event.detail?.pending !== 'number') return;
                pending = event.detail.pending;
                showPending();
            });
            showPending();

            /*
             * What is about to become public, before it does.
             *
             * This was a window.confirm reading "Put 3 changes live for
             * everyone to see?", which asks somebody to agree to a number.
             * Nobody can answer that: the one thing they need to know is
             * WHICH three, and the only way to find out was to cancel, open
             * Changes, read it, and come back. So the list is here.
             *
             * It also stops being a native dialog, which freezes the page it
             * is drawn over \u2014 including this editor \u2014 until it is answered.
             */
            const reviewAndPublish = async () => {
                const many = pending === 1 ? '' : 's';
                const where = publishing.domain ?? window.location.host;

                const sheet = ui.modal({
                    title: `Publish ${pending} change${many}`,
                    subtitle: `They go live on ${where} right away.`,
                    size: 'is-narrow',
                });

                sheet.body.append(note('Loading\u2026'));

                const keep = el('button', 'le-btn-outline', 'Keep editing');
                keep.type = 'button';
                keep.addEventListener('click', () => sheet.close());

                const go = el('button', 'le-btn-publish', 'Publish now');
                go.type = 'button';

                sheet.foot.hidden = false;
                sheet.foot.append(keep, go);
                go.focus();

                // Listening before the list loads, not after it: the button is on screen and focused from
                // the first frame, and a press while the list was still loading used to do nothing at all.
                go.addEventListener('click', async () => {
                    go.disabled = true;
                    keep.disabled = true;
                    go.textContent = 'Publishing\u2026';
                    // Half a publish is not a thing anybody should be able to
                    // walk away from.
                    sheet.allowDismiss(false);

                    try {
                        await request('/live-edit/publish', { method: 'POST' });
                        pending = 0;
                        showPending();
                        sheet.close();
                        // The customer asked to see the first published edit
                        // as the final step of the getting-started tour.
                        // Publishing still requires their explicit click.
                        if (sessionStorage.getItem('tb_walkthrough_publish_preview') === '1') {
                            sessionStorage.removeItem('tb_walkthrough_publish_preview');
                            sessionStorage.setItem('tb_walkthrough_open_live_preview', '1');
                        }
                        // Where it went, not how many went. The count was on
                        // the button they just pressed; the address is the
                        // thing somebody wants confirmed.
                        reloadWithToast(`Live on ${where} \u2713`);
                    } catch (error) {
                        sessionStorage.removeItem('tb_walkthrough_publish_preview');
                        sheet.allowDismiss(true);
                        go.disabled = false;
                        keep.disabled = false;
                        go.textContent = 'Try again';
                        sheet.body.replaceChildren(note(plainly(error, 'publish that')));
                    }
                });

                // The list is what makes this worth stopping for, but it is
                // not what makes it safe: a service that cannot answer must
                // not block somebody from publishing work they already know
                // about.
                try {
                    const response = await request('/live-edit/changes', { method: 'GET' });
                    const payload = await response.json();
                    const changes = payload?.changes ?? [];
                    // Team editing: only your own go live; others' wait for them.
                    const { yours, others } = splitChanges(changes);

                    const list = el('div', 'le-review');
                    const row = (what, to) => {
                        const line = el('div', 'le-review-row');
                        line.append(el('div', 'le-review-what', what), to);

                        return line;
                    };
                    // Where a change sits, by its section's name: "Photo in “Hand washed from ₦8,000.”".
                    const sectionOf = (change) => {
                        const onPage = elementForChange(change);
                        // Its heading as the page reads it now, so a section whose heading was just changed is
                        // named by the new words; the design's own label when it has no heading.
                        const named = onPage?.closest('section')?.querySelector('h1, h2, h3')?.textContent
                            ?? onPage?.closest('[data-edit-section-label]')?.dataset.editSectionLabel;

                        return String(named ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
                    };
                    const reviewRow = (change) => {
                        // A picture is shown, not its address (first-time owner walk, 7 Nov 2026).
                        if (isAPictureChange(change) && change.after) {
                            const where = sectionOf(change);
                            const picture = el('img', 'le-review-picture');
                            picture.src = change.after;
                            picture.alt = '';

                            return row(where ? `Photo in “${where}”` : 'Photo', picture);
                        }

                        // The same words the Changes tab uses, so the list somebody checked before pressing Publish
                        // and the list they publish are recognisably the same one.
                        return row(labelForChange(change), el('div', 'le-review-to', readsOnThePageAs(change) || '(empty)'));
                    };
                    // A palette is one change, said by its name, its colours shown; a pairing of faces one.
                    const reviewEntry = (entry) => {
                        if (entry.kind === 'colours') {
                            const to = el('div', 'le-review-to');
                            const swatches = el('span', 'le-review-swatches');
                            entry.changes.forEach((change) => {
                                const dot = el('span', 'le-review-swatch');
                                dot.style.background = String(change.after ?? '');
                                swatches.append(dot);
                            });
                            to.append(swatches, document.createTextNode(paletteNamed(entry.changes, PALETTES) ?? (entry.changes.length === 1 ? labelForChange(entry.changes[0]).replace(/^Colour: /, 'The colour for ') : 'Your own colours')));

                            return row('Colours', to);
                        }
                        if (entry.kind === 'type') {
                            const named = pairingNamed(entry.changes, PAIRINGS) ?? entry.changes.map((change) => change.after).join(' and ');

                            return row('Fonts', el('div', 'le-review-to', named));
                        }

                        return reviewRow(entry.change);
                    };
                    const many = (n) => `${n} change${n === 1 ? '' : 's'}`;
                    // A line said once: a product added with a page of its own writes its price in three places, and the
                    // review read "Price of “Walk test item” ₦5,000" three times (novice walk, 10 Dec 2026).
                    const said = new Set();
                    const addOnce = (node) => {
                        const words = node.textContent.replace(/\s+/g, ' ').trim();
                        if (node.querySelector('img') || !said.has(words)) list.append(node);
                        said.add(words);
                    };

                    if (others.size === 0) {
                        const made = asMade(changes);
                        sheet.title(`Publish ${many(made.length)}`);
                        made.forEach((entry) => addOnce(reviewEntry(entry)));
                        sheet.body.replaceChildren(changes.length > 0 ? list : note('Nothing is waiting.'));
                    } else {
                        const mine = asMade(yours).length;
                        sheet.title(`Publish your ${many(mine)}`);
                        list.append(el('p', 'le-team-head', 'Your changes (these go live when you publish)'));
                        asMade(yours).forEach((entry) => addOnce(reviewEntry(entry)));
                        if (mine === 0) list.append(note('You have no unpublished changes.'));
                        list.append(el('p', 'le-team-head', "Others' changes (not included)"));
                        for (const [name, theirs] of others) {
                            list.append(el('p', 'le-team-sub', `${name}: ${theirs.length} change${theirs.length === 1 ? '' : 's'}${theirs[0]?.unit_label ? ` in ${[...new Set(theirs.map((c) => c.unit_label).filter(Boolean))].join(', ')}` : ''}. They go live when ${name} publishes.`));
                        }
                        sheet.body.replaceChildren(list);
                        go.disabled = mine === 0;
                    }
                } catch (error) {
                    sheet.body.replaceChildren(note(plainly(error, 'list what is waiting')));
                }

            };

            /* What publishing means for somebody who may not: saved, and an admin puts it live. */
            const explainReview = () => {
                const sheet = ui.modal({
                    title: 'Ask an admin to publish',
                    subtitle: `Your ${pending === 1 ? 'change is' : `${pending} changes are`} saved. Your account can edit this website but not publish it, so visitors see ${pending === 1 ? 'it' : 'them'} once someone who can publish puts ${pending === 1 ? 'it' : 'them'} live.`,
                    size: 'is-narrow',
                });
                const ok = el('button', 'le-btn', 'OK');
                ok.type = 'button';
                ok.addEventListener('click', () => sheet.close());
                sheet.foot.hidden = false;
                sheet.foot.append(ok);
                ok.focus();
            };

            ui.publishButton.addEventListener('click', () => {
                if (pending === 0) return;
                if (mayPublish === false) {
                    document.activeElement?.blur?.();
                    explainReview();

                    return;
                }

                // Whatever is being typed right now counts as a change, and
                // it is not saved until the box loses focus.
                document.activeElement?.blur?.();
                void (async () => {
                    /*
                     * A shop that takes orders on WhatsApp, still with the design's sample number (the host's `sample`;
                     * first-time owner walk on Oxbow Hem, 4 Dec 2026: 37 of 57 templates ship one): asked once, before
                     * its orders can go to a stranger, with the way to the box one press away.
                     */
                    const shop = window.liveEditShop;
                    const sample = (shop?.fields ?? []).find((field) => field.kind === 'whatsapp' && field.sample);
                    const takesWhatsApp = (shop?.checkout?.modes ?? []).some((mode) => mode.id === 'whatsapp');
                    if (sample && takesWhatsApp && drawerTabs.Shop && await askTo({
                        title: 'Your WhatsApp orders go to a sample number',
                        subtitle: 'Your shop still has the design\'s WhatsApp number, so orders sent on WhatsApp would reach someone else. Put your own number in first.',
                        yes: 'Put my number in',
                        no: 'Publish anyway',
                        danger: false,
                    })) {
                        showTab('Shop');
                        openDrawer();
                        window.setTimeout(() => {
                            const box = [...drawer.querySelectorAll('[data-shop-keys]')].find((input) => sample.keys.some((key) => input.dataset.shopKeys.split(' ').includes(key)));
                            revealInTheShop(box);
                            box?.scrollIntoView?.({ block: 'center' });
                            box?.focus();
                        }, 0);

                        return;
                    }
                    await reviewAndPublish();
                })();
            });

            /*
             * The page as a visitor gets it.
             *
             * Everything the editor adds is exactly what stops somebody
             * judging their own site: a dashed outline round every sentence,
             * a bar across the bottom, a panel down one side. Until now the
             * only way to see the page without them was to leave edit mode,
             * which also puts away the work in progress.
             *
             * The phone view is the real page loaded at a real phone width
             * rather than this one squeezed narrow. A stylesheet listens to
             * the width of the window, not the width of a box drawn inside
             * it, so squeezing shows the desktop layout in a thin column:
             * convincing, and wrong about the one thing being checked.
             */
            const enterPreview = () => {
                const wasEditing = document.body.classList.contains('editing');

                closeDrawer(true);
                setEditing(false);
                ui.toolbar.style.display = 'none';

                const pill = document.createElement('div');
                pill.className = 'le-back';

                let frame = null;
                let onAPhone = false;
                let asAVisitor = false;

                /*
                 * One frame, told two things: how wide, and whose words.
                 *
                 * Desktop-and-drafts is the only combination that needs no
                 * frame at all, because that is this page with the chrome
                 * hidden. Everything else is the page loaded again, which is
                 * the only way to be sure of what it says: a width is read
                 * from the window rather than from a box drawn inside it, and
                 * published content is fetched with a different key.
                 */
                const render = () => {
                    const wanted = onAPhone || asAVisitor;

                    if (!wanted) {
                        frame?.remove();
                        frame = null;

                        return;
                    }

                    const url = new URL(window.location.href);
                    /*
                     * "off" keeps the editor from booting a second time inside
                     * its own preview. "published" does that and one thing
                     * more: it has the page ask for content the way a stranger
                     * does, so what comes back is what is actually being
                     * served right now.
                     */
                    url.searchParams.set('live-edit', asAVisitor ? 'published' : 'off');

                    frame?.remove();
                    frame = document.createElement('div');
                    frame.className = onAPhone ? 'le-phone' : 'le-whole';

                    const page = document.createElement('iframe');
                    page.src = url.toString();
                    page.title = asAVisitor
                        ? 'This page as a visitor is being served it'
                        : 'This page on a phone';
                    frame.append(page);
                    ui.shadow.append(frame);
                };

                /*
                 * Which one is chosen, said as well as drawn.
                 *
                 * These read as chosen because one of them is white, which is
                 * nothing to a screen reader: both announced as plain buttons,
                 * so there was no way to hear whether you were looking at the
                 * phone or the desktop, your drafts or what is live.
                 */
                const chosen = (button, on) => {
                    button.classList.toggle('is-on', on);
                    button.setAttribute('aria-pressed', on ? 'true' : 'false');
                };

                const group = (choices, onPick) => choices.map(([label, value, hint]) => {
                    const button = el('button', 'le-back-btn', label);
                    button.type = 'button';
                    if (hint) button.title = hint;
                    chosen(button, false);
                    button.addEventListener('click', () => {
                        choices.buttons.forEach((other) => chosen(other, other === button));
                        onPick(value);
                        render();
                    });
                    pill.append(button);

                    return button;
                });

                const widths = [['Desktop', false], ['Phone', true]];
                widths.buttons = group(widths, (value) => {
                    onAPhone = value;
                });
                chosen(widths.buttons[0], true);

                pill.append(el('span', 'le-back-sep'));

                /*
                 * The question Preview never answered.
                 *
                 * Preview shows what a page WILL look like. Nothing showed
                 * what it looks like now, and an editor who had published
                 * something had no way to confirm it beyond loading their own
                 * site signed out - which two separate people did, in the same
                 * week, rather than trust the product.
                 */
                const whose = [
                    ['Your drafts', false, 'The page with your unpublished work applied'],
                    ["What's live", true, 'The page exactly as a visitor is being served it right now'],
                ];
                whose.buttons = group(whose, (value) => {
                    asAVisitor = value;
                    pill.classList.toggle('is-live', value);
                });
                chosen(whose.buttons[0], true);

                /*
                 * Named, because "published" without a number is a claim and
                 * with one is a fact somebody can check against the Changes
                 * list. A site that has published nothing says so rather than
                 * showing a zero nobody can interpret.
                 */
                const standing = el(
                    'span',
                    'le-back-note',
                    publishing.version
                        ? `Published version ${publishing.version}`
                        : 'Nothing published yet'
                );
                pill.append(standing);

                if (publishing.previewUrl) {
                    const share = el('button', 'le-back-btn', 'Copy a link to this');
                    share.type = 'button';
                    share.title = 'A link that shows this unpublished version to somebody else';
                    share.addEventListener('click', async () => {
                        try {
                            await navigator.clipboard.writeText(publishing.previewUrl);
                            ui.toast('Link copied \u2713');
                        } catch {
                            // Refused often enough that the link has to be
                            // gettable without it.
                            window.prompt('Copy this link:', publishing.previewUrl);
                        }
                    });
                    pill.append(share);
                }

                const back = el('button', 'le-back-btn', 'Back to editing');
                back.type = 'button';
                back.addEventListener('click', () => {
                    frame?.remove();
                    frame = null;
                    pill.remove();
                    document.removeEventListener('keydown', onKey, true);
                    ui.toolbar.style.display = '';
                    setEditing(wasEditing);
                });

                const onKey = (event) => {
                    if (event.key === 'Escape') back.click();
                };

                document.addEventListener('keydown', onKey, true);
                pill.append(back);
                ui.shadow.append(pill);
                back.focus();
            };

            ui.previewButton.addEventListener('click', enterPreview);
            if (sessionStorage.getItem('tb_walkthrough_open_live_preview') === '1') {
                sessionStorage.removeItem('tb_walkthrough_open_live_preview');
                enterPreview();
            }
        });

        /* \u2500\u2500 Languages \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
         *
         * Every save has carried a locale for a long time, and nothing ever
         * set one. So a site with seven languages could be edited only in its
         * first, and the other six were reachable by API and by nothing a
         * person could click.
         *
         * Switching does not reload. The page is already marked up and the
         * keys do not change between languages - only the values do - so the
         * words are fetched for the new language and applied over the page
         * that is already there. A reload would lose the editor's session, the
         * undo stack and the visitor's place on the page, to show the same
         * markup with different text in it.
         */
        const languages = (async () => {
            const picker = ui.languagePicker;

            if (!picker) return;

            let said;

            try {
                // request() hands back the Response, not the body. Reading a
                // field straight off it gives undefined and this silently did
                // nothing at all - the call was made, the answer was right,
                // and the menu never appeared.
                said = await (await request('/live-edit/translations', { method: 'GET' })).json();
            } catch {
                // A site whose service is older than this, or unreachable.
                // Nothing appears, which is the right amount of noise for a
                // feature nobody asked for on a site with one language.
                return;
            }

            const names = said?.locales ?? [];
            const fallback = said?.default_locale ?? 'en';

            // One language is not a choice. The control stays hidden rather
            // than offering a menu with a single item in it.
            if (names.length < 2) return;

            names.forEach((code) => {
                const option = el('option', null, said?.names?.[code] ?? code.toUpperCase());
                option.value = code;
                picker.append(option);
            });

            const editing = window.liveEditLocale ?? fallback;
            picker.value = editing;
            picker.hidden = false;

            /*
             * Which sentences on this page have fallen behind.
             *
             * A count is a start and it is not enough: told "six translations
             * may need updating", a translator still has to open every string
             * on the site to find which six. The page already knows where
             * every key is, so the ones that are stale can simply be marked
             * where they sit.
             *
             * Only while editing that language. Marking them in the original
             * would be scolding somebody for editing their own words, which is
             * the thing they are supposed to do.
             */
            const markStale = (rows, locale) => {
                document
                    .querySelectorAll('[data-live-edit-stale]')
                    .forEach((element) => element.removeAttribute('data-live-edit-stale'));

                if (locale === fallback) return 0;

                let marked = 0;

                (rows ?? [])
                    .filter((row) => row.locale === locale && row.current === false)
                    .forEach((row) => {
                        document
                            .querySelectorAll(`[data-edit="setting:${CSS.escape(row.key)}"]`)
                            .forEach((element) => {
                                element.setAttribute('data-live-edit-stale', '');
                                marked++;
                            });
                    });

                return marked;
            };

            let known = said?.stale ?? [];

            markStale(known, editing);

            /*
             * Say how many translations have fallen behind the words they
             * translate, and say it where somebody editing will see it.
             *
             * Counted rather than corrected. Changing "the best educators" to
             * "Africa's leading educators" is a change of meaning, and putting
             * a machine's French over somebody's reviewed French without
             * asking is a worse failure than leaving it stale and saying so.
             */
            const stale = said?.counts?.stale ?? 0;

            if (stale > 0 && editing === fallback) {
                const languagesAffected = Object.keys(said?.needing_review ?? {}).length;

                notify(
                    languagesAffected === 1
                        ? `1 translation may need updating since the ${fallback.toUpperCase()} changed.`
                        : `${languagesAffected} languages have translations that may need updating.`
                );
            }

            /*
             * Which switch is the current one.
             *
             * Two languages chosen quickly are two requests in flight, and
             * they do not have to come back in the order they went out. The
             * slower first answer landing last would paint that language over
             * the one just asked for and set `liveEditLocale` to it - leaving
             * the menu saying English, the page showing Swahili, and every
             * save going to Swahili. Measured on a real page: exactly that.
             *
             * So each switch takes a number and only the newest is allowed to
             * apply anything.
             */
            let switchNumber = 0;

            picker.addEventListener('change', async () => {
                const wanted = picker.value;
                const mine = ++switchNumber;

                picker.disabled = true;

                try {
                    const fresh = await (await request(
                        `/live-edit/content?locale=${encodeURIComponent(wanted)}`,
                        { method: 'GET' }
                    )).json();

                    // Overtaken while this was in flight. The newer switch
                    // owns the page now, and applying these words would undo
                    // it silently.
                    if (mine !== switchNumber) {
                        return;
                    }

                    // Every save from here carries the new language, which is
                    // what the API has always read and nothing has ever set.
                    window.liveEditLocale = wanted;

                    // Loaded on demand, the way this file loads everything
                    // else from content.js: the guard, the snapshot reader.
                    // Most visits never switch language and should not carry
                    // the code that does.
                    const { applyContent } = await import('./content.js');

                    applyContent(document, fresh?.settings ?? {});

                    // Read again rather than reusing what was fetched when the
                    // editor opened: somebody may have changed the original in
                    // between, and a mark that is out of date is worse than
                    // none - it sends a translator to a sentence that is fine.
                    try {
                        known = (await (await request('/live-edit/translations', { method: 'GET' })).json())?.stale ?? known;
                    } catch {
                        // Keep what we had. The words are already applied and
                        // the marks are a hint, not the point.
                    }

                    const behind = markStale(known, wanted);

                    notify(
                        wanted === fallback
                            ? 'Editing the original.'
                            : behind > 0
                                ? `Editing in ${picker.options[picker.selectedIndex]?.text ?? wanted}. ${behind === 1 ? '1 sentence on this page has' : `${behind} sentences on this page have`} fallen behind the original.`
                                : `Editing in ${picker.options[picker.selectedIndex]?.text ?? wanted}. Saves here do not change the original.`
                    );
                } catch {
                    if (mine !== switchNumber) {
                        return;
                    }

                    // Put the control back where it was: a picker showing a
                    // language whose words did not load is a lie about what a
                    // save is about to change.
                    picker.value = window.liveEditLocale ?? fallback;
                    notify('Could not load that language. Nothing has been changed.');
                } finally {
                    // Only the newest switch re-enables, or an overtaken one
                    // would unlock the control while the current fetch is
                    // still running.
                    if (mine === switchNumber) {
                        picker.disabled = false;
                    }
                }
            });
        })();

        /* \u2500\u2500 Undo and redo \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
         *
         * Undo takes back the most recent thing not yet published, which is
         * the top of the list the Changes tab already shows. It stops at what
         * is published: once something is public, taking it back is another
         * change and another publish, and pretending otherwise would be a
         * button that silently changes a live website.
         *
         * The undone value is kept so it can be put back, and kept in session
         * storage rather than in a variable, because saving anything reloads
         * this page \u2014 a stack held in memory would be empty by the time
         * anybody reached for it. It is per site and per tab, and it goes when
         * the tab does, which is the right lifetime for "what I just undid".
         */
        const REDO_KEY = `live-edit:redo:${api?.site ?? window.location.host}`;

        const redoStack = () => {
            try {
                return JSON.parse(sessionStorage.getItem(REDO_KEY) ?? '[]');
            } catch {
                return [];
            }
        };

        const setRedoStack = (stack) => {
            try {
                sessionStorage.setItem(REDO_KEY, JSON.stringify(stack.slice(-20)));
            } catch {
                // A browser refusing storage is not a reason to refuse an undo.
            }
        };

        /*
         * Changes saved together by one panel ("Price and sale" writes the sale price and its days), kept so one
         * Undo takes them all back, as the owner made them: one press, one change. Per site and tab, like redo.
         */
        const TOGETHER_KEY = `live-edit:together:${api?.site ?? window.location.host}`;
        const savedGroups = () => {
            try {
                return JSON.parse(sessionStorage.getItem(TOGETHER_KEY) ?? '[]');
            } catch {
                return [];
            }
        };
        const keepGroups = (groups) => {
            try {
                sessionStorage.setItem(TOGETHER_KEY, JSON.stringify(groups.slice(-20)));
            } catch {
                // without it, each word is undone on its own
            }
        };
        savedTogether = (keys, label) => {
            if (keys.length > 1) keepGroups([...savedGroups(), { keys, label }]);
        };
        /** The newest changes that were saved together with the newest one, or just that one. */
        const changesTogether = (changes) => {
            const top = changes[0];
            const groups = savedGroups();
            const index = groups.map((group) => group.keys.includes(top.key)).lastIndexOf(true);
            if (index < 0) return { changes: [top], label: null };
            const group = groups[index];
            const newest = changes.slice(0, group.keys.length);
            keepGroups(groups.filter((_, i) => i !== index));
            // only while they are still the newest: anything saved since stands between them
            if (newest.length !== group.keys.length || !newest.every((change) => group.keys.includes(change.key) && change.kind === 'setting')) {
                return { changes: [top], label: null };
            }

            return { changes: newest, label: group.label };
        };

        // Read rather than passed in, so this can be called from anywhere
        // without threading the count through every caller.
        const showUndoState = () => {
            ui.undoButton.disabled = (window.liveEditPublishing?.pending ?? 0) === 0;
            ui.redoButton.disabled = redoStack().length === 0;
        };

        whenPublishingKnown(showUndoState);
        showUndoState();
        /*
         * A save refreshes the count of unpublished changes in place (settle, "live-edit:pending"); Undo heard of it
         * only on the next load, so right after deleting a section (or any change saved without a reload) Undo stayed
         * greyed out (owner, 8 Nov 2026: a deleted section must come back with Undo).
         */
        document.addEventListener('live-edit:pending', showUndoState);

        const undoLast = async () => {
            ui.undoButton.disabled = true;

            let change;
            let changes = [];

            try {
                const response = await request('/live-edit/changes', { method: 'GET' });
                changes = (await response.json())?.changes ?? [];
                change = changes[0];
            } catch (error) {
                ui.toast(plainly(error, 'undo that'));
                showUndoState();

                return;
            }

            if (!change) {
                ui.toast('There is nothing left to undo. Everything is published.');
                showUndoState();

                return;
            }

            const together = changesTogether(changes);
            const label = together.label ?? labelForChange(change);
            const undone = [];

            try {
                for (const each of together.changes) {
                    await request('/live-edit/changes', {
                        method: 'DELETE',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: each.key, kind: each.kind }),
                    });
                    undone.push(each);
                }
            } catch (error) {
                ui.toast(plainly(error, 'undo that'));
                showUndoState();
                if (!undone.length) return;
            }

            const steps = undone.map((each) => ({ key: each.key, kind: each.kind, value: each.after }));
            setRedoStack([...redoStack(), steps.length > 1 ? { together: steps, label } : { ...steps[0], label }]);
            reloadWithToast(`Undone: ${label}`);
        };

        const redoLast = async () => {
            const stack = redoStack();
            const step = stack.pop();

            if (!step) {
                ui.toast('There is nothing to put back.');

                return;
            }

            ui.redoButton.disabled = true;

            try {
                if (step.kind === 'style') {
                    // A style is stored as a set of properties, and the list
                    // describes it in words rather than handing them back, so
                    // this is the one thing that cannot be put back exactly.
                    throw new Error('A styling change cannot be put back automatically yet.');
                }

                // a change saved together (one panel's) comes back together
                const each = step.together ?? [step];
                for (const one of each) {
                    await request('/live-edit/setting', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: one.key, value: one.value, locale: window.liveEditLocale }),
                    });
                }
                if (each.length > 1) savedTogether(each.map((one) => one.key), step.label);
            } catch (error) {
                ui.toast(plainly(error, 'put that back'));
                ui.redoButton.disabled = false;

                return;
            }

            setRedoStack(stack);
            reloadWithToast(`Put back: ${step.label}`);
        };

        ui.undoButton.addEventListener('click', () => void undoLast());
        ui.redoButton.addEventListener('click', () => void redoLast());

        /*
         * The shortcuts, and the one case they must keep out of.
         *
         * Inside a box somebody is typing in, the browser's own undo is the
         * right one and is what they mean: taking back a word, not taking back
         * the whole sentence they saved a minute ago.
         */
        document.addEventListener('keydown', (event) => {
            if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return;

            const focused = ui.shadow.activeElement ?? document.activeElement;
            const inText = focused?.closest?.('input, textarea, [contenteditable="true"]');
            if (inText) return;

            event.preventDefault();

            if (event.shiftKey) void redoLast();
            else void undoLast();
        });
        ui.closeButton.addEventListener('click', () => closeDrawer());
        ui.cancelButton.addEventListener('click', () => closeDrawer());
        ui.saveButton.addEventListener('click', save);

        drawerDelete?.addEventListener('click', async () => {
            if (!current || current.kind !== 'record') return;
            if (!await askTo({ title: 'Delete this item?', subtitle: 'It goes from the website straight away.', yes: 'Delete', no: 'Keep it' })) return;
            await request(`/live-edit/record/${current.type}/${current.id}`, { method: 'DELETE' });
            reloadWithToast('Deleted \u2713');
        });

        document.querySelectorAll('[data-live-create]').forEach((button) => {
            button.addEventListener('click', async () => {
                await request('/live-edit/record/create', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: button.dataset.liveCreate }),
                });
                reloadWithToast('Added \u2713 Click it to edit.');
            });
        });

        const params = new URLSearchParams(window.location.search);
        const directPanelOpen = params.has('brand') || params.has('pages') || (params.has('search') && Boolean(window.liveEditCollections));
        if (detailMode) {
            // A card's page in the window over its list: the detail and nothing else, ready to click.
            showOnlyTheDetail(document);
            ui.toolbar.style.display = 'none';
            setEditing(true);
        } else if (params.has('brand') && window.liveEditBrand?.tokens?.length) {
            // Arriving to set the brand (a host's "Open Brand" link): straight to that tab.
            params.delete('brand');
            const query = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
            setEditing(true);
            showTab('Brand');
            openDrawer();
        } else if (params.has('pages') && window.liveEditPages) {
            params.delete('pages');
            const query = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
            setEditing(true);
            openNewPage();
        } else if (params.has('start-afresh') && window.liveEditPages) {
            /*
             * Arriving to start afresh (a link the owner is given: the page's address with ?start-afresh): the editor
             * open on the Shop tab and its Start afresh asked, the samples removed only on their yes (owner,
             * 15 Dec 2026: "give them a link to start afresh and that removes sample data").
             */
            params.delete('start-afresh');
            const query = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
            setEditing(true);
            showTab('Shop');
            openDrawer();
            askToStartWithAnEmptyShop();
        } else if (params.has('edit')) {
            params.delete('edit');
            const query = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
            setEditing(true);
        } else if (params.has('search') && drawerTabs.Search) {
            // Arriving to keep a collection (the dashboard's "Open in Live Edit"): straight to the Search tab.
            params.delete('search');
            const query = params.toString();
            window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
            setEditing(true);
            showTab('Search');
            openDrawer();
        } else {
            setEditing(sessionStorage.getItem('tb_editing') === '1');
            // Back from saving a collection: the Search tab, where the owner was.
            let back = null;
            try { back = sessionStorage.getItem('le-open-tab'); sessionStorage.removeItem('le-open-tab'); } catch { /* a convenience */ }
            if (back === 'Search' && drawerTabs.Search) { showTab('Search'); openDrawer(); }
            // back from Add a product: the Shop tab, where the owner was
            // back at the Shop tab, or Your products, after a product was added, saved or deleted: the panel already
            // open, as it was, rather than sliding in again
            if (back === 'Shop' || back === 'Your products') drawer.classList.add('le-still');
            if (back === 'Shop' && drawerTabs.Shop) {
                if (!document.body.classList.contains('editing')) setEditing(true);
                showTab('Shop');
                openDrawer();
                let collection = null;
                try { collection = sessionStorage.getItem('le-show-collection'); sessionStorage.removeItem('le-show-collection'); } catch { /* a convenience */ }
                if (collection !== null) setTimeout(() => showTheCollection(collection), 200);
            }
            if (back === 'Your products' && productFormsHere()) { if (!document.body.classList.contains('editing')) setEditing(true); void openProductsList(); }
            if (back === 'Shop' || back === 'Your products') setTimeout(() => drawer.classList.remove('le-still'), 600);
            // back from saving a grid: the grid again, where the owner was (owner, 5 Dec 2026: no reload should lose
            // their place; the grids reload because a sale is drawn by the design's own script as the page loads)
            // back from adding a container: at it, with its first column chosen in the Add panel's Blocks
            let shownContainer = null;
            try { shownContainer = sessionStorage.getItem('le-show-container'); sessionStorage.removeItem('le-show-container'); } catch { /* a convenience */ }
            // a block dropped between two sections: its new container is on the page now, and the block goes in it
            let blockFor = null;
            try { blockFor = JSON.parse(sessionStorage.getItem('le-block-for-container') ?? 'null'); sessionStorage.removeItem('le-block-for-container'); } catch { /* a convenience */ }
            const forContainer = blockFor ? [...document.querySelectorAll('[data-edit-item]')].find((entry) => entry.dataset.editItem === blockFor.container) : null;
            const blockList = forContainer?.querySelector('[data-kit-container-blocks]');
            if (blockList && typeof blockFor.source === 'string' && /^block-[a-z0-9-]+$/.test(blockFor.source)) {
                if (!document.body.classList.contains('editing')) setEditing(true);
                forContainer.scrollIntoView({ block: 'center' });
                void addContainerBlock(blockList, blockFor.source, String(blockFor.label || 'Block'), null, true);
            }
            const container = shownContainer ? [...document.querySelectorAll('[data-edit-item]')].find((entry) => entry.dataset.editItem === shownContainer) : null;
            if (container) {
                if (!document.body.classList.contains('editing')) setEditing(true);
                container.scrollIntoView({ block: 'center' });
                chooseContainerBlock(container.querySelector('[data-kit-container-blocks]'));
            }
            if (back === 'Sale and stock') { if (!document.body.classList.contains('editing')) setEditing(true); void editFlashSale(); }
            if (back === 'Products') { if (!document.body.classList.contains('editing')) setEditing(true); void editProducts(); }
            // Back from "Reload to see it" in Pages: the list, where the owner was.
            let pagesAgain = false;
            try { pagesAgain = sessionStorage.getItem('le-open-pages') === '1'; sessionStorage.removeItem('le-open-pages'); } catch { /* a convenience */ }
            if (pagesAgain && window.liveEditPages) openPages();
            // Back from saving the Products grid on the way to a new collection (newCollectionFrom): it opens now.
            let thenCollection = null;
            try { thenCollection = sessionStorage.getItem('le-then-new-collection'); sessionStorage.removeItem('le-then-new-collection'); } catch { /* a convenience */ }
            if (thenCollection !== null && window.liveEditPages) openNewCategory(null, { including: thenCollection || null });
            let newFormBlock = null;
            try { newFormBlock = JSON.parse(sessionStorage.getItem('le-open-new-form-block') ?? 'null'); sessionStorage.removeItem('le-open-new-form-block'); } catch { /* a convenience */ }
            if (newFormBlock?.item && window.liveEditPages) {
                const item = [...document.querySelectorAll('[data-edit-item]')].find((one) => one.dataset.editItem === newFormBlock.item);
                const form = item?.querySelector('form[data-kit-form]')
                    ?? [...document.querySelectorAll('form[data-kit-form]')].find((one) => one.closest('[data-edit-item]')?.dataset.editItem === newFormBlock.item);
                const list = item?.closest('[data-kit-container-blocks]')
                    ?? [...document.querySelectorAll('[data-edit-list]')].find((one) => one.dataset.editList === newFormBlock.list)
                    ?? null;
                if (form && formsAreShaped()) {
                    selectedContainerList = list;
                    showTab('Add');
                    openDrawer();
                    window.setTimeout(() => openFormBuilder(form), 250);
                }
            }
        }
        let productOptionAction = null;
        try { productOptionAction = JSON.parse(sessionStorage.getItem('le-product-option-action') ?? 'null'); } catch { /* ignore an incomplete handoff */ }
        if (productOptionAction?.phase === 'edit') {
            sessionStorage.removeItem('le-product-option-action');
            window.setTimeout(async () => {
                for (let attempt = 0; attempt < 100 && typeof chatAct !== 'function'; attempt++) {
                    await new Promise((resolve) => window.setTimeout(resolve, 100));
                }
                const act = chatAct;
                if (typeof act !== 'function') {
                    ui.toast('The editor is still loading. Open Edit products and try again.');
                    return;
                }
                const result = await act({
                    type: 'list', key: productOptionAction.key, action: productOptionAction.action,
                    confirmed: Boolean(productOptionAction.confirmed),
                    ...(productOptionAction.item_id ? { item_id: productOptionAction.item_id } : {}),
                }).catch(() => null);
                if (!result?.ok) { ui.toast(result?.error || 'That option could not be changed.'); return; }
                try { sessionStorage.setItem('le-product-option-action', JSON.stringify({ phase: 'return', returnHref: productOptionAction.returnHref })); } catch { /* keep the saved option */ }
                window.location.href = productOptionAction.returnHref;
            }, 700);
        } else if (productOptionAction?.phase === 'return') {
            sessionStorage.removeItem('le-product-option-action');
            setEditing(true);
            showTab('Shop');
            openDrawer();
            window.setTimeout(() => {
                const button = [...drawerFields.querySelectorAll('button')].find((one) => one.textContent.trim() === 'Edit products');
                button?.click();
            }, 400);
        }
        if (!detailMode && !directPanelOpen && document.body.classList.contains('editing')) startWalkthrough();
    }

    // choices drawn from another page (a package's extras, from the menu page), read once it is quiet (choice.js)
    window.setTimeout(() => { pagesForChoices(document).catch(() => {}); }, 600);
};

/**
 * Give the host theme a moment to run its own setup before the editor touches
 * anything, but never wait on it indefinitely. Themes fade content in on load,
 * and a single hanging request (an analytics beacon, a slow font) can stop that
 * event firing at all. Waiting for it outright left the editor absent on a page
 * that was otherwise usable, so this yields, then starts regardless.
 */
// Exposed for the browser checks, which would otherwise keep their own copy of
// the rule above and drift from it the next time it changes.
window.liveEditDisplayedValue = (element) => displayedValue({
    editValue: element.dataset.editValue,
    ownText: ownTextOf(element),
    fullText: element.textContent,
});

const startLiveEdit = (() => {
    let started = false;
    let observer = null;

    return () => {
        if (started) return;

        // The phone preview loads this same page in a frame, and an editor
        // booting inside its own preview draws a second toolbar over a page
        // nobody can reach to press it.
        //
        // "published" is the same instruction with a reason of its own: that
        // frame is showing the page as a visitor is being served it, and a
        // visitor has no editor.
        const how = new URLSearchParams(window.location.search).get('live-edit');
        if (how === 'off' || how === 'published') return;

        // boot.js marks the body after its load-safe tagging pass. This
        // module can finish loading first (notably on already prepared HTML),
        // so starting once and returning here permanently loses the toolbar.
        if (!document.body?.hasAttribute('data-admin')) {
            if (window.liveEditApi?.token && !observer && typeof MutationObserver !== 'undefined') {
                observer = new MutationObserver(() => {
                    if (document.body?.hasAttribute('data-admin')) {
                        observer.disconnect();
                        observer = null;
                        startLiveEdit();
                    }
                });
                observer.observe(document.body, { attributes: true, attributeFilter: ['data-admin'] });
            }
            return;
        }

        started = true;
        observer?.disconnect();
        bootLiveEdit();
    };
})();

if (document.readyState === 'complete') {
    startLiveEdit();
} else {
    window.addEventListener('load', startLiveEdit, { once: true });
    // Fallback: the host had its chance, carry on without it.
    window.setTimeout(startLiveEdit, 2000);
}
