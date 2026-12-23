export const ENVELOPE_MOTIF_IDS = ['rose','floral','royal','termeh','ivory','birthday'] as const;
export type EnvelopeMotifId = typeof ENVELOPE_MOTIF_IDS[number];
export const ENVELOPE_MOTIFS: Record<EnvelopeMotifId,string> = {
  rose:'رز آبرنگی', floral:'قاب رز', royal:'نقش سلطنتی', termeh:'نقش ترمه', ivory:'قاب ظریف', birthday:'تزئین جشن',
};
export function isEnvelopeMotif(value:unknown): value is EnvelopeMotifId {
  return typeof value === 'string' && (ENVELOPE_MOTIF_IDS as readonly string[]).includes(value);
}
