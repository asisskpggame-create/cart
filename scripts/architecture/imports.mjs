import path from 'node:path';
import { isTest } from './source.mjs';

export function specifiers(tokens) {
  const t = tokens.map(token => token.value);
  const out = [];
  function add(value) {
    if (value && /^['"`]/.test(value) && value.at(-1) === value[0] && !value.includes('${')) out.push(value.slice(1,-1));
  }
  for (let i = 0; i < t.length; i++) {
    if ((t[i] === 'import' || t[i] === 'require') && t[i+1] === '(') {
      if (t[i+3] === ')' || t[i+3] === ',') add(t[i+2]);
      continue;
    }
    if (t[i] === 'import') {
      add(t[i+1]); // side-effect import
      if (t[i+1] === '.' || /^['"]/.test(t[i+1] || '')) continue;
    } else if (t[i] !== 'export' || !['{','*','type'].includes(t[i+1])) continue;
    // Multiline import/export clauses, including type-only dependencies.
    let depth=0;
    for (let j=i+1; j<t.length && j<i+1000; j++) {
      if (t[j] === '{') depth++;
      if (t[j] === '}') depth--;
      if (depth===0 && t[j] === 'from' && /^['"]/.test(t[j+1]||'')) {
        add(t[j+1]); break;
      }
      if (depth===0 && [';', 'import', 'export', '=', '('].includes(t[j])) break;
    }
  }
  return [...new Set(out)].sort();
}

export function resolveLocal(file, spec, files) {
  if (!spec.startsWith('.') && !spec.startsWith('@/')) return undefined;
  const clean = spec.split('?')[0].split('#')[0];
  const base = clean.startsWith('@/') ? clean.slice(2) : path.posix.normalize(path.posix.join(path.posix.dirname(file), clean));
  const extensions = ['.ts','.tsx','.js','.jsx','.mjs','.mts','.cjs','.cts','.css'];
  const candidates = [base, ...extensions.map(ext=>base+ext),
    ...extensions.map(ext=>path.posix.join(base,'index'+ext))];
  if (/\.[cm]?js$/.test(base)) candidates.push(base.replace(/\.js$/,'.ts'),base.replace(/\.js$/,'.tsx'),base.replace(/\.mjs$/,'.mts'),base.replace(/\.cjs$/,'.cts'));
  return candidates.find(candidate=>files.has(candidate));
}

const server = file => file === 'server.ts' || /^src\/(?:server|middleware)\//.test(file);
const browserOnly = file => /\.[jt]sx$/.test(file) || /^src\/(?:features|layouts|components|modules\/(?:cinematic-engine|audio-engine))\//.test(file);
export function dependencyReport(parsed) {
  const files = new Set([...parsed.keys()].filter(file => !isTest(file)));
  const graph = new Map(), boundaries = [];
  for (const file of files) {
    if (!file.startsWith('src/') && file !== 'server.ts') continue;
    const edges = specifiers(parsed.get(file)).map(spec=>resolveLocal(file,spec,files)).filter(Boolean);
    graph.set(file, [...new Set(edges)].sort());
    for (const target of edges) {
      const shared = /^src\/(?:modules|components)\//.test(file);
      const upperLayer = /^src\/(?:features|layouts)\//.test(target);
      if ((!server(file) && server(target)) || (server(file) && browserOnly(target)) ||
          (shared && upperLayer)) boundaries.push(file+' -> '+target);
    }
  }
  function reaches(start, goal, seen) {
    if (start === goal) return true;
    if (seen.has(start)) return false;
    seen.add(start);
    return (graph.get(start)||[]).some(next=>reaches(next,goal,seen));
  }
  const cycles = [];
  for (const [file, edges] of graph) for (const target of edges) {
    if (reaches(target,file,new Set())) cycles.push(file+' -> '+target);
  }
  return { cycles: cycles.sort(), boundaries: [...new Set(boundaries)].sort() };
}
