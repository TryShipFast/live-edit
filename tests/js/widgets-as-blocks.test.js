import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = (path) => readFileSync(join(process.cwd(), path), 'utf8');

/* Every widget a block in the Page builder drawer, dragged into a container's column (owner, 29 Dec 2026: "they should
 * added to the drawer", "to be added into a container via drag and drop"; direction A, "One Add panel"). */

describe('the drawer\'s Add a block', () => {
    it('lists its own blocks and the widgets the website sends, under groups', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain("const BLOCK_GROUPS = ['Basics', 'Media', 'Interactive', 'Selling', 'Connect'];");
        expect(editor).toContain('window.liveEditPages?.blocks');
        expect(editor).toMatch(/for \(const \{ group, blocks \} of builderBlocks\(\)\)/);
        expect(source('resources/js/chrome.js')).toContain('.le-builder-group {');
    });

    it('takes only a widget the website names with a plain kind, never one of its own twice', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain("/^[a-z0-9-]{1,40}$/.test(block.kind) && !BUILDER_BLOCKS[block.kind]");
    });
});

describe('a widget in a column', () => {
    it('shows its own settings in the block\'s panel', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain("item?.parentElement?.hasAttribute('data-kit-container-blocks')");
        expect(editor).toContain("part.closest('[data-edit-item]') === item");
    });

    it('is added by Ask AI as the drawer adds it, only where its column offers it', () => {
        const editor = source('resources/js/live-edit.js');
        expect(editor).toContain('const supported = builderBlocks().flatMap((group) => group.blocks.map((block) => block.kind));');
        expect(editor).toContain('template[data-kit-block-prototype="${CSS.escape(action.block)}"]');
    });
});

describe('a container\'s bank of widget prototypes', () => {
    it('is looked in after the column\'s own, in the browser and on the server', () => {
        expect(source('resources/js/content.js')).toContain("container.closest?.('.kit-layout')?.querySelector(':scope > [data-kit-block-bank]')");
        const scanner = source('src/Mapper/MarkupScanner.php');
        expect(scanner).toContain("hasAttribute('data-kit-block-bank')");
        expect(scanner).toContain("$prototypes['block-'.$kind] ??= $item;");
    });
});
