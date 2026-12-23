import type { EnvelopeDesign } from './envelope-design';

export type LookCategory = 'classic' | 'persian' | 'romantic' | 'modern' | 'celebration';
export const LOOK_CATEGORIES: Record<LookCategory,string> = {
  classic:'کلاسیک', persian:'ایرانی', romantic:'عاشقانه', modern:'مدرن', celebration:'جشن',
};
type LookDesign = Pick<EnvelopeDesign,
  'envelopeColor'|'liningColor'|'paperMaterial'|'liningPattern'|'trim'|'trimColor'|
  'ribbonMode'|'ribbonColor'|'ribbonWidth'|'sealMode'|'sealShape'|
  'bodyMotif'|'liningMotif'|'bodyMotifOpacity'|'liningMotifOpacity'>;
type Look = { id:string; title:string; category:LookCategory; wax:string; design:LookDesign };

// Original curated combinations of existing Eyvan treatments. No change until explicitly applied.
export const ENVELOPE_LOOKS: readonly Look[] = [
  {id:'ivory-gold',title:'عاجی و طلا',category:'classic',wax:'#b58a43',design:{envelopeColor:'#f6edda',liningColor:'#c7ac82',paperMaterial:'linen',liningPattern:'diamond',trim:'double',trimColor:'#b18a51',ribbonMode:'none',sealMode:'original',sealShape:'organic',bodyMotif:'royal',bodyMotifOpacity:.65}},
  {id:'noir-gold',title:'مشکی و طلایی',category:'classic',wax:'#c69b52',design:{envelopeColor:'#29262d',liningColor:'#504331',paperMaterial:'satin',liningPattern:'diamond',trim:'fine',trimColor:'#c6a45e',ribbonMode:'silk',ribbonColor:'#9d783d',ribbonWidth:'slim',sealMode:'original',sealShape:'organic',liningMotif:'royal'}},
  {id:'emerald-termeh',title:'زمرد و ترمه',category:'persian',wax:'#b2904e',design:{envelopeColor:'#24564a',liningColor:'#173c35',paperMaterial:'linen',liningPattern:'termeh',trim:'double',trimColor:'#d0ab66',ribbonMode:'none',sealMode:'original',sealShape:'organic',bodyMotif:'termeh',bodyMotifOpacity:.7}},
  {id:'lapis',title:'لاجورد و نقره',category:'persian',wax:'#9aa9bd',design:{envelopeColor:'#32466a',liningColor:'#21304b',paperMaterial:'satin',liningPattern:'diamond',trim:'fine',trimColor:'#b5bfd0',ribbonMode:'silk',ribbonColor:'#9baac2',ribbonWidth:'slim',sealMode:'photo-tint',sealShape:'organic',liningMotif:'termeh',liningMotifOpacity:.6}},
  {id:'rose-garden',title:'باغ رز',category:'romantic',wax:'#b48077',design:{envelopeColor:'#e9c6c2',liningColor:'#f4e3d6',paperMaterial:'linen',liningPattern:'plain',trim:'fine',trimColor:'#b68b73',ribbonMode:'silk',ribbonColor:'#a96a76',ribbonWidth:'classic',sealMode:'photo-tint',sealShape:'organic',bodyMotif:'rose',liningMotif:'floral'}},
  {id:'lavender',title:'اسطوخودوس',category:'romantic',wax:'#846a9d',design:{envelopeColor:'#d9cbe7',liningColor:'#a18eaf',paperMaterial:'smooth',liningPattern:'plain',trim:'stitched',trimColor:'#f0e2f1',ribbonMode:'silk',ribbonColor:'#806a9d',ribbonWidth:'slim',sealMode:'photo-tint',sealShape:'organic',liningMotif:'rose'}},
  {id:'sage',title:'سبز مریم‌گلی',category:'modern',wax:'#718373',design:{envelopeColor:'#c1cfbb',liningColor:'#8eaa91',paperMaterial:'smooth',liningPattern:'stripe',trim:'fine',trimColor:'#f2eee2',ribbonMode:'none',sealMode:'custom',sealShape:'round'}},
  {id:'pearl',title:'مرواریدی مینیمال',category:'modern',wax:'#9fa9ae',design:{envelopeColor:'#f3f0e9',liningColor:'#d5d9d9',paperMaterial:'smooth',liningPattern:'plain',trim:'fine',trimColor:'#aaaeb0',ribbonMode:'none',sealMode:'custom',sealShape:'square',liningMotif:'ivory',liningMotifOpacity:.75}},
  {id:'coral-party',title:'مرجانی جشن',category:'celebration',wax:'#c98263',design:{envelopeColor:'#efb99e',liningColor:'#f6dcc0',paperMaterial:'satin',liningPattern:'stripe',trim:'stitched',trimColor:'#a85e45',ribbonMode:'silk',ribbonColor:'#a85e45',ribbonWidth:'wide',sealMode:'photo-tint',sealShape:'organic',liningMotif:'birthday'}},
  {id:'midnight-party',title:'جشن نیمه‌شب',category:'celebration',wax:'#b695c2',design:{envelopeColor:'#302d49',liningColor:'#61527e',paperMaterial:'satin',liningPattern:'diamond',trim:'double',trimColor:'#d1a96b',ribbonMode:'silk',ribbonColor:'#b695c2',ribbonWidth:'classic',sealMode:'photo-tint',sealShape:'organic',bodyMotif:'birthday',bodyMotifOpacity:.7}},
];

type LookSequence = { design?:EnvelopeDesign; waxSealColorHex:string };
export function lookAppearance(sequence:LookSequence) {
  const d=sequence.design;
  return {
    waxSealColorHex:sequence.waxSealColorHex,
    design:{
      envelopeColor:d?.envelopeColor,liningColor:d?.liningColor,paperMaterial:d?.paperMaterial,liningPattern:d?.liningPattern,
      trim:d?.trim,trimColor:d?.trimColor,ribbonMode:d?.ribbonMode,ribbonColor:d?.ribbonColor,ribbonWidth:d?.ribbonWidth,
      sealMode:d?.sealMode,sealShape:d?.sealShape,bodyMotif:d?.bodyMotif,liningMotif:d?.liningMotif,
      bodyMotifOpacity:d?.bodyMotifOpacity,liningMotifOpacity:d?.liningMotifOpacity,
    } satisfies LookDesign,
  };
}
export function applyEnvelopeLook(sequence:LookSequence,look:Look) {
  // All visual fields are reset explicitly so motifs/ribbon colors from earlier looks never leak.
  return { waxSealColorHex:look.wax, design:{...sequence.design,...lookAppearance({waxSealColorHex:look.wax}).design,...look.design} };
}
export function restoreLookAppearance(sequence:LookSequence,previous:ReturnType<typeof lookAppearance>) {
  return {waxSealColorHex:previous.waxSealColorHex,design:{...sequence.design,...previous.design}};
}
