import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/*
 * The editor loads its scripts one by one from the asset route, which serves only the files it names
 * (EmbedController::ASSETS). A script imported by one it serves and not named there is a 404, and the editor never
 * opens (12 Dec 2026: markdown.js, found by the walk before it reached anyone).
 */
const controller = readFileSync('src/Http/Api/V1/EmbedController.php', 'utf8');
const served = new Set([...controller.matchAll(/'([\w.-]+\.js)'\s*=>\s*'[\w.-]+\.js'/g)].map((m) => m[1]));

describe('every script the editor imports is served', () => {
    it('names, for each script it serves, the scripts that one imports', () => {
        expect(served.has('live-edit.js')).toBe(true);
        const missing = [];
        for (const file of served) {
            let source = '';
            try {
                source = readFileSync(`resources/js/${file}`, 'utf8');
            } catch {
                continue;
            }
            for (const [, imported] of source.matchAll(/(?:import|export)\s[^'"]*?from\s+['"]\.\/([\w.-]+\.js)['"]|import\(\s*['"]\.\/([\w.-]+\.js)['"]\s*\)/g)) {
                if (imported && !served.has(imported)) missing.push(`${file} imports ${imported}`);
            }
        }
        expect(missing).toEqual([]);
    });
});
