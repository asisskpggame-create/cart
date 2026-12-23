import React from 'react';
import { sealAppearance, type SealShape, type SealMode } from './envelope-design';
import type { ValidatedTemplateSpec } from './template-schema';
import './envelope-seal.css';

/** Identical stamp in the catalog swatch, studio and published invitation. */
export function EnvelopeSeal({ color, monogram, shape, mode, envelopeStyle, photoEngraving }: {
  color: string; monogram: string; shape: SealShape; mode: SealMode;
  envelopeStyle: ValidatedTemplateSpec['openingSequence']['envelopeStyle']; photoEngraving: boolean;
}) {
  const seal = sealAppearance(color, monogram);
  const style = { '--seal-color': seal.color, '--seal-ink': seal.ink } as React.CSSProperties;
  if (mode !== 'custom') return <div aria-hidden="true" className="eyvan-photo-wax" data-seal-mode={mode} data-seal-style={envelopeStyle} style={style}>
    <div className="eyvan-photo-wax-image"/>
    {mode === 'photo-tint' && <div className="eyvan-photo-wax-tint"/>}
    {mode === 'photo-tint' && photoEngraving && seal.monogram && <span className="eyvan-photo-wax-monogram" dir="auto">{seal.monogram}</span>}
  </div>;
  return <div aria-hidden="true" className="eyvan-wax" data-seal-shape={shape}
    style={style}>
    <div className="eyvan-wax-medallion"><span dir="auto">{seal.monogram}</span></div>
  </div>;
}
