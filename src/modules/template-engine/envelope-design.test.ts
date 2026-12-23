import test from 'node:test';
import { isRoyalPaperPilot, royalSealPose } from './royal-paper.ts';
import assert from 'node:assert/strict';
import { effectParticles, OPENING_PRESETS, resolveEnvelopeDesign, openingSceneIndices, envelopeAppearance, envelopeFeatures, sealAppearance, envelopeDecoration, envelopeHostName } from './envelope-design.ts';
import { artworkImageStyle, isEnvelopeArtworkUrl, makeEnvelopeArtwork } from './envelope-artwork.ts';
import { ENVELOPE_LOOKS, LOOK_CATEGORIES, lookAppearance, applyEnvelopeLook, restoreLookAppearance } from './envelope-lookbook.ts';
import { ENVELOPE_MOTIF_IDS, isEnvelopeMotif } from './envelope-motifs.ts';

test('legacy envelopes retain their original choreography and zoom', () => {
  const design = resolveEnvelopeDesign();
  assert.equal(design.gate, false); assert.equal(design.zoom, 1.55);
  assert.deepEqual(openingSceneIndices([]), [0,2,3,8]);
  assert.deepEqual(openingSceneIndices(['SCENE_2_WAX_SEAL_BREAKING','SCENE_5_CARD_UNFOLDING']), [0,1,2,3,4,8]);
});
test('folded preset includes the unfold scene once even when absent from base', () => {
  assert.deepEqual(openingSceneIndices([], OPENING_PRESETS.folded), [0,2,3,4,8]);
  assert.deepEqual(openingSceneIndices(['SCENE_5_CARD_UNFOLDING'], OPENING_PRESETS.gatefold), [0,2,3,4,8]);
});
test('effects are bounded, deterministic and opt-in', () => {
  assert.equal(effectParticles('none').length, 0);
  for (const effect of ['petals','hearts','confetti'] as const) {
    const particles = effectParticles(effect); assert.equal(particles.length, 18);
    assert.deepEqual(particles, effectParticles(effect));
    assert.ok(particles.every(p => p.x >= 0 && p.x < 100 && p.duration < 3));
  }
});
test('default envelope swatches match the guest renderer; colors are overridable', () => {
  assert.deepEqual(envelopeAppearance('PERSIAN_TERMEH_ARCH'), {stock:'#24574c',shade:'#092f29',lining:'#092f29'});
  assert.deepEqual(envelopeAppearance('BOTANICAL_VELLUM_GATE',{envelopeColor:'#ffffff',liningColor:'#abcdef'}),{stock:'#ffffff',shade:'#d1d1d1',lining:'#abcdef'});
  assert.equal(envelopeAppearance('SILK_RIBBON_TIE',{envelopeColor:'#000000'}).lining,'#000000');
});
test('preview labels reflect the opening settings and are searchable', () => {
  assert.deepEqual(envelopeFeatures(),[]);
  assert.deepEqual(envelopeFeatures(OPENING_PRESETS.gatefold),['دولنگه','تاشو','گلبرگ']);
  assert.deepEqual(envelopeFeatures(OPENING_PRESETS.celebration),['شناور','کاغذ رنگی']);
});

test('legacy seal and stock finish default safely; presets do not erase personalization', () => {
  assert.equal(resolveEnvelopeDesign().sealShape, 'organic');
  assert.equal(resolveEnvelopeDesign().paperMaterial, 'linen');
  const next = resolveEnvelopeDesign({ sealShape: 'square', paperMaterial: 'satin', ...OPENING_PRESETS.gatefold });
  assert.equal(next.sealShape, 'square');
  assert.equal(next.paperMaterial, 'satin');
  assert.equal(next.gate, true);
});

