/**
 * The editor's own UI — a package-owned overlay, not host markup.
 *
 * Everything the editor renders (toolbar, drawer, fields, toast, link handle)
 * is built here and mounted inside a shadow root, with the stylesheet below.
 * A shadow root is the only reliable isolation: the host theme's CSS cannot
 * reach inside it, and our styles cannot leak out. That is what makes the
 * editor look and behave identically on every site, whether the host uses
 * Tailwind, Bootstrap, or a hand-rolled premium theme.
 *
 * Hosts therefore need no drawer markup and no colour tokens; they only mark
 * the body `data-admin` and (optionally) declare toolbar extras.
 */

import { linkIcon, sheetEntries, toolbarIcon } from './toolbar-icons.js';
import { iconizeGlyphs } from './glyphs.js';

/** Styles for the overlay itself — scoped to the shadow root. */
const CHROME_CSS = `
:host { all: initial; }
*, *::before, *::after { box-sizing: border-box; }
/* A class that sets display beats the browser's rule for [hidden], so a button
   hidden in script stayed on screen. The preview link showed on every site
   without publishing, doing nothing when pressed. */
[hidden] { display: none !important; }
/* The brand's palette, from the design handoff. The frame was brought over
   and the inside of the panel was not, so the tabs sat on carbon and every
   field under them was still blue-grey. One set of names, one look. */
:host {
  --le-ink: #0B0C0F;
  --le-body: #45484F;
  --le-muted: #6B6F78;
  --le-line: #E6E7EA;
  --le-field: #DADCE0;
  --le-soft: #F4F5F7;
  --le-accent: #0B0C0F;
  --le-accent-soft: rgba(11, 12, 15, .08);
  /* Cobalt is the accent and the handoff is strict about it: one primary
     action per view. It marks selection and focus, not every button. */
  /* The brand blue, and it is spent in exactly one place: Publish. Anything
     else on the bar that wants attention gets white on the dark ground, so
     the blue keeps meaning "this is the button that puts it live". */
  --le-blue: #1B6EF3;
  --le-blue-hover: #145CD4;
  --le-on-dark: #FFFFFF;
  --le-on-dark-hover: #E6E7EA;
  --le-danger: #C0392B;
  --le-shadow: 0 30px 80px -20px rgba(11, 12, 15, .3);
  font-family: 'Schibsted Grotesk', ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 14px; line-height: 1.5; color: var(--le-body);
  -webkit-font-smoothing: antialiased;
}
/* The overlay's own typography, set on what it draws rather than on :host.
 *
 * A rule in the page that MATCHES the host element beats a :host rule — that
 * is the cascade, not a bug — and almost every bought template ships a reset
 * like "html, body, div, span, … { font: inherit }", which matches the div the
 * shadow root is attached to. The host then inherits the site's typeface and
 * every inheritable property crosses the boundary with it, so the panel wore
 * Merriweather on one site and something else on the next.
 *
 * These children live in the shadow tree, where no rule in the page can reach
 * them. Stated rather than reset, because the point is that the editor looks
 * the same on every site it is a guest on. */
:host > * {
  font-family: 'Schibsted Grotesk', ui-sans-serif, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 14px;
  font-weight: 400;
  font-style: normal;
  line-height: 1.5;
  letter-spacing: normal;
  text-transform: none;
  text-align: left;
  color: var(--le-body);
}
button, input, select, textarea { font: inherit; color: inherit; margin: 0; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }

/* ---- the floating bar ---- */
/* One dark pill, bottom-centre. Solid rather than translucent: over a
   photograph a blurred bar takes on whatever is behind it, so the same control
   looked different on every page and washed out entirely on a pale hero. */
/* Ask AI's chat box, always there at the bottom right, where its conversation opens (chat.js .le-chat) */
.le-ask-dock {
  position: fixed; right: 16px; bottom: 84px; z-index: 2147483500; width: min(400px, calc(100vw - 32px));
  display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 14px; box-sizing: border-box;
  background: #fff; color: #0B0C0F; border: 1px solid #E6E7EA; border-radius: 16px;
  box-shadow: 0 12px 32px rgba(11,12,15,.16), 0 2px 6px rgba(11,12,15,.08); font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;
}
.le-ask-dock[hidden] { display: none; }
.le-ask-dock-icon { display: grid; place-items: center; color: #0B0C0F; flex: none; }
.le-ask-dock-input { flex: 1; min-width: 0; min-height: 40px; border: 0; outline: 0; background: transparent; font: inherit; color: inherit; }
.le-ask-dock-input::placeholder { color: #6B6F78; }
.le-ask-dock:focus-within { border-color: #0B0C0F; }
.le-ask-dock-mic { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border: 1px solid #DADCE0; border-radius: 12px; background: #fff; color: #0B0C0F; cursor: pointer; }
.le-ask-dock-mic:hover { border-color: #0B0C0F; }
.le-ask-dock-mic[hidden] { display: none; }
:host(.le-drawer-open) .le-ask-dock { right: 416px; }
/* with a panel open, a round Ask AI button in its place: the box no longer covers the page being changed (owner, 31 Dec
   2026: "Yes" to the Ask AI box not covering your work); a press opens the conversation, as clicking into the box does */
:host(.le-drawer-open) .le-ask-dock { width: 48px; height: 48px; padding: 0; justify-content: center; border-radius: 999px; cursor: pointer; }
:host(.le-drawer-open) .le-ask-dock-input, :host(.le-drawer-open) .le-ask-dock-mic { display: none; }
@media (max-width: 900px) { :host(.le-drawer-open) .le-ask-dock { display: none; } }
/* the More sheet goes over the Ask AI box, never under it (owner, 12 Dec 2026, on a phone) */
:host(.le-sheet-open) .le-ask-dock { display: none; }
/* and steps aside while the post tools are docked at the foot of a phone (prose-editor.js) */
:host(.le-prose-open) .le-ask-dock { display: none; }
@media (max-width: 600px) { .le-ask-dock { right: 8px; left: 8px; width: auto; bottom: 76px; } }
.le-toolbar {
  position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
  z-index: 2147483000; display: flex; align-items: center; gap: 6px;
  max-width: calc(100vw - 24px); overflow-x: auto; white-space: nowrap;
  padding: 6px; border-radius: 999px;
  background: #0B0C0F;
  color: #fff; font-size: 13px;
  box-shadow: 0 20px 50px -10px rgba(11,12,15,.45);
  scrollbar-width: none;
}
.le-hello {
  font-size: 13px; color: rgba(255,255,255,.72); white-space: nowrap;
  padding-left: 10px; margin-left: 2px; border-left: 1px solid rgba(255,255,255,.14);
}
.le-mark {
  width: 34px; height: 34px; flex: none; border-radius: 10px; overflow: hidden;
  display: inline-flex; align-items: center; justify-content: center;
}
.le-mark svg { display: block; }
/* Only when it goes somewhere. A mark that lifts under the pointer and then
   does nothing is a worse lie than one that never moved. */
a.le-mark { cursor: pointer; transition: transform .12s ease, box-shadow .12s ease; }
a.le-mark:hover { transform: translateY(-1px); box-shadow: 0 0 0 3px rgba(255,255,255,.16); }
a.le-mark:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.le-sep { width: 1px; height: 20px; flex: none; background: #2A2C31; }
/* A round button for the one-glyph controls: undo, redo. */
.le-round {
  width: 34px; height: 34px; flex: none; cursor: pointer; border: 0;
  border-radius: 999px; background: none; color: #fff;
  display: inline-flex; align-items: center; justify-content: center;
  transition: background .15s ease, opacity .15s ease;
}
.le-round:hover { background: #2A2C31; }
.le-round:disabled { opacity: .3; cursor: default; background: none; }
.le-chat-open { display: inline-flex; align-items: center; gap: 6px; }
.le-bar-btn {
  cursor: pointer; border: 0; border-radius: 999px; padding: 8px 14px;
  background: none; color: #fff; font-size: 13px; font-weight: 400;
  transition: background .15s ease;
}
.le-bar-btn:hover { background: #2A2C31; }
.le-bar-btn.is-on { background: #2A2C31; }
/* Pointed at when somebody presses the page while editing is off, so the
   message beside it has somewhere to send them. Still, not flashing: motion
   that repeats is an alarm, and nothing is wrong. */
.le-bar-btn.is-asked { background: var(--le-accent); color: #fff; box-shadow: 0 0 0 4px var(--le-accent-soft); }
@media (prefers-reduced-motion: no-preference) { .le-bar-btn.is-asked { transition: background .15s ease, box-shadow .15s ease; } }
/* Which language is being edited. A native select, so it works with a
   keyboard, a screen reader and a phone without any of that being rebuilt
   here - styled to sit in the bar rather than replaced by something that only
   looks like a menu. */
.le-lang {
  cursor: pointer; flex: none; appearance: none;
  background: #1B1D22 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%23fff' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 10px center;
  color: #fff; border: 0; border-radius: 999px;
  padding: 7px 26px 7px 12px; font-size: 12px; font-weight: 400;
  font-family: inherit; line-height: 1.2;
}
.le-lang:hover { background-color: #2A2C31; }
.le-lang:disabled { opacity: .5; cursor: progress; }
.le-lang:focus-visible { outline: 2px solid var(--le-blue); outline-offset: 2px; }
/* The options themselves are drawn by the operating system, which does not
   inherit the bar's colours. Naming both keeps a dark menu from rendering as
   white text on white. */
.le-lang option { background: #1B1D22; color: #fff; }

/* Publish is the one accent on the view, and it carries how much is waiting.
   A count is the difference between "publish" as a habit and as a decision. */
.le-publish {
  cursor: pointer; border: 0; border-radius: 999px; padding: 8px 16px;
  background: var(--le-blue); color: #fff; font-size: 13px; font-weight: 400;
  display: inline-flex; align-items: center; gap: 8px;
  transition: background .15s ease, opacity .15s ease;
}
.le-publish:hover { background: var(--le-blue-hover); }
.le-publish[disabled] { opacity: .45; cursor: default; background: var(--le-blue); }
.le-publish-count {
  min-width: 20px; height: 20px; padding: 0 6px; border-radius: 999px;
  background: rgba(255,255,255,.22); font-size: 12px; line-height: 20px; text-align: center;
}
/* With the panel open the bar has far less room, and four of its controls are
   reachable inside the panel anyway. */
.le-toolbar.is-compact .le-when-roomy { display: none; }
.le-toolbar::-webkit-scrollbar { display: none; }
/* On a narrow screen the bar clipped its own controls behind a scrollbar it
   hides, so a phone showed the status sentence and no buttons at all. The
   sentence is the widest thing in it and the least useful — the dot already
   says whether editing is on — so it goes, and what is left wraps rather than
   scrolling out of reach. */
@media (max-width: 760px) {
  .le-toolbar {
    left: 10px; right: 10px; transform: none; max-width: none;
    flex-wrap: wrap; justify-content: center; gap: 6px;
    border-radius: 18px; padding: 8px; overflow-x: visible; white-space: normal;
  }
  .le-status { padding-right: 0; }
  .le-status span { display: none; }
  /* dividers mark groups on one line; once the bar wraps they were left hanging at a row's end */
  .le-sep { display: none; }
}
.le-status { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--le-muted); padding: 0 6px 0 2px; }
/* No gap where no words are: an empty label still reserved its padding, which
   left the greeting sitting oddly far from the mark. */
.le-status:not(.is-saying) { gap: 0; padding-right: 0; }
.le-dot { width: 7px; height: 7px; border-radius: 999px; background: #64748b; flex: none; box-shadow: 0 0 0 3px rgba(100,116,139,.18); transition: background .2s ease, box-shadow .2s ease; }
.le-toolbar.is-editing .le-dot { background: var(--le-on-dark); box-shadow: 0 0 0 3px rgba(255,255,255,.18); }
.le-btn {
  cursor: pointer; border: 0; border-radius: 999px; padding: 9px 18px;
  font-size: 13px; font-weight: 600; background: var(--le-accent); color: #fff;
  text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
  box-shadow: 0 6px 16px -8px rgba(11,18,32,.6); transition: transform .15s ease, box-shadow .15s ease, background .15s ease;
}
.le-btn:hover { background: #000; transform: translateY(-1px); }
.le-btn:active { transform: translateY(0); }
.le-btn-ghost {
  cursor: pointer; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.04);
  color: var(--le-field); border-radius: 999px; padding: 8px 14px; font-size: 13px; font-weight: 400;
  text-decoration: none; display: inline-flex; align-items: center; transition: background .15s ease, color .15s ease;
}
.le-btn-ghost:hover { background: rgba(255,255,255,.12); color: #fff; }
.le-toolbar .le-btn { background: #fff; color: #0b1220; box-shadow: none; }
.le-toolbar .le-btn:hover { background: #e9edf3; }
.le-locale {
  cursor: pointer; border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.04);
  color: var(--le-field); border-radius: 999px; padding: 8px 12px; font-size: 13px;
}

/* ---- drawer ---- */
/* A floating card rather than a panel welded to the edge.
   The handoff is specific about this and it is not decoration: an
   edge-attached drawer reads as part of the browser, and the thing it is
   attached to is somebody else's website. Held off every edge by 12px, the
   page underneath stays visibly theirs and the editor stays visibly ours. */
.le-drawer {
  position: fixed; top: 12px; right: 12px; bottom: 12px; z-index: 2147483000;
  width: min(380px, calc(100vw - 24px)); display: none; flex-direction: column;
  background: #fff; border: 1px solid var(--le-line);
  border-radius: 16px; box-shadow: 0 30px 80px -20px rgba(11,12,15,.3); overflow: hidden;
}
.le-drawer.is-open { display: flex; animation: le-slide .28s cubic-bezier(.2,.7,.2,1); }
/* Back where the owner was after the page is asked again (a product saved): already open, not sliding in. */
.le-drawer.is-open.le-still { animation: none !important; }
@keyframes le-slide { from { transform: translateX(16px); opacity: 0; } to { transform: none; opacity: 1; } }
/* Opened from a menu's trigger whose menu is on the right, so the menu stays reachable beside it. */
.le-drawer.is-left { right: auto; left: 12px; }
/* A grid that wants its columns side by side (the flash sale and stock grid). */
.le-drawer.is-grid { width: min(760px, calc(100vw - 24px)); }
.le-drawer.is-grid.is-products { width: min(1000px, calc(100vw - 24px)); }
.le-drawer-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 0 12px 0 24px; border-bottom: 1px solid var(--le-line); background: #fff;
}
.le-tabs { display: flex; align-items: center; gap: 18px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.le-tabs::-webkit-scrollbar { display: none; }
.le-tabs.is-clipped { -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent); }
.le-tab {
  flex: none; white-space: nowrap; cursor: pointer; border: 0; background: none; padding: 16px 0 14px;
  font-size: 13px; font-weight: 400; color: var(--le-muted);
  border-bottom: 2px solid transparent; transition: color .15s ease;
}
.le-tab:hover { color: #45484F; }
.le-tab.is-on { color: #0B0C0F; border-bottom-color: #0B0C0F; }
:host :is(input, textarea, select):focus { border-color: var(--le-accent); outline: 1px solid var(--le-accent); }
.le-tab-count {
  display: inline-block; margin-left: 5px; min-width: 16px; padding: 0 4px;
  border-radius: 999px; background: var(--le-line); color: #45484F;
  font-size: 12px; font-weight: 400; line-height: 16px; text-align: center;
}
.le-tab.is-on .le-tab-count { background: #0B0C0F; color: #fff; }
.le-seo-preview { display: grid; gap: 5px; padding: 14px; border: 1px solid var(--le-line); border-radius: 10px; color: #202124; font: 13px/1.45 Arial, sans-serif; }
.le-seo-preview-title { color: #1a0dab; font-size: 14px; font-weight: 400; }
.le-seo-preview-address { color: #188038; font-size: 12px; }
.le-seo-preview-description { color: #4d5156; }
.le-seo-actions { justify-content: flex-end; }
.le-seo-write-row { display: grid; gap: 6px; margin-bottom: 14px; }
.le-seo-write { justify-self: start; }
.le-seo-suggested { margin: 0 0 12px; padding: 10px 12px; border-radius: 10px; background: #EEF4FF; color: #1D3A8A; font-size: 13px; line-height: 1.45; }
.le-seo-answers { display: grid; gap: 10px; }
.le-seo-faqs { display: grid; gap: 10px; }
.le-seo-faq { display: grid; gap: 6px; padding: 10px; border: 1px solid var(--le-line); border-radius: 10px; }
.le-seo-faq .le-link-btn { justify-self: end; }
.le-seo-answer { display: grid; gap: 8px; padding: 14px; border: 1px solid var(--le-line); border-radius: 12px; background: #FAFAFB; font-size: 13px; line-height: 1.5; }
.le-seo-answer-summary { margin: 0; }
.le-seo-answer-faq { display: grid; gap: 2px; }
.le-seo-answer-source { color: #5F6368; font-size: 12px; }
/* ---- AI assist ---- */
.le-assist-group { display: flex; flex-direction: column; gap: 8px; }
.le-assist-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.le-assist-name { font-size: 12px; font-weight: 600; color: var(--le-body); }
.le-assist-row { display: flex; flex-wrap: wrap; gap: 8px; }
.le-assist-row .le-assist { flex: 1 1 120px; width: auto; padding: 8px 12px; min-height: 36px; font-size: 13px; }
.le-assist-balance { font-size: 12px; color: var(--le-muted); }
.le-assist {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  width: 100%; cursor: pointer; border: 0; border-radius: 10px;
  padding: 11px 14px; background: #F4F5F7; color: #0B0C0F;
  font-size: 14px; font-weight: 400; text-align: left;
  transition: background .15s ease, opacity .15s ease;
}
.le-assist:hover { background: var(--le-line); }
/* Ask AI about this part: the one AI in the panel, so it leads, with its sparkle as on the bar */
.le-assist-ask { justify-content: flex-start; gap: 8px; font-weight: 500; background: #0B0C0F; color: #fff; margin-bottom: 4px; }
.le-assist-ask:hover { background: #2A2C31; }
.le-assist:disabled { opacity: .5; cursor: default; background: #F4F5F7; }
/* The price, next to the thing it buys. Somebody about to spend a credit
   should not have to remember what it costs. */
.le-assist-cost { font-size: 12px; color: var(--le-muted); font-weight: 400; }
.le-assist-cost.is-short { color: #C0392B; }

/* ---- the Changes and History lists ---- */
.le-change { display: flex; flex-direction: column; gap: 4px; padding-bottom: 16px; border-bottom: 1px solid var(--le-line); }
.le-change:last-child { border-bottom: 0; padding-bottom: 0; }
.le-change-head { justify-content: space-between; align-items: baseline; }
.le-change-label { font-size: 13px; font-weight: 400; color: #0B0C0F; }
/* New page: a window of two steps. First the kinds of page the design has, as
   small pictures of the real pages; then a title, with the address following it. */
.le-modal.is-wide { max-width: 980px; height: min(760px, 90vh); max-height: min(760px, 90vh); }
/* A card's detail page, shown as itself: as wide and tall as the screen allows, the page edge to edge. */
.le-modal.is-full { max-width: min(1320px, 100%); height: calc(100vh - 40px); max-height: calc(100vh - 40px); }
.le-modal.is-full .le-modal-body { padding: 0; overflow: hidden; display: flex; flex-direction: column; }
.le-detail-frame { flex: 1; width: 100%; min-height: 0; border: 0; border-top: 1px solid var(--le-line); background: #fff; }
.le-detail-wait { padding: 22px 24px; }
/* The guide points at the page behind; while a card's page is open over it, it waits. */
:host(.le-detail-open) .le-walkthrough, :host(.le-detail-open) .le-walkthrough-pill, :host(.le-modal-open) .le-walkthrough-pill { display: none; }
.le-starts-top { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.le-starts-top .le-starts-search { flex: 1; min-width: 0; }
.le-starts { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
.le-start { display: flex; flex-direction: column; gap: 0; padding: 0; border: 1px solid var(--le-line); border-radius: 12px; background: #fff; overflow: hidden; text-align: left; cursor: pointer; font: inherit; color: var(--le-body); transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease; }
.le-start:hover { border-color: var(--le-ink); transform: translateY(-1px); }
.le-start:focus-visible { outline: none; border-color: var(--le-accent); box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-start-thumb { position: relative; height: 128px; overflow: hidden; background: var(--le-soft); border-bottom: 1px solid var(--le-line); }
.le-start-thumb.is-outline { display: flex; align-items: stretch; justify-content: center; padding: 14px 18px 0; background: linear-gradient(180deg, var(--le-soft), #fff); }
.le-outline { display: flex; flex-direction: column; gap: 5px; width: 100%; padding: 8px 9px; background: #fff; border: 1px solid var(--le-line); border-bottom: 0; border-radius: 8px 8px 0 0; box-shadow: 0 1px 2px rgba(17,19,24,.05); }
.le-outline-bar { height: 6px; width: 38%; border-radius: 3px; background: var(--le-field); margin-bottom: 2px; }
.le-outline-block { display: flex; align-items: center; min-height: 18px; padding: 0 8px; border-radius: 5px; background: var(--le-soft); color: var(--le-muted); font-size: 12px; font-weight: 600; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.le-outline-block.is-first { min-height: 36px; background: var(--le-accent-soft); color: var(--le-ink); }
.le-outline-more { color: var(--le-muted); font-size: 12px; padding-left: 2px; }
.le-start-own { display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end; gap: 3px; min-height: 188px; padding: 13px; border: 1.5px dashed var(--le-field); border-radius: 12px; background: transparent; text-align: left; cursor: pointer; font: inherit; color: var(--le-body); transition: border-color .15s ease, background .15s ease; }
.le-start-own:hover { border-color: var(--le-ink); background: var(--le-soft); }
.le-start-own:focus-visible { outline: none; border-color: var(--le-accent); box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-start-own-plus { display: grid; place-items: center; width: 34px; height: 34px; margin-bottom: auto; border-radius: 50%; background: var(--le-soft); color: var(--le-ink); font-size: 17px; line-height: 1; }
.le-starts-none { grid-column: 1 / -1; }
.le-modal.is-pages { max-width: 720px; }
.le-review-short { display: none; }
.le-toolbar.is-folded .le-review-long { display: none; }
.le-toolbar.is-folded .le-review-short { display: inline; }
/* Pages (pages-list.js): one row a page, in menu order; its buttons wrap under its name on a phone. */
.le-pages-top { display: flex; justify-content: flex-start; margin-bottom: 6px; }
.le-pages-said { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; min-height: 22px; margin-bottom: 8px; }
.le-pages-said .le-hint { margin: 0; }
.le-pages-group + .le-pages-group, .le-pages-needed { margin-top: 18px; }
.le-pages-group > .le-section-heading { margin: 0 0 6px; font-size: 12px; }
.le-page-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.le-page-row { display: grid; gap: 8px; padding: 10px 12px; border: 1px solid var(--le-line); border-radius: 12px; background: #fff; }
.le-page-row.is-here { border-color: var(--le-ink); }
.le-page-row.is-dragging { opacity: .5; }
.le-page-row[draggable="true"] { cursor: grab; }
.le-page-line { display: flex; align-items: center; gap: 10px; min-width: 0; }
.le-page-handle { flex: none; color: var(--le-muted); font-size: 17px; line-height: 1; }
.le-page-name { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: 1; min-width: 0; }
.le-page-title { color: var(--le-ink); font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.le-page-badge { padding: 2px 8px; border-radius: 999px; background: var(--le-soft); color: var(--le-ink); font-size: 12px; font-weight: 600; }
.le-page-badge.is-quiet { color: #5B5F68; }
.le-page-rename { flex: 1 1 180px; min-width: 0; }
.le-page-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
.le-page-actions .le-switch { margin-left: 4px; font-size: 13px; }
.le-page-why { flex-basis: 100%; margin: 0; font-size: 12px; }
.le-pages-needed > summary { cursor: pointer; padding: 8px 0; color: var(--le-ink); font-size: 13px; font-weight: 600; }
.le-pages-needed > .le-hint { margin: 0 0 8px; }
@media (max-width: 760px) {
  .le-page-row .le-chip-btn, .le-pages-add, .le-pages-needed > summary, .le-pages-reload { min-height: 44px; min-width: 44px; }
  .le-page-actions .le-switch { min-height: 44px; }
}
.le-modal.is-fit { height: auto; }
.le-name-look .le-start-thumb.is-outline { padding: 28px 40px 0; }
.le-name-look .le-outline { gap: 8px; padding: 14px; }
.le-name-look .le-outline-block { min-height: 34px; font-size: 12px; }
.le-name-look .le-outline-block.is-first { min-height: 84px; }
.le-start-frame { position: absolute; top: 0; left: 0; width: 1280px; height: 800px; border: 0; transform: scale(.17); transform-origin: 0 0; pointer-events: none; background: #fff; }
.le-start-text { display: flex; flex-direction: column; gap: 3px; padding: 11px 13px 13px; }
.le-start-name { color: var(--le-ink); font-size: 14px; font-weight: 600; }
.le-start-meta { color: var(--le-muted); font-size: 12px; line-height: 1.4; }
.le-link-btn { flex: none; padding: 6px 2px; border: 0; background: none; color: var(--le-ink); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.le-link-btn:hover { text-decoration: underline; }
.le-starts-own .le-library-list { max-height: 52vh; }
.le-name-page { display: flex; flex-direction: column; gap: 14px; max-width: 520px; }
.le-name-title { font-size: 17px; }
.le-name-address { display: flex; align-items: center; gap: 10px; margin-top: -6px; font-size: 13px; color: var(--le-muted); }
.le-switch { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; font-size: 14px; color: var(--le-ink); }
.le-switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.le-switch-track { position: relative; flex: none; width: 36px; height: 20px; border-radius: 20px; background: var(--le-field); transition: background .15s ease; }
.le-switch-track::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.2); transition: transform .15s ease; }
.le-switch input:checked + .le-switch-track { background: var(--le-ink); }
.le-switch input:checked + .le-switch-track::after { transform: translateX(16px); }
.le-switch input:focus-visible + .le-switch-track { box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; text-transform: none; letter-spacing: normal; }
.le-chip { display: inline-flex; align-items: center; gap: 4px; padding: 5px 6px 5px 11px; border-radius: 999px; background: var(--le-soft); color: var(--le-ink); font-size: 13px; font-weight: 400; }
.le-chip:not(:has(button)) { padding-right: 11px; }
.le-chip-x { width: 22px; height: 22px; border: 0; border-radius: 50%; background: none; color: var(--le-muted); font-size: 14px; line-height: 1; cursor: pointer; }
.le-chip-x:hover { background: rgba(225,29,72,.1); color: var(--le-danger); }
.le-name-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; align-items: start; }
.le-name-look .le-start-thumb { height: 300px; border: 1px solid var(--le-line); border-radius: 12px; }
.le-name-look .le-start-frame { transform: scale(.34); height: 900px; }
.le-name-look .le-hint { margin-top: 10px; }
.le-starts-own { height: 100%; }
.le-browser { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 20px; height: 100%; min-height: 0; }
/*
 * Two columns, each in its own place (owner, 7 Nov 2026: "the right side should be static since the left side is
 * long"): only the list scrolls, and the picture and its button stay where they are. The window's body is a column
 * the browser fills by flex, not by a percentage height, which Safari leaves as "as tall as its content" inside a
 * flex item, so the whole window scrolled and the picture went up with the list. The picture also sticks to the top,
 * in case anything still makes the body scroll.
 */
@media (min-width: 761px) {
  .le-modal-body:has(> .le-browser) { display: flex; flex-direction: column; overflow: hidden; }
  .le-modal-body > .le-browser { flex: 1 1 auto; height: auto; min-height: 0; grid-template-rows: minmax(0, 1fr); }
  .le-browser-list, .le-browser-stage { min-height: 0; max-height: 100%; }
  .le-browser-list .le-library-list { overflow-y: auto; overscroll-behavior: contain; }
  .le-browser-stage { position: sticky; top: 0; align-self: start; height: 100%; }
}
.le-browser-list { display: flex; flex-direction: column; gap: 10px; min-height: 0; }
.le-browser-list .le-library-list { flex: 1; max-height: none; }
.le-library-item.is-looking { background: var(--le-soft); border-color: var(--le-line); }
/* The row whose picture is shown is marked as chosen (an even outline, as the editor's other choices); a row pointed at is only lit. */
.le-browser .le-library-item.is-looking { background: var(--le-soft); border-color: var(--le-ink); }
.le-browser .le-library-item:hover:not(.is-looking) { background: var(--le-soft); }
.le-browser-stage { display: flex; flex-direction: column; gap: 12px; min-height: 0; }
.le-browser-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.le-browser-name { color: var(--le-ink); font-size: 14px; font-weight: 600; }
.le-browser-from { color: var(--le-muted); font-size: 12px; margin-top: 2px; }
.le-browser-sizes { display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: var(--le-soft); }
.le-browser-sizes .le-subtab { flex: none; padding: 5px 12px; }
.le-browser-view { flex: 1; min-height: 0; overflow: auto; padding: 14px; border-radius: 12px; background: var(--le-soft); }
.le-browser-shot { position: relative; margin: 0 auto; overflow: hidden; border-radius: 8px; background: #fff; box-shadow: 0 1px 3px rgba(11,12,15,.12); }
.le-embed-player { position: relative; width: 100%; aspect-ratio: 16 / 9; margin: 12px 0; border-radius: 8px; overflow: hidden; background: #0b0c0f; }
.le-embed-player iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.le-browser-shot.is-phone { border: 6px solid var(--le-ink); border-radius: 22px; }
.le-browser-frame { position: absolute; top: 0; left: 0; height: 600px; border: 0; transform-origin: 0 0; pointer-events: none; background: #fff; }
/* Under the picture: where it goes, then the button that adds it. */
.le-browser-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 10px 14px; }
.le-modal.is-roomy { max-width: 1240px; height: min(840px, 92vh); max-height: min(840px, 92vh); }
/* The add window's gallery (pages.js renderSectionBrowser): kinds down the side, every section as a picture of itself */
.le-gallery { display: none; }
.le-fields > .le-add-gallery { display: inline-flex; align-items: center; justify-content: center; gap: 8px; margin-top: 16px; min-height: 44px; font-weight: 600; }
.le-browser.is-gallery { grid-template-columns: 200px minmax(0, 1fr); gap: 0; margin: -4px -24px -24px; height: calc(100% + 28px); }
.le-browser.is-gallery > .le-browser-list, .le-browser.is-gallery > .le-browser-stage { display: none; }
.le-browser.is-gallery > .le-gallery { display: contents; }
.le-gallery-side { display: flex; flex-direction: column; gap: 2px; padding: 16px 12px; border-right: 1px solid var(--le-line); overflow: auto; }
.le-gallery-kind { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 36px; padding: 0 10px; border: 0; border-radius: 8px; background: none; font: inherit; font-size: 14px; color: var(--le-muted); text-align: left; cursor: pointer; }
.le-gallery-kind:hover { background: var(--le-soft); color: var(--le-ink); }
.le-gallery-kind.is-on { background: var(--le-soft); color: var(--le-ink); font-weight: 600; }
.le-gallery-count { font-size: 12px; font-weight: 500; color: var(--le-muted); }
.le-gallery-main { min-width: 0; min-height: 0; overflow: auto; padding: 16px 24px 24px; }
.le-gallery-main > .le-browser-note { margin: 12px 0 0; }
.le-gallery-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; }
.le-gallery-where { margin: 0; font-size: 13px; color: var(--le-muted); }
.le-gallery-where[hidden] { display: none; }
.le-gallery-search { flex: 0 1 320px; min-height: 38px; margin-left: auto; }
.le-gallery-title { margin: 18px 0 12px; font-size: 15px; font-weight: 650; color: var(--le-ink); }
.le-gallery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px 18px; }
.le-gallery-card { position: relative; display: flex; flex-direction: column; min-width: 0; }
.le-gallery-pick { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; border-radius: 10px; }
.le-gallery-picture { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-radius: 10px; border: 1px solid var(--le-line); background: #fbfaf8; }
.le-gallery-frame { position: absolute; top: 0; left: 0; width: 1280px; height: 800px; border: 0; transform-origin: 0 0; pointer-events: none; background: transparent; }
.le-gallery-none { position: absolute; inset: 0; display: grid; place-items: center; padding: 12px; font-size: 13px; font-weight: 600; color: var(--le-muted); text-align: center; }
.le-gallery-acts { position: absolute; left: 0; right: 0; top: 0; aspect-ratio: 16 / 10; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 12px; border-radius: 10px; background: rgba(17, 17, 17, .4); opacity: 0; pointer-events: none; transition: opacity .15s; }
.le-gallery-card:hover .le-gallery-acts, .le-gallery-card:focus-within .le-gallery-acts { opacity: 1; pointer-events: auto; }
.le-gallery-card:hover .le-gallery-picture, .le-gallery-card:focus-within .le-gallery-picture { outline: 2px solid var(--le-ink); outline-offset: 2px; }
.le-gallery-acts .le-btn-publish, .le-gallery-acts .le-btn-outline { max-width: 100%; min-height: 36px; padding: 0 14px; border-radius: 999px; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.le-gallery-acts .le-btn-outline { background: #fff; }
.le-gallery-name { margin-top: 8px; font-size: 13.5px; font-weight: 600; color: var(--le-ink); line-height: 1.35; }
.le-gallery-from { font-size: 12px; color: var(--le-muted); }
.le-gallery-back { align-self: flex-start; margin: 0 0 6px; padding: 0; border: 0; background: none; font: inherit; font-size: 13px; font-weight: 600; color: var(--le-ink); cursor: pointer; }
.le-gallery-back[hidden] { display: none; }
@media (hover: none) { .le-gallery-acts { position: static; aspect-ratio: auto; flex-direction: row; justify-content: flex-start; padding: 8px 0 0; background: none; opacity: 1; pointer-events: auto; } .le-gallery-acts .le-gallery-large { display: none; } }
@media (max-width: 760px) {
  .le-browser.is-gallery { display: flex; flex-direction: column; margin: -4px -16px -16px; height: calc(100% + 20px); }
  .le-gallery-side { flex-direction: row; flex: none; gap: 8px; padding: 10px 16px; border-right: 0; border-bottom: 1px solid var(--le-line); overflow-x: auto; }
  .le-gallery-kind { flex: none; min-height: 34px; padding: 0 12px; border: 1px solid var(--le-line); border-radius: 999px; white-space: nowrap; }
  .le-gallery-kind.is-on { background: var(--le-ink); border-color: var(--le-ink); color: #fff; }
  .le-gallery-kind.is-on .le-gallery-count { color: rgba(255,255,255,.7); }
  .le-gallery-main { flex: 1; padding: 12px 16px 16px; }
  .le-gallery-search { flex-basis: 100%; }
  .le-gallery-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
}
/* The data grid: a chart's figures or a table's cells, as a small spreadsheet (data-panel.js renderDataGrid). */
.le-figures-wrap { display: flex; flex-direction: column; gap: 10px; margin: 4px 0 14px; }
.le-figures-scroll { overflow-x: auto; border: 1px solid var(--le-line); border-radius: 10px; background: #fff; }
.le-figures { border-collapse: collapse; width: 100%; font-size: 14px; }
.le-figures th, .le-figures td { border-bottom: 1px solid var(--le-line); padding: 0; vertical-align: middle; }
.le-figures thead th { background: var(--le-soft); position: relative; }
.le-figures thead th:not(.le-figures-corner) { min-width: 104px; }
.le-figures thead .le-figures-cell { font-weight: 600; padding-right: 26px; text-overflow: ellipsis; }
.le-figures tbody tr:last-child th, .le-figures tbody tr:last-child td { border-bottom: 0; }
.le-figures-corner { width: 28px; min-width: 28px; }
.le-figures-n { width: 28px; color: var(--le-muted); font-size: 12px; font-weight: 400; text-align: center; background: var(--le-tint); }
:host .le-figures-cell { width: 100%; min-width: 96px; box-sizing: border-box; border: 0; border-left: 1px solid var(--le-line); border-radius: 0; padding: 9px 10px; font: inherit; background: transparent; color: #0b0c0f; outline: none; }
:host .le-figures-cell:focus { background: #f2f6ff; box-shadow: inset 0 0 0 2px var(--le-ink); border-color: var(--le-line); outline: none; }
.le-figures-cell[inputmode="decimal"] { text-align: right; font-variant-numeric: tabular-nums; }
.le-figures-x { border: 0; background: transparent; color: var(--le-muted); cursor: pointer; width: 28px; height: 32px; font-size: 13px; border-radius: 6px; }
.le-figures-x:hover, .le-figures-x:focus-visible { color: #b42318; background: #fdecea; outline: none; }
.le-figures thead .le-figures-x { position: absolute; top: 50%; right: 2px; transform: translateY(-50%); width: 22px; height: 22px; font-size: 12px; }
.le-figures-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.le-figures-count { color: var(--le-muted); font-size: 12px; margin-left: auto; }
.le-figures-foot { display: flex; gap: 8px; align-items: center; }
.le-figures-foot .le-btn-primary { background: var(--le-accent); color: #fff; border-color: var(--le-accent); }
.le-figures-foot .le-btn-primary:disabled { opacity: .45; cursor: default; }
:host .le-item-word { min-height: 0; resize: vertical; field-sizing: content; max-height: 220px; }
.le-item-word[rows="1"] { min-height: 44px; }
.le-item-photo { display: flex; align-items: center; gap: 12px; margin: 6px 0; }
.le-item-photo img { width: 72px; height: 48px; object-fit: cover; border-radius: 6px; border: 1px solid var(--le-line); }
.le-item-words-more { margin: -4px 0 8px; }
.le-fold { margin: 14px 0 4px; border-top: 1px solid var(--le-line); padding-top: 10px; }
.le-fold > summary { cursor: pointer; font-size: 13px; font-weight: 600; color: var(--le-muted); padding: 6px 0; list-style: none; }
.le-fold > summary::-webkit-details-marker { display: none; }
.le-fold > summary::before { content: '▸'; display: inline-block; width: 1em; transition: transform .15s; }
.le-fold[open] > summary::before { transform: rotate(90deg); }
.le-figures-more { margin: 8px 0 12px; }
/* The flash sale and stock grid (sale.js): the table grid with a tick, words that are read, and counts. */
.le-figures-head { display: block; padding: 9px 10px; font-weight: 600; font-size: 13px; color: var(--le-body); white-space: nowrap; }
.le-figures-read { display: block; padding: 9px 10px; color: var(--le-body); white-space: nowrap; }
.le-figures td.le-col-read .le-figures-read { max-width: 220px; overflow: hidden; text-overflow: ellipsis; }
.le-figures th.le-col-tick, .le-figures td.le-col-tick { width: 64px; min-width: 64px; text-align: center; }
.le-figures thead th.le-col-tick { min-width: 64px; }
.le-figures thead th.le-col-read { min-width: 0; }
.le-figures td.le-col-tick { padding: 0 10px; }
/* The tick and the product's name stay in view while the grid scrolls sideways (a phone). */
.le-figures .le-col-tick { position: sticky; left: 0; z-index: 1; background: #fff; }
.le-figures thead .le-col-tick { background: var(--le-soft); }
.le-figures tr > .le-col-read:nth-child(2) { position: sticky; left: 64px; z-index: 1; background: #fff; }
.le-figures thead tr > .le-col-read:nth-child(2) { background: var(--le-soft); }
.le-figures tr.is-picked > .le-col-tick, .le-figures tr.is-picked > .le-col-read:nth-child(2) { background: #f2f6ff; }
.le-figures-tick { width: 18px; height: 18px; accent-color: var(--le-accent); cursor: pointer; }
.le-figures-tick-hit { display: flex; align-items: center; justify-content: center; min-height: 44px; cursor: pointer; }
.le-figures tr.is-picked td, .le-figures tr.is-picked th { background: #f2f6ff; }
.le-figures td.is-sold-out { position: relative; }
.le-figures td.is-sold-out::after { content: 'Sold out'; position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 12px; font-weight: 600; color: #b42318; background: #fdecea; padding: 2px 6px; border-radius: 4px; pointer-events: none; }
.le-figures td.is-sold-out .le-figures-cell { text-align: left; }
.le-sale-days { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.le-sale-all { gap: 8px; }
.le-sale-all .le-label { font-size: 13px; font-weight: 600; color: var(--le-body); }
.le-sale-all .le-sale-all-box { width: 88px; flex: none; }
/* Every column in view at a laptop's width: fixed columns, the product's name wrapping rather than cut. */
.le-sale-grid .le-figures { table-layout: fixed; }
.le-sale-grid .le-figures thead th, .le-sale-grid .le-figures thead th.le-col-tick, .le-sale-grid .le-figures thead th:not(.le-figures-corner) { min-width: 0; }
.le-sale-grid .le-figures-cell { min-width: 0; }
.le-sale-grid .le-figures tr > :nth-child(1) { width: 56px; min-width: 56px; }
.le-sale-grid .le-figures tr > :nth-child(3) { width: 96px; }
.le-sale-grid .le-figures tr > :nth-child(4) { width: 108px; }
.le-sale-grid .le-figures tr > :nth-child(5) { width: 64px; }
.le-sale-grid .le-figures tr > :nth-child(6) { width: 148px; }
.le-sale-grid .le-figures-head { white-space: normal; padding: 9px 8px; }
.le-sale-grid td.le-col-read .le-figures-read { white-space: normal; max-width: none; overflow: visible; padding: 9px 8px; line-height: 1.35; }
.le-sale-grid .le-figures tr > .le-col-read:nth-child(2) { left: 56px; }
.le-sale-grid .le-figures-cell { padding: 9px 8px; }
/* a price that is read and the boxes beside it: one height, so their words share a line */
.le-sale-grid td:nth-child(n+3) .le-figures-read { display: flex; align-items: center; min-height: 40px; padding: 0 8px; box-sizing: border-box; }
.le-sale-grid td:nth-child(n+3) .le-figures-cell { height: 40px; padding: 0 8px; box-sizing: border-box; }
.le-sale-reading { margin: 0; }
.le-figures-th { display: none; }
/* Lines only where spacing does not already do it (owner, 8 Nov 2026: "there are some unneeded lines"): light row
   separators, no line between cells, none under the panel's title while the grid is open. */
:host .le-sale-grid .le-figures-cell { border-left: 0; }
.le-drawer.is-grid .le-subject { border-bottom: 0; padding-bottom: 6px; }
/* a box being typed in is kept clear of the Save bar stuck to the foot */
.le-sale-grid input { scroll-margin: 12px 0 84px; }
.le-sale-ask { display: grid; gap: 8px; margin: -6px 0 0; }
.le-sale-ask p { margin: 0; }
/* A product's sizes: their stock in a few words, opened under the product to type each count. */
.le-sale-sizes-toggle { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-height: 44px; border: 0; background: transparent; padding: 6px 8px; font: inherit; font-size: 13px; color: var(--le-ink); text-align: left; cursor: pointer; }
.le-sale-sizes-toggle:hover { background: #f2f6ff; }
.le-sale-sizes-arrow { flex: none; font-size: 12px; }
.le-figures tr.le-sale-sizes > td { padding: 6px 10px 12px 64px; background: var(--le-tint); }
.le-sale-sizes-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 6px 16px; }
.le-sale-size { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; color: var(--le-body); }
.le-sale-size-name { min-width: 0; }
.le-sale-size .le-sale-size-box { width: 68px; flex: none; min-height: 36px; padding: 6px 8px; text-align: right; }
.le-sale-size.is-sold-out .le-sale-size-name::after { content: ' · Sold out'; color: #b42318; font-weight: 600; }
.le-sale-grid td.le-col-read:nth-child(3) .le-figures-read { color: var(--le-body); }
/* A phone: each product reads as a small card (the same rows, stacked): its tick and name, then its price, sale price and
   % off side by side, each named, then its stock; its sizes, opened, inside the same card. One spacing throughout: 10px
   between cards, 12px inside them, 8px between columns, 10px between lines, 4px between a name and its value. */
@media (max-width: 600px) {
  .le-sale-grid .le-figures-scroll { overflow: visible; border: 0; background: transparent; border-radius: 0; }
  .le-sale-grid .le-figures, .le-sale-grid .le-figures tbody { display: block; table-layout: auto; width: 100%; }
  .le-sale-grid .le-figures thead { display: none; }
  .le-sale-grid .le-figures tbody > tr:not(.le-sale-sizes) {
    display: grid; grid-template-columns: 28px repeat(3, minmax(0, 1fr)); gap: 10px 8px; align-items: start;
    border: 1px solid var(--le-line); border-radius: 12px; margin: 0 0 10px; padding: 12px; background: #fff; box-sizing: border-box;
  }
  .le-sale-grid .le-figures tbody > tr > td { display: block; width: auto !important; min-width: 0 !important; padding: 0 !important; border: 0 !important; position: static !important; box-shadow: none !important; background: transparent !important; }
  .le-sale-grid .le-figures tr > td:nth-child(1) { grid-column: 1; grid-row: 1; align-self: center; text-align: left; }
  .le-sale-grid .le-figures tr > td:nth-child(1) .le-figures-tick-hit { min-height: 28px; justify-content: flex-start; }
  .le-sale-grid .le-figures tr > td:nth-child(2) { grid-column: 2 / -1; grid-row: 1; align-self: center; }
  .le-sale-grid .le-figures tr > td:nth-child(2) .le-figures-read { font-weight: 600; color: #0b0c0f; padding: 0; line-height: 1.35; }
  .le-sale-grid .le-figures tr > td:nth-child(3) { grid-column: 2; grid-row: 2; }
  .le-sale-grid .le-figures tr > td:nth-child(4) { grid-column: 3; grid-row: 2; }
  .le-sale-grid .le-figures tr > td:nth-child(5) { grid-column: 4; grid-row: 2; }
  .le-sale-grid .le-figures tr > td:nth-child(6) { grid-column: 2 / -1; grid-row: 3; }
  .le-sale-grid .le-figures tr > td:nth-child(-n+2) .le-figures-th { display: none; }
  .le-sale-grid .le-figures tr > td:nth-child(n+3) .le-figures-th { display: block; font-size: 12px; line-height: 16px; height: 16px; font-weight: 600; color: var(--le-muted); margin: 0 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .le-sale-grid .le-figures tr > td.is-blank:nth-child(n+4) { display: none; }
  /* a value that is read sits on the same line as the boxes beside it */
  .le-sale-grid .le-figures tr > td:nth-child(n+3) .le-figures-read { display: flex; align-items: center; min-height: 40px; padding: 0; border: 1px solid transparent; box-sizing: border-box; line-height: 1.2; }
  .le-sale-grid .le-figures tr > td:nth-child(n+3) .le-figures-cell { display: block; width: 100%; box-sizing: border-box; border: 1px solid var(--le-field); border-radius: 8px; padding: 0 8px; height: 40px; min-height: 40px; background: #fff; }
  .le-sale-grid .le-figures tr > td:nth-child(6) .le-figures-cell { max-width: 120px; }
  .le-sale-grid .le-sale-sizes-toggle { min-height: 40px; height: 40px; border: 1px solid var(--le-field); border-radius: 8px; padding: 0 10px; box-sizing: border-box; }
  .le-sale-grid .le-figures tr.is-picked { background: #f2f6ff; }
  /* a product with its sizes open: its card goes on round them */
  .le-sale-grid .le-figures tbody > tr.has-under { margin-bottom: 0; border-bottom-color: transparent; border-radius: 12px 12px 0 0; padding-bottom: 6px; }
  .le-figures tr.le-sale-sizes { display: block; margin: 0 0 10px; padding: 0 12px 12px 48px; border: 1px solid var(--le-line); border-top-color: transparent; border-radius: 0 0 12px 12px; background: #fff; box-sizing: border-box; }
  .le-sale-grid .le-figures tr.is-picked + tr.le-sale-sizes { background: #f2f6ff; }
  .le-figures tr.le-sale-sizes > td { display: block; padding: 0 !important; border: 0 !important; background: transparent !important; }
  .le-sale-sizes-list { grid-template-columns: 1fr; gap: 8px; }
  .le-sale-size { min-width: 0; }
  .le-sale-size-name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .le-sale-size .le-sale-size-box { width: 88px; height: 40px; min-height: 40px; box-sizing: border-box; }
  .le-sale-grid .le-figures-foot { bottom: -20px; }
}
}
/* Save stays in reach at the foot of the drawer however many products there are, as in a shop's bulk editor. */
.le-sale-grid .le-figures-foot { position: sticky; bottom: -22px; z-index: 2; background: #fff; padding: 12px 0; margin-bottom: -12px; }
/* A product not ticked: its sale price is kept, greyed, and not used until it is ticked again. */
.le-figures tr:has(.le-figures-tick:not(:checked)) td.le-col-text .le-figures-cell { color: var(--le-muted); }
/* The Products grid (products.js): Photo, Name, Price, SKU, Collections, Featured, Stock; a size's row under its product. */
.le-products-tools { gap: 8px; flex-wrap: wrap; }
.le-products-columns { display: grid; gap: 6px; margin: 0; padding: 10px 12px; border: 1px solid var(--le-line); border-radius: 10px; }
.le-products-columns .le-check { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; font-size: 13px; color: var(--le-body); }
.le-products-columns .le-check.is-off { color: var(--le-muted); }
.le-collection-delete { display: grid; gap: 8px; margin-top: 4px; }
.le-collection-delete-choice { display: flex; align-items: flex-start; gap: 8px; font-size: 14px; color: var(--le-body); line-height: 1.4; cursor: pointer; }
.le-collection-delete-choice input { margin-top: 3px; }
.le-shop-category .le-category-name { flex: 1 1 auto; min-width: 0; }
.le-products-columns .le-check .le-hint { flex-basis: 100%; margin: 0 0 0 24px; }
.le-products-collection-manager { margin: 0 0 12px; }
.le-products-collections-scroll { max-height: 280px; min-height: 0; }
.le-products-collections-table { width: 100%; table-layout: fixed; }
.le-products-collections-table th:first-child, .le-products-collections-table td:first-child { width: 28%; }
.le-products-collections-table th:last-child, .le-products-collections-table td:last-child { width: 156px; }
.le-products-collection-address { overflow-wrap: anywhere; color: var(--le-muted); font-size: 12px; }
.le-products-collection-edit { width: 100%; min-width: 0; box-sizing: border-box; }
.le-products-collections-table .le-table-actions { text-align: right; }
.le-products-collections-table .le-table-actions button { margin-left: 6px; }
/* a spreadsheet's width: the product's name whole, the grid scrolling sideways in its own box where the drawer is narrower */
.le-products-grid .le-figures { table-layout: fixed; min-width: 920px; }
.le-products-grid .le-figures thead th { min-width: 0; }
.le-products-grid .le-figures .le-col-tick { position: static; }
.le-products-grid .le-figures tr > .le-col-read:nth-child(2) { position: static; }
.le-products-grid .le-figures tr > :nth-child(1) { width: 60px; }
.le-products-grid .le-figures tr > :nth-child(2) { width: auto; min-width: 180px; }
.le-products-grid .le-figures tr > :nth-child(3) { width: 104px; }
.le-products-grid .le-figures tr > :nth-child(4) { width: 132px; }
.le-products-grid .le-figures tr > :nth-child(5) { width: 160px; }
.le-products-grid .le-figures tr > :nth-child(6) { width: 76px; }
.le-products-grid .le-figures tr > :nth-child(7) { width: 80px; }
.le-products-grid .le-figures tr > :nth-child(8) { width: 128px; }
.le-products-grid .le-figures-cell { min-width: 0; padding: 9px 8px; }
.le-products-grid .le-figures-head { white-space: normal; padding: 9px 8px; }
/* never greyed as an unticked sale's row is: Featured is not the sale's tick */
.le-products-grid .le-figures tr td.le-col-text input.le-figures-cell:not(:disabled) { color: var(--le-ink); }
.le-products-grid td.le-col-read .le-figures-read { white-space: normal; max-width: none; padding: 9px 8px; line-height: 1.35; }
.le-products-grid tr.is-size > td:nth-child(2) .le-figures-read { padding-left: 22px; color: var(--le-body); font-size: 13px; }
.le-products-grid tr.is-size > td { background: var(--le-tint); }
.le-product-photo { display: block; padding: 6px; }
.le-product-option-action { min-height: 36px; white-space: nowrap; }
.le-chip-btn.le-product-option-remove { color: var(--le-danger); border-color: rgba(225,29,72,.35); background: rgba(225,29,72,.05); }
.le-chip-btn.le-product-option-remove:hover { color: var(--le-danger); border-color: var(--le-danger); background: rgba(225,29,72,.12); }
.le-product-photo img { display: block; width: 44px; height: 44px; object-fit: cover; border-radius: 6px; }
.le-product-collections-toggle { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 100%; min-height: 44px; border: 0; background: transparent; padding: 6px 8px; font: inherit; font-size: 13px; color: var(--le-ink); text-align: left; cursor: pointer; }
.le-product-collections-toggle:hover { background: #f2f6ff; }
.le-product-collections-said { min-width: 0; overflow-wrap: anywhere; }
.le-product-collections-list { display: grid; gap: 6px; padding: 4px 8px 10px; }
.le-product-collections-list .le-check { font-size: 13px; color: var(--le-body); }
/* One product's form (product-form.js, shops step 3) */
.le-product-back { margin: 0 0 8px; }
.le-product-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; }
.le-product-form .le-product-part { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
.le-product-form .le-product-part > .le-hint { margin: 0; }
.le-product-form .le-product-media-tabs { position: static; margin: 0 0 10px; box-shadow: none; gap: 18px; }
.le-product-form .le-product-media-tabs .le-shop-chip { min-height: 40px; }
.le-product-form .le-product-video video { display: block; width: 100%; max-height: 260px; border-radius: 10px; background: #000; margin-bottom: 8px; }
.le-product-form .le-product-video .le-product-photo-tools { position: static; display: flex; gap: 6px; margin-bottom: 8px; }
.le-product-form .le-product-photos { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.le-product-form .le-product-photo { position: relative; display: grid; gap: 6px; padding: 0; }
.le-product-form .le-product-photo img { width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; border-radius: 10px; border: 1px solid var(--le-line); background: var(--le-soft); }
.le-product-captions { display: grid; gap: 8px; margin-top: 12px; }
.le-product-captions h4 { margin: 0; }
.le-product-caption-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.le-product-caption { display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 10px; align-items: center; }
.le-product-caption img { width: 44px; height: 44px; object-fit: cover; border-radius: 8px; border: 1px solid var(--le-line); }
.le-product-caption .le-input { width: 100%; box-sizing: border-box; }
.le-product-photo-first { position: absolute; top: 6px; left: 6px; padding: 2px 8px; border-radius: 999px; background: var(--le-ink); color: #fff; font-size: 11px; font-weight: 600; }
.le-product-photo-tools { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; align-items: stretch; }
.le-product-photo-tools .le-product-photo-replace { grid-column: 1 / -1; order: 1; }
.le-product-photo-tools .le-chip-btn { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; height: 36px; min-height: 36px; min-width: 0; margin: 0; padding: 0; line-height: 1; border-radius: 10px; }
.le-product-photo-tools .le-product-photo-tool svg { display: block; width: 16px; height: 16px; flex: none; }
.le-product-photo-remove { color: var(--le-danger); }
.le-product-photo-tools .le-product-photo-remove:not(:disabled) { border-color: rgba(225,29,72,.35); }
.le-product-no-photo, .le-product-uploading { grid-column: 1 / -1; margin: 0; }
.le-product-form .le-product-photo-clean { box-sizing: border-box; width: 100%; min-height: 36px; margin: 0; padding: 4px 6px; border-radius: 10px; font-size: 12px; line-height: 1.2; white-space: normal; }
.le-product-clean-note { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
.le-product-clean-note .le-hint { margin: 0; }
.le-product-options-list { display: grid; gap: 12px; }
.le-product-form .le-product-option { display: grid; gap: 8px; margin: 0; padding: 12px; border: 1px solid var(--le-line); border-radius: 12px; min-width: 0; }
.le-product-values { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.le-product-value { display: inline-flex; align-items: center; gap: 2px; padding: 0 2px 0 12px; min-height: 36px; border-radius: 999px; background: var(--le-soft); border: 1px solid var(--le-line); font-size: 13px; color: var(--le-ink); }
.le-chip-x { border: 0; background: transparent; min-width: 32px; min-height: 32px; border-radius: 999px; font-size: 16px; line-height: 1; color: var(--le-muted); cursor: pointer; }
.le-chip-x:hover { background: rgba(225,29,72,.1); color: var(--le-danger); }
.le-product-form .le-product-sizes { display: grid; gap: 8px; margin-bottom: 10px; }
.le-product-form .le-product-size { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: 8px; align-items: center; }
.le-product-form .le-product-size .le-input { width: 100%; min-width: 0; box-sizing: border-box; }
.le-product-form .le-card-list .le-product-size { grid-template-columns: minmax(0, 1fr) auto; }
.le-product-form .le-product-part-row { grid-template-columns: minmax(0, 1fr) 4.5rem auto; }
.le-product-form .le-card-setting-boxes { display: grid; gap: 4px; }
.le-product-looks { display: grid; gap: 8px; margin-top: 4px; }
.le-product-looks > .le-label, .le-product-looks > .le-hint { margin: 0; }
.le-product-look { display: grid; grid-template-columns: minmax(4rem, auto) auto minmax(0, 1fr); gap: 8px; align-items: center; }
.le-product-look-name { font-size: 13px; font-weight: 600; color: var(--le-ink); overflow-wrap: anywhere; }
.le-product-look input[type="color"] { width: 36px; height: 36px; padding: 2px; border: 1px solid var(--le-line); border-radius: 8px; background: transparent; cursor: pointer; }
.le-product-look-photos { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.le-product-look-photos label { position: relative; display: block; cursor: pointer; }
.le-product-look-photos img { display: block; width: 44px; height: 44px; object-fit: cover; border-radius: 8px; border: 2px solid var(--le-line); }
.le-product-look-photos input { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; margin: 0; }
.le-product-look-photos input:checked + img { border-color: var(--le-accent, #2563eb); }
.le-product-details-list { display: grid; gap: 12px; margin-bottom: 10px; }
.le-product-form .le-product-detail { display: grid; gap: 8px; margin: 0; padding: 12px; border: 1px solid var(--le-line); border-radius: 12px; min-width: 0; }
.le-product-detail-grid { overflow-x: auto; display: grid; gap: 8px; }
.le-product-detail-table { border-collapse: collapse; width: 100%; table-layout: fixed; }
.le-product-detail-table td:last-child { width: 36px; }
.le-product-detail-table th, .le-product-detail-table td { padding: 2px; }
.le-product-detail-table .le-input { width: 100%; min-width: 0; box-sizing: border-box; padding-left: 8px; padding-right: 4px; }
.le-product-detail-table th .le-input { font-weight: 600; }
.le-product-detail-tools { justify-content: space-between; }
.le-product-form .le-product-detail ~ .le-btn-outline, .le-product-details-list + .le-btn-outline + .le-btn-outline { margin-top: 6px; }
.le-extras-groups { display: grid; gap: 10px; margin: 6px 0 10px; }
.le-extras-group { border: 1px solid var(--le-border, rgba(0,0,0,.12)); border-radius: 10px; padding: 10px; display: grid; gap: 8px; }
.le-extras-group.is-on { border-color: var(--le-accent, #2563eb); }
.le-extras-head { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; }
.le-extras-offer { display: flex; gap: 8px; align-items: center; font-size: 13px; cursor: pointer; }
.le-extras-tick { width: 18px; height: 18px; margin: 0; flex: none; }
.le-extras-shared { margin: 0; font-size: 12px; }
.le-extras-group-name { font-weight: 600; width: 100%; min-width: 0; box-sizing: border-box; }
.le-extras-rows { display: grid; gap: 6px; }
.le-extras-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 7.5em) auto; gap: 6px; align-items: center; }
.le-extras-row .le-input { width: 100%; min-width: 0; box-sizing: border-box; }
.le-extras-add { justify-self: start; }
.le-made-from { display: grid; gap: 8px; }
.le-made-from-rows { display: grid; gap: 6px; }
.le-made-from-row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto auto auto; gap: 6px; align-items: center; }
.le-made-from-row:has(.le-made-from-words) { grid-template-columns: minmax(0, 1fr) auto; }
.le-made-from-row .le-input, .le-made-from-pick { width: 100%; min-width: 0; box-sizing: border-box; }
.le-made-from-many { width: 3.2em; text-align: center; }
.le-made-from-less, .le-made-from-more { width: 28px; height: 28px; padding: 0; border-radius: 50%; }
.le-made-from-sum { margin: 0; font-size: 13px; font-weight: 600; }
.le-made-from-adds { display: flex; flex-wrap: wrap; gap: 12px; }
.le-product-form .le-product-more-choices { margin-top: 10px; }
.le-product-values--priced { flex-direction: column; flex-wrap: nowrap; }
.le-product-value--priced { display: block; padding: 6px 4px 6px 12px; border-radius: 10px; }
.le-product-value-head { display: flex; align-items: center; gap: 6px; }
.le-product-value-head > span { flex: 1 1 auto; min-width: 0; font-weight: 500; overflow-wrap: anywhere; }
.le-product-value-cost { display: flex; gap: 6px; flex: 0 1 auto; }
.le-product-form .le-product-value-cost input:not(.le-money-box):not([type="checkbox"]) { width: 112px; min-width: 0; }
.le-product-form .le-product-value-cost .le-product-value-sku { width: 84px; }
/* a price box: its currency inside the box's left edge, not typed; a % at its right; what shoppers see and a slip under it */
.le-money-field { display: grid; gap: 4px; min-width: 0; }
.le-money { position: relative; display: flex; align-items: center; min-width: 0; }
.le-product-form .le-money .le-money-box { width: 100%; min-width: 0; box-sizing: border-box; padding-left: calc(var(--le-sign, 1) * 1ch + 18px); font-variant-numeric: tabular-nums; }
.le-product-form .le-money--percent .le-money-box { padding-left: 12px; padding-right: 28px; }
.le-rich { display: flex; flex-direction: column; border: 1px solid var(--le-line, #d6d3cc); border-radius: 8px; overflow: hidden; background: #fff; }
.le-rich-bar { display: flex; flex-wrap: wrap; gap: 8px; padding: 6px; border-bottom: 1px solid var(--le-line, #d6d3cc); background: var(--le-soft, #f6f5f2); }
.le-rich-group { display: inline-flex; border: 1px solid var(--le-line, #d6d3cc); border-radius: 6px; overflow: hidden; background: #fff; }
.le-rich-btn { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 32px; padding: 0; border: 0; border-left: 1px solid var(--le-line, #d6d3cc); background: transparent; color: var(--le-muted, #5f5a52); cursor: pointer; }
.le-rich-group > .le-rich-btn:first-child { border-left: 0; }
.le-rich-btn:hover { background: var(--le-soft, #f6f5f2); color: var(--le-ink, #1f1d1a); }
.le-rich-btn:focus-visible { outline: 2px solid var(--le-accent, #2563eb); outline-offset: -2px; }
.le-rich-btn.is-on, .le-rich-btn.is-open { background: #dbeafe; color: #1e3a8a; }
.le-rich-link { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px; border-bottom: 1px solid var(--le-line, #d6d3cc); background: var(--le-soft, #f6f5f2); }
.le-rich-link[hidden] { display: none; }
.le-rich-link .le-rich-link-field { flex: 1 1 200px; min-width: 0; }
.le-rich-link .le-rich-link-said { flex-basis: 100%; margin: 0; }
.le-rich .le-rich-area { border: 0; border-radius: 0; min-height: 120px; max-height: 320px; overflow: auto; padding: 10px 12px; outline: none; white-space: normal; line-height: 1.5; }
.le-rich .le-rich-area:focus { box-shadow: inset 0 0 0 2px var(--le-accent, #2563eb); }
.le-rich-area ul, .le-rich-area ol { margin: 4px 0; padding-left: 22px; }
.le-rich-area a { color: var(--le-accent, #2563eb); text-decoration: underline; }
.le-rich-area--empty::before { content: attr(data-placeholder); color: var(--le-body, #8a857c); pointer-events: none; }
.le-money-sign { position: absolute; left: 10px; color: var(--le-body); font-size: 14px; pointer-events: none; }
.le-money-sign--after { left: auto; right: 10px; }
.le-money-sign[hidden] { display: none; }
.le-money-field .le-hint { margin: 0; font-size: 12px; }
.le-money-note { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.le-money-note .le-chip-btn { padding: 4px 10px; min-height: 32px; }
.le-product-form .le-product-value-cost .le-money-field { width: 132px; }
.le-product-form .le-product-value-cost .le-product-value-every { width: 150px; }
.le-product-value-head:has(> .le-product-value-cost--row) { flex-wrap: wrap; }
.le-product-form .le-product-value-cost--row { order: 3; flex: 1 1 100%; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: 4px 6px; align-items: center; margin-top: 4px; }
.le-product-form .le-product-value-cost--row > .le-money-field { display: contents; }
.le-product-form .le-product-value-cost--row > .le-money-field > .le-hint { grid-column: 1 / -1; order: 1; }
.le-product-form .le-product-value-cost--row .le-product-value-sku { width: 100%; }
.le-product-value-range { margin: 2px 0 0; font-size: 12px; color: var(--le-body); font-variant-numeric: tabular-nums; }
.le-product-value-set-all { white-space: nowrap; }
.le-product-value-set { margin-top: 6px; }
.le-product-value-set:empty { display: none; }
.le-product-form .le-product-value-set-row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 6px; align-items: center; }
.le-product-value-done { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 6px 0 0; font-size: 12px; }
.le-product-value-done .le-chip-btn { padding: 4px 12px; min-height: 32px; }
.le-money-field [hidden] { display: none !important; }
/* what is said under a combination's price, or under one price for all, spans the whole row beneath, not its narrow column */
.le-product-value-each .le-product-price-row td:first-of-type, .le-product-value-each .le-product-price-row .le-money-field,
.le-product-value-set-row > .le-money-field { display: contents; }
.le-product-value-each .le-product-price-row .le-money-field > .le-hint, .le-product-value-set-row > .le-money-field > .le-hint { grid-column: 1 / -1; order: 1; }
.le-product-value-each { margin-top: 4px; }
.le-product-sell { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--le-body); white-space: nowrap; cursor: pointer; }
.le-product-sell input { width: 16px; height: 16px; margin: 0; accent-color: var(--le-ink); }
.le-product-not-sold th, .le-product-not-sold .le-product-value-head > span { color: var(--le-muted); text-decoration: line-through; }
.le-product-not-sold input.le-input { opacity: .5; }
.le-product-price-table td.le-product-price-sell { width: auto; padding-left: 8px; }
/* a combination's words on their own line, its price, SKU and Sell under them: three boxes and long words never share one narrow row */
.le-product-value-each .le-product-price-table, .le-product-value-each .le-product-price-table tbody { display: block; }
.le-product-value-each .le-product-price-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: 4px 6px; align-items: center; padding: 6px 0; border-top: 1px solid var(--le-line); }
.le-product-value-each .le-product-price-row th { grid-column: 1 / -1; padding: 0; }
.le-product-value-each .le-product-price-row td { width: auto; padding: 0; }
.le-product-bulk { display: grid; gap: 6px; margin: 14px 0 6px; padding: 12px; border: 1px solid var(--le-line); border-radius: 12px; background: #fff; }
.le-product-bulk > h4, .le-product-bulk > .le-hint { margin: 0; }
.le-product-bulk-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.le-product-form .le-product-bulk-row .le-input { width: 100%; min-width: 0; }
.le-product-bulk-go { grid-column: 1 / -1; justify-self: start; }
.le-product-value-each summary { cursor: pointer; font-size: 12px; color: var(--le-body); padding: 4px 0; list-style: none; display: flex; align-items: center; gap: 4px; }
.le-product-value-each summary::-webkit-details-marker { display: none; }
.le-product-value-each summary .le-icon-svg { display: inline-flex; transition: transform .15s; }
.le-product-value-each[open] summary .le-icon-svg { transform: rotate(90deg); }
.le-product-form .le-product-value-new { gap: 6px; flex-wrap: nowrap; }
.le-product-form .le-product-value-new input { flex: 1 1 auto; width: auto; min-width: 0; }
.le-product-option-remove { justify-self: start; color: var(--le-danger); }
.le-product-prices { display: grid; gap: 8px; }
.le-product-form .le-product-price-group { gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 4px; }
.le-product-price-group strong { flex-basis: 100%; font-size: 13px; color: var(--le-ink); }
.le-product-price-every { flex: 1 1 120px; min-width: 0; }
.le-product-price-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.le-product-price-table th { text-align: left; font-weight: 500; color: var(--le-body); padding: 4px 8px 4px 0; overflow-wrap: anywhere; }
.le-product-price-table td { padding: 4px 0 4px 6px; width: 34%; }
.le-product-price-table input { width: 100%; min-width: 0; }
.le-product-collections { display: grid; gap: 4px; margin: 0; padding: 0; border: 0; min-width: 0; }
.le-product-form .le-product-foot { position: sticky; bottom: 0; z-index: 1; gap: 10px; align-items: center; justify-content: space-between; flex-wrap: nowrap; padding: 12px 0 16px; background: #fff; border-top: 1px solid var(--le-line); }
.le-product-form :is(input, textarea, select) { scroll-margin-bottom: 96px; }
/* A product being changed on a phone has the whole screen but the site's top line: at the sheet's usual height the
   form showed a field or two between the tabs and Save product, fewer once the keyboard is up. */
@media (max-width: 760px) { .le-drawer:has(.le-product-form) { max-height: calc(100dvh - 24px); } }
/* the Save bar at the very bottom, nothing showing under it */
.le-fields:has(> .le-product-holder) { padding-bottom: 0; }
.le-product-error:empty { display: none; }
.le-products-list { display: grid; gap: 10px; }
.le-products-list > .le-shop-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.le-products-list-open { display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; gap: 10px; align-items: center; width: 100%; min-height: 56px; padding: 4px 8px 4px 4px; border: 1px solid var(--le-line); border-radius: 12px; background: #fff; font: inherit; font-size: 14px; color: var(--le-ink); text-align: left; cursor: pointer; }
.le-products-list-open:hover { border-color: var(--le-ink); }
.le-products-list-gift { display: flex; gap: 8px; align-items: center; }
.le-products-list-gift .le-products-list-open { flex: 1; }
.le-products-list .le-products-list-row { padding: 0; border: 0; background: none; }
.le-product-prices > h4, .le-product-prices > .le-hint { margin: 0; }
.le-products-list-open .le-shop-name { overflow-wrap: anywhere; }
.le-products-list-photo { display: block; width: 48px; height: 48px; object-fit: cover; border-radius: 8px; background: var(--le-soft); }
.le-products-list-price { color: var(--le-muted); font-size: 13px; }
.le-products-grid td.is-taken .le-figures-cell { color: #b42318; border-color: #b42318; }
.le-sku-taken { display: block; padding: 0 8px 8px; font-size: 12px; font-weight: 600; color: #b42318; line-height: 1.3; }
.le-products-grid.is-hide-photo .le-figures tr > :nth-child(1),
.le-products-grid.is-hide-price .le-figures tr > :nth-child(3),
.le-products-grid.is-hide-sku .le-figures tr > :nth-child(4),
.le-products-grid.is-hide-collections .le-figures tr > :nth-child(5),
.le-products-grid.is-hide-featured .le-figures tr > :nth-child(6),
.le-products-grid.is-hide-stock .le-figures tr > :nth-child(7) { display: none; }
.le-products-grid .le-figures-foot { position: sticky; bottom: -22px; z-index: 2; background: #fff; padding: 12px 0; margin-bottom: -12px; }
.le-products-grid input { scroll-margin: 12px 0 84px; }
/* A phone: each row a small card, each value named above it. */
@media (max-width: 600px) {
  .le-products-grid .le-figures-scroll { overflow: visible; border: 0; background: transparent; border-radius: 0; }
  .le-products-grid .le-figures, .le-products-grid .le-figures tbody { display: block; table-layout: auto; width: 100%; min-width: 0; }
  .le-products-grid .le-figures thead { display: none; }
  .le-products-grid .le-figures tbody > tr { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 8px; border: 1px solid var(--le-line); border-radius: 12px; margin: 0 0 10px; padding: 12px; background: #fff; box-sizing: border-box; }
  .le-products-grid .le-figures tbody > tr.is-size { margin: -6px 0 10px; background: var(--le-tint); }
  .le-products-grid .le-figures tbody > tr > td { display: block; width: auto !important; padding: 0 !important; border: 0 !important; background: transparent !important; }
  .le-products-grid .le-figures tbody tr td input.le-figures-cell { border: 1px solid var(--le-line); border-radius: 8px; background: #fff; }
  .le-products-grid .le-figures tbody > tr > td.is-blank { display: none; }
  .le-products-grid .le-figures tr > td:nth-child(2), .le-products-grid .le-figures tr > td:nth-child(5) { grid-column: 1 / -1; }
  .le-products-grid .le-figures tr > td .le-figures-th { display: block; font-size: 12px; font-weight: 600; color: var(--le-muted); margin: 0 0 4px; }
  .le-products-grid .le-figures tr > td:nth-child(1) .le-figures-th { display: none; }
  .le-products-grid .le-figures-cell { display: block; width: 100%; box-sizing: border-box; border: 1px solid var(--le-field); border-radius: 8px; height: 40px; background: #fff; }
}
.le-sale-labels { position: fixed; inset: 0; pointer-events: none; z-index: 2147482998; }
.le-sale-labels[hidden] { display: none; }
.le-sale-label { position: fixed; pointer-events: auto; border: 0; border-radius: 6px; padding: 4px 9px; background: #b42318; color: #fff; font: 600 11px/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,.25); }
.le-sale-label:hover, .le-sale-label:focus-visible { background: #8f1c13; outline: none; }
.le-sale-label.is-ended { background: var(--le-muted); }
@media (max-width: 480px) { .le-sale-days { grid-template-columns: 1fr; } }
.le-figures-more > summary { cursor: pointer; font-weight: 600; font-size: 13px; padding: 6px 0; }
.le-browser-note { margin: 0 0 10px; padding: 10px 12px; border-radius: 10px; background: #fff7e6; color: #7a4b00; font-size: 14px; line-height: 1.45; }
.le-browser-note[hidden] { display: none; }
.le-browser-where { display: flex; align-items: center; gap: 8px; flex: 1 1 260px; min-width: 0; font-size: 13px; font-weight: 600; color: var(--le-ink); }
.le-browser-where .le-input { flex: 1; min-width: 0; min-height: 40px; }
/* The kinds of thing to add, as tabs over the list: All, Forms, Charts and tables. */
.le-library-kinds { display: flex; flex-wrap: wrap; gap: 4px; padding: 3px; border-radius: 10px; background: var(--le-soft, #f1f2f4); }
.le-library-kinds .le-subtab { flex: 0 1 auto; }
.le-browser-add { align-self: flex-end; }
.le-browser-add.is-added { background: #fff; color: var(--le-ink); box-shadow: inset 0 0 0 1px var(--le-line); }
@media (max-width: 760px) {
  .le-name-layout, .le-browser { grid-template-columns: 1fr; }
  .le-name-look { display: none; }
  .le-browser-list .le-library-list { max-height: 30vh; }
  /*
   * The picture of the chosen one is a picture on a phone too. The window held the list and the picture in its own
   * height as two equal rows, and the name, sizes, place and Add button took the picture's row: it was a grey strip
   * 28px tall (found walking the page builder on an iPhone, 1 Jan 2027). Here the window scrolls as one column and
   * the picture has room to be seen.
   */
  .le-browser { height: auto; grid-template-rows: none; }
  .le-browser-view { flex: none; min-height: 260px; max-height: 60vh; }
  /* On a phone the window is one column the width of the screen: nothing in it may be wider. */
  .le-browser > *, .le-browser-head > * { min-width: 0; }
  .le-browser-head { flex-wrap: wrap; }
  .le-browser-foot { flex-direction: column; align-items: stretch; }
  .le-browser-where { flex: none; }
  .le-browser-add { align-self: stretch; }
}
.le-item-actions { display: flex; flex-direction: column; gap: 8px; padding: 12px; margin: 0 0 6px; border-radius: 12px; background: var(--le-soft); }
.le-item-actions .le-section-heading { margin: 0; border-top: 0; padding-top: 0; }
.le-style-group > summary.le-section-heading { margin-top: 0; }
.le-style-group > summary { cursor: pointer; list-style: none; display: flex; align-items: center; justify-content: space-between; padding: 10px 0; }
.le-style-group > summary::-webkit-details-marker { display: none; }
.le-style-group > summary::after { content: ''; width: 8px; height: 8px; border-right: 1.6px solid currentColor; border-bottom: 1.6px solid currentColor; transform: rotate(45deg) translateY(-2px); transition: transform .15s ease; }
.le-style-group[open] > summary::after { transform: rotate(-135deg) translateY(-2px); }
/* A <details> is not laid out as a flex box in every browser, so its gap never applied and each label sat
   against the control above it. Spaced by margin instead, which every browser honours. */
.le-style-group[open] { padding-bottom: 8px; }
.le-style-group > :not(summary) { margin-top: 16px; }
.le-style-group > summary + * { margin-top: 6px; }
.le-style-group .le-default { font-size: 13px; font-weight: 400; color: var(--le-muted); }
.le-subtabs { display: flex; gap: 4px; margin: 14px 24px 0; padding: 3px; border-radius: 10px; background: var(--le-soft); }
.le-subtab { flex: 1; padding: 7px 10px; border: 0; border-radius: 8px; background: none; color: var(--le-muted); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.le-subtab.is-on { background: #fff; color: var(--le-ink); box-shadow: 0 1px 2px rgba(11,12,15,.1); }
@media (max-width: 640px) {
  .le-starts { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .le-start-thumb { height: 96px; }
  .le-start-thumb.is-outline { padding: 10px 10px 0; }
  .le-start-own { min-height: 150px; }
  .le-start-frame { transform: scale(.125); }
  .le-starts-top { flex-direction: column; align-items: stretch; }
}
/* Pages: the website's pages as rows you can open, then a new page from the
   design's own sections. The library is a list you search, grouped under the
   page each section comes from, because that is how the owner knows it. */
.le-address { display: flex; align-items: center; border: 1px solid var(--le-field); border-radius: 12px; background: #fff; transition: border-color .15s ease, box-shadow .15s ease; }
.le-address:focus-within { border-color: var(--le-accent); box-shadow: 0 0 0 4px var(--le-accent-soft); }
.le-address .le-input { border: 0; box-shadow: none; padding-left: 2px; }
.le-address-origin { padding-left: 14px; font-size: 14px; color: var(--le-muted); letter-spacing: normal; text-transform: none; font-weight: 400; }
.le-hint--warn { color: var(--le-danger); }
/* A chart's row or a table's cell (data-panel.js): the kind's fields together, and what its rules say. */
.le-data { display: flex; flex-direction: column; gap: 12px; }
.le-data-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
.le-data-fields .le-field { display: flex; flex-direction: column; gap: 6px; }
.le-data-fields .le-input[aria-invalid="true"] { border-color: var(--le-danger); }
.le-data-said { display: flex; flex-direction: column; gap: 6px; }
.le-data-said .le-hint { margin: 0; }
.le-data-note { color: var(--le-ink); }
/* The form builder (form-builder.js): a form's questions, each opening its own settings. */
.le-fb-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.le-fb-field { border: 1px solid var(--le-line); border-radius: 12px; background: #fff; min-width: 0; }
.le-fb-head { display: flex; align-items: center; gap: 6px; padding: 6px 8px 6px 4px; }
.le-fb-name { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 6px 8px; border: 0; background: none; text-align: left; cursor: pointer; font: inherit; color: var(--le-ink); border-radius: 8px; }
.le-fb-name:hover, .le-fb-name:focus-visible { background: var(--le-soft); }
.le-fb-label { font-weight: 600; font-size: 14px; overflow-wrap: anywhere; }
.le-fb-about { font-size: 12px; color: var(--le-muted); }
.le-fb-badge { font-size: 12px; font-weight: 600; color: #8a4b00; background: #fff4e0; border-radius: 999px; padding: 2px 8px; margin-top: 2px; }
.le-fb-move { min-width: 36px; min-height: 36px !important; padding: 0 !important; flex: none; }
.le-fb-move:disabled { opacity: .35; cursor: default; }
.le-fb-edit { display: flex; flex-direction: column; gap: 12px; padding: 4px 14px 14px; border-top: 1px solid var(--le-line); margin-top: 2px; padding-top: 14px; }
.le-fb-edit .le-hint { margin: 0; }
.le-fb-choices { display: flex; flex-direction: column; gap: 8px; }
.le-fb-sub { font-size: 12px; font-weight: 600; color: var(--le-muted); text-transform: uppercase; letter-spacing: .04em; }
.le-fb-option { display: flex; gap: 8px; align-items: center; min-width: 0; }
.le-fb-option .le-input { flex: 1; min-width: 0; }
.le-fb-option .le-fb-label { flex: 1; min-width: 0; }
.le-fb-option-list { margin: 0; padding-left: 18px; font-size: 13px; color: var(--le-body); }
.le-fb-small { min-height: 34px !important; flex: none; }
.le-fb-off { align-self: flex-start; color: var(--le-danger) !important; }
.le-fb-add { display: flex; gap: 8px; align-items: center; margin-top: 12px; flex-wrap: wrap; }
.le-fb-add select { flex: 1 1 160px; min-width: 0; }
.le-fb-off-list { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--le-line); }
.le-fb-off-list .le-hint { margin: 0; }
.le-fb-notice { margin: 0 0 10px; padding: 10px 12px; border-radius: 10px; background: #eef4ff; color: var(--le-ink); font-size: 13px; line-height: 1.45; }
.le-fb-error { margin: 12px 0 0; padding: 10px 12px; border-radius: 10px; background: #fdecec; color: var(--le-danger); font-size: 13px; }
.le-fb-error[hidden] { display: none; }
.le-fb-gap { flex: 1; }
.le-modal-foot:has(.le-fb-gap) { flex-wrap: wrap; gap: 8px; }
.le-form-handle { position: fixed; z-index: 2147483000; display: none; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; border: 0; background: var(--le-accent, var(--le-ink)); color: #fff; font: 600 13px/1.2 system-ui, sans-serif; box-shadow: 0 4px 14px rgba(15,23,42,.18); cursor: pointer; }
.le-form-handle.is-visible { display: inline-flex; }
.le-library { display: flex; flex-direction: column; gap: 10px; text-transform: none; letter-spacing: normal; }
.le-library-list { display: flex; flex-direction: column; gap: 2px; max-height: 46vh; overflow: auto; margin: 0 -6px; padding: 0 2px; }
.le-library-page { margin: 12px 6px 4px; font-size: 12px; font-weight: 600; color: var(--le-muted); }
.le-library-page:first-child { margin-top: 2px; }
.le-library-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 12px; border: 1px solid transparent; border-radius: 10px; background: none; color: var(--le-ink); font: inherit; font-size: 14px; font-weight: 400; text-align: left; cursor: pointer; }
.le-library-item:hover { background: var(--le-soft); }
.le-library-item:focus-visible { outline: none; border-color: var(--le-accent); box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-library-item[aria-pressed="true"] { background: var(--le-accent-soft); border-color: var(--le-accent-soft); }
.le-library-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.le-library-mark { flex: none; font-size: 12px; font-weight: 600; color: var(--le-accent); }
.le-library-item[aria-pressed="false"] .le-library-mark { color: var(--le-muted); }
/* The section itself, under its row: a name does not say what a section looks
   like, so the owner can look before they choose. The frame is the site's own
   stylesheets around the section's own markup, scrolling with the panel. */
.le-library-line { display: flex; align-items: center; gap: 4px; }
.le-library-line .le-library-item { flex: 1; min-width: 0; }
.le-library-see { flex: none; padding: 6px 10px; border: 1px solid var(--le-line); border-radius: 8px; background: none; color: var(--le-muted); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.le-library-see:hover { color: var(--le-ink); border-color: var(--le-ink); }
.le-library-see:focus-visible { outline: none; border-color: var(--le-accent); box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-library-see[aria-expanded="true"] { color: var(--le-accent); border-color: var(--le-accent); }
/* The frame is a desktop page shrunk to fit the panel. It is laid out at full
   size and scaled, because a transform does not change what an element takes
   up: the holder is given the scaled height and keeps the rest, rather than
   the frame pulling itself up by a negative margin, which collapsed the holder
   to its own borders and left the preview open but invisible. */
.le-library-preview:not(:empty) { flex: none; position: relative; height: 190px; margin: 4px 0 10px; border: 1px solid var(--le-line); border-radius: 10px; overflow: hidden; background: #fff; }
.le-library-preview:has(.le-hint) { height: auto; }
.le-library-preview .le-hint { margin: 0; padding: 12px; }
.le-library-frame { position: absolute; top: 0; left: 0; display: block; width: 1280px; height: 760px; border: 0; transform: scale(.25); transform-origin: 0 0; pointer-events: none; }
/* What is still missing, beside the button that will not press. The button is
   what somebody is looking at when they find they cannot use it, so the reason
   belongs there and not only where the problem is. */
.le-create-waiting { flex: 1; min-width: 0; margin: 0; text-align: left; color: var(--le-muted); }
.le-sitemap-actions { justify-content: flex-end; position: sticky; bottom: -22px; margin: 0 -24px -22px; padding: 14px 24px 20px; background: #fff; border-top: 1px solid var(--le-line); }

/* Brand: a swatch you can press, its name and what it colours, and a way back
   to the design's own. Two columns of these read as a palette, not a form. */
.le-brand-intro { margin: 0 0 4px; }
.le-brand-grid { display: grid; grid-template-columns: 1fr; gap: 8px; margin-bottom: 12px; }
.le-brand-row { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid rgba(11,12,15,.12); border-radius: 12px; background: #FFFFFF; cursor: pointer; transition: border-color .15s, background-color .15s; }
.le-brand-row:hover { background: #F7F8FA; border-color: rgba(11,12,15,.24); }
.le-brand-row:focus-within { border-color: #0B0C0F; }
@media (prefers-reduced-motion: reduce) { .le-brand-row { transition: none; } }
.le-brand-swatch { width: 40px; height: 40px; padding: 0; border: 1px solid rgba(11,12,15,.12); border-radius: 10px; background: none; cursor: pointer; }
.le-brand-swatch::-webkit-color-swatch-wrapper { padding: 0; }
.le-brand-swatch::-webkit-color-swatch { border: 0; border-radius: 9px; }
.le-brand-swatch::-moz-color-swatch { border: 0; border-radius: 9px; }
.le-brand-words { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.le-brand-label { font-size: 13px; font-weight: 400; color: #0B0C0F; }
.le-brand-hint { font-size: 12px; color: #6B6F76; }
.le-link-btn { border: 0; background: none; padding: 4px 2px; font: inherit; font-size: 12px; color: #4A4D55; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.le-link-btn:hover { color: #0B0C0F; }
.le-brand-type { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; min-width: 0; }
.le-brand-face { display: flex; flex-direction: column; gap: 6px; min-width: 0; width: 100%; padding: 10px 12px; border: 1px solid rgba(11,12,15,.12); border-radius: 12px; background: #FFFFFF; }
.le-brand-face:focus-within { border-color: #0B0C0F; }
.le-brand-logo-fields { display: grid; grid-template-columns: minmax(0, 1fr); align-items: stretch; gap: 8px; min-width: 0; width: 100%; }
.le-brand-logo-fields > .le-input { box-sizing: border-box; min-width: 0; width: 100%; }
.le-brand-logo-now { display: block; max-width: 160px; max-height: 64px; object-fit: contain; padding: 8px; border: 1px solid var(--le-line); border-radius: 10px; background: #fff; }
.le-brand-logo-now[hidden] { display: none; }
.le-brand-logo-fields .le-upload { box-sizing: border-box; min-width: 0; max-width: 100%; width: 100%; justify-content: center; gap: 0; padding: 6px 8px; border-radius: 10px; overflow: hidden; }
.le-brand-logo-fields .le-upload-inner { min-width: 0; width: 100%; justify-content: center; gap: 6px; overflow: hidden; }
.le-brand-logo-fields .le-upload-icon { width: 24px; height: 24px; border-radius: 7px; font-size: 13px; }
.le-brand-logo-fields .le-upload-text { display: none; }
.le-brand-logo-fields .le-upload-btn { flex: 1 1 auto; min-width: 0; max-width: 100%; margin-left: 0; padding: 6px 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.le-brand-warning { display: block; padding: 12px 14px; border-radius: 10px; background: #FFF4F2; color: #8C1D18; font-size: 13px; line-height: 1.45; }
.le-brand-warning strong { font-weight: 600; }
.le-brand-dock { position: sticky; bottom: -22px; display: flex; flex-direction: column; gap: 10px; margin: 4px -24px -22px; padding: 14px 24px 20px; background: #fff; border-top: 1px solid rgba(11,12,15,.08); }
.le-brand-actions { justify-content: flex-end; }
.le-seo-share { display: flex; flex-direction: column; overflow: hidden; border: 1px solid rgba(11,12,15,.12); border-radius: 12px; background: #fff; margin-bottom: 8px; }
.le-seo-share-shot { aspect-ratio: 1200 / 630; background: #F4F5F7; }
.le-seo-share-shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.le-seo-share-shot.is-empty img { display: none; }
.le-seo-share-words { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px 12px; }
.le-seo-share-host { font-size: 12px; color: var(--le-muted); }
.le-seo-share-title { font-size: 14px; color: var(--le-ink); }
.le-seo-share-description { font-size: 12px; color: var(--le-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
/* Palettes: each one a strip of its own seven colours beside an "Aa" set in its
   ink on its ground, so a palette is chosen by how a page in it reads. */
.le-palettes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 4px 0 18px; }
.le-palette { display: flex; flex-direction: column; gap: 8px; padding: 8px; border: 1px solid rgba(11,12,15,.1); border-radius: 12px; background: #fff; text-align: left; cursor: pointer; font: inherit; }
.le-palette:hover { border-color: rgba(11,12,15,.28); }
.le-palette.is-on { border-color: var(--le-ink); box-shadow: inset 0 0 0 1px var(--le-ink); }
.le-palette-top { display: flex; align-items: stretch; gap: 6px; height: 40px; }
.le-palette-sample { display: grid; place-items: center; width: 40px; flex: none; border-radius: 8px; box-shadow: inset 0 0 0 1px rgba(11,12,15,.08); font: 600 17px/1 Georgia, serif; }
.le-palette-strip { display: flex; flex: 1; min-width: 0; overflow: hidden; border-radius: 8px; box-shadow: inset 0 0 0 1px rgba(11,12,15,.08); }
.le-palette-chip { flex: 1; }
.le-palette-name { font-size: 13px; font-weight: 600; color: var(--le-ink); }
/* The palette in use: one strip, a colour per role, each one pressable. */
.le-brand-strip-head { margin: 0 0 8px; }
.le-brand-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 54px; overflow: hidden; border-radius: 12px; box-shadow: inset 0 0 0 1px rgba(11,12,15,.1); margin-bottom: 18px; }
.le-brand-strip-cell { position: relative; display: flex; align-items: flex-end; padding: 6px; color: #0B0C0F; cursor: pointer; }
.le-brand-strip-cell.is-dark { color: #fff; }
.le-brand-strip-cell:hover { box-shadow: inset 0 -3px 0 rgba(11,12,15,.35); }
.le-brand-strip-cell:last-child:nth-child(4n+3) { grid-column: span 2; }
.le-brand-strip-cell:focus-within { outline: 3px solid var(--le-blue, #1B6EF3); outline-offset: -3px; }
.le-brand-strip-input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; border: 0; padding: 0; }
.le-brand-strip-name { position: relative; font-size: 12px; line-height: 1.15; font-weight: 600; pointer-events: none; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
/* Type pairs: each card set in its own two faces. */
.le-pairs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 4px 0 18px; }
.le-pair { display: flex; flex-direction: column; gap: 2px; padding: 12px; border: 1px solid rgba(11,12,15,.1); border-radius: 12px; background: #fff; text-align: left; cursor: pointer; color: var(--le-ink); font: inherit; }
.le-pair:hover { border-color: rgba(11,12,15,.28); }
.le-pair.is-on { border-color: var(--le-ink); box-shadow: inset 0 0 0 1px var(--le-ink); }
.le-pair-big { font-size: 30px; line-height: 1.1; }
.le-pair-name { font-size: 13px; font-weight: 600; margin-top: 4px; }
.le-pair-line { font-size: 12px; color: var(--le-muted); }
.le-brand-fine { margin-bottom: 8px; }
/* Struck through, because it is what the page USED to say. Somebody checking
   a change reads these two lines as a before and an after. */
.le-change-before { font-size: 13px; color: var(--le-muted); text-decoration: line-through; margin: 0; }
.le-change-after { font-size: 14px; font-weight: 400; color: var(--le-ink); margin: 0; }
.le-change-when { font-size: 12px; color: var(--le-muted); margin: 2px 0 0; }
/* A replaced picture, shown rather than described. Two addresses truncated to
   seventy characters told somebody nothing about which row to revert. */
.le-change-pictures { display: flex; gap: 12px; align-items: flex-start; margin-top: 6px; }
/* Sized by the picture rather than by the row: one frame on its own, which is
   the commonest case, stretched across the drawer and left most of it grey. */
.le-change-shot { margin: 0; flex: 0 1 auto; min-width: 0; }
.le-change-shot figcaption { font-size: 12px; color: var(--le-muted); margin-bottom: 4px; }
/* Contained rather than cropped: which picture it is matters here, and the
   shape is part of recognising it. */
.le-change-shot img { display: block; height: 72px; width: auto; max-width: 100%; object-fit: contain; border-radius: 6px; background: #F4F5F7; }
.le-change-shot.is-before img { opacity: .55; }
.le-change-missing { display: block; font-size: 12px; color: var(--le-muted); word-break: break-all; }
.le-version { display: flex; gap: 12px; align-items: flex-start; padding-bottom: 14px; }
.le-version-dot { width: 8px; height: 8px; margin-top: 6px; border-radius: 999px; background: #DADCE0; flex: none; }
.le-version-dot.is-latest { background: var(--le-ink); }
.le-history-list { display: grid; gap: 22px; margin: 0 0 16px; }
.le-history { display: grid; gap: 8px; justify-items: start; }
.le-history-head { margin: 0; font-size: 14px; line-height: 1.4; color: var(--le-ink); }
.le-history-title { font-weight: 600; }
.le-history-dot, .le-history-when { color: var(--le-muted); font-size: 13px; }
.le-history-changes { display: grid; gap: 8px; width: 100%; }
.le-history-place { display: grid; gap: 2px; }
.le-history-where { margin: 0; font-size: 12px; font-weight: 600; color: #4A4D55; }
.le-history-what { margin: 0; font-size: 13px; line-height: 1.45; color: var(--le-ink); overflow-wrap: anywhere; }
.le-history-more { padding: 2px 0; }
.le-history-older { margin: 0 0 12px; }
.le-pagination { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 4px 0 12px; color: var(--le-muted); font-size: 12px; }
.le-pagination button:disabled { opacity: .45; cursor: default; }

/* What the panel is editing, under the tabs rather than beside them. */
/* One inset for the tabs, the title and the fields (24px), and a hairline under the title so a scrolled
   panel's fields stop there instead of sliding up flush against it. */
.le-subject { padding: 18px 24px 14px; border-bottom: 1px solid var(--le-line); }
.le-subject.le-hidden + .le-fields, .le-subject.le-hidden { border-bottom: 0; }
.le-subject .le-eyebrow { display: none; }
.le-eyebrow { font-size: 12px; font-weight: 600; color: var(--le-muted); margin-bottom: 6px; }
.le-title { font-size: 17px; font-weight: 600; color: var(--le-ink); letter-spacing: -.01em; }
.le-trail { display: none; flex-wrap: wrap; align-items: center; gap: 4px; font-size: 12px; color: var(--le-muted); margin-bottom: 6px; }
.le-trail.is-visible { display: flex; }
.le-crumb {
  cursor: pointer; border: 0; background: none; color: var(--le-muted);
  padding: 0; font: inherit; font-size: 12px; font-weight: 400;
}
.le-crumb + .le-crumb::before { content: '›'; margin-right: 6px; color: var(--le-field); }
.le-crumb:hover { color: var(--le-ink); text-decoration: underline; }
/* The simpler drawer (owner, 31 Dec 2026, on a card: "Build the whole mock"): three tabs, one header with the part's
   own actions, settings in short rows, less empty space. */
.le-site-tabs { position: relative; flex: none; margin-right: auto; margin-left: 18px; }
.le-site-button::after { content: ''; display: inline-block; width: 6px; height: 6px; margin-left: 7px; border-right: 1.6px solid currentColor; border-bottom: 1.6px solid currentColor; transform: rotate(45deg) translateY(-3px); }
.le-site-menu { position: absolute; top: calc(100% + 6px); left: 0; z-index: 5; display: flex; flex-direction: column; min-width: 230px; padding: 6px; background: #fff; border: 1px solid var(--le-line); border-radius: 12px; box-shadow: 0 16px 40px -12px rgba(11,12,15,.25); }
.le-site-menu.le-hidden { display: none; }
.le-site-menu .le-site-item { border: 0; padding: 9px 10px; margin: 0; text-align: left; border-radius: 8px; white-space: nowrap; color: var(--le-body); }
.le-site-menu .le-site-item:hover, .le-site-menu .le-site-item.is-on { background: var(--le-soft); color: var(--le-ink); }
.le-crumb-place { color: var(--le-muted); font-size: 12px; }
.le-crumb + .le-crumb-place::before { content: '›'; margin-right: 6px; color: var(--le-field); }
.le-title-row { display: flex; align-items: center; gap: 8px; }
.le-title-row .le-title { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.le-subject-actions { display: flex; flex: none; align-items: center; gap: 4px; }
.le-subject-actions:empty { display: none; }
.le-head-btn { display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 1px solid var(--le-line); border-radius: 9px; background: #fff; color: var(--le-body); cursor: pointer; }
.le-head-btn:hover { background: var(--le-soft); color: var(--le-ink); }
.le-head-btn--danger { color: var(--le-danger); }
.le-head-btn--danger:hover { background: rgba(225,29,72,.08); color: var(--le-danger); }
.le-head-btn--ai { display: inline-flex; align-items: center; white-space: nowrap; gap: 6px; width: auto; padding: 0 11px; border-radius: 999px; font: inherit; font-size: 13px; font-weight: 500; }
.le-proxied { display: none !important; }
.le-sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.le-drawer .le-subject { padding: 14px 20px 10px; }
.le-drawer .le-fields { padding: 16px 20px; gap: 14px; }
.le-style-group.le-style-flat { padding: 0; border-top: 0; }
.le-style-flat > summary { display: none; }
.le-style-flat > :not(summary) { margin-top: 0; }
.le-style-part { display: flex; flex-direction: column; gap: 0; padding-top: 10px; margin-top: 4px; border-top: 1px solid var(--le-line); }
.le-style-part + .le-style-part { margin-top: 10px; }
.le-style-head { padding: 0 0 4px; font-size: 13px; font-weight: 700; color: var(--le-ink); }
.le-field.le-style-row { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 6px 12px; padding: 5px 0; font-weight: 500; }
.le-style-row > .le-input { width: 190px; min-width: 0; max-width: 100%; height: 36px; padding-top: 6px; padding-bottom: 6px; }
.le-style-row > .le-row { justify-content: flex-end; flex-wrap: nowrap; gap: 8px; }
.le-style-row .le-color { width: 38px; height: 32px; }
.le-style-row > .le-hint, .le-style-row > .le-default { grid-column: 1 / -1; }
.le-field.le-style-row:has(.le-ways) { display: flex; flex-direction: column; align-items: stretch; }
.le-style-part--layout .le-card-setting { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 6px 12px; padding: 5px 0; }
.le-style-part--layout .le-card-setting > .le-label { margin: 0; font-weight: 500; }
.le-style-part--layout .le-card-setting > .le-input { width: 190px; min-width: 0; max-width: 100%; height: 36px; padding-top: 6px; padding-bottom: 6px; }
.le-seg { display: flex; gap: 2px; padding: 2px; border-radius: 9px; background: var(--le-soft); }
.le-seg > button { padding: 6px 10px; border: 0; border-radius: 7px; background: transparent; color: var(--le-muted); font: inherit; font-size: 12px; font-weight: 500; white-space: nowrap; cursor: pointer; }
.le-seg > button:hover { color: var(--le-ink); }
.le-seg > button.is-on { background: #fff; color: var(--le-ink); box-shadow: 0 1px 2px rgba(11,12,15,.14); }
.le-seg-select { position: absolute !important; right: 0; width: 1px !important; min-width: 0 !important; height: 1px !important; padding: 0 !important; border: 0 !important; opacity: 0; pointer-events: none; }
.le-drawer .le-more-space > summary { display: flex; align-items: center; gap: 6px; padding: 6px 0; font-size: 12px; font-weight: 600; color: var(--le-accent); cursor: pointer; list-style: none; }
.le-more-space > summary::-webkit-details-marker { display: none; }
.le-drawer .le-more-space > summary::after { content: ''; width: 6px; height: 6px; border-right: 1.6px solid currentColor; border-bottom: 1.6px solid currentColor; transform: rotate(45deg) translateY(-2px); }
.le-drawer .le-more-space[open] > summary::after { transform: rotate(-135deg) translateY(-1px); }
.le-more-space[open] > summary { margin-bottom: 2px; }
.le-close {
  cursor: pointer; width: 32px; height: 32px; flex: none; border-radius: 10px;
  border: 1px solid var(--le-line); background: #fff; color: var(--le-body);
  font-size: 17px; line-height: 1; transition: background .15s ease, color .15s ease;
}
.le-close:hover { background: var(--le-soft); color: var(--le-ink); }
.le-fields { flex: 1; overflow: auto; padding: 22px 24px; display: flex; flex-direction: column; gap: 18px; }
/*
 * Nothing in this column gets squeezed; the column scrolls instead.
 *
 * A flex child shrinks by default, so every fixed height in here was a
 * suggestion that held only while the panel was short enough. The image
 * preview is 190px tall and was measured at 2px — its own borders, nothing in
 * between — so a client replacing a picture could not see the picture they
 * were replacing. Nothing errored and the field worked; it was simply blank.
 *
 * It appeared the day the panel started showing an element's styling and its
 * contents as well as its own fields, which made panels tall enough to
 * overflow. The height was never really being honoured — it just had not been
 * asked to prove it yet.
 */
.le-fields > * { flex-shrink: 0; }
.le-foot {
  display: flex; align-items: center; justify-content: flex-end; gap: 10px;
  padding: 14px 24px; border-top: 1px solid var(--le-line); background: var(--le-soft);
}
.le-btn-outline {
  cursor: pointer; border: 1px solid var(--le-field); background: #fff; color: var(--le-body);
  border-radius: 999px; padding: 10px 18px; font-size: 13px; font-weight: 600; transition: background .15s ease, border-color .15s ease;
}
.le-btn-outline:hover { background: var(--le-soft); border-color: var(--le-muted); }
.le-btn-danger {
  cursor: pointer; border: 1px solid rgba(225,29,72,.3); background: rgba(225,29,72,.05);
  color: var(--le-danger); border-radius: 999px; padding: 8px 16px; font-size: 13px; font-weight: 600; transition: background .15s ease;
}
.le-btn-danger:hover { background: rgba(225,29,72,.12); }
.le-btn-danger.le-start { margin-right: auto; }
.le-btn-danger--small { padding: 4px 12px; font-size: 12px; }
/* Owner, 11 Dec 2026: "delete should always be a danger, not just like regular text": a remove or delete is a red button, its × red too */
.le-chip-x, .le-product-photo-remove { color: var(--le-danger) !important; }
/* what a window asking "Delete ...?" is about: the words quoted, or the picture */
.le-ask-shows { margin: 0; padding: 12px 14px; border: 1px solid var(--le-line); border-radius: 10px; background: var(--le-soft); color: var(--le-ink); font-size: 14px; line-height: 1.5; max-height: 168px; overflow: auto; overflow-wrap: anywhere; }
.le-ask-shows img { display: block; max-width: 100%; max-height: 150px; border-radius: 8px; object-fit: contain; }
/* Delete for one part, last in its panel and set apart, as a section's Delete is */
.le-table-links { display: grid; gap: 6px; border-top: 1px solid var(--le-line); padding-top: 14px; margin-top: 4px; }
.le-table-link { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.le-table-link-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; color: var(--le-ink); }
.le-part-delete { display: flex; border-top: 1px solid var(--le-line); padding-top: 16px; }
.le-hidden { display: none !important; }

/* ---- fields ---- */
.le-field { display: flex; flex-direction: column; gap: 7px; font-size: 13px; font-weight: 600; color: var(--le-body); }
.le-field.le-divided { border-top: 1px solid var(--le-line); padding-top: 18px; }
/* New post (live-edit.js newPostForm): its fields spaced as the panel's own are, each with its help under it */
.le-new-post { display: flex; flex-direction: column; gap: 22px; }
.le-new-post > .le-hint:first-child { margin: 0 0 2px; }
.le-new-post .le-field .le-hint { margin: 0; font-weight: 400; line-height: 1.45; }
.le-new-post .le-field select, .le-new-post .le-field input { width: 100%; }
.le-new-post .le-field input[aria-label="New category"] { margin-top: 4px; }
.le-new-post > .le-row { margin-top: 6px; padding-top: 18px; border-top: 1px solid var(--le-line); }
.le-new-post-said:empty { display: none; }
/* A post's settings (live-edit.js postSettingsForm): Status as three choices, each with its line, the time under Scheduled */
fieldset.le-post-status { border: 0; margin: 0; padding: 0; min-inline-size: 0; gap: 10px; }
fieldset.le-post-status > legend { padding: 0; margin-bottom: 8px; font-weight: 600; }
.le-post-status .le-radio { display: flex; gap: 10px; align-items: flex-start; font-weight: 400; cursor: pointer; }
.le-new-post .le-post-status .le-radio input { appearance: auto; -webkit-appearance: radio; flex: none; width: 18px; height: 18px; min-height: 0; padding: 0; border: 0; border-radius: 50%; margin: 1px 0 0; box-shadow: none; background: none; accent-color: var(--le-ink, #111); }
.le-post-status .le-radio > span { display: flex; flex-direction: column; gap: 2px; }
.le-post-status .le-radio strong { font-weight: 600; color: var(--le-ink); }
.le-new-post .le-post-status select + input { margin-top: 8px; }
.le-post-when[hidden], .le-new-post [hidden] { display: none !important; }
.le-post-when { border: 0; padding: 0; margin: 4px 0 0; min-inline-size: 0; }
.le-post-when > legend { padding: 0; margin-bottom: 8px; font-weight: 600; }
.le-post-when-row { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 10px; }
.le-post-when-part { display: flex; flex-direction: column; gap: 4px; font-size: 13px; font-weight: 500; }
.le-post-when-part input { width: 100%; }
/* A list from a link (connected-list.js): its fields spaced as the panel's own, each label close to its box and apart from the next field. */
.le-connected, .le-connected-matches { display: flex; flex-direction: column; gap: 16px; }
.le-connected:empty, .le-connected-matches:empty { display: none; }
.le-connected > .le-hint, .le-connected-matches > .le-hint, .le-connected-preview .le-hint { margin: 0; }
.le-connected > .le-row, .le-connected-matches > .le-row { margin: 0; }
.le-connected .le-link-btn { align-self: flex-start; }
.le-connected-preview { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; border: 1px solid var(--le-line); border-radius: 10px; }
.le-connected-preview .le-section-heading { margin: 0 0 4px; }
.le-connected-photo { display: flex; align-items: center; gap: 10px; }
.le-connected-photo img, .le-connected-row img { width: 48px; height: 36px; object-fit: cover; border-radius: 6px; flex: none; background: var(--le-line); }
.le-connected-row { display: flex; align-items: center; gap: 10px; }
.le-connected-plan { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
.le-connected-plan > .le-hint { margin: 0; }
.le-input {
  width: 100%; border: 1px solid var(--le-field); border-radius: 12px; background: #fff;
  padding: 11px 14px; font-size: 14px; font-weight: 400; letter-spacing: normal; text-transform: none;
  color: var(--le-ink); outline: none; resize: vertical; transition: border-color .15s ease, box-shadow .15s ease;
}
.le-input::placeholder { color: #aab4c2; }
/* The text box holds the client's own words, so it reads like a page rather
   than a form control: a longer measure, room to breathe, and a surface that
   lifts to white as they type. */
.le-prose {
  font-size: 14px; line-height: 1.65; padding: 14px 16px; min-height: 76px;
  background: var(--le-soft); border-radius: 14px; resize: none; overflow: hidden;
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
}
.le-prose:hover { background: #fff; }
.le-prose:focus { background: #fff; }
/* The address sits beside the words, so it is built from the same surface:
   one field, not a form control bolted under a designed one. */
.le-link {
  font-size: 14px; padding: 13px 16px; border-radius: 14px; background: var(--le-soft);
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
}
.le-link:hover, .le-link:focus { background: #fff; }
.le-input:focus { border-color: var(--le-accent); box-shadow: 0 0 0 4px var(--le-accent-soft); }
.le-icon-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(52px, 1fr));
    gap: 6px;
    padding: 4px 2px;
}
.le-icon-choice {
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    font-size: 17px;
    color: var(--le-muted);
    background: #eef1f4;
    border: 1px solid transparent;
    border-radius: 10px;
    cursor: pointer;
    transition: background .15s ease, border-color .15s ease, color .15s ease, transform .15s ease, box-shadow .15s ease;
}
/* At rest every icon is quiet and grey; the one under the pointer (or the keyboard) comes alive. */
.le-icon-choice > svg, .le-icon-choice > img { filter: grayscale(1); opacity: .75; transition: filter .15s ease, opacity .15s ease; }
.le-icon-choice:hover, .le-icon-choice:focus-visible {
    color: var(--le-ink); background: #fff; border-color: var(--le-accent);
    box-shadow: 0 2px 8px rgba(15, 23, 42, .08); transform: translateY(-1px);
}
.le-icon-choice:hover > svg, .le-icon-choice:focus-visible > svg, .le-icon-choice:hover > img, .le-icon-choice:focus-visible > img,
.le-icon-choice.is-current > svg, .le-icon-choice.is-current > img { filter: none; opacity: 1; }
.le-icon-choice.is-current { color: var(--le-ink); background: #fff; border-color: var(--le-accent); box-shadow: inset 0 0 0 1px var(--le-accent); }
/* A drawing made to sit on a dark band (white lines) keeps a dark tile, so it can be seen at all. */
.le-icon-choice.is-light, .le-icon-choice.is-light:hover, .le-icon-choice.is-light:focus-visible, .le-icon-choice.is-light.is-current { background: #475569; color: #fff; }
@media (prefers-reduced-motion: reduce) { .le-icon-choice, .le-icon-choice > svg { transition: none; } .le-icon-choice:hover { transform: none; } }
/* The glyph is drawn with the page's icon font, set inline per element. */
.le-icon-choice { line-height: 1; }
/* The publish button inside the panel. Same blue as the one on the bar,
   because it does the same thing; it was left carrying dark green text from
   when the accent was green, which on blue is close to unreadable. */
.le-btn-publish {
  border: none; background: var(--le-blue); color: #fff; font-weight: 600;
  border-radius: 999px; padding: 8px 16px; cursor: pointer; font-size: 13px;
  transition: filter .15s ease;
}
.le-btn-publish:hover { filter: brightness(1.06); }
.le-btn-publish:disabled { opacity: .5; cursor: default; filter: none; }
.le-immediate {
  margin-top: 10px; padding: 10px 12px; border-radius: 10px;
  background: #fff8e6; border: 1px solid #f0dfae; color: #7a5b12;
}
.le-hint { font-size: 12px; font-weight: 400; letter-spacing: normal; text-transform: none; color: var(--le-muted); }
.le-section-heading {
  margin-top: 4px; border-top: 1px solid var(--le-line); padding-top: 18px;
  font-size: 14px; font-weight: 600; color: var(--le-ink);
}
.le-section-heading + .le-section-heading,
.le-section-heading + .le-item-actions .le-section-heading,
.le-fields > .le-section-heading:first-child { border-top: 0; padding-top: 0; }
.le-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.le-label { font-size: 13px; font-weight: 600; color: var(--le-body); letter-spacing: normal; text-transform: none; }
.le-card-settings { display: grid; gap: 12px; }
.le-shop-section { display: grid; gap: 10px; padding: 4px 0 18px; border-bottom: 1px solid var(--le-line); margin-bottom: 16px; }
.le-shop-heading { margin: 0; font-size: 14px; font-weight: 600; color: var(--le-ink); }
.le-shop-subheading { margin: 14px 0 6px; font-size: 13px; font-weight: 600; color: var(--le-ink); }
.le-shop-codes { display: grid; gap: 8px; }
.le-shop-code-list { display: grid; gap: 10px; }
.le-shop-code-used { margin: 0; }
.le-shop-pay-on-delivery { margin-top: 4px; }
.le-shop-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.le-shop-row { display: grid; gap: 2px; font-size: 13px; color: var(--le-body); }
.le-shop-category { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--le-line); }
.le-shop-category:last-child { border-bottom: 0; }
.le-shop-category.le-category-card { display: block; }
/* a sectioned Shop tab: one section at a time, chosen from a tab bar (shop.js showOneSectionAtATime; owner, 16 Dec 2026,
   of the chips: "i prefer segments or proper tab"): one row, the chosen one underlined, kept in view while the part scrolls */
.le-shop-chips { position: sticky; top: 0; z-index: 2; display: flex; gap: 22px; margin: 0 0 18px; background: #fff; box-shadow: 0 -24px 0 #fff; border-bottom: 1px solid var(--le-line); overflow-x: auto; scrollbar-width: none; }
.le-shop-chips::-webkit-scrollbar { display: none; }
.le-shop-chip { flex: none; white-space: nowrap; min-height: 46px; padding: 0; margin-bottom: -1px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--le-muted); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.le-shop-chip:hover { color: var(--le-ink); }
.le-shop-chip.is-on { color: var(--le-ink); border-bottom-color: var(--le-ink); }
.le-shop-chip:focus-visible { outline: 2px solid var(--le-accent, #1b6ef3); outline-offset: -2px; }
/* a form's button with Cancel beside it (shop.js cancelBeside) */
.le-shop-form-actions { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
/* each product in a section's collection, with its price */
.le-shop-things { list-style: none; margin: 8px 0 4px; padding: 0; display: grid; gap: 2px; }
.le-shop-thing { display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; border-top: 1px solid var(--le-line); font-size: 14px; }
.le-shop-thing:first-child { border-top: 0; }
.le-shop-thing-name { min-width: 0; overflow-wrap: anywhere; }
.le-shop-thing-price { color: var(--le-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
.le-shop-thing { align-items: center; }
.le-shop-thing-name { flex: 1; }
.le-shop-thing-tools { display: inline-flex; gap: 4px; flex: none; }
.le-shop-thing-tools .le-icon-btn { width: 32px; height: 32px; }
.le-shop-offered-on { margin: 6px 0 0; }
.le-shop-category.le-flash { outline: 2px solid var(--le-accent, #1a73e8); outline-offset: 2px; border-radius: 10px; transition: outline-color .4s; }
.le-shop-product > .le-shop-name { flex: 1 1 0; min-width: 0; }
.le-shop-product > .le-shop-unlisted { flex-basis: 100%; }
.le-category-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.le-category-photo { flex: none; width: 44px; height: 44px; padding: 0; border: 1px dashed var(--le-line, #d4d4d8); border-radius: 10px; background: var(--le-soft, #f4f4f5); overflow: hidden; cursor: pointer; display: grid; place-items: center; font: inherit; font-size: 11px; line-height: 1.2; color: var(--le-muted, #52525b); }
.le-category-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.le-category-photo:not(.is-empty) { border-style: solid; }
.le-category-photo:hover, .le-category-photo:focus-visible { border-color: var(--le-accent, #2563eb); }
.le-category-photo.is-saving { opacity: .5; cursor: progress; }
.le-category-edit { display: grid; gap: 4px; margin-top: 6px; }
.le-category-edit-title { margin: 0; }
.le-category-edit textarea.le-category-about { resize: vertical; min-height: 56px; }
.le-category-photo-row { display: flex; align-items: center; gap: 10px; }
.le-category-photo-thumb { width: 56px; height: 56px; object-fit: cover; border-radius: 10px; border: 1px solid var(--le-line, #e4e4e7); }
.le-category-photo-thumb[hidden] { display: none; }
.le-category-head .le-category-title { flex: 1 1 auto; min-width: 0; }
.le-category-title { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding-top: 4px; }
.le-category-title .le-shop-count { font-size: 13px; }
.le-category-title .le-shop-place { display: block; font-size: 11px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--le-muted, #6b7280); }
.le-shop-new-collection { display: grid; gap: 14px; margin-top: 12px; }
.le-shop-new-collection[hidden] { display: none; }
.le-shop-new-collection .le-input { width: 100%; }
.le-shop-new-collection .le-shop-new-collection-go { justify-self: start; }
.le-shop-new-collection-place { border: 0; padding: 0; margin: 0; display: grid; gap: 4px; }
.le-shop-new-collection-place .le-label { margin-bottom: 4px; }
.le-shop-new-collection-place .le-check { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
.le-category-icons { display: inline-flex; gap: 2px; flex: none; }
.le-category-head .le-category-name { flex: 1 1 0; min-width: 0; width: 0; padding: 8px 12px; }
.le-category-head .le-shop-actions { flex: none; flex-basis: auto; flex-wrap: nowrap; align-items: center; gap: 4px 12px; }
.le-category-rename-save { padding: 7px 14px; }
.le-category-actions { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 8px; }
.le-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--le-ink); cursor: pointer; flex: none; }
.le-icon-btn:hover { background: rgba(0,0,0,.06); }
.le-icon-btn:focus-visible { outline: 2px solid var(--le-ink); outline-offset: 1px; }
.le-icon-btn--danger { color: var(--le-danger); }
.le-icon-btn--danger:hover { background: rgba(192,57,43,.1); }
.le-new-category-btn { margin-top: 4px; }
.le-new-category { display: grid; gap: 14px; }
.le-category-starts { margin: 0; }
.le-shop-category, .le-shop-product { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 8px 0; border-bottom: 1px solid var(--le-line); }
.le-shop-category:last-child, .le-shop-product:last-child { border-bottom: 0; }
.le-shop-name { color: var(--le-ink); font-weight: 600; font-size: 14px; margin-right: auto; overflow-wrap: anywhere; }
.le-shop-count { margin: 0; }
.le-shop-actions { display: flex; flex-wrap: wrap; gap: 4px 14px; flex-basis: 100%; }
.le-shop-download { display: grid; gap: 6px; flex-basis: 100%; min-width: 0; }
.le-shop-download-file { margin: 0; overflow-wrap: anywhere; }
.le-shop-section .le-link-btn { padding: 6px 2px; color: var(--le-ink); font-size: 13px; font-weight: 600; text-decoration: none; justify-self: start; }
.le-shop-section .le-link-btn:hover { text-decoration: underline; }
/* a link that deletes reads as one: red, as the bin is */
.le-link-btn.le-danger, .le-shop-section .le-link-btn.le-danger { color: var(--le-danger); }
.le-shop-section .le-shop-remove { color: var(--le-danger); justify-self: start; }
.le-shop-choice { display: grid; gap: 10px; margin: 0; padding: 12px; border: 1px solid var(--le-line); border-radius: 10px; }
.le-shop-choice legend { padding: 0 4px; }
.le-shop-choice-name { margin: 0; font-size: 14px; font-weight: 600; color: var(--le-ink); }
.le-shop-new-product { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; gap: 12px; padding: 12px; border: 1px solid var(--le-line); border-radius: 10px; background: var(--le-soft); }
/* The upload box's one-line hint is cut with "…", which only works where every box around it may shrink: a grid's own
   column grows to the line's full width otherwise, and the Shop tab ran past a phone's screen (owner, 2 Nov 2026: "on
   live edit, add new product create a scroll"). */
.le-shop-new-product > *, .le-shop-new-categories { min-width: 0; }
.le-shop-new-product[hidden] { display: none; }
.le-shop-new-categories { display: grid; gap: 2px; margin: 0; padding: 0; border: 0; }
.le-shop-new-go { justify-self: start; }
.le-shop-layouts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.le-shop-layout { position: relative; display: grid; gap: 8px; padding: 10px; border: 1px solid var(--le-field); border-radius: 10px; cursor: pointer; font-size: 13px; color: var(--le-body); }
.le-shop-layout:has(input:checked) { border-color: var(--le-ink); }
.le-shop-layout:has(input:focus-visible) { outline: 2px solid var(--le-ink); outline-offset: 2px; }
.le-shop-layout input { position: absolute; opacity: 0; pointer-events: none; }
.le-shop-layout.is-locked { cursor: not-allowed; opacity: .6; }
.le-shop-layout-words { display: grid; gap: 2px; }
.le-shop-layout-words strong { color: var(--le-ink); }
.le-shop-layout-words .le-hint { margin: 0; }
.le-shop-layout-plan { justify-self: start; padding: 1px 8px; border-radius: 999px; background: var(--le-soft); font-size: 12px; font-weight: 600; }
.le-shop-layout-drawing { display: grid; gap: 4px; height: 64px; padding: 6px; border-radius: 6px; background: var(--le-soft); }
.le-shop-layout-drawing.is-top { grid-template-rows: 10px 1fr; }
.le-shop-layout-drawing.is-side { grid-template-columns: 26% 1fr; }
.le-shop-layout-filters { border-radius: 3px; background: var(--le-ink); opacity: .45; }
.le-shop-layout-grid { border-radius: 3px; background: repeating-linear-gradient(90deg, var(--le-field) 0 22%, transparent 22% 26%); }
.le-product-picker { display: grid; gap: 8px; }
.le-product-picker-head { display: flex; align-items: baseline; justify-content: space-between; }
.le-product-list { display: grid; gap: 2px; max-height: 260px; overflow-y: auto; padding: 4px; border: 1px solid var(--le-field); border-radius: 10px; }
.le-product-row { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 0 10px; border-radius: 8px; cursor: pointer; font-size: 14px; color: var(--le-ink); }
.le-product-row:hover { background: var(--le-soft); }
.le-product-row input { width: 18px; height: 18px; margin: 0; accent-color: var(--le-accent); flex: none; }
.le-product-row[hidden] { display: none; }
.le-import-btn { margin-top: 10px; }
.le-undo-import { margin-top: 6px; }
.le-import-steps { display: grid; gap: 18px; margin: 0; padding-left: 20px; }
.le-import-steps > li { display: grid; gap: 6px; }
.le-import-steps strong { color: var(--le-ink); font-size: 14px; }
.le-import-steps .le-hint { margin: 0; }
.le-import-sample { justify-self: start; text-decoration: none; display: inline-flex; align-items: center; }
.le-import-columns { display: grid; gap: 6px; margin: 2px 0 0; padding: 0; list-style: none; font-size: 13px; color: var(--le-body); }
.le-import-columns code { font: 600 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace; padding: 1px 6px; border-radius: 5px; background: var(--le-soft); color: var(--le-ink); }
.le-import-file { font: inherit; font-size: 13px; }
.le-import-report { margin-top: 16px; display: grid; gap: 8px; }
.le-import-summary { margin: 0; font-weight: 600; color: var(--le-ink); }
.le-import-ready { display: grid; gap: 2px; margin: 0; padding: 4px; list-style: none; max-height: 220px; overflow-y: auto; border: 1px solid var(--le-field); border-radius: 10px; }
.le-import-ready li { display: grid; grid-template-columns: 1fr auto; gap: 0 12px; padding: 7px 10px; font-size: 13px; }
.le-import-ready .le-hint { grid-column: 1 / -1; margin: 0; }
.le-import-name { color: var(--le-ink); font-weight: 600; }
.le-import-problems { margin: 0; padding-left: 18px; color: #A1260D; font-size: 13px; display: grid; gap: 4px; }
/* The Search tab's collections and their table (collections-panel.js). */
.le-collection { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 8px 0; border-bottom: 1px solid var(--le-line); }
.le-collection:last-child { border-bottom: 0; }
.le-collection-table .le-modal-body { padding: 0 24px 16px; overflow: auto; display: flex; flex-direction: column; gap: 12px; }
.le-collection-table .le-link-btn { color: var(--le-ink); font-size: 13px; font-weight: 600; text-decoration: none; }
.le-table-tools { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; position: sticky; top: 0; z-index: 2; padding: 12px 0 8px; background: #fff; }
.le-table-find { flex: 1 1 220px; min-width: 0; max-width: 360px; }
.le-table-scroll { overflow: auto; border: 1px solid var(--le-line); border-radius: 10px; flex: 1 1 auto; min-height: 160px; }
.le-table { border-collapse: separate; border-spacing: 0; font-size: 13px; min-width: 100%; }
.le-table th { position: sticky; top: 0; z-index: 1; background: var(--le-soft); text-align: left; font-weight: 600; color: var(--le-ink); padding: 8px 10px; border-bottom: 1px solid var(--le-line); white-space: nowrap; }
.le-table-type { display: block; font-weight: 400; font-size: 12px; color: var(--le-muted); }
.le-table td { padding: 4px 6px; border-bottom: 1px solid var(--le-line); vertical-align: middle; }
.le-table .le-cell { min-width: 120px; width: 100%; padding: 6px 8px; font-size: 13px; }
.le-table .le-cell[aria-invalid="true"] { border-color: var(--le-danger); box-shadow: 0 0 0 1px var(--le-danger); }
.le-table .le-cell-check { width: 18px; height: 18px; accent-color: var(--le-accent); }
.le-table-actions { white-space: nowrap; }
.le-table-delete { color: var(--le-danger) !important; }
.le-table-more { align-self: center; }
.le-table-more[hidden] { display: none; }
.le-table-why { display: grid; gap: 4px; }
.le-table-status { margin-right: auto; }
/* the collection editor's own list of fields: its own class, since .le-fields is every panel's body and a grid there
   stretched each row to fill the drawer (owner, 7 Nov 2026: "unnecessary spaces between the text and AI credits") */
.le-collection-fields { display: grid; gap: 12px; padding-top: 12px; }
.le-fields-list { display: grid; gap: 10px; margin: 0; padding-left: 22px; }
.le-field-row { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 6px 10px; padding: 10px; border: 1px solid var(--le-line); border-radius: 10px; }
.le-field-row > .le-hint, .le-field-row > .le-check, .le-field-row > .le-shop-actions, .le-field-options { grid-column: 1 / -1; margin: 0; }
.le-field-row .le-link-btn { color: var(--le-ink); font-weight: 600; text-decoration: none; }
.le-field-row .le-shop-remove { color: var(--le-danger); }
.le-import-map { border-collapse: collapse; font-size: 13px; width: 100%; }
.le-import-map th { text-align: left; font-weight: 600; color: var(--le-ink); padding: 6px 10px 6px 0; overflow-wrap: anywhere; }
.le-import-map td { padding: 4px 6px; }
.le-import-map .le-hint { margin: 0; }
.le-import-how { display: grid; gap: 2px; margin: 8px 0 0; padding: 0; border: 0; }
.le-import-plan { display: grid; gap: 10px; margin-top: 14px; }
.le-new-collection { display: grid; gap: 8px; margin-top: 18px; }
@media (max-width: 640px) {
  .le-collection-table .le-modal-body { padding: 0 12px 12px; }
  .le-field-row { grid-template-columns: minmax(0, 1fr); }
  .le-import-map, .le-import-map tbody, .le-import-map tr, .le-import-map th, .le-import-map td { display: block; }
  .le-import-map tr { padding: 8px 0; border-bottom: 1px solid var(--le-line); }
}
.le-card-setting { display: grid; gap: 6px; }
.le-card-setting > .le-label, .le-card-setting > .le-hint { margin: 0; }
.le-card-setting-boxes { display: grid; gap: 4px; }
.le-card-setting-boxes[hidden], .le-card-setting .le-hint[hidden] { display: none; }
.le-finder { position: fixed; left: 16px; bottom: 84px; z-index: 2147483000; display: flex; flex-direction: column; align-items: flex-start; gap: 8px; max-width: min(320px, calc(100vw - 32px)); }
.le-finder-pill { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 10px; align-items: center; padding: 10px 14px; border: 0; border-radius: 14px; background: #111; color: #fff; text-align: left; font: inherit; cursor: pointer; box-shadow: 0 6px 20px rgba(0, 0, 0, .18); }
.le-finder-pill:hover, .le-finder-pill:focus-visible { background: #222; outline: 2px solid #1B6EF3; outline-offset: 2px; }
.le-finder-pill svg { grid-row: span 2; color: #8fb6ff; }
.le-finder-name { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.le-finder-meta { font-size: 12px; color: #b9c0cc; }
.le-finder-pill.is-open { background: #1B6EF3; }
.le-finder.is-many { gap: 6px; }
.le-finder.is-many .le-finder-pill { padding: 8px 12px; }
.le-finder.is-many:not(.is-expanded) .le-finder-pill { display: none; }
.le-finder.is-many .le-finder-meta { display: none; }
.le-finder.is-many .le-finder-pill.is-open .le-finder-meta { display: block; }
.le-finder-toggle { display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px; border: 0; border-radius: 999px; background: #111; color: #fff; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: 0 6px 20px rgba(0, 0, 0, .18); max-width: 100%; }
.le-finder-toggle span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.le-finder-toggle svg { color: #8fb6ff; flex: none; }
.le-finder-toggle.is-open { background: #1B6EF3; }
.le-finder-toggle.is-open svg { color: #fff; }
.le-finder-toggle:hover, .le-finder-toggle:focus-visible { outline: 2px solid #1B6EF3; outline-offset: 2px; }
.le-finder-pill.is-open svg, .le-finder-pill.is-open .le-finder-meta { color: #fff; }
@media (max-width: 760px) {
  .le-finder { bottom: 96px; left: 12px; }
  /* above the Ask AI box, which spans a phone just over the bar: under it a press on the pill opened Ask AI, so a pop-up,
     the cart or a notice could not be reached on a phone (Safari and phones walk, iPhone and Pixel sizes, 1 Jan 2027) */
  .le-ask-dock:not([hidden]) ~ .le-finder { bottom: 146px; }
  /* an open panel is a sheet over the lower half: the pills step aside until it closes, as the bar and the Ask AI box do
     (they lay over its tabs and fields, and pressing a field under them pressed a pill) */
  :host(.le-drawer-open) .le-finder { display: none; }
}
.le-check { display: flex; align-items: center; gap: 8px; min-height: 32px; font-size: 13px; color: var(--le-body); cursor: pointer; }
.le-check input { width: 18px; height: 18px; margin: 0; accent-color: var(--le-accent, var(--le-ink)); }
.le-chip-btn {
  cursor: pointer; border: 1px solid var(--le-field); background: #fff; color: var(--le-body);
  border-radius: 999px; padding: 8px 14px; font-size: 12px; font-weight: 600; transition: background .15s ease, border-color .15s ease;
}
.le-chip-btn:hover { background: var(--le-soft); border-color: var(--le-accent); color: var(--le-accent); }
/* A link drawn as a button (the Shop tab's "Open the checkout page") centres its words as a button does. */
a.le-chip-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; text-align: center; text-decoration: none; }
/* A list at the size its design holds: the button stays, greyed, and the hint
   under it says why, rather than the button vanishing without a word. */
.le-chip-btn:disabled, .le-btn-danger:disabled { opacity: .45; cursor: not-allowed; background: transparent; border-color: var(--le-line); color: inherit; }
.le-builder-intro { margin: 0 0 14px; padding: 10px 12px; border: 1px solid var(--le-line); border-radius: 10px; background: var(--le-soft); line-height: 1.5; }
.le-builder-spacing { display: grid; gap: 8px; margin: 0 0 16px; }
.le-embed-appearance { display: grid; gap: 8px; margin: 14px 0; padding: 14px 0; border-top: 1px solid var(--le-line); border-bottom: 1px solid var(--le-line); }
.le-embed-appearance .le-section-heading, .le-embed-appearance .le-hint { margin: 0; }
.le-embed-actions { position: sticky; bottom: -12px; z-index: 1; display: flex; justify-content: flex-end; margin-top: 14px; padding: 12px 0 4px; border-top: 1px solid var(--le-line); background: var(--le-paper, #fff); }
.le-embed-save { min-width: 132px; }
.le-builder-layouts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.le-builder-layout { display: grid; gap: 8px; min-width: 0; padding: 10px; cursor: pointer; border: 1px solid var(--le-line); border-radius: 12px; background: #fff; color: var(--le-ink); font-size: 13px; font-weight: 600; text-align: left; transition: border-color .15s ease, background .15s ease, box-shadow .15s ease; }
.le-builder-layout:hover { border-color: var(--le-ink); background: var(--le-soft); box-shadow: 0 2px 8px rgba(11,12,15,.06); }
.le-builder-layout-preview { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); gap: 5px; height: 48px; padding: 5px; border: 1px solid var(--le-line); border-radius: 7px; background: #fff; }
.le-builder-layout-cell { border: 1px solid #cfd3da; border-radius: 4px; background: linear-gradient(180deg, #fff 0 27%, #f0f2f5 27% 35%, #fff 35%); }
.le-builder-blocks { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.le-builder-block { display: grid; min-height: 78px; align-content: center; justify-items: center; gap: 7px; padding: 9px 4px; cursor: grab; border: 1px solid var(--le-line); border-radius: 12px; background: #fff; color: var(--le-body); font-size: 12px; font-weight: 600; transition: border-color .15s ease, background .15s ease, color .15s ease, transform .15s ease; }
.le-builder-block:hover, .le-builder-block:focus-visible { border-color: var(--le-ink); background: var(--le-soft); color: var(--le-ink); }
.le-builder-block:active { cursor: grabbing; transform: scale(.98); }
.le-builder-block-icon { display: grid; width: 34px; height: 34px; place-items: center; border-radius: 9px; background: var(--le-soft); color: var(--le-ink); }
.le-builder-block-icon svg { display: block; width: 22px; height: 22px; }
.le-builder-blocks-title { margin-top: 16px; }
.le-builder-group { margin: 14px 0 6px; font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--le-muted, #6b6d73); }
/* The Add panel (direction A): a search, then Blocks / Sections / Pages / Site-wide as one segmented row, then rows. */
.le-add-head { position: sticky; top: 0; z-index: 2; display: flex; flex-direction: column; gap: 10px; padding-bottom: 10px; background: #fff; }
.le-add-panes { display: flex; gap: 4px; padding: 4px; border-radius: 10px; background: var(--le-soft, #f1f0ec); }
.le-add-pane { flex: 1 1 0; min-width: 0; min-height: 36px; border: 0; border-radius: 7px; background: transparent; font: inherit; font-size: 13px; color: var(--le-muted, #45474d); cursor: pointer; white-space: nowrap; }
.le-add-pane[aria-selected="true"] { background: #fff; color: var(--le-ink, #1b1c1e); font-weight: 600; box-shadow: 0 1px 2px rgba(0,0,0,.1); }
.le-add-pane:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-add-rows { display: flex; flex-direction: column; gap: 6px; }
.le-add-row { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; width: 100%; min-height: 44px; padding: 10px 12px; border: 1px solid var(--le-line, #dcd9d0); border-radius: 8px; background: #fff; font: inherit; text-align: left; color: var(--le-ink, #1b1c1e); cursor: pointer; }
.le-add-row:hover:not(:disabled) { background: var(--le-soft, #f1f0ec); }
.le-add-row:focus-visible { outline: none; border-color: var(--le-accent); box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-add-row:disabled { opacity: .55; cursor: default; }
.le-add-row-name { font-size: 14px; font-weight: 500; }
.le-add-row-meta { font-size: 12px; color: var(--le-muted, #6b6d73); }
.le-insert.is-drop-guide, .le-insert.is-drop-guide * { pointer-events: none !important; }
.le-builder-layout:focus-visible, .le-builder-block:focus-visible { outline: 2px solid var(--le-blue); outline-offset: 2px; }
.le-color { width: 56px; height: 38px; cursor: pointer; border: 1px solid var(--le-field); border-radius: 10px; background: #fff; padding: 3px; }
.le-range { display: block; width: 100%; accent-color: var(--le-accent, #2563eb); cursor: pointer; }
.le-range-value { align-self: flex-end; color: var(--le-muted); font-size: 12px; font-weight: 400; }
.le-default { display: flex; align-items: center; gap: 6px; cursor: pointer; font-size: 12px; font-weight: 400; letter-spacing: normal; text-transform: none; color: var(--le-muted); }
.le-tools { display: flex; align-items: center; gap: 5px; }
.le-tool { height: 28px; min-width: 28px; cursor: pointer; border: 1px solid var(--le-field); border-radius: 8px; background: #fff; color: var(--le-body); padding: 0 7px; font-size: 12px; transition: background .15s ease; }
.le-tool:hover { background: var(--le-soft); }
.le-tool.is-bold { font-weight: 600; }
.le-tool.is-italic { font-style: italic; }
.le-icons { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
.le-icon { display: flex; height: 40px; cursor: pointer; align-items: center; justify-content: center; border: 1px solid transparent; border-radius: 10px; background: #eef1f4; color: var(--le-muted); transition: background .15s ease, border-color .15s ease, color .15s ease; }
.le-icon:hover, .le-icon:focus-visible { background: #fff; border-color: var(--le-accent); color: var(--le-ink); }
.le-icon.is-active { border-color: var(--le-accent); background: var(--le-accent); color: #fff; }
.le-icon svg { width: 20px; height: 20px; }
.le-preview { display: flex; height: 190px; align-items: center; justify-content: center; overflow: hidden; border-radius: 14px; background: var(--le-soft); border: 1px solid var(--le-line); font-size: 13px; font-weight: 400; letter-spacing: normal; text-transform: none; color: var(--le-muted); }
.le-preview img { width: 100%; height: 100%; object-fit: cover; }
.le-thumb { height: 92px; width: 100%; object-fit: cover; border-radius: 12px; border: 1px solid var(--le-line); }
.le-upload {
  display: flex; cursor: pointer; flex-direction: column; gap: 8px;
  border: 1.5px dashed var(--le-field); border-radius: 14px; background: var(--le-soft);
  padding: 14px 16px; font-size: 13px; font-weight: 600; color: var(--le-muted);
  transition: border-color .15s ease, background .15s ease;
}
.le-upload:hover { border-color: var(--le-accent); background: #fff; }
.le-upload input[type=file] { cursor: pointer; font-size: 13px; font-weight: 400; letter-spacing: normal; text-transform: none; color: var(--le-body); }

/* ---- form controls ---- */
input[type=checkbox], input[type=radio] {
  appearance: none; -webkit-appearance: none; width: 18px; height: 18px; flex: none;
  cursor: pointer; border: 1.5px solid var(--le-field); background: #fff;
  display: inline-grid; place-content: center;
  transition: border-color .15s ease, background .15s ease;
}
input[type=checkbox] { border-radius: 6px; }
input[type=radio] { border-radius: 999px; }
input[type=checkbox]:hover, input[type=radio]:hover { border-color: var(--le-ink); }
input[type=checkbox]::after {
  content: ''; width: 10px; height: 10px; transform: scale(0); transition: transform .12s ease-in-out;
  box-shadow: inset 1em 1em #fff;
  clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
}
input[type=radio]::after {
  content: ''; width: 8px; height: 8px; border-radius: 999px; transform: scale(0);
  transition: transform .12s ease-in-out; box-shadow: inset 1em 1em #fff;
}
input[type=checkbox]:checked, input[type=radio]:checked { background: var(--le-ink); border-color: var(--le-ink); }
input[type=checkbox]:checked::after, input[type=radio]:checked::after { transform: scale(1); }
input:focus-visible, select:focus-visible, button:focus-visible { outline: 2px solid var(--le-ink); outline-offset: 2px; }

select.le-input {
  appearance: none; -webkit-appearance: none; cursor: pointer; padding-right: 38px;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237c8899' stroke-width='2.5' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>");
  background-repeat: no-repeat; background-position: right 13px center; background-size: 13px;
}

/* radio pills, for short option sets */
.le-choices { display: flex; flex-wrap: wrap; gap: 8px; }
.le-gallery-photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); gap: 8px; margin: 8px 0 4px; }
.le-gallery-photo { padding: 0; border: 1px solid var(--le-line); border-radius: 8px; background: var(--le-soft); aspect-ratio: 1; overflow: hidden; cursor: pointer; }
.le-gallery-photo:hover, .le-gallery-photo:focus-visible { outline: 2px solid var(--le-accent, var(--le-ink)); outline-offset: 1px; }
.le-gallery-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.le-choice {
  display: inline-flex; align-items: center; gap: 8px; cursor: pointer;
  border: 1px solid var(--le-field); border-radius: 999px; padding: 7px 14px;
  font-size: 13px; font-weight: 400; letter-spacing: normal; text-transform: none;
  color: var(--le-body); background: #fff; transition: border-color .15s ease, background .15s ease, color .15s ease;
}
.le-choice:hover { border-color: var(--le-ink); }
.le-choice.is-selected { border-color: var(--le-ink); background: var(--le-ink); color: #fff; }
.le-choice.is-selected input[type=radio] { background: #fff; border-color: #fff; }
.le-choice.is-selected input[type=radio]::after { box-shadow: inset 1em 1em var(--le-ink); transform: scale(1); }

/* upload widget */
.le-upload input[type=file] { display: none; }
.le-upload.is-dragover { border-color: var(--le-ink); background: #fff; }
.le-upload-inner { display: flex; align-items: center; gap: 12px; }
.le-upload-icon {
  width: 36px; height: 36px; flex: none; border-radius: 10px; background: #fff;
  border: 1px solid var(--le-line); display: grid; place-content: center; font-size: 14px; color: var(--le-body);
}
.le-upload-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.le-upload-title { font-size: 13px; font-weight: 600; color: var(--le-body); }
.le-upload-hint { font-size: 12px; font-weight: 400; letter-spacing: normal; text-transform: none; color: var(--le-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.le-upload-btn {
  margin-left: auto; flex: none; border: 1px solid var(--le-field); background: #fff;
  border-radius: 999px; padding: 7px 14px; font-size: 12px; font-weight: 600; color: var(--le-ink);
  transition: background .15s ease, color .15s ease, border-color .15s ease;
}
.le-upload:hover .le-upload-btn { background: var(--le-ink); color: #fff; border-color: var(--le-ink); }

/* ---- hover indicator ---- */
.le-hover {
  position: fixed; z-index: 2147482999; pointer-events: none; display: none;
  border: 2px solid var(--le-ink); border-radius: 5px;
  background: rgba(17, 24, 39, .06);
  transition: top .06s linear, left .06s linear, width .06s linear, height .06s linear;
}
.le-hover.is-visible { display: block; }
.le-hover-label {
  position: absolute; top: -23px; left: -2px;
  background: var(--le-ink); color: #fff; font-size: 12px; font-weight: 600;
  letter-spacing: .02em; padding: 3px 8px; border-radius: 5px; white-space: nowrap;
}
.le-hover.is-flipped .le-hover-label { top: auto; bottom: -23px; }

/* ---- floating pencil ---- */
.le-handle {
  position: fixed; z-index: 2147483001; display: none; width: 26px; height: 26px;
  align-items: center; justify-content: center; border-radius: 999px;
  border: 0; background: var(--le-accent); color: #fff;
  font-size: 12px; line-height: 1; cursor: pointer; box-shadow: 0 6px 16px -4px rgba(11,18,32,.6);
}
.le-handle.is-visible { display: flex; }
.le-handle-bg {
  width: auto; height: auto; padding: 7px 13px; border-radius: 999px;
  font-size: 12px; font-weight: 600; letter-spacing: .01em; background: #0b1220; color: #fff;
  box-shadow: 0 8px 20px -6px rgba(11,18,32,.7);
}

/* ---- "+ Add a section", on the line where it would go ----
   Drawn over the page, never in it, so the design does not move to make room.
   One follows the pointer to the line between the two sections nearest it; one
   stays after the last section, so the end of the page always says it. */
.le-insert { position: fixed; z-index: 2147482999; height: 0; display: none; pointer-events: none; }
.le-insert.is-visible { display: block; }
.le-insert-line { position: absolute; left: 0; right: 0; top: -1px; border-top: 2px dashed var(--le-ink); opacity: .55; }
.le-insert-end .le-insert-line { opacity: 0; transition: opacity .15s ease; }
.le-insert-end:has(.le-insert-btn:hover) .le-insert-line, .le-insert-end:has(.le-insert-btn:focus-visible) .le-insert-line,
.le-insert-end:has(.le-insert-form:hover) .le-insert-line, .le-insert-end:has(.le-insert-form:focus-visible) .le-insert-line { opacity: .55; }
.le-insert-btn, .le-insert-form {
  position: absolute; left: 50%; top: 0; transform: translate(-50%, -50%); pointer-events: auto;
  cursor: pointer; border: 0; border-radius: 999px; padding: 7px 14px; white-space: nowrap;
  font-family: inherit; font-size: 12px; font-weight: 600; line-height: 1.2; letter-spacing: .01em; background: #0b1220; color: #fff;
  box-shadow: 0 8px 20px -6px rgba(11,18,32,.7), 0 0 0 3px #fff;
}
.le-insert-btn:hover, .le-insert-form:hover { background: #2A2C31; }
/* The two buttons on the line, side by side, centred on it. */
.le-insert-btns { position: absolute; left: 50%; top: 0; transform: translate(-50%, -50%); display: flex; gap: 8px; pointer-events: auto; }
.le-insert-btns .le-insert-btn, .le-insert-btns .le-insert-form { position: static; transform: none; }
.le-insert-form[hidden] { display: none; }

/* ---- toast ---- */
.le-toast {
  position: fixed; bottom: 86px; left: 50%; transform: translateX(-50%);
  /* above an open dialog's scrim (2147483620): a refusal from New collection was drawn behind it, so never seen
     ("users don't get the response as toasts", owner, 10 Dec 2026) */
  z-index: 2147483640; border-radius: 999px; background: var(--le-ink); color: #fff;
  padding: 10px 20px; font-size: 13px; font-weight: 600;
  box-shadow: var(--le-shadow); transition: opacity .5s ease;
  /* words only: a press goes to what is under it (on a phone a "Saved" sat over the site's lifted Book bar) */
  pointer-events: none;
}
/* above the Ask AI box, never under it ("… is added" sat half behind it, first-time owner walk on Oxbow Hem, 4 Dec 2026) */
.le-ask-dock:not([hidden]) ~ .le-toast { bottom: 150px; z-index: 2147483640; }
@media (max-width: 600px) { .le-ask-dock:not([hidden]) ~ .le-toast { bottom: 140px; } }

/* ---- modals ----------------------------------------------------------
   Choosing a picture, and publishing, are the two moments in this product
   worth taking over the whole screen: one needs room to compare options, the
   other needs somebody to read a list before it goes out to the public. */
/* above Ask AI (its box 2147483500, its conversation 2147483600): a window asking something is never under the chat
   (owner, 13 Nov 2026: "Delete this introduction?" was "below the AI ask widget") */
.le-scrim {
  position: fixed; inset: 0; z-index: 2147483620;
  background: rgba(11, 12, 15, .45); backdrop-filter: blur(6px);
  display: flex; align-items: center; justify-content: center; padding: 20px;
}
.le-modal {
  display: flex; flex-direction: column; width: 100%; max-width: 760px;
  max-height: min(640px, 86vh); background: #fff; color: var(--le-body);
  border-radius: 16px; box-shadow: var(--le-shadow); overflow: hidden;
}
.le-modal.is-narrow { max-width: 480px; }
.le-modal.is-medium { max-width: 500px; }
.le-modal-head { display: flex; align-items: flex-start; gap: 12px; padding: 22px 24px 0; }
.le-modal-heading { flex: 1; min-width: 0; }
.le-modal-title { font-size: 17px; font-weight: 600; color: var(--le-ink); letter-spacing: -.01em; }
.le-modal-sub { font-size: 13px; color: var(--le-muted); margin-top: 3px; }
.le-modal-tabs { display: flex; gap: 22px; padding: 16px 24px 0; border-bottom: 1px solid var(--le-line); }
.le-modal-tab {
  cursor: pointer; border: 0; background: none; padding: 0 0 10px;
  font-size: 13px; font-weight: 600; color: var(--le-muted);
  border-bottom: 2px solid transparent; margin-bottom: -1px;
}
.le-modal-tab.is-on { color: var(--le-ink); border-bottom-color: var(--le-ink); }
.le-modal-body { flex: 1; min-height: 0; overflow-y: auto; padding: 22px 24px; }
/* Docked above the bar, bottom left: clear of the header and its menus, and of the panel on the right. */
.le-walkthrough {
  position: fixed; z-index: 2147483005; left: 16px; bottom: 88px;
  width: min(340px, calc(100vw - 32px)); padding: 16px 18px 18px;
  border: 1px solid var(--le-line); border-radius: 14px; background: #fff;
  color: var(--le-body); box-shadow: 0 16px 48px rgba(11,12,15,.2);
}
.le-walkthrough[hidden], .le-walkthrough-pill[hidden] { display: none; }
.le-walkthrough-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 7px; }
.le-walkthrough-progress { color: var(--le-muted); font-size: 12px; font-weight: 600; }
.le-walkthrough-head .le-walkthrough-progress { margin: 0; }
.le-walkthrough-hide { border: 0; background: none; padding: 6px 2px; min-height: 32px; color: var(--le-muted); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
.le-walkthrough-hide:hover { color: var(--le-ink); }
.le-walkthrough-pill {
  position: fixed; z-index: 2147483005; left: 16px; bottom: 88px; min-height: 40px; padding: 0 16px;
  border: 1px solid var(--le-line); border-radius: 999px; background: #fff; color: var(--le-ink);
  font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: 0 8px 24px rgba(11,12,15,.14);
}
.le-walkthrough-actions .le-btn.is-ready { box-shadow: 0 0 0 3px rgba(27,110,243,.35); }
@media (max-width: 700px) { .le-walkthrough, .le-walkthrough-pill { bottom: 104px; } }
.le-walkthrough h2 { margin: 0; color: var(--le-ink); font-size: 17px; font-weight: 600; line-height: 1.3; }
.le-walkthrough p { margin: 7px 0 16px; color: var(--le-body); font-size: 13px; line-height: 1.5; }
.le-walkthrough-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
.le-walkthrough-actions .le-walkthrough-end { margin-right: auto; border: 0; background: transparent; color: var(--le-muted); cursor: pointer; font: inherit; font-size: 12px; }
.le-walkthrough-actions button:disabled { opacity: .45; cursor: not-allowed; }
.le-help-menu { width: min(390px, calc(100vw - 32px)); max-height: min(620px, calc(100vh - 32px)); overflow-y: auto; }
.le-help-options { display: grid; gap: 7px; margin: 0; }
.le-help-group { margin: 16px 0 0; }
.le-help-more { margin-top: 8px; padding: 6px 0; border: 0; background: none; color: var(--le-accent); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.le-help-more:focus-visible { outline: 2px solid var(--le-accent); outline-offset: 2px; border-radius: 4px; }
.le-help-group-title { margin: 0 0 8px; color: var(--le-muted); font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }
.le-help-faq details { border-top: 1px solid var(--le-line); padding: 9px 0; }
.le-help-faq details:last-child { border-bottom: 1px solid var(--le-line); margin-bottom: 16px; }
.le-help-faq summary { cursor: pointer; color: var(--le-ink); font-size: 13px; font-weight: 600; line-height: 1.4; }
.le-help-faq summary:focus-visible { outline: 2px solid var(--le-accent); outline-offset: 2px; border-radius: 4px; }
.le-help-faq details p { margin: 6px 0 0; color: var(--le-body); font-size: 13px; line-height: 1.5; }
.le-help-option { display: flex; flex-direction: column; gap: 3px; width: 100%; padding: 10px 12px; text-align: left; border: 1px solid var(--le-line); border-radius: 10px; background: #fff; color: var(--le-body); cursor: pointer; font: inherit; }
.le-help-option:hover, .le-help-option:focus-visible { border-color: var(--le-accent); background: var(--le-soft); outline: none; }
.le-help-option-title { color: var(--le-ink); font-size: 13px; font-weight: 600; }
.le-help-option-detail { color: var(--le-muted); font-size: 12px; line-height: 1.4; }
/* A guide step rings what it points at in the editor too: a tab, a part of the Shop tab, the bar's mark. */
[data-live-edit-tour-focus] { outline: 3px solid #1B6EF3; outline-offset: 4px; border-radius: 8px; }
.le-shop-section[data-live-edit-tour-focus], .le-field[data-live-edit-tour-focus] { outline-offset: 6px; box-shadow: 0 0 0 9px rgba(27,110,243,.08); }
.le-hint--callout { margin: 0 0 14px; padding: 10px 12px; border: 1px solid var(--le-line); border-radius: 10px; background: var(--le-soft); color: var(--le-body); font-size: 12px; line-height: 1.5; }
.le-modal-foot {
  display: flex; align-items: center; gap: 10px; justify-content: flex-end;
  padding: 16px 24px; border-top: 1px solid var(--le-line); background: #fff;
}
.le-modal-foot .le-modal-note { margin-right: auto; font-size: 12px; color: var(--le-muted); }

/* Who took the picture. Quiet, but present: on most of these the client is
   obliged to name the photographer wherever the picture appears, and a credit
   nobody can see is one nobody knows they have to honour. */
.le-credit {
  margin: 10px 0 0; font-size: 12px; color: var(--le-muted); line-height: 1.45;
}

/* One obvious action in the panel; the choosing happens in the dialog. */
.le-ways { margin: 14px 0 4px; }
.le-wide { width: 100%; justify-content: center; }
.le-row-tight { display: flex; gap: 8px; margin-top: 16px; }
.le-row-tight .le-search { flex: 1; min-width: 0; }
.le-row-tight .le-btn-outline { flex: none; }

/* ---- picking a photograph ---- */
.le-search {
  width: 100%; border: 1px solid var(--le-line-strong, #DADCE0); border-radius: 999px;
  padding: 10px 16px; font: inherit; font-size: 14px; color: var(--le-ink); background: #fff;
}
.le-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.le-chip {
  cursor: pointer; border: 1px solid var(--le-line); background: var(--le-soft);
  border-radius: 999px; padding: 5px 11px; font-size: 12px; color: var(--le-body);
}
.le-chip:hover { border-color: var(--le-accent); color: var(--le-accent); }
.le-chip.is-on { background: var(--le-accent); border-color: var(--le-accent); color: #fff; }
.le-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 18px; }
.le-grid.is-square { grid-template-columns: repeat(2, 1fr); }
.le-pick { cursor: pointer; border: 0; padding: 0; background: none; text-align: left; }
.le-pick-shot {
  width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block;
  border-radius: 10px; border: 1px solid var(--le-line); background: var(--le-soft);
}
.le-grid.is-square .le-pick-shot { aspect-ratio: 1 / 1; }
/* Your uploads (TheSitesUploads): the storage line, then the pictures, each with its size and Delete when unused */
.le-uploads-storage { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 13px; color: var(--le-muted); }
.le-uploads-storage:empty { display: none; }
.le-uploads-bar { flex: 1 1 160px; height: 6px; border-radius: 999px; background: var(--le-soft); overflow: hidden; }
.le-uploads-bar-fill { display: block; height: 100%; border-radius: inherit; background: var(--le-ink); }
.le-uploads-bar.is-nearly-full .le-uploads-bar-fill { background: #c2410c; }
.le-uploads-more { flex-basis: 100%; color: var(--le-ink); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.le-uploads { margin-top: 14px; }
.le-upload-card { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.le-upload-card .le-pick { position: relative; display: block; width: 100%; }
.le-upload-card .le-pick:disabled { cursor: default; opacity: .55; }
.le-upload-card video.le-pick-shot { display: block; width: 100%; object-fit: cover; background: #111; }
.le-upload-badge { position: absolute; left: 8px; top: 8px; padding: 2px 8px; border-radius: 999px; background: rgba(17,17,17,.75); color: #fff; font-size: 11px; font-weight: 600; }
.le-uploads-kinds { margin-top: 12px; width: fit-content; }
.le-uploads-full { flex-basis: 100%; margin: 0; color: var(--le-ink); }
.le-upload-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 28px; font-size: 12px; color: var(--le-muted); }
.le-upload-size { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.le-upload-delete { flex: none; min-height: 28px; padding: 0 8px; border: 0; border-radius: 6px; background: none; font: inherit; font-size: 12px; font-weight: 600; color: #b42318; cursor: pointer; }
.le-upload-delete:hover { background: #fef3f2; }
.le-upload-delete:disabled { opacity: .5; cursor: default; }
@media (max-width: 560px) { .le-grid.le-uploads { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.le-pick:hover .le-pick-shot { border-color: var(--le-accent); box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-pick-by { display: block; font-size: 12px; color: var(--le-muted); margin-top: 6px; }
.le-shimmer {
  width: 100%; aspect-ratio: 4 / 3; border-radius: 10px;
  background: #EEEFF1;
}
.le-grid.is-square .le-shimmer { aspect-ratio: 1 / 1; }

/* The prompt the page writes for itself. Somebody who cannot describe the
   picture they want can press one button and get a usable one. */
.le-suggest { background: var(--le-soft); border-radius: 12px; padding: 14px 16px; }
.le-suggest-text { font-size: 13px; color: var(--le-body); font-style: italic; }
.le-textarea {
  width: 100%; min-height: 84px; margin-top: 14px; resize: vertical;
  border: 1px solid var(--le-line-strong, #DADCE0); border-radius: 12px;
  padding: 11px 13px; font: inherit; font-size: 14px; font-weight: 400; color: var(--le-ink); background: #fff;
}
/* In a labelled field the field's own gap spaces it, as every other box in the panel (a card's words sat 14px further
   from their name than a heading's did, and in the label's bold) */
.le-field > .le-textarea { margin-top: 0; }
.le-tag {
  position: absolute; top: 8px; left: 8px; border-radius: 999px;
  background: rgba(11,12,15,.7); color: #fff; font-size: 12px; font-weight: 600;
  letter-spacing: .08em; padding: 3px 7px;
}
.le-pick { position: relative; }
.le-empty { padding: 28px 0; text-align: center; font-size: 13px; color: var(--le-muted); }

/* ---- seeing it as a visitor would ----------------------------------
   The editor's own furniture is the one thing a client cannot judge the page
   without removing: outlines on everything, a bar across the bottom, a panel
   down the side. This takes all of it away and leaves one way back. */
.le-back {
  position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%);
  z-index: 2147483004; display: flex; align-items: center; gap: 6px;
  background: var(--le-ink); border-radius: 999px; padding: 6px;
  box-shadow: 0 20px 50px -10px rgba(11,12,15,.45);
}
.le-back-btn {
  cursor: pointer; border: 0; background: none; color: #fff;
  border-radius: 999px; padding: 8px 16px; font-size: 13px; font-weight: 400;
}
.le-back-btn:hover { background: #2A2C31; }
.le-back-btn.is-on { background: #fff; color: var(--le-ink); font-weight: 600; }

/* A phone is a different width, and a width is what a stylesheet listens to.
   Shrinking the page in place would keep the desktop layout and only make it
   narrow, which shows nobody anything true, so the phone view is the real
   page loaded at a real phone width. */
.le-phone {
  position: fixed; inset: 0; z-index: 2147483003; background: var(--le-canvas, #E9EAED);
  display: flex; align-items: center; justify-content: center; padding: 28px 0 90px;
}
.le-phone iframe {
  width: 390px; height: 100%; max-height: 844px; border: 0;
  border-radius: 14px; background: #fff;
  box-shadow: 0 30px 80px -30px rgba(11,12,15,.45);
}

/* The page as a visitor is being served it, at full width. Same idea as the
   phone frame and the same reason: loaded again rather than redrawn, because
   what is published is fetched with a different key and cannot be faked by
   hiding things. */
.le-whole {
  position: fixed; inset: 0; z-index: 2147483003; background: #fff;
}
.le-whole iframe { width: 100%; height: 100%; border: 0; display: block; }

.le-back-sep {
  width: 1px; align-self: stretch; margin: 4px 4px;
  background: rgba(255,255,255,.18);
}

.le-back-note {
  font-size: 12px; color: rgba(255,255,255,.62);
  padding: 0 10px 0 4px; white-space: nowrap; align-self: center;
}

/* So nobody mistakes one for the other at a glance. */
.le-back.is-live { outline: 2px solid #4ADE80; outline-offset: 2px; }

/* ---- what is about to go live ---- */
.le-review { display: flex; flex-direction: column; gap: 2px; }
.le-review-row { padding: 11px 0; border-bottom: 1px solid var(--le-line-soft, var(--le-line)); }
.le-review-row:last-child { border-bottom: 0; }
.le-review-what { font-size: 12px; color: var(--le-muted); }
.le-review-to { font-size: 14px; font-weight: 400; color: var(--le-ink); margin-top: 2px; }
.le-review-picture { display: block; width: 120px; height: 72px; object-fit: cover; border-radius: 8px; margin-top: 6px; border: 1px solid var(--le-line); }
.le-review-swatches { display: inline-flex; margin-right: 8px; vertical-align: -3px; }
.le-review-swatch { width: 16px; height: 16px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.12); margin-left: -4px; }
.le-review-swatch:first-child { margin-left: 0; }

/* ---- the drawer's system (0.15.81) -------------------------------------------
   One hierarchy in every panel: header (where you are, what this is), the field
   that was clicked, the item it belongs to with its actions, style folded, and a
   sticky footer whose only main button is Save. One spacing scale (4/8/12/16/24),
   one type scale (12/13/14/15/17), text at 4.5:1 or better, and a focus ring on
   everything that can be pressed. */
:host { --le-muted: #6B6F78; --le-space: 16px; }
.le-subject { padding: 16px 20px 14px; }
.le-title { font-size: 17px; font-weight: 600; line-height: 1.3; }
.le-fields { padding: 20px; gap: 16px; }
.le-field { gap: 8px; font-size: 13px; font-weight: 600; color: var(--le-ink); }
.le-hint { font-size: 12px; line-height: 1.5; color: var(--le-muted); }
/* a warning stays red under the rule above (a price with no amount, the design's sample WhatsApp number read grey) */
.le-hint.le-hint--warn { color: var(--le-danger); }
.le-default { font-size: 13px; color: var(--le-body); }
.le-prose { min-height: 48px; font-size: 14px; line-height: 1.55; padding: 12px 14px; }
/* Where you are: the location, and apart from it a way back to where you came from. */
.le-trail { gap: 6px; font-size: 12px; margin-bottom: 4px; }
.le-crumb { font-size: 12px; color: var(--le-muted); }
.le-crumb-back {
  margin-right: 6px; padding: 2px 8px 2px 6px; border-radius: 6px; background: var(--le-soft);
  color: var(--le-ink); font-weight: 600;
}
.le-crumb-back:hover { text-decoration: none; background: var(--le-line); }
.le-crumb-back + .le-crumb::before { content: none; }
/* The item the field belongs to, after the field: a titled group, not a grey box. */
.le-group { display: grid; gap: 10px; padding-top: 16px; border-top: 1px solid var(--le-line); }
.le-group > .le-item-context { margin: 0; padding: 0; border: 0; font-size: 13px; font-weight: 600; color: var(--le-ink); }
.le-group .le-item-actions { padding: 0; margin: 0; background: none; border-radius: 0; gap: 10px; }
.le-group .le-item-actions > .le-section-heading { margin: 0; padding: 0; border: 0; font-size: 12px; font-weight: 600; color: var(--le-muted); }
.le-chip-btn { min-height: 36px; padding: 0 14px; font-size: 13px; color: var(--le-ink); border-color: var(--le-field); }
.le-btn-outline { min-height: 40px; color: var(--le-ink); }
/* Removing is quiet and last: a text button under the rest, never beside Duplicate. */
.le-row-end { padding-top: 4px; }
.le-btn-quiet-danger {
  min-height: 32px; padding: 0 2px; border: 0; background: none; border-radius: 6px;
  color: var(--le-danger); font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px;
}
.le-btn-quiet-danger:hover { background: none; color: #9b2c20; }
/* Every control shows where the keyboard is. */
.le-drawer :is(button, a, input, select, textarea, summary):focus-visible,
.le-toolbar :is(button, a, select):focus-visible { outline: 2px solid var(--le-blue); outline-offset: 2px; }
/* The footer: what state the panel is in, then Cancel and Save. */
.le-foot { justify-content: flex-end; padding: 12px 20px; background: #fff; }
.le-foot-status { margin-right: auto; font-size: 13px; color: var(--le-muted); }
.le-foot-status.is-dirty { color: #8a5a00; font-weight: 600; }
.le-foot-status.is-dirty::before { content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 8px; border-radius: 50%; background: #e0a400; vertical-align: 1px; }
.le-foot .le-btn { min-height: 40px; }
/* Published is a state, not a button that is switched off. */
.le-publish[disabled] { opacity: 1; background: transparent; color: rgba(255,255,255,.72); font-weight: 400; }
.le-publish[disabled]::before { content: '✓ '; }
/* The page's sections, as a list of rows. */
.le-section-rows { display: grid; gap: 6px; }
.le-section-rows .le-chip-btn { justify-content: flex-start; text-align: left; border-radius: 10px; width: 100%; }
/* A phone: the drawer is a sheet over the lower half, so what is being edited stays in view,
   and the bar is one row with the rest under More (the More sheet, below). */
@media (max-width: 760px) {
  .le-drawer {
    top: auto; left: 0; right: 0; bottom: 0; width: 100%; max-height: min(62vh, 560px); height: auto;
    border-radius: 18px 18px 0 0; border-bottom: 0;
  }
  .le-drawer.is-open { animation: le-rise .24s cubic-bezier(.2,.7,.2,1); }
  .le-drawer::before { content: ''; align-self: center; width: 40px; height: 4px; margin-top: 8px; border-radius: 4px; background: var(--le-field); flex: none; }
  .le-toolbar { flex-wrap: nowrap; justify-content: space-between; border-radius: 16px; }
  /* No floating guide pill on a phone: every corner belongs to the site (its menu button, its Book bar)
     or to our bar. The guide is under More, behind "?". */
  .le-walkthrough-pill { display: none !important; }
  .le-walkthrough { bottom: 84px; }
}
@keyframes le-rise { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }
/* The guide's card above the Ask AI box where the two would meet (a phone, a narrow window): the card is bottom
   left, the box bottom right, and below about 780px they overlap, which hid the guide's Next behind the box. */
@media (max-width: 780px) {
  .le-ask-dock:not([hidden]) ~ .le-walkthrough { bottom: 152px; }
}

.le-foot .le-btn, .le-foot .le-btn-outline { white-space: nowrap; }
.le-page-pick { margin-bottom: 2px; }
/* On a phone the guide waits while a panel is open, rather than covering its fields. */
/* On a phone the drawer is a sheet over the lower part of the screen. A guide step that opens it
   (a Shop tab part, the Brand tab) keeps its card, docked above the sheet, compact. */
@media (max-width: 760px) {
  :host(.le-drawer-open) .le-walkthrough-pill { display: none; }
  .le-walkthrough.le-walkthrough-top { top: 12px; bottom: auto; }
  :host(.le-drawer-open) .le-walkthrough:not(.le-help-menu) { top: 12px; bottom: auto; left: 12px; right: 12px; width: auto; padding: 12px 14px 14px; max-height: calc(38vh - 20px); overflow-y: auto; }
  :host(.le-drawer-open) .le-walkthrough:not(.le-help-menu) h2 { font-size: 14px; margin: 4px 0 2px; }
  :host(.le-drawer-open) .le-walkthrough:not(.le-help-menu) p { font-size: 13px; margin-bottom: 10px; }
}

.le-foot-status { white-space: nowrap; }
@media (max-width: 760px) {
  .le-toolbar { gap: 2px; padding: 6px; }
  .le-toolbar .le-bar-btn, .le-toolbar .le-publish { white-space: nowrap; padding-left: 10px; padding-right: 10px; }
  /* Never wider than the screen: the bar's items give way before any runs off its edge (375px: "Published" was cut). */
  .le-toolbar { max-width: calc(100vw - 16px); box-sizing: border-box; }
  .le-toolbar > * { min-width: 0; flex-shrink: 1; }
  .le-toolbar .le-publish > span:first-child { overflow: hidden; text-overflow: ellipsis; }
}
@media (max-width: 420px) {
  .le-toolbar .le-bar-btn, .le-toolbar .le-publish { padding-left: 8px; padding-right: 8px; }
}
/* Done editing is a pill 44px tall on a phone: as much room at its sides as above and below its words
   (owner, 12 Dec 2026, Galaxy Z Fold 4: 8px at the sides looked squeezed) */
@media (max-width: 760px) {
  .le-toolbar .le-bar-btn { padding-left: 16px; padding-right: 16px; flex-shrink: 0; }
}

/* ---- folding, icon links, tooltip and the More sheet (0.17.1) ----
   Folded (a phone, or a bar that would not fit on one line): Edit or Done, Undo, Publish and More; the rest
   are offered in the More sheet. */
.le-more { display: none; }
.le-toolbar.is-folded .le-more, .le-toolbar.has-more .le-more { display: inline-flex; }
.le-toolbar .le-out { display: none !important; }
.le-toolbar.is-tight .le-status > span:not(.le-dot) { display: none; }
.le-toolbar.is-tight .le-status { padding: 0 2px; gap: 0; }
/* A one-glyph link (Dashboard, Tracking and ads, Log out): a 44px target drawn as the bar's round buttons,
   its outer 5px reaching into the bar's padding so the bar is no taller. */
.le-icon-link { width: 44px; height: 44px; margin: -5px -3px; color: var(--le-field); text-decoration: none; }
.le-icon-link:hover { color: #fff; }
.le-logout { display: inline-flex; margin: 0; }
.le-tip {
  position: fixed; z-index: 2147483002; pointer-events: none; max-width: 240px;
  padding: 6px 10px; border-radius: 8px; background: #fff; color: #0B0C0F;
  font-size: 12px; font-weight: 400; line-height: 1.3; white-space: nowrap;
  box-shadow: 0 8px 24px -8px rgba(11,12,15,.35), 0 0 0 1px rgba(11,12,15,.08);
}
.le-sheet-scrim { position: fixed; inset: 0; z-index: 2147483001; background: rgba(11,12,15,.32); }
.le-sheet {
  position: fixed; z-index: 2147483001; left: 50%; transform: translateX(-50%);
  bottom: calc(84px + env(safe-area-inset-bottom, 0px)); width: min(420px, calc(100vw - 24px));
  max-height: calc(100vh - 120px - env(safe-area-inset-bottom, 0px)); overflow-y: auto; overscroll-behavior: contain;
  background: #fff; color: var(--le-ink); border-radius: 18px; padding: 8px 12px 14px;
  box-shadow: 0 30px 80px -20px rgba(11,12,15,.45);
}
.le-sheet-head { display: flex; align-items: center; justify-content: space-between; padding: 0 0 4px 6px; }
.le-sheet-title { margin: 0; font-size: 14px; font-weight: 600; color: var(--le-ink); }
.le-sheet-close { width: 44px; height: 44px; color: var(--le-ink); }
.le-sheet-close:hover { background: #F4F5F7; }
.le-sheet-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 6px; }
.le-sheet-links { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--le-line); }
.le-sheet-item {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  min-height: 72px; min-width: 44px; padding: 10px 6px; border: 0; border-radius: 12px;
  background: #F4F5F7; color: var(--le-ink); cursor: pointer; text-decoration: none; text-align: center;
  font-size: 13px; font-weight: 400; line-height: 1.2;
}
.le-sheet-item:hover { background: var(--le-line); }
.le-sheet-item:disabled { color: var(--le-muted); cursor: default; background: #F4F5F7; }
.le-sheet-item:disabled svg { opacity: .45; }
.le-sheet :is(button, a, select):focus-visible { outline: 2px solid var(--le-blue); outline-offset: 2px; }
.le-sheet-field { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 10px; padding: 0 6px; font-size: 13px; color: var(--le-body); }
.le-sheet-field .le-lang { min-height: 44px; }
@media (prefers-reduced-motion: no-preference) {
  .le-sheet:not([hidden]) { animation: le-sheet-rise .2s cubic-bezier(.2,.7,.2,1); }
}
@keyframes le-sheet-rise { from { opacity: 0; transform: translate(-50%, 12px); } to { opacity: 1; transform: translateX(-50%); } }
/* A phone: the sheet is the width of the screen, at its foot, clear of the iPhone's home bar; the bar is clear of
   it too, and its controls are 44px targets. */
@media (max-width: 760px) {
  .le-toolbar { bottom: calc(10px + env(safe-area-inset-bottom, 0px)); padding: 4px 6px; gap: 4px; }
  .le-toolbar .le-round, .le-toolbar .le-bar-btn, .le-toolbar .le-publish { min-height: 44px; }
  .le-toolbar .le-round, .le-toolbar a.le-mark { width: 44px; height: 44px; flex: none; }
  .le-sheet {
    left: 0; right: 0; bottom: 0; transform: none; width: 100%;
    max-height: calc(100vh - 56px); border-radius: 18px 18px 0 0;
    padding: 6px 12px calc(16px + env(safe-area-inset-bottom, 0px));
  }
  .le-sheet::before { content: ''; display: block; width: 40px; height: 4px; margin: 2px auto 4px; border-radius: 4px; background: var(--le-field); }
  .le-sheet-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  @keyframes le-sheet-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
}
/* Keep the mark visible on the narrowest phones too; controls wrap before it disappears. */
@media (max-width: 359px) {
  .le-toolbar { left: 6px; right: 6px; max-width: calc(100vw - 12px); gap: 2px; padding: 4px; }
  .le-toolbar .le-publish { gap: 6px; }
}

/* A panel that is only a list's controls (the page's sections): flat, as the grouped ones are. */
.le-fields > .le-item-actions { padding: 0; background: none; border-radius: 0; }
.le-repeats-title { display: none; }
.le-btn-outline.le-wide { width: 100%; }

.le-price-field .le-prose { font-variant-numeric: tabular-nums; }

/* ---- help (0.15.81) ----------------------------------------------------------
   A window with a fixed header and a close button; guides as rows, not a wall of
   boxes; the common questions as a proper accordion. On a phone, a sheet over the
   lower part of the screen that leaves the bar alone. */
.le-help-menu { display: flex; flex-direction: column; padding: 0; overflow: hidden; width: min(400px, calc(100vw - 32px)); max-height: min(640px, calc(100vh - 120px)); }
.le-help-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 16px 16px 12px 20px; border-bottom: 1px solid var(--le-line); }
.le-help-titles .le-walkthrough-progress { margin: 0 0 2px; }
.le-help-titles h2 { margin: 0; }
.le-help-body { overflow-y: auto; padding: 4px 20px 16px; }
.le-help-body > p { margin: 12px 0 4px; }
.le-help-group { margin: 18px 0 0; }
.le-help-group-title { margin: 0 0 6px; font-size: 12px; letter-spacing: .04em; color: var(--le-muted); }
.le-help-options { gap: 0; }
.le-help-option {
  position: relative; gap: 2px; padding: 11px 32px 11px 10px; margin: 0 -10px; width: calc(100% + 20px);
  border: 0; border-radius: 10px; background: none;
}
.le-help-option::after { content: '›'; position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--le-muted); font-size: 17px; line-height: 1; }
.le-help-option + .le-help-option { box-shadow: 0 -1px 0 var(--le-line); }
.le-help-option:hover, .le-help-option:focus-visible { background: var(--le-soft); box-shadow: none; }
.le-help-option:hover + .le-help-option, .le-help-option:focus-visible + .le-help-option { box-shadow: none; }
.le-help-option-title { font-size: 14px; font-weight: 600; }
.le-help-option-detail { font-size: 13px; color: var(--le-muted); }
/* The questions: a row each, a chevron that turns, the answer under the question it answers. */
.le-help-faq details { padding: 0; border-top: 1px solid var(--le-line); }
.le-help-faq details:last-child { border-bottom: 1px solid var(--le-line); margin-bottom: 0; }
.le-help-faq summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; font-size: 14px; font-weight: 600; line-height: 1.4; }
.le-help-faq summary::-webkit-details-marker { display: none; }
.le-help-faq summary:hover .le-faq-q { text-decoration: underline; text-underline-offset: 3px; }
.le-faq-chevron { flex: none; width: 8px; height: 8px; margin-right: 4px; border-right: 2px solid var(--le-muted); border-bottom: 2px solid var(--le-muted); transform: rotate(45deg) translateY(-2px); transition: transform .15s ease; }
.le-help-faq details[open] .le-faq-chevron { transform: rotate(-135deg) translateY(-2px); }
.le-help-faq details p { margin: 0 0 14px; padding-right: 24px; font-size: 14px; line-height: 1.6; color: var(--le-body); }
.le-help-menu .le-walkthrough-actions { display: none; }
@media (max-width: 760px) {
  .le-help-menu { left: 0; right: 0; bottom: 0; width: 100%; max-height: 78vh; border-radius: 18px 18px 0 0; z-index: 2147483006; }
}

/* ==== The editor's one system (0.20.19; owner, 8 Nov 2026: "make it professional"; "no border decoration making the
   app looking AI"; "all list items are properly spaced"; "nothing is overlapping"; "especially on the edit tab").
   Last in this sheet, so it is what holds: one spacing scale (4, 8, 12, 16, 24), one control height, four type sizes
   (12, 13, 14, 17) in two weights (400, 600), one accent (blue on Publish only), greys from tokens, radii 10 / 12 / 16,
   and no lines that spacing already does the job of. ==== */
:host {
  --le-control: 40px; --le-chip: 36px;
  --le-r-control: 10px; --le-r-card: 12px; --le-r-panel: 16px;
  --le-muted: #6B6F78; --le-body: #45484F; --le-line: #E6E7EA; --le-field: #DADCE0; --le-soft: #F4F5F7; --le-tint: #F7F8FA;
}
@media (max-width: 760px) { :host { --le-control: 44px; } }

/* type: titles 17/600, body 14/400, labels 13/600, hints 12/400 */
.le-title, .le-modal-title { font-size: 17px; font-weight: 600; }
.le-field, .le-label, .le-section-heading, .le-group > .le-item-context { font-size: 13px; font-weight: 600; color: var(--le-ink); letter-spacing: normal; text-transform: none; }
.le-hint, .le-change-when, .le-crumb, .le-trail { font-size: 12px; font-weight: 400; }
.le-input, .le-btn, .le-btn-outline, .le-chip-btn, .le-link-btn { font-size: 14px; }
.le-chip-btn { font-size: 13px; font-weight: 600; }

/* one control height, one radius */
.le-input:not(textarea), select.le-input, .le-btn, .le-btn-outline, .le-btn-danger, .le-btn-publish, .le-foot .le-btn, .le-foot .le-btn-outline { min-height: var(--le-control); height: auto; border-radius: var(--le-r-control); }
.le-input:not(textarea) { height: var(--le-control); padding-top: 0; padding-bottom: 0; }
textarea.le-input { border-radius: var(--le-r-control); }
.le-chip-btn { min-height: var(--le-chip); border-radius: var(--le-r-control); }
.le-input { box-shadow: none; }
.le-input:focus { box-shadow: 0 0 0 3px var(--le-accent-soft); border-color: var(--le-ink); }

/* one accent: blue is Publish's alone */
.le-link-btn, .le-crumb-back, .le-page-open, .le-shop-edit, .le-add-page, .le-sale-sizes-toggle { color: var(--le-ink); }

/* no lines where spacing does it; the active tab's marker and focus rings stay */
.le-drawer-head, .le-subject, .le-foot, .le-modal-foot, .le-modal-tabs, .le-sheet-links, .le-brand-dock, .le-sitemap-actions,
.le-help-head, .le-detail-frame, .le-start-thumb, .le-change, .le-review-row, .le-collection,
.le-shop-section, .le-shop-row, .le-shop-category, .le-shop-product, .le-pages-group > .le-section-heading,
.le-section-heading, summary.le-section-heading, .le-group, .le-fold, .le-field.le-divided,
.le-help-faq details, .le-help-faq details:last-child, .le-help-group > details { border-top: 0; border-bottom: 0; }
.le-help-option { box-shadow: none; }
.le-dot { box-shadow: none; }
.le-palette-sample, .le-palette-strip, .le-brand-strip { box-shadow: none; border: 1px solid rgba(11, 12, 15, .1); }
.le-shop-layout { box-shadow: none; }
.le-figures th, .le-figures td { border-bottom: 0; }
:host .le-figures-cell { border-left: 0; }
.le-figures tbody tr:nth-child(even) > td, .le-figures tbody tr:nth-child(even) > th { background: var(--le-tint); }
.le-figures tbody tr:focus-within > td, .le-figures tbody tr:focus-within > th { background: #EEF1F6; }
.le-foot { background: #fff; }
.le-group { padding-top: 8px; margin-top: 8px; }
.le-field.le-divided { padding-top: 8px; }
.le-fold { margin: 0; padding-top: 0; }
.le-section-heading, summary.le-section-heading { padding-top: 8px; margin-top: 8px; }

/* spacing: 24 around a panel's fields, 16 between them; 8 between rows of a list; 16 on a phone. The first field sits
   just under the panel's title, which names it (owner, 9 Nov 2026: "the space between the Heading and the text ...
   not needed"): no band between them, no rule. A panel with no title (le-hidden) keeps the full inset under the tabs. */
.le-fields { padding: 8px 24px 24px; gap: 16px; }
.le-subject { padding: 16px 24px 0; border-bottom: 0; }
.le-subject.le-hidden + .le-fields { padding-top: 24px; }
.le-shop-list { display: grid; gap: 8px; }
.le-shop-row { padding: 8px 12px; border-radius: var(--le-r-card); background: var(--le-tint); }
.le-shop-group { list-style: none; margin: 10px 0 2px; font-size: 12px; font-weight: 600; color: var(--le-body); }
.le-shop-group--section { margin-top: 14px; font-size: 13px; color: var(--le-ink, inherit); }
.le-shop-group--inner { padding-left: 10px; }
.le-shop-section { padding: 0; margin: 0 0 24px; }
.le-help-faq details { padding: 0; }
.le-help-faq summary { padding: 12px 0; }
.le-help-options { display: grid; gap: 8px; }
.le-help-option { border-radius: var(--le-r-card); background: var(--le-tint); }
.le-row-end { padding-top: 0; }
@media (max-width: 760px) {
  .le-fields { padding: 8px 16px 16px; }
  .le-subject { padding: 12px 16px 0; }
  .le-subject.le-hidden + .le-fields { padding-top: 16px; }
  /* the bar gives way to an open panel: never two layers of buttons over each other */
  :host(.le-drawer-open) .le-toolbar { display: none; }
  .le-drawer { border: 0; box-shadow: 0 -12px 40px -12px rgba(11, 12, 15, .3); }
}

/* a grid's wide panel: the bar moves into the space left of it, never under it */
@media (min-width: 761px) {
  :host(.le-grid-open) .le-toolbar { left: calc((100vw - min(760px, 100vw - 24px) - 12px) / 2); }
}
.le-drawer.is-grid .le-subject { border-bottom: 0; }

/* drawn icons in place of typed arrows (glyphs.js) */
.le-icon-svg { display: inline-flex; align-items: center; justify-content: center; flex: none; line-height: 0; }
.le-has-icon { display: inline-flex; align-items: center; gap: 6px; }
.le-close.le-has-icon { justify-content: center; }
.le-fold > summary::before { content: none; }
.le-fold > summary { display: flex; align-items: center; gap: 6px; }
.le-fold > summary::after { content: ''; width: 12px; height: 12px; background: currentColor; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E") center / contain no-repeat; transition: transform .15s; order: -1; }
.le-fold[open] > summary::after { transform: rotate(90deg); }
.le-crumb + .le-crumb::before { content: ''; display: inline-block; width: 10px; height: 10px; margin: 0 6px 0 0; vertical-align: -1px; background: var(--le-field); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E") center / contain no-repeat; }
.le-crumb, .le-crumb-back { display: inline-flex; align-items: center; min-height: 24px; padding: 0 8px; border-radius: 8px; line-height: 1; }
.le-crumb { padding: 0 2px; }
.le-trail { gap: 6px; align-items: center; }
.le-help-option::after { content: ''; width: 14px; height: 14px; background: var(--le-muted); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E") center / contain no-repeat; }
.le-faq-chevron { border: 0; width: 14px; height: 14px; transform: none; background: var(--le-muted); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / contain no-repeat; }
.le-help-faq details[open] .le-faq-chevron { transform: rotate(180deg); }
.le-publish[disabled]::before { content: none; }

/* A delete is a button, never words that read as a link (owner, 13 Nov 2026: "why is delete a link instead of a solid
   color"; "a link leads to another page, a button takes action"). In a panel, a red-outlined button that does not
   outshout Save; in a window asking "Delete ...?", the action it is there for, solid red (as Google and Shopify do). */
.le-btn-danger, .le-delete, .le-drawer-delete { display: inline-flex; align-items: center; justify-content: center; background: #fff; border: 1px solid rgba(225,29,72,.45); box-shadow: none; color: var(--le-danger); font-weight: 600; min-height: var(--le-control); padding: 0 16px; border-radius: 999px; text-align: center; cursor: pointer; }
.le-btn-danger:hover, .le-delete:hover, .le-drawer-delete:hover { background: rgba(225,29,72,.06); border-color: var(--le-danger); text-decoration: none; }
.le-modal-foot .le-btn-danger, .le-sheet .le-btn-danger { background: var(--le-danger); border-color: var(--le-danger); color: #fff; }
.le-modal-foot .le-btn-danger:hover, .le-sheet .le-btn-danger:hover { background: #be123c; border-color: #be123c; }
.le-btn-quiet-danger { background: none; border: 0; box-shadow: none; color: var(--le-danger); font-weight: 600; min-height: var(--le-control); padding: 0; justify-content: flex-start; text-align: left; }
.le-btn-quiet-danger:hover { text-decoration: underline; background: none; }

/* names in a list wrap to two lines rather than being cut */
.le-library-name, .le-section-name, .le-pick-name, .le-insert-name { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-overflow: clip; }

/* the sale grid: words and chevron in ink; the editor's own label above what it names */
.le-sale-sizes-toggle .le-icon-svg { color: var(--le-muted); }
.le-sale-label { white-space: nowrap; max-width: none !important; }
/* rings drawn as outlines (a focus, a choice), never as a line: one way to say "this one" */
.le-input:focus, textarea.le-input:focus, .le-input.le-prose:focus, .le-library-search:focus, :host .le-figures-cell:focus { box-shadow: none; outline: 3px solid var(--le-accent-soft); outline-offset: 0; }
.le-palette.is-on, .le-pair.is-on { box-shadow: none; outline: 2px solid var(--le-ink); outline-offset: 2px; }
.le-insert-btn, .le-insert-form { box-shadow: none; }
.le-help-options .le-help-option, .le-help-option + .le-help-option, .le-help-option:hover + .le-help-option { box-shadow: none; }
.le-status .le-dot, .le-dot { box-shadow: none; }
.le-shop-section, .le-fields > .le-shop-section { box-shadow: none; }
.le-crumb-back { margin-right: 0; }
.le-fields input, .le-fields textarea, .le-fields select { scroll-margin: 12px 0 96px; }
@media (min-width: 761px) { .le-toolbar { gap: 8px; } }
.le-browser-head, .le-browser-sizes, .le-browser-top { align-items: baseline; }
/* the smallest phones: the bar's words whole (Publish was cut to "Publi") */
@media (max-width: 360px) { .le-toolbar { gap: 3px; } .le-toolbar .le-publish { gap: 4px; } .le-toolbar .le-publish > span:first-child { overflow: visible; text-overflow: clip; } }
.le-fields-dock { flex: none; background: #fff; }
.le-fields-dock:empty { display: none; }
.le-fields-dock > .le-brand-dock, .le-fields-dock > .le-sitemap-actions { position: static; margin: 0; padding: 12px 24px 16px; }
@media (max-width: 760px) { .le-fields-dock > .le-brand-dock, .le-fields-dock > .le-sitemap-actions { padding: 12px 16px 16px; } }
.le-toolbar.is-editing .le-dot { box-shadow: none; }
/* a sticky foot inside the fields runs the panel's full width, no wider */
.le-brand-dock, .le-sitemap-actions { margin-left: -24px; margin-right: -24px; padding-left: 24px; padding-right: 24px; }
.le-page-line, .le-modal-foot { align-items: baseline; }
/* the line between sections is the page's, not drawn over a wide grid */
:host(.le-grid-open) .le-insert { display: none !important; }
@media (max-width: 760px) {
  .le-brand-dock, .le-sitemap-actions { margin-left: -16px; margin-right: -16px; padding-left: 16px; padding-right: 16px; }
  /* on a phone the open panel or help is the whole subject: the bar and the page's outline give way */
  :host(.le-help-open) .le-toolbar { display: none; }
  :host(.le-drawer-open) .le-hover { display: none !important; }
  :host(.le-drawer-open) .le-insert, :host(.le-drawer-open) .le-sale-labels { display: none !important; }
}
.le-inside-list { display: grid; gap: 8px; }
/* a table in its wide panel: the first column's names whole, a column's delete beside its name, never on it */
.le-drawer.is-grid .le-figures:not(.le-sale-grid .le-figures) tr > :nth-child(2) { min-width: 200px; }
.le-figures thead th { position: relative; }
.le-figures thead .le-figures-x { position: static; transform: none; margin: 0 4px; }
.le-figures thead th:has(.le-figures-x) { display: table-cell; white-space: nowrap; }
.le-figures thead th:has(.le-figures-x) .le-figures-cell { display: inline-block; width: calc(100% - 32px); padding-right: 8px; vertical-align: middle; }
.le-inside-item { display: block; width: 100%; min-height: var(--le-chip); padding: 8px 12px; border: 0; border-radius: var(--le-r-control); background: var(--le-tint); color: var(--le-ink); font: inherit; font-size: 13px; text-align: left; cursor: pointer; overflow-wrap: anywhere; }
.le-inside-item:hover { background: var(--le-soft); }
textarea[data-img-attr] { min-height: 64px; resize: vertical; }

/* the same three tabs on every part: Content, Design, Motion and screens (owner, 31 Dec 2026, picked "A") */
.le-inspector-tabs { display: flex; gap: 4px; padding: 4px; border-radius: 10px; background: var(--le-soft); }
.le-inspector-tab { flex: 1 1 auto; min-width: 0; min-height: 32px; padding: 0 8px; border: 0; border-radius: 7px; background: transparent; font: inherit; font-size: 13px; color: var(--le-muted); cursor: pointer; white-space: nowrap; }
.le-inspector-tab[aria-selected="true"] { background: #fff; color: var(--le-ink); font-weight: 600; box-shadow: 0 1px 2px rgba(0,0,0,.1); }
.le-inspector-tab:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--le-accent-soft); }
.le-pane { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.le-pane[hidden] { display: none; }
.le-pane > .le-style-part { margin: 0; }
.le-pane > .le-style-part:first-child { border-top: 0; padding-top: 0; }
.le-part-settings { display: flex; flex-direction: column; gap: 8px; }
.le-part-settings > .le-section-heading { margin: 0; padding: 0; }
/*
 * Space under headers (owner, 31 Dec 2026: "remove unneeded spaces between header and the next line, this happened too
 * much on the drawer"). A hint is a <p>, and the browser's own 12px above and below it was added to the panel's gap:
 * 38px from a title to its first line. One scale now: the panel's gap between things, 8 under a heading, 4 between a
 * label and its box. Later rules for single panels (margin: 0 on a hint) are what this makes the rule.
 */
.le-drawer .le-subject { padding: 12px 20px 8px; }
.le-drawer .le-fields { padding: 8px 20px 20px; gap: 12px; }
.le-drawer .le-fields p, .le-drawer .le-pane p { margin: 0; }
.le-drawer .le-fields > .le-section-heading, .le-drawer .le-pane > .le-section-heading,
.le-drawer .le-fields summary.le-section-heading { margin-top: 4px; padding-top: 0; }
.le-drawer .le-section-heading + * { margin-top: -4px; }
.le-drawer .le-field { gap: 6px; }
.le-drawer .le-style-head + * { margin-top: 0; }
.le-builder-intro { margin: 0; }
.le-builder-blocks-title { margin-top: 4px; }
.le-builder-group { margin: 6px 0 0; }
.le-builder-group + .le-builder-blocks { margin-top: -4px; }
@media (max-width: 760px) { .le-drawer .le-subject { padding: 10px 16px 6px; } .le-drawer .le-fields { padding: 8px 16px 16px; } }

/*
 * The Add panel, one system (owner, 1 Jan 2027: "the most ugly part of the live edit is add section or add page";
 * "the problem is the spacing and alignment"; "it should look professionally build"). It had three heading styles
 * (bold words, tracked capitals, a grey box), gaps of 6, 10, 14, 18 and 22px, bare-text rows of two heights and a
 * container left alone on its own row. Now, as the side panels of Shopify's and Framer's editors: one left edge, one
 * 8px-based scale (8 inside a group, 24 between groups), one heading style in sentence case, the note under the tabs
 * in one place, rows of an icon, the name and a chevron at one height, and the containers three across.
 */
.le-fields:has(> .le-add-head) { gap: 0; }
.le-fields > .le-add-head { margin: 0 -20px; padding: 0 20px 16px; border-bottom: 1px solid var(--le-line); }
.le-fields:has(> .le-add-head) > .le-hint,
.le-fields:has(> .le-add-head) > .le-builder-intro { margin: 16px 0 0; padding: 0; border: 0; background: none; font-size: 13px; line-height: 1.5; color: var(--le-muted); }
.le-fields:has(> .le-add-head) > .le-builder-group,
.le-fields:has(> .le-add-head) > .le-section-heading { margin: 24px 0 8px; padding: 0; font-size: 13px; font-weight: 600; line-height: 1.35; letter-spacing: 0; text-transform: none; color: var(--le-ink); }
.le-fields:has(> .le-add-head) > .le-builder-blocks-title { margin-top: 32px; font-size: 14px; }
.le-fields:has(> .le-add-head) > .le-builder-blocks-title + .le-builder-group { margin-top: 4px; font-weight: 500; color: var(--le-muted); }
.le-fields:has(> .le-add-head) > .le-builder-group + .le-builder-blocks { margin-top: 0; }
.le-fields:has(> .le-add-head) > .le-builder-blocks + .le-builder-group { margin-top: 16px; font-weight: 500; color: var(--le-muted); }
.le-fields:has(> .le-add-head) .le-add-rows { gap: 8px; }
.le-fields:has(> .le-add-head) .le-add-row { flex-direction: row; align-items: center; gap: 12px; min-height: 52px; padding: 10px 12px; border-radius: 10px; }
.le-add-row-icon { display: grid; flex: none; width: 32px; height: 32px; place-items: center; border-radius: 8px; background: var(--le-soft); color: var(--le-ink); }
.le-add-row-words { display: flex; flex: 1 1 auto; flex-direction: column; gap: 2px; min-width: 0; }
.le-add-row-words > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.le-add-row-go { flex: none; color: var(--le-muted); opacity: .6; transition: transform .15s, opacity .15s; }
.le-add-row:hover:not(:disabled) .le-add-row-go { opacity: 1; transform: translateX(2px); }
.le-fields:has(> .le-add-head) .le-builder-layouts { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.le-fields:has(> .le-add-head) .le-builder-layout { gap: 8px; padding: 8px; border-radius: 10px; font-size: 12px; text-align: center; }
.le-fields:has(> .le-add-head) .le-builder-layout-preview { height: 40px; }
.le-fields:has(> .le-add-head) .le-builder-blocks { gap: 8px; }
.le-fields:has(> .le-add-head) .le-builder-block { border-radius: 10px; }
.le-add-more { display: inline-flex; align-items: center; gap: 4px; align-self: flex-start; margin: 16px 0 0; padding: 8px 0; border: 0; background: none; font: inherit; font-size: 13px; font-weight: 600; color: var(--le-ink); cursor: pointer; }
.le-add-more:hover { text-decoration: underline; text-underline-offset: 3px; }
.le-add-more:focus-visible { outline: none; border-radius: 6px; box-shadow: 0 0 0 3px var(--le-accent-soft); }
@media (prefers-reduced-motion: reduce) { .le-add-row-go { transition: none; } }
@media (max-width: 760px) { .le-fields > .le-add-head { margin: 0 -16px; padding: 0 16px 16px; } }

`;

