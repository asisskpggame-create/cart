import { stationery } from './stationery';
import React from 'react';
import {
  type ValidatedTemplateSpec,
  type CanvasElementSpec,
  type SupportedLocale,
} from './template-schema.ts';
import { Lock } from 'lucide-react';

export interface TemplateSchemaRendererProps {
  template: ValidatedTemplateSpec;
  locale?: SupportedLocale;
  customElements?: CanvasElementSpec[];
  selectedElementId?: string | null;
  onSelectElement?: (elementId: string) => void;
  showLockedBadges?: boolean;
  scale?: number;
  fitPadding?: number;
}

export const TemplateSchemaRenderer: React.FC<TemplateSchemaRendererProps> = ({
  template,
  locale = 'fa',
  customElements,
  selectedElementId = null,
  onSelectElement,
  showLockedBadges = false,
  scale = 1,
  fitPadding = 16,
}) => {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = React.useState<number>(Infinity);
  React.useLayoutEffect(() => {
    const parent = hostRef.current?.parentElement;
    if (!parent) return;
    const css = getComputedStyle(parent);
    setAvailableWidth(
      Math.max(
        1,
      parent.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - fitPadding
      )
    );
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) =>
      setAvailableWidth(Math.max(1, entry.contentRect.width - fitPadding))
    );
    observer.observe(parent);
    return () => observer.disconnect();
  }, [fitPadding]);
  scale = Math.min(scale, availableWidth / template.canvasWidth);
  const isRtl = locale === 'fa' || locale === 'ar';
  const elements = [...(customElements ?? template.elements)].sort((a, b) => a.zIndex - b.zIndex);
  const { palette, canvasWidth, canvasHeight } = template;

  const getLocalizedElementText = (el: CanvasElementSpec): string => {
    if (locale === 'en') return el.textEn || el.textFa;
    if (locale === 'ar') return el.textAr || el.textFa;
    return el.textFa;
  };

  return (
    <div
      ref={hostRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={locale}
      style={{
        width: `${canvasWidth * scale}px`,
        height: `${canvasHeight * scale}px`,
        backgroundColor: palette.surfaceHex,
        color: palette.primaryTextHex,
      }}
      data-finish={palette.borderStyle}
      className="iv-printed-card iv-stationery relative overflow-hidden select-none"
    >
      <div
        style={{
          width: `${canvasWidth}px`,
          height: `${canvasHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: isRtl ? 'top right' : 'top left',
        }}
        className="relative shrink-0"
      >
        {elements.map((el) => {
          const isSelected = selectedElementId === el.id;
          const localizedText = getLocalizedElementText(el);

          if (el.type === 'ORNAMENT_FRAME') {
            return (
              <div
                key={el.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectElement?.(el.id);
                }}
                style={{
                  left: `${el.x}px`,
                  top: `${el.y}px`,
                  width: `${el.width}px`,
                  height: `${el.height}px`,
                  backgroundImage: `url(${stationery[palette.borderStyle]})`,
                  backgroundSize: '100% 100%',
                  color: el.fill,
                  opacity: el.opacity,
                  transform: `rotate(${el.rotation}deg)`,
                }}
                className={`absolute iv-art-frame ${onSelectElement ? 'cursor-pointer' : 'pointer-events-none'} ${isSelected ? 'ring-2 ring-amber-500' : ''}`}
              >
                {showLockedBadges && el.isLocked && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    <span>قفل تزئینی</span>
                  </span>
                )}
              </div>
            );
          }

          if (el.type === 'DIVIDER' && el.isLocked) {
            return (
              <div
                key={el.id}
                aria-hidden="true"
                className="absolute flex items-center justify-center pointer-events-none"
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  color: el.fill,
                  opacity: el.opacity,
                  transform: `rotate(${el.rotation}deg)`,
                }}
              >
                <span className="iv-engraved-divider" />
              </div>
            );
          }

          if (el.type === 'BADGE') {
            return (
              <div
                key={el.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectElement?.(el.id);
                }}
                style={{
                  left: `${el.x}px`,
                  top: `${el.y}px`,
                  width: `${el.width}px`,
                  minHeight: `${el.height}px`,
                  color: el.fill,
                  borderColor: palette.accentGoldHex,
                  fontFamily: el.fontFamily,
                  fontSize: `${el.fontSize}px`,
                  fontWeight: el.fontWeight,
                  letterSpacing: isRtl ? 0 : `${el.letterSpacing}px`,
                  lineHeight: el.lineHeight,
                  opacity: el.opacity,
                  transform: `rotate(${el.rotation}deg)`,
                }}
                className={`absolute iv-stationery-date px-4 flex items-center justify-center text-center tabular-nums cursor-pointer ${
                  isSelected ? 'ring-2 ring-amber-500 bg-amber-500/10' : ''
                }`}
              >
                {localizedText}
              </div>
            );
          }

          if (el.type === 'IMAGE_PLACEHOLDER' && el.imageUrl) {
            return (
              <div
                key={el.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectElement?.(el.id);
                }}
                style={{
                  left: `${el.x}px`,
                  top: `${el.y}px`,
                  width: `${el.width}px`,
                  height: `${el.height}px`,
                  opacity: el.opacity,
                  transform: `rotate(${el.rotation}deg)`,
                }}
                className={`absolute overflow-hidden cursor-pointer ${
                  isSelected ? 'ring-2 ring-amber-500' : ''
                }`}
              >
                <img
                  src={el.imageUrl}
                  alt={el.name}
                  className="w-full h-full object-cover"
                  style={{
                    objectPosition: `${(el.cropX ?? 0.5) * 100}% ${(el.cropY ?? 0.5) * 100}%`,
                    transform: `scale(${el.cropZoom ?? 1})`,
                    transformOrigin: `${(el.cropX ?? 0.5) * 100}% ${(el.cropY ?? 0.5) * 100}%`,
                  }}
                />
              </div>
            );
          }

          return (
            <div
              key={el.id}
              onClick={(e) => {
                e.stopPropagation();
                onSelectElement?.(el.id);
              }}
              style={{
                left: `${el.x}px`,
                top: `${el.y}px`,
                width: `${el.width}px`,
                minHeight: `${el.height}px`,
                color: el.fill,
                fontFamily: el.fontFamily,
                fontSize: `${el.fontSize}px`,
                fontWeight: el.fontWeight,
                letterSpacing: isRtl ? 0 : `${el.letterSpacing}px`,
                lineHeight: el.lineHeight,
                textAlign: el.align,
                opacity: el.opacity,
                transform: `rotate(${el.rotation}deg)`,
              }}
              className={`absolute iv-copy px-2 py-1 flex items-center justify-center transition-shadow ${onSelectElement ? 'cursor-pointer' : ''} ${
                isSelected ? 'ring-2 ring-amber-500 rounded-lg bg-amber-500/5' : ''
              }`}
            >
              <span className="w-full">{localizedText}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
