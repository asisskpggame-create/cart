import type { EnvelopeArtwork } from './envelope-artwork';
import type { EnvelopeMotifId } from './envelope-motifs';

export const OPENING_PRESETS = {
  classic: { gate: false, fold: false, float: false, effect: 'none' },
  folded: { gate: false, fold: true, float: true, effect: 'none' },
  gatefold: { gate: true, fold: true, float: false, effect: 'petals' },
  celebration: { gate: false, fold: false, float: true, effect: 'confetti' },
  romantic: { gate: true, fold: false, float: false, effect: 'hearts' },
} as const;

export type EnvelopeEffect = 'none' | 'petals' | 'hearts' | 'confetti';
export type SealShape = 'organic' | 'round' | 'square';
export type SealMode = 'original' | 'photo-tint' | 'custom';
export type PaperMaterial = 'linen' | 'smooth' | 'satin';
export type LiningPattern = 'template' | 'plain' | 'diamond' | 'botanical' | 'termeh' | 'stripe';
export type EnvelopeTrim = 'template' | 'fine' | 'double' | 'stitched';
export type RibbonMode = 'template' | 'none' | 'silk';
export type RibbonWidth = 'slim' | 'classic' | 'wide';
export type EnvelopeDesign = {
  gate?: boolean;
  fold?: boolean;
  float?: boolean;
  effect?: EnvelopeEffect;
  envelopeColor?: string;
  liningColor?: string;
  zoom?: number;
  sealShape?: SealShape;
  sealMode?: SealMode;
  photoEngraving?: boolean;
  paperMaterial?: PaperMaterial;
  liningPattern?: LiningPattern;
  trim?: EnvelopeTrim;
  trimColor?: string;
  ribbonMode?: RibbonMode;
  ribbonColor?: string;
  ribbonWidth?: RibbonWidth;
  bodyArtwork?: EnvelopeArtwork;
  liningArtwork?: EnvelopeArtwork;
  bodyMotif?: EnvelopeMotifId;
  liningMotif?: EnvelopeMotifId;
  bodyMotifOpacity?: number;
  liningMotifOpacity?: number;
};

export function resolveEnvelopeDesign(design?: EnvelopeDesign) {
  // A deliberately selected non-default shape from 10.p keeps its custom treatment.
  const sealMode = design?.sealMode ?? (design?.sealShape === 'round' || design?.sealShape === 'square' ? 'custom' : 'original');
  return { ...OPENING_PRESETS.classic, zoom: 1.55, ...design, sealShape: design?.sealShape ?? 'organic', sealMode, photoEngraving: design?.photoEngraving ?? false, paperMaterial: design?.paperMaterial ?? 'linen',
    liningPattern: design?.liningPattern ?? 'template', trim: design?.trim ?? 'template', ribbonMode: design?.ribbonMode ?? 'template',
  } as Required<Pick<EnvelopeDesign, 'gate' | 'fold' | 'float' | 'effect' | 'zoom' | 'sealShape' | 'sealMode' | 'photoEngraving' | 'paperMaterial' | 'liningPattern' | 'trim' | 'ribbonMode'>> & EnvelopeDesign;
}

const RIBBON_HEIGHTS: Record<RibbonWidth, string> = { slim: '8%', classic: '14%', wide: '20%' };
const safeHex = (value: string | undefined, fallback: string) => value && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;

/** Fully resolved decoration tokens shared across both envelope renderers. */
export function envelopeDecoration(style: string, design?: EnvelopeDesign) {
  const d = resolveEnvelopeDesign(design);
  return {
    ribbonVisible: d.ribbonMode === 'silk' || (d.ribbonMode === 'template' && style === 'SILK_RIBBON_TIE'),
    ribbonCustom: d.ribbonMode === 'silk',
    ribbonColor: safeHex(d.ribbonColor, '#823a4a'),
    ribbonHeight: RIBBON_HEIGHTS[d.ribbonWidth ?? 'classic'],
    trimColor: safeHex(d.trimColor, '#c5a059'),
  };
}

