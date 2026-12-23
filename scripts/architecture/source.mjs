import fs from 'node:fs';
import path from 'node:path';

const sourceExt = /\.(?:[cm]?[jt]s|[jt]sx|css)$/;
export const isTest = file => /(?:^|\/)(?:tests?|__tests__)(?:\/|$)|\.(?:test|spec)\.[cm]?[jt]sx?$/.test(file);
const ignored = new Set(['node_modules', 'dist', 'coverage', '.git', 'assets', 'uploads']);

export function sourceFiles(root) {
  function walk(dir) {
    if (!fs.existsSync(path.join(root, dir))) return [];
    return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name)).flatMap(entry => {
      const file = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) return ignored.has(entry.name) ? [] : walk(file);
      return entry.isFile() && sourceExt.test(file) ? [file] : [];
    });
  }
  return [...new Set([...walk('src'), ...walk('scripts'), ...walk('tests'),
    ...['server.ts', 'vite.config.ts', 'eslint.config.js', 'cli/eyvan', 'cli/invite'].filter(file => fs.existsSync(path.join(root, file)))])].sort();
}

export function lineLimit(file) {
  if (isTest(file)) return 500;
  if (file.startsWith('cli/')) return 500;
  if (file.endsWith('.css')) return 400;
  if (/\.controller\.[jt]s$/.test(file)) return 200;
  if (/\.(?:service|repository|routes)\.[jt]s$/.test(file)) return 400;
  if (/(?:^|\/)(?:use[A-Z][^/]*|[^/]*(?:utils|helpers))\.[jt]sx?$/.test(file)) return 200;
  if (file.includes('/cinematic-engine/')) return 400;
  if (/\.[jt]sx$/.test(file)) return 300;
  return 300;
}

export function lineCount(text) {
  return text === '' ? 0 : text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').length;
}

// Lightweight lexical scanner: ignores comments, keeps quoted literals intact.
// It is deliberately independent of node_modules. Template interpolation and
// regex/JSX ambiguities require review; this is not a full TypeScript parser.
export function tokens(text) {
  const pattern = /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|'(?:\\[^\r\n]|[^'\\\r\n])*'|"(?:\\[^\r\n]|[^"\\\r\n])*"|`(?:\\[\s\S]|[^`\\])*`|\s+|[\p{L}_$][\p{L}\p{N}_$]*|\d+(?:\.\d+)?|[^\s]/gu;
  let line = 1;
  const result = [];
  for (const match of text.matchAll(pattern)) {
    const value = match[0];
    if (!/^\s|^\/\/|^\/\*/.test(value)) result.push({ value, line });
    line += (value.match(/\n/g) || []).length;
  }
  return result;
}
