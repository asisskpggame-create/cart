import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_MASTER_TEMPLATES, TemplateSchemaZod } from './template-schema.ts';
import { exportPortableTemplate, importPortableTemplate } from './portable-template.ts';
import { ENVELOPE_LOOKS, applyEnvelopeLook } from './envelope-lookbook.ts';

test('eight unique catalog templates validate; motion survives export and import', () => {
  assert.equal(INITIAL_MASTER_TEMPLATES.length, 8);
  assert.equal(new Set(INITIAL_MASTER_TEMPLATES.map(t => t.slug)).size, 8);
  for (const template of INITIAL_MASTER_TEMPLATES) {
    assert.ok(TemplateSchemaZod.safeParse(template).success);
    const data = importPortableTemplate(exportPortableTemplate(template, template.elements), template);
    assert.deepEqual(data.openingSequence.design, template.openingSequence.design);
    assert.equal(data.elements.length, template.elements.length);
  }
});
test('portable templates reject wrong bases, external images, invalid motion and duplicate ids', () => {
  const template = INITIAL_MASTER_TEMPLATES[0];
  const get = () => JSON.parse(exportPortableTemplate(template, template.elements));
  assert.throws(() => importPortableTemplate(exportPortableTemplate(template, template.elements), INITIAL_MASTER_TEMPLATES[1]));
  const bad = get(); bad.elements[0].imageUrl = 'https://example.com/image.jpg';
  assert.throws(() => importPortableTemplate(JSON.stringify(bad), template));
  const invalid = get(); invalid.openingSequence.design = { zoom: 20 };
  assert.throws(() => importPortableTemplate(JSON.stringify(invalid), template));
  const dupe = get(); dupe.elements.push(dupe.elements[0]);
  assert.throws(() => importPortableTemplate(JSON.stringify(dupe), template));
});

test('personalized stamp and finish survive portable JSON; unknown shapes and finishes are rejected', () => {
  const template = INITIAL_MASTER_TEMPLATES[0];
  const openingSequence = { ...template.openingSequence, waxSealMonogram:'آ و ن', waxSealColorHex:'#123456',
    design: { ...template.openingSequence.design, paperMaterial:'satin', sealShape:'square', sealMode:'photo-tint', photoEngraving:true,
      liningPattern:'termeh', trim:'stitched', trimColor:'#123456', ribbonMode:'silk', ribbonColor:'#785544', ribbonWidth:'slim' } as const };
  const raw = exportPortableTemplate({...template,openingSequence},template.elements);
  assert.deepEqual(importPortableTemplate(raw,template).openingSequence,openingSequence);
  for (const key of ['paperMaterial','sealShape','sealMode','photoEngraving','liningPattern','trim','trimColor','ribbonMode','ribbonColor','ribbonWidth']) {
    const invalid = JSON.parse(raw);
    invalid.openingSequence.design[key] = 'unknown';
    assert.throws(() => importPortableTemplate(JSON.stringify(invalid),template));
  }
});

test('portable JSON strips personal envelope images and rejects injected media references', () => {
  const template=INITIAL_MASTER_TEMPLATES[0];
  const art={url:'/api/v1/invite/media/12345678-1234-1234-1234-123456789abc.png',x:.5,y:.5,zoom:1,opacity:.85};
  const personalized={...template,openingSequence:{...template.openingSequence,design:{...template.openingSequence.design,bodyArtwork:art,liningArtwork:art}}};
  const raw=exportPortableTemplate(personalized,template.elements);
  assert.ok(!raw.includes(art.url));
  assert.equal(importPortableTemplate(raw,template).openingSequence.design?.bodyArtwork,undefined);
  const injected=JSON.parse(raw);
  injected.openingSequence.design.bodyArtwork=art;
  assert.throws(()=>importPortableTemplate(JSON.stringify(injected),template));
  assert.equal(TemplateSchemaZod.safeParse(personalized).success,true);
  for(const bad of [{...art,url:'https://example.com/a.png'},{...art,zoom:4},{...art,opacity:0}]) {
    assert.equal(TemplateSchemaZod.safeParse({...personalized,openingSequence:{...personalized.openingSequence,design:{bodyArtwork:bad}}}).success,false);
  }
});

test('every prepared look validates and bundled motif ids survive portable JSON', () => {
  const template=INITIAL_MASTER_TEMPLATES[0];
  for (const look of ENVELOPE_LOOKS) {
    const openingSequence={...template.openingSequence,...applyEnvelopeLook(template.openingSequence,look)};
    const custom={...template,openingSequence};
    assert.ok(TemplateSchemaZod.safeParse(custom).success,look.id);
    const raw=exportPortableTemplate(custom,custom.elements);
    const imported=importPortableTemplate(raw,template);
    assert.equal(imported.openingSequence.design?.bodyMotif,look.design.bodyMotif);
    assert.equal(imported.openingSequence.design?.liningMotif,look.design.liningMotif);
    assert.equal(imported.openingSequence.waxSealColorHex,look.wax);
    const invalid=JSON.parse(raw);
    invalid.openingSequence.design.bodyMotif='https://example.com/remote.png';
    assert.throws(()=>importPortableTemplate(JSON.stringify(invalid),template));
  }
});