/**
 * Affordances that must style the HOST page (outlines on editable elements),
 * so these go in the document, not the shadow root.
 */
export const PAGE_CSS = `
/*
 * No page transitions while editing.
 *
 * A site that opts in with @view-transition animates from one page to the
 * next. The editor reloads and moves between pages often, after a save or a
 * new page, and the browser drops those transitions halfway. Chrome then
 * reports "Transition was aborted because of invalid state" with nothing to
 * catch it. Visitors still get the transitions; the editor does not need them.
 */
@view-transition { navigation: none; }

/*
 * Room for the bar.
 *
 * It is fixed to the bottom of the viewport and floats over whatever is
 * there, which for most sites is the last line of the footer and, on a short
 * page, the very thing somebody came to edit. Scrolling does not help: the
 * page ends underneath it. So the document is given a strip of clearance for
 * as long as the editor is on screen, and gets it back the moment the editor
 * goes.
 *
 * scroll-padding as well as padding, so anchoring to something near the end
 * of the page does not land it behind the bar either.
 */
html:has(#live-edit-ui) {
  scroll-padding-bottom: 96px;
}
/* The editor is mounted on <html> rather than inside <body> (see
   createChrome), so the clearance is asked for through the root. */
html:has(#live-edit-ui) > body {
  padding-bottom: 96px;
}
body.editing [data-live-edit-tour-focus] {
  outline: 3px solid #1B6EF3 !important;
  outline-offset: 5px !important;
  border-radius: 4px;
  scroll-margin: 24px;
}
/* What Ask AI just changed: ringed in blue once, then the ring fades (live-edit.js showChanged). */
[data-live-edit-chat-changed] {
  outline: 3px solid #1B6EF3 !important;
  outline-offset: 5px !important;
  border-radius: 4px;
  animation: le-chat-changed 2.5s ease-out forwards;
}
@keyframes le-chat-changed {
  0%, 60% { outline-color: rgba(27, 110, 243, 1); }
  100% { outline-color: rgba(27, 110, 243, 0); }
}
@media (prefers-reduced-motion: reduce) {
  [data-live-edit-chat-changed] { animation: none; }
}
/* Sticky footers and cookie bars sit at the bottom too, and two things
   claiming the same corner is how a client ends up unable to reach either.
   The bar is ours and is the newer arrival, so it lifts itself rather than
   covering theirs. */
@media (max-width: 700px) {
  html:has(#live-edit-ui) { scroll-padding-bottom: 112px; }
  html:has(#live-edit-ui) > body { padding-bottom: 112px; }
}
/* Every part that can be changed takes a press while editing, whatever the design's own stylesheet says: Oxbow Hem's
   hero gives its words pointer-events: none so a visitor's press reaches the photos behind, and its headline could not
   be pressed at all (first-time owner walk, 4 Dec 2026). */
body.editing :is([data-edit], [data-edit-href], [data-edit-img], [data-edit-icon]) {
  pointer-events: auto !important;
}
/* Words only a screen reader hears stay hidden while editing, whatever the design's own stylesheet
   reveals (", home" showed under the logo on every page): they are offered in the panel of the link
   they belong to instead ("Read aloud by screen readers"). support.js SCREEN_READER_ONLY. */
body.editing :is(.visually-hidden, .visuallyhidden, .sr-only, .screen-reader-text, .screen-reader-only, .u-hidden-visually, .skip-link)[data-edit]:not(:focus) {
  position: absolute !important; width: 1px !important; height: 1px !important; margin: -1px !important;
  padding: 0 !important; overflow: hidden !important; clip: rect(0 0 0 0) !important; clip-path: inset(50%) !important;
  white-space: nowrap !important; border: 0 !important; outline: 0 !important;
}
body.editing [data-edit],
body.editing [data-edit-href]:not([data-edit]),
/* The picture itself is marked the same way the words are. */
body.editing img[data-edit-img],
body.editing [data-edit-bg] {
  outline: 1px dashed transparent;
  outline-offset: 3px;
  border-radius: 3px;
  cursor: pointer;
  transition: outline-color .2s ease;
}
/* A list of posts with none left: where to write one (live-edit.js showNewPostButtons) */
.le-first-post {
  display: inline-flex; align-items: center; gap: 8px; margin: 28px 0 8px; padding: 14px 22px;
  border: 1.5px dashed currentColor; border-radius: 12px; background: transparent; color: inherit;
  font: inherit; font-size: 17px; font-weight: 600; cursor: pointer; opacity: .85;
}
.le-first-post:hover, .le-first-post:focus-visible { opacity: 1; border-style: solid; outline: none; }
/* A post's own page: where its settings are (live-edit.js showNewPostButtons) */
.le-post-settings-open {
  display: inline-flex; align-items: center; margin: 0 0 0 12px; padding: 6px 14px; vertical-align: middle;
  border: 1px solid currentColor; border-radius: 999px; background: transparent; color: inherit;
  font: inherit; font-size: 14px; font-weight: 600; line-height: 1.3; cursor: pointer; opacity: .9;
}
.le-post-settings-open:hover, .le-post-settings-open:focus-visible { opacity: 1; outline: 2px solid currentColor; outline-offset: 2px; }
h1 + .le-post-settings-open { margin: 12px 0 0; }
/* Shown for a moment when editing starts, and wherever the pointer is, rather than round every
   sentence all the time: a page drawn over with dashes is hard to judge as a page. */
body.editing.le-show-editable [data-edit],
body.editing.le-show-editable [data-edit-href]:not([data-edit]),
body.editing.le-show-editable img[data-edit-img],
body.editing.le-show-editable [data-edit-bg],
body.editing [data-edit]:hover,
body.editing [data-edit-href]:not([data-edit]):hover,
body.editing img[data-edit-img]:hover,
body.editing [data-edit-bg]:hover,
body.editing [data-edit]:focus-visible { outline-color: rgba(17, 24, 39, .4); }
/* A collection's words left empty (a new collection starts with only its name) are still there to press and type,
   while editing only: a visitor sees nothing. */
body.editing [data-kit-collection] [data-edit]:empty:not(img)::before,
body.editing [data-edit-item] [data-edit]:empty:not(img)::before,
body.editing [data-edit-item][data-edit]:empty:not(img)::before {
  content: 'Click to add words'; opacity: .45; font-style: italic;
  /* the words, not the design's own ::before on that element (a pricing plan's tick is a rotated 12px box): drawn in
     its shape the placeholder came out squeezed and turned on its side */
  position: static; inset: auto; display: inline; width: auto; height: auto; min-width: 0; min-height: 0;
  margin: 0; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; transform: none;
  -webkit-mask: none; mask: none; clip-path: none; filter: none;
}
/* An item added empty (+ Add starts one empty; Duplicate copies) has no photo yet: a plain tile to press, never the
   browser's broken picture. While editing only. */
body.editing img[data-edit-img][src=""] {
  content: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 90'%3E%3Crect width='120' height='90' fill='%23ebe9e4'/%3E%3Cpath d='M48 38h6l3-4h6l3 4h6v18H48z' fill='none' stroke='%23a8a49b' stroke-width='2'/%3E%3Ccircle cx='60' cy='47' r='5' fill='none' stroke='%23a8a49b' stroke-width='2'/%3E%3C/svg%3E");
  object-fit: cover;
}
/* A sentence whose original has changed since it was translated.
 *
 * Marked where it sits, because a count cannot be acted on: told that six
 * translations need updating, somebody still has to open every string on the
 * site to find which six. The page already knows where every key is.
 *
 * Amber and dashed rather than red and solid: this is not an error and the
 * translation is not wrong. It was true when it was written and the original
 * has moved since, which is a thing to look at rather than a thing to fix.
 * Only ever shown while editing that language - marking them in the original
 * would be scolding somebody for editing their own words. */
body.editing [data-live-edit-stale] {
  outline: 2px dashed rgba(180, 83, 9, .75);
  outline-offset: 3px;
  background: rgba(251, 191, 36, .10);
}

/* The marker means two different things, and one rule used to serve both.
 *
 * A host that writes its own templates lays a panel OVER a picture and marks
 * the panel — it says "Replace image" and is hidden until wanted. A scanned
 * page has no such panel, so the marker lands on the <img> itself. Hiding
 * both made every picture on a scanned page vanish until the pointer crossed
 * it, and the one person who must see a picture is the one deciding whether
 * to replace it. Revealing both left the panel covering the picture the whole
 * time. The tag says which is which. */
body.editing :not(img)[data-edit-img] {
  display: flex;
  opacity: 0;
  transition: opacity .15s ease;
}
body.editing :not(img)[data-edit-img]:hover,
body.editing :not(img)[data-edit-img]:focus-visible { opacity: 1; }
`;

