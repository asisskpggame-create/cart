import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Browser code must not import server code. src/middleware is Express-only.
const src = path.join(process.cwd(), 'src');
const serverDirs = ['server', 'middleware'].map((d) => path.join(src, d));
const inServer = (file: string) =>
  serverDirs.some((dir) => file === dir || file.startsWith(dir + path.sep));
const specifiers = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)['"]([^'"]+)['"]/g;

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return inServer(full) ? [] : files(full);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

test('browser code does not import server code', () => {
  const found = files(src);
  assert.ok(found.length > 10, 'no browser source files found');
  const violations = found.flatMap((file) =>
    [...fs.readFileSync(file, 'utf8').matchAll(specifiers)]
      .map((match) => match[1])
      // "@/" maps to the project root (see tsconfig.json).
      .filter((spec) => spec.startsWith('.') || spec.startsWith('@/'))
      .filter((spec) =>
        inServer(
          spec.startsWith('@/')
            ? path.resolve(process.cwd(), spec.slice(2))
            : path.resolve(path.dirname(file), spec)
        )
      )
      .map((spec) => `${path.relative(src, file)} -> ${spec}`)
  );
  assert.deepEqual(violations, []);
});
