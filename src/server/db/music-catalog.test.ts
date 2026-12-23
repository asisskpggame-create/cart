import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
test('music migration upgrades legacy titles, preserves custom records and adds missing tracks', async t => {
  const db = new PGlite(); t.after(() => db.close());
  for (const tag of ['0000_wide_clea','0001_order_pending']) await db.exec(await readFile('drizzle/'+tag+'.sql','utf8'));
  await db.exec("insert into media_assets(asset_type,slug,title_fa,title_en,category,duration_seconds,synth_preset_json) values ('MUSIC','persian-santoor-serenade','old','Persian Santoor & Harp Serenade','old',145,'{}'),('MUSIC','ambient-champagne-piano','custom','Custom label','old',180,'{}')");
  const sql = await readFile('drizzle/0002_music_catalog.sql','utf8');
  await db.exec(sql); await db.exec(sql);
  const rows = (await db.query<{slug:string,title_en:string,duration_seconds:number}>('select slug,title_en,duration_seconds from media_assets order by slug')).rows;
  assert.equal(rows.length,4);
  assert.equal(rows.find(r=>r.slug==='persian-santoor-serenade')?.duration_seconds,104);
  assert.equal(rows.find(r=>r.slug==='ambient-champagne-piano')?.title_en,'Custom label');
  assert.equal(rows.find(r=>r.slug==='romantic-evening-waltz')?.duration_seconds,72);
});