test('wax colors select contrasting ink, validate hex and preserve Persian monograms', () => {
  assert.deepEqual(sealAppearance('#ffffff','  آ و ن  '), {color:'#ffffff',ink:'#24180f',monogram:'آ و ن'});
  assert.equal(sealAppearance('#101010','').ink,'#fff8e9');
  assert.equal(sealAppearance('url(bad)','').color,'#C5A059');
  assert.equal(sealAppearance('#776655','').monogram,'');
});

test('original photographic wax is the default, with existing round/square customization preserved', () => {
  assert.equal(resolveEnvelopeDesign().sealMode, 'original');
  assert.equal(resolveEnvelopeDesign({ sealShape: 'organic', paperMaterial: 'satin' }).sealMode, 'original');
  assert.equal(resolveEnvelopeDesign({ sealShape: 'round' }).sealMode, 'custom');
  assert.equal(resolveEnvelopeDesign({ sealShape: 'square' }).sealMode, 'custom');
  assert.equal(resolveEnvelopeDesign({ sealShape: 'round', sealMode: 'original' }).sealMode, 'original');
  assert.equal(resolveEnvelopeDesign().photoEngraving, false);
  const design = resolveEnvelopeDesign({sealMode:'photo-tint',photoEngraving:true, ...OPENING_PRESETS.folded});
  assert.equal(design.sealMode,'photo-tint');
  assert.equal(design.photoEngraving,true);
});

test('default decoration preserves the original template; custom ribbon is explicit and bounded', () => {
  const design = resolveEnvelopeDesign();
  assert.equal(design.liningPattern,'template');
  assert.equal(design.trim,'template');
  assert.equal(design.ribbonMode,'template');
  assert.equal(envelopeDecoration('SILK_RIBBON_TIE').ribbonVisible,true);
  assert.equal(envelopeDecoration('ROYAL_WAX_SEAL').ribbonVisible,false);
  assert.equal(envelopeDecoration('SILK_RIBBON_TIE',{ribbonMode:'none'}).ribbonVisible,false);
  const custom = envelopeDecoration('ROYAL_WAX_SEAL',{ribbonMode:'silk',ribbonWidth:'wide',ribbonColor:'#123456',trimColor:'bad'});
  assert.deepEqual(custom,{ribbonVisible:true,ribbonCustom:true,ribbonColor:'#123456',ribbonHeight:'20%',trimColor:'#c5a059'});
  assert.equal(envelopeDecoration('SILK_RIBBON_TIE',{ribbonMode:'template',ribbonColor:'#123456'}).ribbonCustom,false);
});

test('ribbon choreography is added once or removed explicitly; existing sequence remains unchanged', () => {
  const scene = 'SCENE_7_GIFT_BOX_OPENING';
  assert.deepEqual(openingSceneIndices([scene]),[0,6,2,3,8]);
  assert.deepEqual(openingSceneIndices([],{ribbonMode:'silk'}),[0,6,2,3,8]);
  assert.deepEqual(openingSceneIndices([scene],{ribbonMode:'silk'}),[0,6,2,3,8]);
  assert.deepEqual(openingSceneIndices([scene],{ribbonMode:'none'}),[0,2,3,8]);
});

test('envelope artwork only accepts local image media and bounds crop settings', () => {
  const url='/api/v1/invite/media/12345678-1234-1234-1234-123456789abc.png';
  assert.equal(isEnvelopeArtworkUrl(url),true);
  for (const bad of [url+'.svg',url+'?x=1',url.replace('.png','.mp3'),'https://example.com/image.jpg','data:image/png;base64,abc']) assert.equal(isEnvelopeArtworkUrl(bad),false);
  const art=makeEnvelopeArtwork(url);
  assert.deepEqual(artworkImageStyle(art),{objectPosition:'50% 50%',transformOrigin:'50% 50%',transform:'scale(1)',opacity:.85});
  assert.deepEqual(artworkImageStyle({...art,x:-1,y:2,zoom:9,opacity:0}),{objectPosition:'0% 100%',transformOrigin:'0% 100%',transform:'scale(3)',opacity:.1});
  assert.equal(resolveEnvelopeDesign({bodyArtwork:art,...OPENING_PRESETS.romantic}).bodyArtwork?.url,url);
});

