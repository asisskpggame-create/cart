import React from 'react';
import { artworkImageStyle, isEnvelopeArtworkUrl, type EnvelopeArtwork } from './envelope-artwork';
import './envelope-artwork.css';
import { EnvelopeMotifImage } from './EnvelopeMotifImage';
import type { EnvelopeMotifId } from './envelope-motifs';

export function EnvelopeArtworkImage({ artwork,motif,motifOpacity }: { artwork?: EnvelopeArtwork; motif?:EnvelopeMotifId; motifOpacity?:number }) {
  return <><EnvelopeMotifImage id={motif} opacity={motifOpacity}/>{artwork && isEnvelopeArtworkUrl(artwork.url) && <img key={artwork.url} aria-hidden="true" alt="" className="eyvan-envelope-art" src={artwork.url}
    draggable={false} referrerPolicy="no-referrer" style={artworkImageStyle(artwork)}
    onError={e => { e.currentTarget.hidden = true; }} />}</>;
}
