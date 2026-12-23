import { z } from 'zod';
import { ENVELOPE_ART_URL } from './envelope-artwork.ts';
import { ENVELOPE_MOTIF_IDS } from './envelope-motifs.ts';

export type SupportedLocale = 'fa' | 'en' | 'ar';

export const CanvasElementSchemaZod = z.object({
  id: z.string().min(1),
  type: z.enum(['TEXT', 'ORNAMENT_FRAME', 'DIVIDER', 'BADGE', 'IMAGE_PLACEHOLDER']),
  name: z.string().min(1),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().default(0),
  textFa: z.string().default(''),
  textEn: z.string().default(''),
  textAr: z.string().default(''),
  fontFamily: z.string().default('Vazirmatn'),
  fontSize: z.number().min(8).max(120).default(22),
  fontWeight: z.enum(['normal', 'bold']).default('normal'),
  fill: z.string().default('#1C1B1A'),
  letterSpacing: z.number().default(0),
  lineHeight: z.number().default(1.5),
  align: z.enum(['right', 'center', 'left']).default('center'),
  opacity: z.number().min(0).max(1).default(1),
  isLocked: z.boolean().default(false),
  zIndex: z.number().int().default(1),
  imageUrl: z.string().optional(),
  cropX: z.number().min(0).max(1).optional(),
  cropY: z.number().min(0).max(1).optional(),
  cropZoom: z.number().min(1).max(3).optional(),
});

export type CanvasElementSpec = z.infer<typeof CanvasElementSchemaZod>;

const EnvelopeArtworkSchema = z.object({
  url:z.string().regex(ENVELOPE_ART_URL),
  x:z.number().min(0).max(1),
  y:z.number().min(0).max(1),
  zoom:z.number().min(1).max(3),
  opacity:z.number().min(.1).max(1),
}).strict();

export const OpeningSceneSequenceSchemaZod = z.object({
  design: z.object({
    gate: z.boolean().optional(),
    fold: z.boolean().optional(),
    float: z.boolean().optional(),
    effect: z.enum(['none', 'petals', 'hearts', 'confetti']).optional(),
    envelopeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    liningColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    zoom: z.number().min(1).max(1.7).optional(),
    sealShape: z.enum(['organic', 'round', 'square']).optional(),
    sealMode: z.enum(['original', 'photo-tint', 'custom']).optional(),
    photoEngraving: z.boolean().optional(),
    paperMaterial: z.enum(['linen', 'smooth', 'satin']).optional(),
    liningPattern: z.enum(['template', 'plain', 'diamond', 'botanical', 'termeh', 'stripe']).optional(),
    trim: z.enum(['template', 'fine', 'double', 'stitched']).optional(),
    trimColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    ribbonMode: z.enum(['template', 'none', 'silk']).optional(),
    ribbonColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    ribbonWidth: z.enum(['slim', 'classic', 'wide']).optional(),
    bodyArtwork: EnvelopeArtworkSchema.optional(),
    liningArtwork: EnvelopeArtworkSchema.optional(),
    bodyMotif: z.enum(ENVELOPE_MOTIF_IDS).optional(),
    liningMotif: z.enum(ENVELOPE_MOTIF_IDS).optional(),
    bodyMotifOpacity: z.number().min(.1).max(1).optional(),
    liningMotifOpacity: z.number().min(.1).max(1).optional(),
  }).optional(),
  envelopeStyle: z.enum([
    'ROYAL_WAX_SEAL',
    'PERSIAN_TERMEH_ARCH',
    'SILK_RIBBON_TIE',
    'BOTANICAL_VELLUM_GATE',
    'MODERN_ARCH_POCKET',
  ]),
  durationMultiplier: z.number().min(0.4).max(2.5).default(1.0),
  easingPreset: z.enum(['power3.inOut', 'expo.out', 'back.out']).default('power3.inOut'),
  waxSealMonogram: z.string().default('S & D'),
  waxSealColorHex: z.string().default('#C5A059'),
  enable3dSeal: z.boolean().default(true),
  enabledSceneIds: z
    .array(z.string())
    .default([
      'SCENE_1_CLOSED_ENVELOPE',
      'SCENE_2_WAX_SEAL_BREAKING',
      'SCENE_3_FLAP_OPENING',
      'SCENE_4_CARD_EMERGING',
      'SCENE_5_CARD_UNFOLDING',
      'SCENE_6_PAPER_REVEAL',
      'SCENE_7_GIFT_BOX_OPENING',
      'SCENE_8_BOOKLET_PAGE_TURNING',
      'SCENE_9_FINAL_PRESENTATION',
    ]),
});