test('lookbook designs are unique curated combinations with only bundled motif ids', () => {
  assert.equal(ENVELOPE_LOOKS.length,10);
  assert.equal(new Set(ENVELOPE_LOOKS.map(look=>look.id)).size,10);
  assert.equal(new Set(ENVELOPE_LOOKS.map(look=>look.category)).size,Object.keys(LOOK_CATEGORIES).length);
  assert.equal(ENVELOPE_MOTIF_IDS.length,6);
  for (const look of ENVELOPE_LOOKS) {
    for (const color of [look.wax,look.design.envelopeColor,look.design.liningColor,look.design.trimColor,look.design.ribbonColor].filter(Boolean)) assert.match(color!,/^#[a-f0-9]{6}$/i);
    for (const motif of [look.design.bodyMotif,look.design.liningMotif].filter(Boolean)) assert.equal(isEnvelopeMotif(motif),true);
  }
  assert.equal(isEnvelopeMotif('https://example.com/image.jpg'),false);
});

test('applying and restoring looks affects appearance only; images and motion remain intact', () => {
  const image=makeEnvelopeArtwork('/api/v1/invite/media/12345678-1234-1234-1234-123456789abc.png');
  const initial={waxSealColorHex:'#123456',waxSealMonogram:'آ و ن',design:{gate:true,fold:true,zoom:1.6,bodyArtwork:image,liningMotif:'rose' as const,liningMotifOpacity:.4,photoEngraving:true}};
  const before=lookAppearance(initial);
  const first={...initial,...applyEnvelopeLook(initial,ENVELOPE_LOOKS[0])};
  assert.equal(first.design.bodyArtwork,image);
  assert.equal(first.design.gate,true);
  assert.equal(first.design.fold,true);
  assert.equal(first.design.zoom,1.6);
  assert.equal(first.design.liningMotif,undefined);
  assert.equal(first.design.photoEngraving,true);
  assert.equal(first.waxSealMonogram,initial.waxSealMonogram);
  const restored={...first,...restoreLookAppearance(first,before)};
  assert.deepEqual(lookAppearance(restored),before);
  assert.equal(restored.design.bodyArtwork,image);
});

test('gallery and cinematic envelope use the same localized visible host inscription', () => {
  const layer={id:'test_hosts',opacity:1,textFa:'آ و ن',textEn:'A & N',textAr:'أ و ن'};
  assert.equal(envelopeHostName([layer],'fa'),'آ و ن');
  assert.equal(envelopeHostName([layer],'en'),'A & N');
  assert.equal(envelopeHostName([layer],'ar'),'أ و ن');
  assert.equal(envelopeHostName([{...layer,opacity:0}],'fa'),'');
  assert.equal(envelopeHostName([{...layer,textFa:''}],'fa'),'');
  assert.equal(envelopeHostName([],'fa'),'');
});

test('royal paper pilot respects selected template and gate customization', () => {
  assert.equal(isRoyalPaperPilot('royal-persian-wedding','ROYAL_WAX_SEAL',false), true);
  assert.equal(isRoyalPaperPilot('royal-persian-wedding','ROYAL_WAX_SEAL',true), false);
  assert.equal(isRoyalPaperPilot('royal-persian-wedding','MODERN_ARCH_POCKET',false), false);
  assert.equal(isRoyalPaperPilot('minimal-ivory-wedding','ROYAL_WAX_SEAL',false), false);
});
test('royal seal lifts intact and reduced motion/replay return to rest', () => {
  const rest = royalSealPose(false,false);
  const lift = royalSealPose(true,false);
  assert.ok(lift.y < 0 && lift.rotationX !== 0 && lift.scale > 1);
  assert.deepEqual(royalSealPose(true,true),rest);
  assert.deepEqual(royalSealPose(false,true),rest);
});