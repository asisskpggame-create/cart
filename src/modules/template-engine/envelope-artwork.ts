/** Only account-uploaded PNG/JPEG media may be attached to a surface. */
export const ENVELOPE_ART_URL = /^\/api\/v1\/invite\/media\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(png|jpg)$/;
export type EnvelopeArtwork = { url: string; x: number; y: number; zoom: number; opacity: number };
export type ArtworkSurface = 'bodyArtwork' | 'liningArtwork';
export const makeEnvelopeArtwork = (url: string): EnvelopeArtwork => ({ url, x:.5, y:.5, zoom:1, opacity:.85 });
export const isEnvelopeArtworkUrl = (url: string) => ENVELOPE_ART_URL.test(url);

function bounded(value: number, min: number, max: number, fallback: number) {
  return Number.isFinite(value) ? Math.min(max,Math.max(min,value)) : fallback;
}

export function artworkImageStyle(art: EnvelopeArtwork) {
  const position = `${bounded(art.x,0,1,.5)*100}% ${bounded(art.y,0,1,.5)*100}%`;
  return {
    objectPosition:position, transformOrigin:position,
    transform:`scale(${bounded(art.zoom,1,3,1)})`,
    opacity:bounded(art.opacity,.1,1,.85),
  };
}
