import React from 'react';
import { envelopeAppearance, resolveEnvelopeDesign, envelopeFeatures, envelopeDecoration, envelopeHostName, sealAppearance } from './envelope-design';
import type { CanvasElementSpec, SupportedLocale, ValidatedTemplateSpec } from './template-schema';
import './envelope-preview.css';
import { EnvelopeSeal } from './EnvelopeSeal';
import './envelope-decoration.css';
import { EnvelopeArtworkImage } from './EnvelopeArtworkImage';
import { TemplateSchemaRenderer } from './TemplateSchemaRenderer';
import './envelope-presentation.css';
import { isRoyalPaperPilot } from './royal-paper';
import './royal-paper.css';

/** Static material/shape swatch, not the interactive guest animation. */
export function EnvelopePreview({ template, compact = false, locale='fa', elements=template.elements }: { template: ValidatedTemplateSpec; compact?: boolean; locale?:SupportedLocale; elements?:CanvasElementSpec[] }) {
  const sequence = template.openingSequence;
  const design = resolveEnvelopeDesign(sequence.design);
  const royalPilot = isRoyalPaperPilot(template.slug, sequence.envelopeStyle, design.gate);
  const appearance = envelopeAppearance(sequence.envelopeStyle, sequence.design);
  const decoration = envelopeDecoration(sequence.envelopeStyle, sequence.design);
  const features = envelopeFeatures(sequence.design);
  const names = design.gate ? '' : envelopeHostName(elements,locale);
  const shape = design.gate ? 'double' : sequence.envelopeStyle === 'BOTANICAL_VELLUM_GATE' ? 'side' : 'flap';
  const style = { '--ep-stock': appearance.stock, '--ep-shade': appearance.shade, '--ep-lining': appearance.lining,
    '--ep-paper': template.palette.surfaceHex, '--ep-text': sealAppearance(appearance.stock,'').ink,
    '--ep-card-ratio': `${template.canvasWidth}/${template.canvasHeight}`, '--eyvan-ribbon-color': decoration.ribbonColor,
    '--eyvan-ribbon-height': decoration.ribbonHeight, '--eyvan-trim-color': decoration.trimColor } as React.CSSProperties;
  return <div className={`eyvan-envelope-preview ${compact ? 'ep-compact' : ''}`} data-paper-pilot={royalPilot ? 'royal' : undefined} data-shape={shape} data-envelope={sequence.envelopeStyle} data-material={design.paperMaterial} data-lining-pattern={design.liningPattern} data-envelope-trim={design.trim} data-ribbon-mode={design.ribbonMode} data-ribbon-visible={decoration.ribbonVisible} data-ribbon-custom={decoration.ribbonCustom} style={style} dir="rtl">
    <div className="ep-pair">
      <div className="ep-view">
        <div className="ep-stage"><div className="ep-closed" aria-hidden="true"><div className="ep-pocket"><EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/>{royalPilot && <i aria-hidden="true" className="royal-paper-edge" data-face="pocket"/>}<i className="eyvan-pocket-trim"/></div><div className="ep-flap"><EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/>{royalPilot && <i aria-hidden="true" className="royal-paper-edge" data-face="flap"/>}</div><div className="ep-gate left"><EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/></div><div className="ep-gate right"><EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/></div>{names && <div dir="auto" className="ep-host-name">{names}</div>}<div className="ep-ribbon"/><div className="ep-seal"><EnvelopeSeal color={sequence.waxSealColorHex} monogram={sequence.waxSealMonogram} shape={design.sealShape} mode={design.sealMode} envelopeStyle={sequence.envelopeStyle} photoEngraving={design.photoEngraving}/></div></div></div>
        <p className="ep-caption">پاکت بسته</p>
      </div>
      <div className="ep-view">
        <div className="ep-stage"><div className="ep-open" aria-hidden="true"><div className="ep-open-flap"><EnvelopeArtworkImage artwork={design.liningArtwork} motif={design.liningMotif} motifOpacity={design.liningMotifOpacity}/>{royalPilot && <i aria-hidden="true" className="royal-paper-edge" data-face="lining"/>}</div><div className="ep-paper" data-folded={design.fold ? 'true' : undefined}><TemplateSchemaRenderer template={template} customElements={elements} locale={locale} fitPadding={0}/></div><div className="ep-pocket"><EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/>{royalPilot && <i aria-hidden="true" className="royal-paper-edge" data-face="pocket"/>}<i className="eyvan-pocket-trim"/></div><div className="ep-open-gate left"><EnvelopeArtworkImage artwork={design.liningArtwork} motif={design.liningMotif} motifOpacity={design.liningMotifOpacity}/></div><div className="ep-open-gate right"><EnvelopeArtworkImage artwork={design.liningArtwork} motif={design.liningMotif} motifOpacity={design.liningMotifOpacity}/></div></div></div>
        <p className="ep-caption">پاکت باز و کارت</p>
      </div>
    </div>
    {features.length > 0 && <p className="ep-features">{features.join(' · ')}</p>}
  </div>;
}