const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
};

/*
 * Where the editor page asks for it (style[data-editor-fade], written by the host), a save that asks for the page
 * again fades across to it rather than flashing (owner, 9 Dec 2026: "the reload is a bug"). Only the whole page
 * fades: a design's own named transitions, which the browser dropped halfway in the editor ("Transition was aborted
 * because of invalid state"), stay off.
 */
export const FADE_CSS = `
@view-transition { navigation: auto; }
* { view-transition-name: none !important; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: .18s; }
`;

/**
 * Mount the overlay and return every element the editor drives.
 */
export function createChrome() {
    // Page-level affordances live in the document; the UI lives in the shadow.
    const pageStyle = document.createElement('style');
    pageStyle.id = 'live-edit-page-css';
    pageStyle.textContent = PAGE_CSS + (document.querySelector('style[data-editor-fade]') ? FADE_CSS : '');
    document.head.append(pageStyle);

    const root = document.createElement('div');
    root.id = 'live-edit-ui';

    /*
     * Mounted on <html>, not in <body>, and that is about zoom.
     *
     * Everything this chrome draws over the page — the hover outline, the
     * pencil, the background handle — is positioned from
     * getBoundingClientRect(), which already answers in post-zoom pixels. A
     * template that scales itself for wide screens does it on the body:
     *
     *   @media (min-width: 1880px) { body { zoom: 1.25; } }
     *
     * is a real rule from a real template. Inside the body, our overlay
     * inherits that zoom and multiplies by it a second time, so an outline
     * told to sit at 334px paints at 418px and the error grows with every
     * pixel down the page. It reads as the editor highlighting the wrong
     * thing, which is close to useless: the one job of that outline is to say
     * "this is what you are about to change".
     *
     * The real reason it belongs here is simpler than the bug, though. This
     * is not part of the page. It is our furniture, sitting on top, and the
     * page's own layout should not be able to move it, scale it, or clip it.
     *
     * <html> can be zoomed too, and templates now do (The Speaker and fifteen
     * more scale <html> by 1.25, 1.6 and 2.4 on wide screens; owner, 10 Nov
     * 2026: "it clicks a paragraph and shows the border elsewhere"). Then this
     * layer is inside the zoom whatever it is mounted on, so it takes the
     * inverse of it: zoom 0.8 under 1.25 is 1, and an outline told 334px
     * paints at 334px again. Read again whenever the window changes size,
     * because the template's zoom steps are media queries.
     */
    document.documentElement.append(root);
    const unzoom = () => {
        const z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
        root.style.zoom = Math.abs(z - 1) < 0.001 ? '' : String(1 / z);
    };
    unzoom();
    window.addEventListener('resize', unzoom);
    const shadow = root.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = CHROME_CSS;
    shadow.append(style);

    const config = window.liveEditToolbar ?? {};

    // ---- toolbar -----------------------------------------------------------
    const toolbar = el('div', 'le-toolbar');

    /* The mark, so the bar is plainly ours and not something the theme grew.
       The Live Edit mark (a page, a text cursor, the live dot): the same mark
       as the dashboard and the sign-in page, so the bar is plainly the product's. */
    /*
     * A link when there is somewhere to go, a plain mark when there is not.
     *
     * The dashboard is where a licence is renewed and colleagues are added or
     * removed, and until now the only route to it was remembering the
     * address. The mark is the one thing on this bar that is plainly ours and
     * was doing nothing, which is exactly what a way home should be.
     *
     * A site that has not registered has no page to open, so it keeps the
     * mark and gets no dead link.
     */
    const consoleUrl = window.liveEditEditor?.console ?? null;
    const mark = el(consoleUrl ? 'a' : 'span', 'le-mark');
    // The Live Edit mark, as on the dashboard and the sign-in page: a page with a
    // text cursor in it and the blue live dot. White on the bar's dark ground.
    mark.innerHTML = '<svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">'
        + '<rect x="2.5" y="2.5" width="27" height="27" rx="7.5" fill="none" stroke="#FFFFFF" stroke-width="3"/>'
        + '<path d="M13 9.5v13" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>'
        + '<circle cx="20.5" cy="20.5" r="3.6" fill="#1B6EF3"/></svg>';

    if (consoleUrl) {
        mark.href = consoleUrl;
        // A new tab, because the client is in the middle of editing a page and
        // sending them away would lose whatever they had open.
        mark.target = '_blank';
        mark.rel = 'noopener';
        mark.title = 'Your dashboard: licence, editors, settings';
        mark.setAttribute('aria-label', 'Open your dashboard');
    }

    /* Empty until editing starts.

       It used to read "Viewing as visitor", which said the same thing as the
       button beside it: a bar offering "Edit site" is plainly not editing
       anything. Two ways of saying one state, in the smallest piece of
       furniture in the product. What replaces it is not silence for its own
       sake — the text that appears while editing tells somebody what to click,
       which is worth the room. */
    const status = el('span', 'le-status le-when-roomy');
    const dot = el('span', 'le-dot');
    const statusText = el('span', null, '');
    status.append(dot, statusText);
    toolbar.append(mark, status);

    /* Who is editing, when we know.

       Only for somebody who signed in with the service — a site using its own
       accounts has never told us a name, and inventing one would be worse
       than saying nothing. Dropped first on a narrow screen: it is a courtesy,
       and every other thing on this bar is a control. */
    const editor = window.liveEditEditor ?? null;

    if (editor?.greeting) {
        const hello = el('span', 'le-hello le-when-roomy', 'Welcome ' + editor.greeting);
        toolbar.append(hello);
    }

    let localeSelect = null;
    const locales = config.locales ?? {};
    if (Object.keys(locales).length > 1) {
        localeSelect = el('select', 'le-locale');
        localeSelect.title = 'Language you are editing';
        Object.entries(locales).forEach(([code, label]) => {
            const option = el('option', null, label);
            option.value = code;
            option.selected = code === (config.locale ?? 'en');
            localeSelect.append(option);
        });
        localeSelect.addEventListener('change', () => {
            window.location.search = '?locale=' + localeSelect.value;
        });
        toolbar.append(localeSelect);
    }

    const toggleButton = el('button', 'le-bar-btn', 'Edit site');
    toggleButton.type = 'button';

    // One glyph each, so they read at a glance and take no width from the
    // things that need words.
    const arrow = (flip) => '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"'
        + (flip ? ' style="transform: scaleX(-1)"' : '')
        + '><path d="M9 14 4 9l5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="M4 9h7a6 6 0 0 1 0 12H8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

    const undoButton = el('button', 'le-round');
    undoButton.type = 'button';
    undoButton.title = 'Undo the last change you have not published';
    undoButton.setAttribute('aria-label', 'Undo');
    undoButton.innerHTML = arrow(false);

    const redoButton = el('button', 'le-round');
    redoButton.type = 'button';
    redoButton.title = 'Put back what you just undid';
    redoButton.setAttribute('aria-label', 'Redo');
    redoButton.innerHTML = arrow(true);

    /*
     * Which language is being edited.
     *
     * A select rather than a menu of our own: the list is short, it is a
     * choice from a fixed set, and a native control is the one thing on this
     * bar that already works with a keyboard, a screen reader and a phone
     * without us building any of it three times.
     *
     * Hidden on the sites that have one language, which is most of them. A
     * control offering a choice of one is furniture.
     */
    const languagePicker = el('select', 'le-lang');
    languagePicker.hidden = true;
    languagePicker.title = 'Which language you are editing';
    languagePicker.setAttribute('aria-label', 'Language');

    const brandButton = el('button', 'le-bar-btn le-when-roomy', 'Brand');
    brandButton.type = 'button';
    brandButton.title = 'Your colours and type, across the whole website';
    brandButton.hidden = !window.liveEditBrand?.tokens?.length;

    /* The shop, on the bar where the website sells (first-time owner walk on Oxbow Hem, 4 Dec 2026: the Shop tab was
       only reachable from a panel already open, and nothing on the bar or in More named it). */
    const shopButton = el('button', 'le-bar-btn le-when-roomy', 'Shop');
    shopButton.type = 'button';
    shopButton.title = 'Your products, delivery, how customers pay and discount codes';
    shopButton.hidden = !(window.liveEditShop?.products?.length || window.liveEditShop?.fields?.length);

    /* The collections visitors search (the Search tab), where the host hands them over. */
    const searchButton = el('button', 'le-bar-btn le-when-roomy le-bar-search', 'Search');
    searchButton.type = 'button';
    searchButton.title = 'The lists visitors search, like your parts: keep them as tables';
    searchButton.hidden = !window.liveEditCollections;

    /* One way to add a page, named for what it does. There were two buttons
       here ("Pages" and "Create page") opening the same form, and the second
       was never wired up, so half the ways in did nothing. */
    /* Pages, as Wix ("Pages & Menu") and Squarespace name it: every page of the website, in menu order,
       with Add page at the top of the list (pages-list.js). */
    const pagesButton = el('button', 'le-bar-btn le-when-roomy', 'Pages');
    pagesButton.type = 'button';
    pagesButton.title = 'Your website\'s pages: open, rename, order the menu, add a page';
    pagesButton.hidden = !window.liveEditPages;

    /* The builder needs a route before the first container exists. */
    /* One Add panel (direction A, owner 29 Dec 2026): blocks, sections, pages and what shows over every page. */
    const pageBuilderButton = el('button', 'le-bar-btn le-when-roomy', '+ Add');
    pageBuilderButton.type = 'button';
    pageBuilderButton.title = 'Add blocks, sections, a page, or something for every page';
    pageBuilderButton.hidden = !window.liveEditPages?.library?.length;

    /* Adding a section to the page being looked at, beside adding a page: a page
       the design came with takes sections from the library just as a new one does. */
    const sectionsButton = el('button', 'le-bar-btn le-when-roomy', '+ Section');
    sectionsButton.type = 'button';
    sectionsButton.title = 'Add a section to this page';
    sectionsButton.hidden = true;

    /* A form, named on the bar where it is looked for (owner, 8 Nov 2026: "why is there no create a new form"): it was
       only in the add window and between sections, on hover. Opens the add window on the forms. */
    const formButton = el('button', 'le-bar-btn le-when-roomy', '+ Form');
    formButton.type = 'button';
    formButton.title = 'Add a form to this page: contact, quote, or start blank';
    formButton.hidden = true;

    const changesButton = el('button', 'le-bar-btn le-when-roomy', 'Changes');
    changesButton.type = 'button';
    changesButton.title = 'Everything you have changed and not published';

    /* Ask AI (chat.js): shown where the content API answers the chat, a host may turn it off (liveEditChat: false). */
    // never folded away when a part is open (owner, 12 Nov 2026: "if i click an element, the toolbar is shorten"; "no
    // where to trigger the ask AI"): asking about the part just clicked is the moment it is wanted most
    const chatButton = el('button', 'le-bar-btn le-chat-open');
    chatButton.type = 'button';
    chatButton.innerHTML = `${toolbarIcon('sparkles', 16)}<span>Ask AI</span>`;
    chatButton.title = 'Ask AI to change this page for you';
    chatButton.hidden = window.liveEditChat === false || !(window.liveEditChat || window.liveEditApi);

    /*
     * Ask AI's chat box, always there (owner, 12 Nov 2026: "I've seen even chatgpt sites just having a chatbox"; "Ask AI
     * about this on the edit tab is valid but shouldn't be the entry point"): a message box at the bottom right, as
     * ChatGPT, Claude and Gemini put theirs, so nothing has to be found first. Typing, clicking into it or the mic opens
     * the conversation in its place (live-edit.js); closing the conversation brings the box back. The chat's code still
     * loads only then: this is a box and a button.
     */
    const chatDock = el('form', 'le-ask-dock');
    chatDock.hidden = chatButton.hidden;
    chatDock.setAttribute('role', 'search');
    chatDock.setAttribute('aria-label', 'Ask AI');
    chatDock.innerHTML = `<span class="le-ask-dock-icon" aria-hidden="true">${toolbarIcon('sparkles', 18)}</span>`;
    const chatDockInput = el('input', 'le-ask-dock-input');
    chatDockInput.type = 'text';
    chatDockInput.placeholder = 'Ask AI to change anything on this page';
    chatDockInput.setAttribute('aria-label', 'Ask AI to change anything on this page');
    chatDockInput.autocomplete = 'off';
    const chatDockMic = el('button', 'le-ask-dock-mic');
    chatDockMic.type = 'button';
    chatDockMic.innerHTML = toolbarIcon('mic', 18);
    chatDockMic.setAttribute('aria-label', 'Talk instead of typing');
    chatDock.append(chatDockInput, chatDockMic);

    const helpButton = el('button', 'le-round le-when-roomy', '?');
    helpButton.type = 'button';
    helpButton.title = 'Help with Live Edit';
    helpButton.setAttribute('aria-label', 'Help with Live Edit');

    const previewButton = el('button', 'le-bar-btn le-when-roomy', 'Preview');
    previewButton.type = 'button';
    previewButton.title = 'See the page the way a visitor will';
    previewButton.hidden = true;

    /* Publishing: the one accent on the view, carrying how much is waiting.
       "Publish" alone does not say whether there is anything to publish, and
       a button that does nothing when pressed is how somebody stops trusting
       the rest of them. */
    const publishButton = el('button', 'le-publish');
    publishButton.type = 'button';
    publishButton.title = 'Put your changes live';
    publishButton.hidden = true;
    const publishLabel = el('span', null, 'Publish');
    const publishCount = el('span', 'le-publish-count');
    publishCount.hidden = true;
    publishButton.append(publishLabel, publishCount);

    /*
     * Folding (owner, 5 Nov 2026: "dashboard can change to icon to create less space same as ads and tracking";
     * "they are not responsive on mobile").
     *
     * The bar keeps one row. On a phone, or whenever everything would not fit on one line (a tablet, the panel
     * open beside it), it folds: Edit or Done, Undo, Publish and More stay, and every other control is offered
     * in the More sheet as a labelled icon. The controls themselves stay where they are (hidden while folded),
     * so whatever listens to them, and whatever hides or disables them, goes on working; the sheet presses them.
     */

    // A tooltip of our own for the one-glyph controls: the bar scrolls sideways when it must, which clips anything
    // drawn outside it, and a native title shows late and never on focus.
    const tipped = (node, text) => {
        node.dataset.tip = text;
        node.removeAttribute('title');
    };
    tipped(undoButton, 'Undo');
    tipped(redoButton, 'Redo');
    tipped(helpButton, 'Help');

    const moreButton = el('button', 'le-round le-more');
    moreButton.type = 'button';
    moreButton.innerHTML = toolbarIcon('more', 20);
    moreButton.setAttribute('aria-label', 'More');
    moreButton.setAttribute('aria-haspopup', 'dialog');
    moreButton.setAttribute('aria-expanded', 'false');
    moreButton.setAttribute('aria-controls', 'le-more-sheet');
    tipped(moreButton, 'More');

    toolbar.append(
        el('span', 'le-sep'),
        toggleButton,
        undoButton,
        redoButton,
        el('span', 'le-sep'),
        languagePicker,
        pagesButton,
        shopButton,
        pageBuilderButton,
        sectionsButton,
        formButton,
        brandButton,
        searchButton,
        changesButton,
        chatButton,
        helpButton,
        previewButton,
        publishButton,
    );

    /* The host's own links. One that names an icon is a round icon button, its label the name a screen reader
       reads and the tooltip shows; one that does not keeps its words (other hosts and adapters). */
    const hostLinks = [];
    (config.links ?? []).forEach((link) => {
        if (!link?.href) return;
        const icon = linkIcon(link);
        const anchor = el('a', icon ? 'le-round le-icon-link' : 'le-btn-ghost', icon ? null : link.label);
        anchor.href = link.href;
        if (icon) {
            anchor.innerHTML = toolbarIcon(icon);
            anchor.setAttribute('aria-label', link.label);
            anchor.dataset.tip = link.label;
        } else if (link.title) {
            anchor.title = link.title;
        }
        hostLinks.push({ anchor, label: link.label, icon: icon ?? 'external' });
        toolbar.append(anchor);
    });

    // Log out: an icon, named and tipped like the links.
    let logout = null;
    if (config.logout?.href) {
        const post = (config.logout.method ?? 'get').toLowerCase() === 'post';
        const button = el(post ? 'button' : 'a', 'le-round le-icon-link');
        button.innerHTML = toolbarIcon('logout');
        button.setAttribute('aria-label', 'Log out');
        button.dataset.tip = 'Log out';
        if (post) {
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = config.logout.href;
            form.className = 'le-logout';
            const token = document.createElement('input');
            token.type = 'hidden';
            token.name = '_token';
            token.value = document.body.dataset.csrf ?? '';
            button.type = 'submit';
            form.append(token, button);
            toolbar.append(form);
            logout = { node: form, press: () => (form.requestSubmit ? form.requestSubmit() : form.submit()) };
        } else {
            button.href = config.logout.href;
            toolbar.append(button);
            logout = { node: button, href: config.logout.href };
        }
    }

    toolbar.append(moreButton);

    /* What gives way first when the bar is short of room, in order: words that only describe (the greeting, the
       status sentence, the dividers), then the links out, then the tools reached for least. On a phone all of it is
       under More. Edit or Done, Undo, Publish and More never fold. */
    const foldQuiet = [toolbar.querySelector('.le-hello'), ...toolbar.querySelectorAll(':scope > .le-sep')].filter(Boolean);
    const foldOrder = [
        logout?.node,
        ...hostLinks.map(({ anchor }) => anchor).reverse(),
        helpButton, searchButton, brandButton, formButton, sectionsButton, pageBuilderButton, previewButton, shopButton, pagesButton, chatButton,
        localeSelect, languagePicker, changesButton, redoButton,
    ].filter(Boolean);
    const isOut = (node) => Boolean(node?.classList.contains('le-out'));

    // ---- the tooltip ---------------------------------------------------------
    const tip = el('div', 'le-tip');
    tip.setAttribute('aria-hidden', 'true');
    tip.hidden = true;
    let tipFor = null;
    const hideTip = () => {
        tip.hidden = true;
        tipFor = null;
    };
    const showTip = (node) => {
        if (!node?.dataset.tip || node.disabled) { hideTip(); return; }
        tipFor = node;
        tip.textContent = node.dataset.tip;
        tip.hidden = false;
        const at = node.getBoundingClientRect();
        const own = tip.getBoundingClientRect();
        const left = Math.min(Math.max(8, at.left + at.width / 2 - own.width / 2), window.innerWidth - own.width - 8);
        tip.style.left = `${Math.round(left)}px`;
        tip.style.top = `${Math.round(Math.max(8, at.top - own.height - 8))}px`;
    };
    const tipTarget = (event) => event.target?.closest?.('[data-tip]') ?? null;
    toolbar.addEventListener('pointerover', (event) => { const node = tipTarget(event); if (node && node !== tipFor) showTip(node); });
    toolbar.addEventListener('pointerout', (event) => { if (tipFor && !tipFor.contains(event.relatedTarget)) hideTip(); });
    toolbar.addEventListener('focusin', (event) => { const node = tipTarget(event); if (node) showTip(node); else hideTip(); });
    toolbar.addEventListener('focusout', hideTip);
    toolbar.addEventListener('click', hideTip);
    // Esc puts a tooltip away without moving the keyboard (WCAG 1.4.13).
    toolbar.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !tip.hidden) hideTip(); });
    window.addEventListener('scroll', hideTip, { passive: true });

    // ---- the More sheet --------------------------------------------------------
    const sheetScrim = el('div', 'le-sheet-scrim');
    sheetScrim.hidden = true;
    const sheet = el('div', 'le-sheet');
    sheet.id = 'le-more-sheet';
    sheet.hidden = true;
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'le-more-sheet-title');
    const sheetHead = el('div', 'le-sheet-head');
    const sheetTitle = el('h2', 'le-sheet-title', 'More');
    sheetTitle.id = 'le-more-sheet-title';
    const sheetClose = el('button', 'le-round le-sheet-close');
    sheetClose.type = 'button';
    sheetClose.innerHTML = toolbarIcon('close', 20);
    sheetClose.setAttribute('aria-label', 'Close');
    sheetHead.append(sheetTitle, sheetClose);
    const sheetBody = el('div', 'le-sheet-body');
    sheet.append(sheetHead, sheetBody);

    const sheetTools = () => sheetEntries([
        { control: redoButton, label: 'Redo', icon: 'redo' },
        { control: pagesButton, label: 'Pages', icon: 'page' },
        { control: shopButton, label: 'Shop', icon: 'shop' },
        { control: pageBuilderButton, label: 'Add', icon: 'section' },
        { control: sectionsButton, label: 'Sections', icon: 'section' },
        { control: formButton, label: 'Add a form', icon: 'form' },
        { control: brandButton, label: 'Brand', icon: 'brand' },
        { control: searchButton, label: 'Search', icon: 'search' },
        { control: changesButton, label: 'Changes', icon: 'changes' },
        { control: chatButton, label: 'Ask AI', icon: 'sparkles' },
        { control: helpButton, label: 'Help', icon: 'help' },
        { control: previewButton, label: 'Preview', icon: 'preview' },
    ]);

    let sheetOpen = false;
    let sheetHistory = false;
    const sheetItem = (tag, label, icon) => {
        const item = el(tag, 'le-sheet-item');
        if (tag === 'button') item.type = 'button';
        item.innerHTML = toolbarIcon(icon, 22);
        item.append(el('span', 'le-sheet-label', label));

        return item;
    };
    const closeSheet = ({ focus = true, fromHistory = false, leaving = false } = {}) => {
        if (!sheetOpen) return;
        sheetOpen = false;
        sheet.hidden = true;
        sheetScrim.hidden = true;
        moreButton.setAttribute('aria-expanded', 'false');
        sheet.getRootNode()?.host?.classList.remove('le-sheet-open');
        document.removeEventListener('keydown', onSheetKey, true);
        // The entry pushed when it opened is taken off again, unless Back did that already or a link is leaving.
        if (sheetHistory && !fromHistory && !leaving) history.back();
        sheetHistory = false;
        if (focus && toolbar.contains(moreButton) && getComputedStyle(moreButton).display !== 'none') moreButton.focus();
    };
    const fillSheet = () => {
        sheetBody.replaceChildren();
        const grid = el('div', 'le-sheet-grid');
        sheetTools().filter(({ control }) => isOut(control)).forEach(({ control, label, icon }) => {
            const item = sheetItem('button', label, icon);
            item.disabled = Boolean(control.disabled);
            item.addEventListener('click', () => {
                closeSheet();
                control.click();
            });
            grid.append(item);
        });
        if (grid.children.length) sheetBody.append(grid);

        // Which language is edited: a native select, as on the bar, passing the choice to the bar's own.
        [[languagePicker, 'Language you are editing'], [localeSelect, 'Language']].forEach(([picker, label]) => {
            if (!picker || picker.hidden || !isOut(picker) || picker.options.length < 2) return;
            const field = el('label', 'le-sheet-field');
            const copy = el('select', 'le-lang');
            [...picker.options].forEach((option) => {
                const mine = el('option', null, option.textContent);
                mine.value = option.value;
                copy.append(mine);
            });
            copy.value = picker.value;
            copy.addEventListener('change', () => {
                picker.value = copy.value;
                closeSheet();
                picker.dispatchEvent(new Event('change', { bubbles: true }));
            });
            field.append(el('span', 'le-sheet-label', label), copy);
            sheetBody.append(field);
        });

        const away = el('div', 'le-sheet-grid le-sheet-links');
        hostLinks.filter(({ anchor }) => isOut(anchor)).forEach(({ anchor, label, icon }) => {
            const item = sheetItem('a', label, icon);
            item.setAttribute('href', anchor.getAttribute('href'));
            item.addEventListener('click', () => closeSheet({ focus: false, leaving: true }));
            away.append(item);
        });
        if (logout && isOut(logout.node)) {
            const item = sheetItem(logout.href ? 'a' : 'button', 'Log out', 'logout');
            if (logout.href) {
                item.href = logout.href;
                item.addEventListener('click', () => closeSheet({ focus: false, leaving: true }));
            } else {
                item.addEventListener('click', () => { closeSheet({ focus: false, leaving: true }); logout.press(); });
            }
            away.append(item);
        }
        if (away.children.length) sheetBody.append(away);
    };
    const sheetFocusables = () => [...sheet.querySelectorAll('button, a[href], select')].filter((node) => !node.disabled && node.getClientRects().length);
    const onSheetKey = (event) => {
        if (!sheetOpen) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            closeSheet();
            return;
        }
        if (event.key !== 'Tab') return;
        const nodes = sheetFocusables();
        if (!nodes.length) return;
        const active = shadow.activeElement;
        const at = nodes.indexOf(active);
        if (event.shiftKey && (at <= 0)) {
            event.preventDefault();
            nodes[nodes.length - 1].focus();
        } else if (!event.shiftKey && (at === -1 || at === nodes.length - 1)) {
            event.preventDefault();
            nodes[0].focus();
        }
    };
    const openSheet = () => {
        if (sheetOpen) return;
        hideTip();
        fillSheet();
        sheetOpen = true;
        sheet.hidden = false;
        sheetScrim.hidden = false;
        moreButton.setAttribute('aria-expanded', 'true');
        sheet.getRootNode()?.host?.classList.add('le-sheet-open');
        document.addEventListener('keydown', onSheetKey, true);
        // Back (a phone's back gesture) closes the sheet rather than leaving the page.
        try {
            history.pushState({ ...(history.state ?? {}), leMoreSheet: true }, '');
            sheetHistory = true;
        } catch {
            sheetHistory = false;
        }
        (sheetFocusables()[0] ?? sheetClose).focus();
    };
    window.addEventListener('popstate', () => { if (sheetOpen) closeSheet({ fromHistory: true }); });
    moreButton.addEventListener('click', () => (sheetOpen ? closeSheet() : openSheet()));
    sheetClose.addEventListener('click', () => closeSheet());
    sheetScrim.addEventListener('click', () => closeSheet());

    // ---- folding -------------------------------------------------------------
    const phone = window.matchMedia?.('(max-width: 760px)') ?? null;
    let foldWatch = null;
    const fit = () => {
        // Hidden (a preview, or not mounted yet): nothing to measure.
        if (!toolbar.isConnected || !toolbar.getClientRects().length || toolbar.style.display === 'none') return;
        const overflows = () => toolbar.scrollWidth > toolbar.clientWidth + 1;
        [...foldQuiet, ...foldOrder].forEach((node) => node.classList.remove('le-out'));
        toolbar.classList.remove('is-tight', 'is-folded', 'has-more');
        /*
         * Kept in More at every width (first-time owner walk, 4 Dec 2026: fourteen controls on the bar before the
         * first edit): Brand and Changes are also tabs of the panel, Redo follows Undo, and Help is asked for least.
         * The bar keeps Edit or Done, Undo, Pages, + Add (in + Section's place since the one Add panel, direction A),
         * + Form (owner, 8 Nov 2026), Ask AI, Preview and Publish.
         */
        const tucked = [redoButton, helpButton, brandButton, changesButton].filter((node) => node && !node.hidden);
        tucked.forEach((node) => node.classList.add('le-out'));
        if (tucked.length) toolbar.classList.add('has-more');
        let fold = false;
        if (phone?.matches) {
            fold = true;
            toolbar.classList.add('is-tight', 'is-folded');
            [...foldQuiet, ...foldOrder].forEach((node) => node.classList.add('le-out'));
        } else if (overflows()) {
            toolbar.classList.add('is-tight');
            foldQuiet.forEach((node) => node.classList.add('le-out'));
            if (overflows()) {
                fold = true;
                toolbar.classList.add('is-folded');
                for (const node of foldOrder) {
                    if (!overflows()) break;
                    node.classList.add('le-out');
                }
            }
        }
        // Our own change of class is not a reason to measure again.
        foldWatch?.takeRecords();
        if (!fold && !tucked.length && sheetOpen) closeSheet({ focus: false });
    };
    let fitQueued = false;
    const refit = () => {
        if (fitQueued) return;
        fitQueued = true;
        requestAnimationFrame(() => { fitQueued = false; fit(); });
    };
    if (typeof MutationObserver === 'function') {
        foldWatch = new MutationObserver(refit);
        foldWatch.observe(toolbar, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'disabled'] });
    }
    window.addEventListener('resize', refit);
    phone?.addEventListener?.('change', refit);
    document.fonts?.ready?.then(refit).catch?.(() => {});
    refit();

    // ---- drawer ------------------------------------------------------------
    const drawer = el('div', 'le-drawer');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Edit content');

    const head = el('div', 'le-drawer-head');

    /* Edit · Changes · History.
       Changes and History are where somebody goes when they are unsure —
       "did that save", "what have I changed", "what went out last week" — so
       they are one click from the thing being edited rather than somewhere
       else entirely. */
    const tabs = el('div', 'le-tabs');
    tabs.setAttribute('role', 'tablist');

    const drawerTabs = {};
    // Brand only where the host hands the editor one (window.liveEditBrand): a site
    // without brand tokens has nothing for it to set.
    /* Edit, Changes, and the site-wide panels a host provides. History is not
       a tab of its own: it is the other half of Changes ("waiting to publish"
       and "already published"), switched just under the tabs. Making a page
       is a window of its own (pages.js), not a tab in a narrow panel. */
    const tabNames = ['Edit', 'Changes'];
    if (window.liveEditBrand?.tokens?.length) tabNames.push('Brand');
    if (window.liveEditSeo?.title?.key || window.liveEditSeo?.descriptionKey) tabNames.push('SEO');
    // A shop's facts in one place, where the host gathers them (window.liveEditShop, shop.js).
    if (window.liveEditShop?.products?.length || window.liveEditShop?.fields?.length) tabNames.push('Shop');
    // The collections visitors search, where the host hands them over (window.liveEditCollections, collections-panel.js).
    if (window.liveEditCollections) tabNames.push('Search');
    if (window.liveEditPages?.library?.length) tabNames.push('Add');
    /* Three tabs, never cut off (owner, 31 Dec 2026, on a card: "Build the whole mock"): Edit and Changes, and the
       site-wide panels (Brand, SEO, Shop, Search, Add) under one Site menu, the way Wix keeps site settings apart from
       the part being edited. Six tabs cut the last mid-word ("Searc") on every shop. */
    const SITE_WIDE = ['Brand', 'SEO', 'Shop', 'Search', 'Add'];
    const siteNames = tabNames.filter((name) => SITE_WIDE.includes(name));
    const siteWrap = el('div', 'le-site-tabs');
    const siteButton = el('button', 'le-tab le-site-button', 'Site');
    siteButton.type = 'button';
    siteButton.setAttribute('aria-haspopup', 'menu');
    siteButton.setAttribute('aria-expanded', 'false');
    const siteMenu = el('div', 'le-site-menu le-hidden');
    siteMenu.setAttribute('role', 'menu');
    const closeSiteMenu = () => { siteMenu.classList.add('le-hidden'); siteButton.setAttribute('aria-expanded', 'false'); };
    siteButton.addEventListener('click', (event) => {
        event.stopPropagation();
        const opening = siteMenu.classList.contains('le-hidden');
        siteMenu.classList.toggle('le-hidden', !opening);
        siteButton.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });
    document.addEventListener('click', (event) => { if (!siteWrap.contains(event.target)) closeSiteMenu(); });
    siteWrap.append(siteButton, siteMenu);
    const SITE_LABELS = { Brand: 'Brand: colours and fonts', SEO: 'SEO: search and sharing', Shop: 'Shop', Search: 'Search', Add: 'Add sections' };
    tabNames.forEach((name) => {
        const inSite = siteNames.includes(name);
        const tab = el('button', inSite ? 'le-tab le-site-item' : 'le-tab', inSite ? SITE_LABELS[name] : name);
        tab.type = 'button';
        tab.dataset.tab = name;
        tab.setAttribute('role', inSite ? 'menuitem' : 'tab');
        if (name === 'Edit') tab.classList.add('is-on');
        if (inSite) tab.addEventListener('click', closeSiteMenu);
        drawerTabs[name] = tab;
        (inSite ? siteMenu : tabs).append(tab);
    });
    // the Site menu says which of its panels is open ("Site: Brand"), and is lit while one is
    const siteTabShown = (name) => {
        const on = siteNames.includes(name);
        siteButton.classList.toggle('is-on', on);
        siteButton.textContent = on ? `Site: ${name}` : 'Site';
    };
    /* More tabs than the panel is wide (Edit to Add on a shop) cut the last one mid-word with no
       sign that the row scrolls: the cut edge fades while there is more to the right. */
    const markClippedTabs = () => tabs.classList.toggle('is-clipped', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 2);
    tabs.addEventListener('scroll', markClippedTabs, { passive: true });
    if (typeof ResizeObserver === 'function') new ResizeObserver(markClippedTabs).observe(tabs);

    const closeButton = el('button', 'le-close', '×');
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close');
    head.append(tabs, ...(siteNames.length ? [siteWrap] : []), closeButton);

    const subtabs = el('div', 'le-subtabs le-hidden');
    subtabs.setAttribute('role', 'tablist');
    subtabs.setAttribute('aria-label', 'Which changes');
    const drawerSubtabs = {};
    [['Changes', 'Not published yet'], ['History', 'Published']].forEach(([name, label]) => {
        const sub = el('button', 'le-subtab', label);
        sub.type = 'button';
        sub.dataset.tab = name;
        sub.setAttribute('role', 'tab');
        drawerSubtabs[name] = sub;
        subtabs.append(sub);
    });

    // What is being edited, below the tabs.
    const subject = el('div', 'le-subject');
    const drawerTrail = el('div', 'le-trail');
    const drawerTitle = el('div', 'le-title', 'Text');
    // the part's name with its own actions beside it (Ask AI, Move, Duplicate, Delete as small buttons), as one header
    const drawerSubjectActions = el('div', 'le-subject-actions');
    const titleRow = el('div', 'le-title-row');
    titleRow.append(drawerTitle, drawerSubjectActions);
    subject.append(el('div', 'le-eyebrow', 'Selected'), drawerTrail, titleRow);

    const drawerFields = el('div', 'le-fields');

    const foot = el('div', 'le-foot');
    const drawerDelete = el('button', 'le-btn-danger le-start le-hidden', 'Delete');
    drawerDelete.type = 'button';
    // "Discard" beside Save, as Shopify's save bar says it: "Cancel" read like "close the panel".
    const cancelButton = el('button', 'le-btn-outline', 'Discard');
    cancelButton.type = 'button';
    const saveButton = el('button', 'le-btn', 'Save changes');
    saveButton.type = 'button';
    // What state the panel is in, said in words: nothing changed yet, or changes not saved.
    const footStatus = el('span', 'le-foot-status');
    footStatus.setAttribute('aria-live', 'polite');
    foot.append(footStatus, drawerDelete, cancelButton, saveButton);

    /*
     * A panel's own Save bar (Brand's, the sitemap's) sits under its fields, outside what scrolls, so nothing is ever
     * under it (owner, 8 Nov 2026: "nothing is overlapping"). Moved here from the fields when a panel draws one, and
     * let go when that panel is replaced.
     */
    const fieldsDock = el('div', 'le-fields-dock');
    const DOCKED = '.le-brand-dock, .le-sitemap-actions';
    new MutationObserver(() => {
        for (const kept of [...fieldsDock.children]) if (!drawerFields.contains(kept.__home)) kept.remove();
        for (const dock of drawerFields.querySelectorAll(`:scope > ${DOCKED}`)) {
            fieldsDock.append(dock);
            dock.__home = drawerFields.firstElementChild;
        }
    }).observe(drawerFields, { childList: true });
    drawer.append(head, subtabs, subject, drawerFields, fieldsDock, foot);

    // ---- floating link handle ---------------------------------------------
    const linkHandle = el('button', 'le-handle');
    linkHandle.type = 'button';
    linkHandle.setAttribute('aria-label', 'Edit this link');
    linkHandle.innerHTML = '&#9998;';

    // Backgrounds painted by the theme's stylesheet have nothing in the markup
    // to click, so they get their own hover handle.
    const bgHandle = el('button', 'le-handle le-handle-bg');
    bgHandle.type = 'button';
    bgHandle.setAttribute('aria-label', 'Replace this background image');
    bgHandle.title = 'Replace background image';
    bgHandle.textContent = 'Replace background';

    const hoverBox = el('div', 'le-hover');
    const hoverLabel = el('span', 'le-hover-label');
    hoverBox.append(hoverLabel);

    // "+ Add a section": one between sections, one after the last (section-inserter.js).
    // "+ Add a form" beside it (owner, 7 Nov 2026: a form was hard to find); shown where the website has forms to add.
    const inserter = (extra) => {
        const line = el('div', `le-insert ${extra}`.trim());
        const button = el('button', 'le-insert-btn', '+ Add a section');
        button.type = 'button';
        const form = el('button', 'le-insert-form', '+ Add a form');
        form.type = 'button';
        form.hidden = true;
        const buttons = el('div', 'le-insert-btns');
        buttons.append(button, form);
        line.append(el('div', 'le-insert-line'), buttons);

        return { line, button, form };
    };
    const sectionInsert = inserter('');
    const sectionInsertEnd = inserter('le-insert-end');

    shadow.append(toolbar, chatDock, sheetScrim, sheet, tip, drawer, linkHandle, bgHandle, hoverBox, sectionInsert.line, sectionInsertEnd.line);
    /*
     * "+ Add a section" never sits under the editor's bar: placed by the page's sections, its buttons slide along
     * their line to the left of the bar, or rise above it when there is no room (owner, 8 Nov 2026: "nothing is
     * overlapping").
     */
    const clearOfTheBar = (insert) => {
        const buttons = insert.line.querySelector('.le-insert-btns');
        const place = () => {
            buttons.style.left = '';
            buttons.style.marginTop = '';
            const bar = toolbar.getBoundingClientRect();
            const b = buttons.getBoundingClientRect();
            if (!bar.width || !b.width || getComputedStyle(toolbar).display === 'none') return;
            const under = b.bottom > bar.top - 8 && b.top < bar.bottom + 8 && b.right > bar.left - 8 && b.left < bar.right + 8;
            if (!under) return;
            const line = insert.line.getBoundingClientRect();
            const centre = bar.left - 16 - b.width / 2;
            if (centre - b.width / 2 >= Math.max(8, line.left)) buttons.style.left = `${centre - line.left}px`;
            else buttons.style.marginTop = `${-(b.bottom - bar.top + 12)}px`;
        };
        new MutationObserver(() => requestAnimationFrame(place)).observe(insert.line, { attributes: true, attributeFilter: ['style', 'class'] });
    };
    clearOfTheBar(sectionInsert);
    clearOfTheBar(sectionInsertEnd);
    // arrows, chevrons and crosses drawn, not typed (glyphs.js)
    iconizeGlyphs(shadow);
    // help open: said on the host, so on a phone the bar gives way to it
    new MutationObserver(() => root.classList.toggle('le-help-open', Boolean(shadow.querySelector('.le-help-menu')))).observe(shadow, { childList: true });

    // "Saved" can go by in a second; "this didn't take effect" is a sentence
    // somebody has to finish reading before it disappears.
    const toast = (message, hold = 1800) => {
        const node = el('div', 'le-toast', message);
        shadow.append(node);
        setTimeout(() => (node.style.opacity = '0'), hold);
        setTimeout(() => node.remove(), hold + 600);
    };

    /**
     * A dialog over the page.
     *
     * One of these rather than three hand-built ones, because the things that
     * are easy to forget are the same every time and all of them are the
     * difference between a dialog and a trap: Escape closes it, clicking the
     * darkened page behind closes it, focus moves into it so a keyboard can
     * reach the buttons, and it goes away cleanly.
     *
     * `dismissable: false` is for a dialog with work in flight — a translation
     * running, a publish in progress. Closing those halfway is how somebody
     * ends up paying for something they never received.
     */
    const modal = ({ title, subtitle, size = '', dismissable = true, onClose = null } = {}) => {
        const scrim = el('div', 'le-scrim');
        const card = el('div', `le-modal ${size}`.trim());
        card.setAttribute('role', 'dialog');
        card.setAttribute('aria-modal', 'true');

        const heading = el('div', 'le-modal-heading');
        const titleEl = el('div', 'le-modal-title', title ?? '');
        const subEl = el('div', 'le-modal-sub', subtitle ?? '');
        subEl.hidden = !subtitle;
        heading.append(titleEl, subEl);
        card.setAttribute('aria-label', title ?? 'Dialog');

        const close = el('button', 'le-close', '×');
        close.type = 'button';
        close.setAttribute('aria-label', 'Close');

        const head = el('div', 'le-modal-head');
        head.append(heading, close);

        const tabs = el('div', 'le-modal-tabs');
        tabs.hidden = true;
        const body = el('div', 'le-modal-body');
        const foot = el('div', 'le-modal-foot');
        foot.hidden = true;

        card.append(head, tabs, body, foot);
        scrim.append(card);

        // Where the keyboard was before this opened, so it can be put back.
        // Otherwise closing a dialog drops focus onto the document and the
        // next Tab starts again from the top of somebody else's website.
        const previous = document.activeElement;
        let shut = false;

        const dismiss = () => {
            if (shut) return;
            shut = true;
            document.removeEventListener('keydown', onKey, true);
            scrim.remove();
            if (!shadow.querySelector('.le-scrim')) root.classList.remove('le-modal-open');
            previous?.focus?.();
            state.dismissable = true;
            // Whatever opened this may have something to put right once it is gone (a page
            // edited inside it is shown again with what was saved there).
            onClose?.();
        };

        const onKey = (event) => {
            if (event.key === 'Escape' && state.dismissable) {
                event.stopPropagation();
                dismiss();
            }
        };

        const state = { dismissable };

        close.addEventListener('click', dismiss);
        scrim.addEventListener('mousedown', (event) => {
            if (event.target === scrim && state.dismissable) dismiss();
        });
        document.addEventListener('keydown', onKey, true);

        shadow.append(scrim);
        // The guide's pill sits above everything; a dialog is what is being read now.
        root.classList.add('le-modal-open');
        close.focus();

        return {
            card,
            body,
            foot,
            tabs,
            close: dismiss,
            title: (text) => (titleEl.textContent = text),
            subtitle: (text) => {
                subEl.textContent = text ?? '';
                subEl.hidden = !text;
            },
            // Turned off while something is in flight, back on when it lands.
            allowDismiss: (allowed) => {
                state.dismissable = allowed;
                close.hidden = !allowed;
            },
        };
    };

    return {
        root,
        shadow,
        toolbar,
        toggleButton,
        undoButton,
        redoButton,
        moreButton,
        moreSheet: sheet,
        foldOrder,
        openMoreSheet: openSheet,
        closeMoreSheet: closeSheet,
        languagePicker,
        statusText,
        dot,
        localeSelect,
        drawer,
        drawerFoot: foot,
        drawerTabs,
        drawerSubtabs,
        drawerSubtabsBar: subtabs,
        drawerSubject: subject,
        drawerTitle,
        drawerSubjectActions,
        siteTabShown,
        drawerTrail,
        drawerFields,
        drawerDelete,
        publishButton,
        publishLabel,
        publishCount,
        previewButton,
        brandButton,
        searchButton,
        pagesButton,
        shopButton,
        pageBuilderButton,
        sectionsButton,
        formButton,
        sectionInsert,
        sectionInsertEnd,
        changesButton,
        chatButton,
        chatDock,
        chatDockInput,
        chatDockMic,
        helpButton,
        closeButton,
        cancelButton,
        saveButton,
        footStatus,
        linkHandle,
        bgHandle,
        hoverBox,
        hoverLabel,
        toast,
        modal,
    };
}