export type OpeningSceneSequenceSpec = z.infer<typeof OpeningSceneSequenceSchemaZod>;

export const AudioConfigurationSchemaZod = z.object({
  startOffsetSeconds: z.number().min(0).max(3600).optional(),
  customMusicUrl: z
    .string()
    .regex(/^\/api\/v1\/invite\/media\/[a-f0-9-]{36}\.(mp3|wav)$/)
    .optional(),
  musicTrackSlug: z.string().default('persian-santoor-serenade'),
  sfxPackSlug: z.string().default('luxury-wax-and-parchment'),
  volume: z.number().min(0).max(1).default(0.75),
  fadeInSeconds: z.number().min(0).max(10).default(2.0),
  fadeOutSeconds: z.number().min(0).max(10).default(2.5),
  autoplayOnSealBreak: z.boolean().default(true),
});

export type AudioConfigurationSpec = z.infer<typeof AudioConfigurationSchemaZod>;

export const TemplateSchemaZod = z.object({
  id: z.string().min(1),
  slug: z.string().min(2),
  categorySlug: z.enum(['wedding', 'minimal', 'emerald-luxury', 'floral-romantic', 'birthday']),
  tags: z.array(z.string()).min(1),
  versionNumber: z.number().int().positive().default(1),
  status: z.enum(['DRAFT', 'PUBLISHED', 'UNPUBLISHED', 'ARCHIVED']).default('PUBLISHED'),
  priceToman: z.number().int().nonnegative().default(50000),
  priceUsd: z.number().nonnegative().default(29),
  isFree: z.boolean().default(false),
  palette: z.object({
    backgroundHex: z.string(),
    surfaceHex: z.string(),
    primaryTextHex: z.string(),
    secondaryTextHex: z.string(),
    accentGoldHex: z.string(),
    accentSecondaryHex: z.string(),
    borderStyle: z.enum([
      'DOUBLE_GOLD',
      'MINIMAL_HAIRLINE',
      'PERSIAN_ARCH',
      'FLORAL_BOTANICAL',
      'MODERN_BOLD',
    ]),
  }),
  localizedMeta: z.object({
    fa: z.object({
      title: z.string(),
      subtitle: z.string(),
      openingVerse: z.string(),
      hostsHeadline: z.string(),
      invitationProse: z.string(),
      dateLabel: z.string(),
      venueLabel: z.string(),
    }),
    en: z.object({
      title: z.string(),
      subtitle: z.string(),
      openingVerse: z.string(),
      hostsHeadline: z.string(),
      invitationProse: z.string(),
      dateLabel: z.string(),
      venueLabel: z.string(),
    }),
    ar: z.object({
      title: z.string(),
      subtitle: z.string(),
      openingVerse: z.string(),
      hostsHeadline: z.string(),
      invitationProse: z.string(),
      dateLabel: z.string(),
      venueLabel: z.string(),
    }),
  }),
  openingSequence: OpeningSceneSequenceSchemaZod,
  audioConfig: AudioConfigurationSchemaZod,
  canvasWidth: z.number().default(520),
  canvasHeight: z.number().default(720),
  elements: z.array(CanvasElementSchemaZod).min(3),
});

export type ValidatedTemplateSpec = z.infer<typeof TemplateSchemaZod>;

/**
 * Validates any raw JSON template payload with Zod and returns strongly typed data or detailed errors.
 */
export function validateTemplateSchema(input: unknown): {
  valid: boolean;
  data?: ValidatedTemplateSpec;
  errors?: string[];
} {
  const parsed = TemplateSchemaZod.safeParse(input);
  if (parsed.success) {
    return { valid: true, data: parsed.data };
  }
  return {
    valid: false,
    errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`),
  };
}

export { INITIAL_MASTER_TEMPLATES } from './template-catalog.ts';
