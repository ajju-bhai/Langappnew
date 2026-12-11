import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ICONS } from '../src/icons/names';

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(f)) out.push(p);
  }
  return out;
}

test('every icon name used as a string literal exists in the icon map', () => {
  const root = process.cwd();
  const files = [...walk(join(root, 'src')), ...walk(join(root, 'app'))].filter((f) => !f.includes('names.ts'));
  const attr = /\b(?:icon|leadingIcon|trailingIcon|iconRight|skillIcon)=["']([a-z][a-z-]*)["']|<Icon\s+name=["']([a-z][a-z-]*)["']/g;
  const prop = /\b(?:icon|leadingIcon|trailingIcon|iconRight|skillIcon)\s*:\s*['"]([a-z][a-z-]*)['"]/g;
  const missing: string[] = [];
  let seen = 0;
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    for (const re of [attr, prop]) {
      re.lastIndex = 0;
      for (let m = re.exec(text); m; m = re.exec(text)) {
        const name = m[1] ?? m[2]!;
        seen++;
        if (!(name in ICONS)) missing.push(`${f}: ${name}`);
      }
    }
  }
  assert.ok(seen > 30, 'should find many icon usages');
  assert.deepEqual(missing, []);
  assert.ok('settings' in ICONS);
});
