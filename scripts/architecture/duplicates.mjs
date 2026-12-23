import { createHash } from 'node:crypto';
import { isTest } from './source.mjs';

// Exact normalized windows across or within production TypeScript/JS files.
// Whitespace and comments do not count. A match needs at least 8 physical
// nonempty token lines and 40 tokens. This detects substantial copy/paste,
// not semantic equivalence or reordered/renamed implementations.
export function duplicateReport(parsed) {
  const groups = new Map();
  for (const [file,tokens] of parsed) {
    if (!file.startsWith('src/') || isTest(file) || !/\.[jt]sx?$/.test(file)) continue;
    const lines = new Map();
    for (const token of tokens) {
      if (!lines.has(token.line)) lines.set(token.line,[]);
      lines.get(token.line).push(token.value);
    }
    const rows = [...lines.values()];
    for (let start=0; start+8<=rows.length; start++) {
      const window = rows.slice(start,start+8).flat();
      if (window.length<40 || new Set(window).size<12) continue;
      const hash = createHash('sha256').update(JSON.stringify(window)).digest('hex');
      if (!groups.has(hash)) groups.set(hash,new Map());
      const group = groups.get(hash);
      if (!group.has(file)) group.set(file,[]);
      const positions=group.get(file);
      // Do not count overlapping windows as multiple copies in one file.
      if (!positions.length || start>=positions.at(-1)+8) positions.push(start);
    }
  }
  const duplicates={};
  for (const hash of [...groups.keys()].sort()) {
    const group=groups.get(hash);
    if ([...group.values()].reduce((sum,positions)=>sum+positions.length,0)<2) continue;
    duplicates[hash]=Object.fromEntries([...group.entries()].sort().map(([file,positions])=>[file,positions.length]));
  }
  return duplicates;
}
