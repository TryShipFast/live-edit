import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The inspector (owner, 31 Dec 2026, picked "A" on the drawer write-up, after "i added a pop over, there's no way to
 * configure it", "it should be clear what you can do per element of the web page", "where and how each properties
 * show up" and "remove unneeded spaces between header and the next line"). Walked in the real editor by the website's
 * bin/templates/editor-walk/inspector.mjs; these keep the pieces from going missing.
 */
const editor = readFileSync(join(process.cwd(), 'resources/js/live-edit.js'), 'utf8');
const chrome = readFileSync(join(process.cwd(), 'resources/js/chrome.js'), 'utf8');

describe('the inspector', () => {
    it('sorts every part\'s panel into Content, Design, and Motion and screens', () => {
        expect(editor).toContain("const INSPECTOR_PANES = [['content', 'Content'], ['design', 'Design'], ['moves', 'Motion and screens']];");
        expect(editor).toContain("if (drawerTab === 'Edit') intoInspectorTabs(lastOpened);");
        // one tab alone draws no row of tabs
        expect(editor).toContain('if (offered.length > 1) drawerFields.append(strip);');
        // kept while the same part is drawn again (a saved setting redraws it)
        expect(editor).toContain("let chosen = element && element === inspectorFor ? inspectorPane : 'content';");
    });

    it('leads the panel of a part, and of a section with one, with the part\'s own settings', () => {
        expect(editor).toContain('appendOwnPartSettings(element);');
        expect(editor).toContain('return parts.length === 1 ? parts[0] : null;');
        // never twice: the widget-in-a-column branch and the words' panel mark theirs
        expect(editor).toContain('if (widget && !partSettingsShown(widget)) {');
        expect(editor).toContain("partSettings.dataset.lePartFor = part.getAttribute('data-edit-choice') ?? '';");
    });

    it('gives a section\'s own part the section\'s actions in the header, not folded away', () => {
        expect(editor).toContain("const own = element?.hasAttribute?.('data-edit-item') || (aSectionItem(holder) && ownPartOf(holder) === element);");
        expect(editor).toContain('if (sections && item && element !== item && ownPartOf(item) !== element && as === null) {');
    });

    it('comes back at a section just added, opened, and opens a site-wide part itself', () => {
        expect(editor).toContain("sessionStorage.setItem('le-show-section', `s-${id}`)");
        expect(editor).toContain("shownSection = sessionStorage.getItem('le-show-section')");
        expect(editor).toContain('const first = ownPartOf(item) ?? (');
    });

    it('names crumbs by what they are, the section first', () => {
        expect(editor).toContain('return head && head !== kind ? `${kind}: ${head.length > 28 ? `${head.slice(0, 27)}…` : head}` : kind;');
        expect(editor).toContain('if (node.dataset.label) return node.dataset.label;');
        expect(editor).toContain('const shown = inSection && !within.slice(-3).includes(inSection) ? [inSection, ...within.slice(-2)] : within.slice(-3);');
    });

    it('spaces the drawer on one scale, with no margin of the browser\'s on a hint', () => {
        expect(chrome).toContain('.le-drawer .le-fields p, .le-drawer .le-pane p { margin: 0; }');
        expect(chrome).toContain('.le-inspector-tab[aria-selected="true"]');
        expect(editor).not.toContain(": 'Type its words, then Save changes.';");
    });
});

describe('inspector, round two', () => {
    it('gives a card its colour and spacing in Design, with no Style fold', () => {
        expect(editor).toContain('addStyleFields(cardStyleKey, cardStyleProps, cardStyle)');
        expect(editor).not.toContain("styleSummary.textContent = 'Style'");
    });
    it('moves settings marked as look into a Layout part of Design', () => {
        expect(editor).toContain("drawerFields.querySelectorAll('[data-le-look]')");
        expect(editor).toContain("head.textContent = 'Layout'");
    });
    it('names crumbs in plain words', () => {
        expect(editor).toContain("'Page sections'");
        expect(editor).toContain('`Inside ${of}`');
        expect(editor).toContain('`Box: ${');
    });
    it('does not mark the panel unsaved for settings that save themselves', () => {
        expect(editor).toContain("closest?.('.le-card-settings, [data-le-saves-itself]')");
    });
});
