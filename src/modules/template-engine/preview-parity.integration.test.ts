import test from 'node:test';
import assert from 'node:assert/strict';
import { testDatabase } from '../../server/db/test-db.ts';
import { mkdtemp, readdir, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { INITIAL_MASTER_TEMPLATES } from './template-schema.ts';
import { personalizedTitle } from './event-details.ts';

test('Studio preview parity: changed draft and public guest use the same event facts, layers, locale and envelope', async t => {
  const dir=await mkdtemp(path.join(tmpdir(),'eyvan-envelope-art-'));
  process.env.MEDIA_DIR=dir;
  t.after(async()=>{for(const name of await readdir(dir)) await unlink(path.join(dir,name)); await rmdir(dir);});
  const { inviteService }=await import('../../server/modules/invite/invite.service.ts');
  const { storeMedia }=await import('../../server/modules/invite/media-owner.ts');
  const pg = await testDatabase(t); // Isolated in-memory PGlite; no live database data.
  const template = INITIAL_MASTER_TEMPLATES.find(t => t.slug === 'celebration-envelope')!;
  await pg.query(`insert into templates (slug,category_slug,title_fa,title_en,title_ar,is_free,schema_json) values ($1,$2,'test','test','test',true,$3)`, [template.slug,template.categorySlug,JSON.stringify(template)]);
  const details = {hostNames:'آوا و نوید',eventDateDisplay:'جمعه ساعت ۲۰:۳۰',venueName:'باغ سپید',venueAddress:'خیابان بهار'};
  const layers = template.elements.map((e,i) => i === 1 ? {...e,textFa:'متن شخصی',x:42} : e);
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR4sAAAAASUVORK5CYII=','base64');
  const bodyArtwork={url:await storeMedia(png,'png','owner'),x:.2,y:.6,zoom:1.5,opacity:.8};
  const liningArtwork={...bodyArtwork,url:await storeMedia(png,'png','owner')};
  const foreign={...bodyArtwork,url:await storeMedia(png,'png','another-owner')};
  const opening = {...template.openingSequence, waxSealMonogram:'آ و ن', waxSealColorHex:'#123456', design:{gate:true,fold:true,effect:'petals',envelopeColor:'#998877',liningColor:'#ffeecc',sealShape:'square',sealMode:'photo-tint',photoEngraving:true,paperMaterial:'satin',liningPattern:'botanical',trim:'double',trimColor:'#876543',ribbonMode:'silk',ribbonColor:'#aa7733',ribbonWidth:'wide',bodyArtwork,liningArtwork,bodyMotif:'royal',liningMotif:'rose',bodyMotifOpacity:.7,liningMotifOpacity:.6} as const};
  const payload = {title:personalizedTitle(template.localizedMeta.fa.title),canvasStateJson:{templateSlug:template.slug,locale:'fa',elements:layers,eventDetails:details}, openingSceneConfigJson:opening,audioConfigJson:template.audioConfig};
  for (const surface of ['bodyArtwork','liningArtwork'] as const) {
    assert.equal(await inviteService.saveStudioProject({...payload,openingSceneConfigJson:{...opening,design:{...opening.design,[surface]:foreign}}},'owner'),null);
  }
  const project = await inviteService.saveStudioProject(payload,'owner');
  assert.ok(project);
  assert.equal(await inviteService.getPublicInvitationBySlug(project.slug),null);
  const edited = {...details,eventDateDisplay:'شنبه ساعت ۲۱:۴۵'};
  const update = await inviteService.saveStudioProject({...payload,eventId:project.id,canvasStateJson:{...payload.canvasStateJson,eventDetails:edited}},'owner');
  assert.ok(update); assert.equal(update.eventDateJalali,edited.eventDateDisplay); assert.equal(update.eventTimeText,'');
  const published = await inviteService.toggleEventPublish(project.id,true,'owner@example.test','owner');
  assert.ok(published); assert.equal(published.eventDateDisplay,edited.eventDateDisplay);
  const guest = await inviteService.getPublicInvitationBySlug(project.slug);
  assert.ok(guest?.design);
  assert.deepEqual(guest.design.openingSequence.design,opening.design);
  assert.equal(guest.design.openingSequence.waxSealMonogram,opening.waxSealMonogram);
  assert.equal(guest.design.openingSequence.waxSealColorHex,opening.waxSealColorHex);
  assert.deepEqual(guest.design.elements,layers);
  assert.equal(guest.design.locale,'fa');
  for (const [k,v] of Object.entries(edited)) assert.equal(guest.event[k as keyof typeof edited],v);
});
