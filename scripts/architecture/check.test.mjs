/* global process */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { inventory, regressions } from './check.mjs';
import { lineLimit, lineCount, tokens } from './source.mjs';
import { specifiers } from './imports.mjs';

const empty = () => ({version:1,sizes:{},cycles:[],boundaries:[],duplicates:{}});
function fixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'architecture-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  function write(file,text) {
    const target=path.join(root,file);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,text);
  }
  write('src/index.ts','export const entry = 1;\n');
  return {root,write};
}

test('line limits are role-specific and count real physical lines',()=>{
  assert.equal(lineLimit('src/components/Paper.tsx'),300);
  assert.equal(lineLimit('src/features/builder/useEditor.ts'),200);
  assert.equal(lineLimit('src/server/modules/invite/demo.service.ts'),400);
  assert.equal(lineLimit('src/server/modules/api/demo.controller.ts'),200);
  assert.equal(lineLimit('src/index.css'),400);
  assert.equal(lineLimit('src/modules/cinematic-engine/Scene.tsx'),400);
  assert.equal(lineLimit('src/sample.test.ts'),500);
  assert.equal(lineCount('a\r\n\r\nb\n'),3);
  assert.equal(lineCount(''),0);
});

test('static, multiline, alias, side effects, re-export, dynamic imports and require',()=>{
  const text=`// import './fake'
/* export * from './fake2' */
const x = "import './fake3'";
import {
  one,
  type Two
} from './real';
import type { T } from '@/src/types';
import { from as origin } from './named-from';
import './side-effect';
export { one } from './barrel';
export * from './other';
const promise = import('./dynamic');
const alias = require('./legacy');
const meta = import.meta.url;`;
  assert.deepEqual(specifiers(tokens(text)),['./barrel','./dynamic','./legacy','./named-from','./other','./real','./side-effect','@/src/types']);
});

test('new oversized files and growth of old debt fail, reductions pass',t=>{
  const {root,write}=fixture(t);
  const old='src/components/Legacy.tsx';
  write(old,'// code\n'.repeat(350));
  const baseline=inventory(root);
  assert.equal(baseline.sizes[old],350);
  write(old,'// code\n'.repeat(351));
  assert.match(regressions(inventory(root),baseline).join('\n'),/SIZE.*Legacy/);
  write(old,'// code\n'.repeat(340));
  assert.deepEqual(regressions(inventory(root),baseline),[]);
  write('src/components/New.tsx','// code\n'.repeat(301));
  assert.match(regressions(inventory(root),baseline).join('\n'),/SIZE.*New/);
});

test('cycles include re-exports, alias, dynamic imports, self loops and type-only edges',t=>{
  const {root,write}=fixture(t);
  write('src/a.ts',"import type { B } from '@/src/b';");
  write('src/b/index.ts',"export * from '../c.js';");
  write('src/c.ts',"const a=import('./a');");
  write('src/self.ts',"export * from './self';");
  const current=inventory(root);
  assert.equal(current.cycles.length,4);
  assert.equal(regressions(current,empty()).filter(error=>error.startsWith('CYCLES')).length,4);
  assert.deepEqual(regressions(current,current),[]);
  write('src/c.ts','export const c=1;');
  assert.equal(inventory(root).cycles.length,1);
});

test('a new edge inside grandfathered cycle fails',t=>{
  const {root,write}=fixture(t);
  write('src/a.ts',"import './b';");
  write('src/b.ts',"import './c';");
  write('src/c.ts',"import './a';");
  const old=inventory(root);
  write('src/a.ts',"import './b'; import './c';");
  assert.match(regressions(inventory(root),old).join('\n'),/src\/a.ts -> src\/c.ts/);
});

test('browser/server and shared-to-feature boundaries; test imports allowed',t=>{
  const {root,write}=fixture(t);
  write('src/server/service.ts',"import '../features/Editor';");
  write('src/features/Editor.tsx',"import '../server/service';");
  write('src/modules/shared.ts',"import '../features/Editor';");
  write('src/architecture/demo.test.ts',"import '../server/service';");
  const current=inventory(root);
  assert.equal(current.boundaries.length,3);
  assert.equal(regressions(current,empty()).filter(error=>error.startsWith('BOUNDARIES')).length,3);
});

const block = [
  'const total = calculateSubtotal(price, quantity);',
  'const adjusted = applyDiscount(total, activeCoupon);',
  'const tax = calculateTax(adjusted, taxRate);',
  'const result = formatCurrency(adjusted + tax);',
  'const message = formatMessage(result, selectedLocale);',
  'storeResult(message, orderId);',
  'notifyCustomer(orderId, message);',
  'return { total, adjusted, tax, result, message };'
].join('\n');

test('substantial copied code fails across files, including comments and whitespace',t=>{
  const {root,write}=fixture(t);
  write('src/a.ts',block);
  assert.equal(Object.keys(inventory(root).duplicates).length,0);
  write('src/b.ts',block.replaceAll('\n','\n // annotation\n  '));
  const current=inventory(root);
  assert.ok(Object.keys(current.duplicates).length>0);
  assert.match(regressions(current,empty()).join('\n'),/DUPLICATE/);
  assert.deepEqual(regressions(current,current),[]);
  write('src/c.ts',block);
  assert.match(regressions(inventory(root),current).join('\n'),/DUPLICATE.*src\/c.ts/);
});

test('nonoverlapping duplicate in one file is detected',t=>{
  const {root,write}=fixture(t);
  write('src/a.ts',block+'\n'+block);
  assert.ok(Object.values(inventory(root).duplicates).some(files=>files['src/a.ts']===2));
});

test('release gate exits nonzero and tighten cannot accept regressions',t=>{
  const {root,write}=fixture(t);
  const local=fileURLToPath(new URL('.',import.meta.url));
  fs.cpSync(local,path.join(root,'scripts/architecture'),{recursive:true});
  write('docs/architecture-baseline.json',JSON.stringify(inventory(root)));
  const run=(...args)=>spawnSync(process.execPath,[path.join(root,'scripts/architecture/check.mjs'),...args],{encoding:'utf8'});
  assert.equal(run().status,0);
  write('src/new.ts','// line\n'.repeat(301));
  assert.equal(run().status,1);
  assert.equal(run('--tighten').status,1);
  write('src/new.ts','export const small=1;');
  assert.equal(run('--tighten').status,0);
  fs.rmSync(path.join(root,'docs/architecture-baseline.json'));
  assert.equal(run().status,1);
});
