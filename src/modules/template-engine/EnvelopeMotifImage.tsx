import React from 'react';
import { isEnvelopeMotif, type EnvelopeMotifId } from './envelope-motifs';
import './envelope-motif.css';

// Exact existing stationery assets, not remote or user-provided URLs.
const assets: Record<EnvelopeMotifId,string> = {
  rose:new URL('../../assets/stationery/rose.webp',import.meta.url).href,
  floral:new URL('../../assets/stationery/floral.webp',import.meta.url).href,
  royal:new URL('../../assets/stationery/royal.svg',import.meta.url).href,
  termeh:new URL('../../assets/stationery/emerald.svg',import.meta.url).href,
  ivory:new URL('../../assets/stationery/ivory.svg',import.meta.url).href,
  birthday:new URL('../../assets/stationery/birthday.svg',import.meta.url).href,
};
export function EnvelopeMotifImage({id,opacity=.85}:{id?:EnvelopeMotifId;opacity?:number}) {
  if (!isEnvelopeMotif(id)) return null;
  return <img aria-hidden="true" alt="" draggable={false} src={assets[id]} data-motif={id}
    className="eyvan-envelope-motif" style={{opacity:Number.isFinite(opacity)?Math.max(.1,Math.min(1,opacity)):.85}}/>;
}
