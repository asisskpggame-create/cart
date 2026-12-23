/* global process, console */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceFiles, lineLimit, lineCount, tokens } from './source.mjs';
import { dependencyReport } from './imports.mjs';
import { duplicateReport } from './duplicates.mjs';

const project = fileURLToPath(new URL('../../', import.meta.url));
const baselineName = 'docs/architecture-baseline.json';

export function inventory(root) {
  const sizes={}, parsed=new Map(), files=sourceFiles(root);
  if (!files.some(file=>file.startsWith('src/'))) throw new Error('No source files found');
  for (const file of files) {
    const text=fs.readFileSync(path.join(root,file),'utf8'), count=lineCount(text);
    if (count>lineLimit(file)) sizes[file]=count;
    if (/\.[cm]?[jt]sx?$/.test(file)) parsed.set(file,tokens(text));
  }
  return {version:1,sizes,...dependencyReport(parsed),duplicates:duplicateReport(parsed)};
}

export function regressions(current, baseline) {
  if (baseline.version!==1 || !baseline.sizes || !Array.isArray(baseline.cycles) ||
      !Array.isArray(baseline.boundaries) || !baseline.duplicates) throw new Error('Invalid baseline');
  const errors=[];
  for (const [file,size] of Object.entries(current.sizes)) {
    const ceiling=Math.max(lineLimit(file), baseline.sizes[file]||0);
    if (size>ceiling) errors.push(`SIZE ${file}: ${size} > ${ceiling} (target ${lineLimit(file)})`);
  }
  for (const kind of ['cycles','boundaries']) for(const edge of current[kind]) {
    if (!baseline[kind].includes(edge)) errors.push(kind.toUpperCase()+' '+edge);
  }
  for (const [hash,files] of Object.entries(current.duplicates)) {
    for (const [file,count] of Object.entries(files)) {
      if (count>(baseline.duplicates[hash]?.[file]||0)) {
        errors.push(`DUPLICATE ${hash.slice(0,12)}: ${file} (${count}); peers: ${Object.keys(files).join(', ')}`);
      }
    }
  }
  return errors;
}

function main() {
  const args=process.argv.slice(2);
  if (args.some(arg=>!['--inventory','--tighten'].includes(arg)) || args.length>1) throw new Error('Usage: check.mjs [--inventory|--tighten]');
  const current=inventory(project);
  if (args.includes('--inventory')) {
    console.log(JSON.stringify(current,null,2));
    return;
  }
  const baselinePath=path.join(project,baselineName);
  const baseline=JSON.parse(fs.readFileSync(baselinePath,'utf8'));
  const errors=regressions(current,baseline);
  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(`Architecture check FAILED (${errors.length} new violations)`);
    process.exitCode=1;
    return;
  }
  if (args.includes('--tighten')) {
    fs.writeFileSync(baselinePath,JSON.stringify(current,null,2)+'\n');
    console.log('Baseline tightened (no added violations). Review the diff.');
  }
  console.log(`Architecture check PASS — no new violations. Existing debt: ${Object.keys(current.sizes).length} oversized files, ${current.cycles.length} cyclic edges, ${current.boundaries.length} boundary edges, ${Object.keys(current.duplicates).length} duplicate windows.`);
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try { main(); } catch(error) { console.error(error.message); process.exitCode=1; }
}