export function sealAppearance(color: string, monogram: string) {
  const wax = /^#[0-9a-f]{6}$/i.test(color) ? color : '#C5A059';
  const [r, g, b] = [1, 3, 5].map(i => {
    const channel = parseInt(wax.slice(i, i + 2), 16) / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  const light = .2126 * r + .7152 * g + .0722 * b;
  return { color: wax, ink: light > .179 ? '#24180f' : '#fff8e9', monogram: monogram.trim() };
}

const STOCK_COLORS = {
  ROYAL_WAX_SEAL: ['#e5d3b2', '#a38b67'],
  PERSIAN_TERMEH_ARCH: ['#24574c', '#092f29'],
  MODERN_ARCH_POCKET: ['#f7f4eb', '#c1bdb5'],
  BOTANICAL_VELLUM_GATE: ['#ecd5cb', '#b98276'],
  SILK_RIBBON_TIE: ['#46434a', '#19181e'],
} as const;

export function envelopeAppearance(style: keyof typeof STOCK_COLORS, design?: EnvelopeDesign) {
  const [stock, defaultShade] = STOCK_COLORS[style];
  // Match the cinematic viewer's 18% black stock blend as a hex for color pickers.
  const custom = design?.envelopeColor && /^#[0-9a-f]{6}$/i.test(design.envelopeColor) ? design.envelopeColor : undefined;
  const shade = custom ? '#' + [1,3,5].map(i => Math.round(parseInt(custom.slice(i,i+2),16) * .82).toString(16).padStart(2,'0')).join('') : defaultShade;
  return { stock: custom ?? stock, shade, lining: design?.liningColor ?? shade };
}

/** Match the printed host name on the actual envelope, without substituting sample text. */
export function envelopeHostName(elements: readonly {id:string;opacity:number;textFa:string;textEn:string;textAr:string}[], locale:'fa'|'en'|'ar') {
  const host=elements.find(el=>el.id.endsWith('_hosts')&&el.opacity>0);
  return host ? (locale==='fa'?host.textFa:locale==='en'?host.textEn:host.textAr) : '';
}

export function envelopeFeatures(design?: EnvelopeDesign) {
  const d = resolveEnvelopeDesign(design);
  return [d.gate ? 'دولنگه' : '', d.fold ? 'تاشو' : '', d.float ? 'شناور' : '', { none: '', petals: 'گلبرگ', hearts: 'قلب', confetti: 'کاغذ رنگی' }[d.effect]].filter(Boolean);
}

export function openingSceneIndices(ids: readonly string[], design?: EnvelopeDesign) {
  const optional = [
    [1, 'SCENE_2_WAX_SEAL_BREAKING'], [6, 'SCENE_7_GIFT_BOX_OPENING'],
    [2, 'SCENE_3_FLAP_OPENING'], [3, 'SCENE_4_CARD_EMERGING'],
    [4, 'SCENE_5_CARD_UNFOLDING'], [5, 'SCENE_6_PAPER_REVEAL'], [7, 'SCENE_8_BOOKLET_PAGE_TURNING'],
  ] as const;
  return [0, ...optional.filter(([i, id]) => {
    if (i === 6 && design?.ribbonMode === 'none') return false;
    if (i === 6 && design?.ribbonMode === 'silk') return true;
    return i === 2 || i === 3 || (i === 4 && design?.fold) || ids.includes(id);
  }).map(([i]) => i), 8];
}

// Deterministic, bounded particles: no DOM injection, timers or random rerender jumps.
export function effectParticles(effect: EnvelopeEffect) {
  if (effect === 'none') return [];
  return Array.from({ length: 18 }, (_, i) => ({
    x: (i * 37 + 11) % 96, delay: (i % 6) * 0.095, drift: ((i * 41) % 90) - 45,
    rotation: (i * 47) % 360, duration: 1.4 + (i % 5) * 0.12,
  }));
}
