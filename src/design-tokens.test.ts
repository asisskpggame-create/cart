import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const srcDir = path.join(process.cwd(), 'src');
const TOKENS = {
  gold: '#c5a059',
  ink: '#1c1b1a',
  paper: '#faf7f2',
  parchment: '#eae3d5',
  forest: '#1e4d3b',
} as const;

function listTsx(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listTsx(full);
    return entry.name.endsWith('.tsx') ? [full] : [];
  });
}

test('brand colors are defined once, as design tokens in index.css', () => {
  const css = fs.readFileSync(path.join(srcDir, 'index.css'), 'utf8').toLowerCase();
  for (const [name, hex] of Object.entries(TOKENS)) {
    assert.ok(css.includes(`--color-${name}: ${hex};`), `Missing token --color-${name}: ${hex}`);
  }
});

test('components use token utilities (bg-gold) instead of raw brand hex (bg-[#C5A059])', () => {
  const rawBrandHex = new RegExp(
    `-\\[#(${Object.values(TOKENS)
      .map((hex) => hex.slice(1))
      .join('|')})\\]`,
    'i'
  );
  const offenders = listTsx(srcDir).filter((file) =>
    rawBrandHex.test(fs.readFileSync(file, 'utf8'))
  );
  assert.deepEqual(
    offenders.map((f) => path.relative(srcDir, f)),
    [],
    'Replace raw brand hex in className with the token utility (bg-gold, text-ink, …)'
  );
});
