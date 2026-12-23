import { useState, useRef, useEffect } from 'react';
import { TemplateSchemaRenderer, type TemplateSchemaRendererProps } from './TemplateSchemaRenderer';

const labels = {
  fa: ['متن خوانا', 'نمای کارت'],
  en: ['Read invitation', 'Card view'],
  ar: ['قراءة الدعوة', 'عرض البطاقة'],
};

export function GuestCard({ template, locale = 'fa' }: TemplateSchemaRendererProps) {
  const [reading, setReading] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const manual = useRef(false);
  useEffect(() => {
    let active = true;
    void document.fonts.ready.then(() => {
      if (!active || manual.current || !host.current) return;
      const boxes = Array.from(
        host.current.querySelectorAll<HTMLElement>('.iv-copy,.iv-stationery-date')
      ).filter((e) => e.innerText.trim() && e.style.opacity !== '0');
      const overflow = boxes.some((e, i) => {
        const x = e.offsetLeft,
          y = e.offsetTop,
          right = x + e.offsetWidth,
          bottom = y + e.offsetHeight;
        if (
          x < 0 ||
          y < 0 ||
          bottom > template.canvasHeight ||
          right > template.canvasWidth ||
          e.scrollWidth > e.clientWidth + 1
        )
          return true;
        return boxes
          .slice(i + 1)
          .some(
            (other) =>
              other.offsetLeft < right &&
              other.offsetLeft + other.offsetWidth > x &&
              other.offsetTop < bottom &&
              other.offsetTop + other.offsetHeight > y
          );
      });
      if (overflow) setReading(true);
    });
    return () => {
      active = false;
    };
  }, [template, locale]);
  const rows = template.elements
    .filter((el) => el.opacity > 0 && (el.type === 'TEXT' || el.type === 'BADGE'))
    .sort((a, b) => a.y - b.y || a.x - b.x);
  return (
    <div ref={host} className="iv-guest-card" lang={locale} dir={locale === 'en' ? 'ltr' : 'rtl'}>
      <button
        type="button"
        className="iv-reading-switch"
        onClick={() => {
          manual.current = true;
          setReading((v) => !v);
        }}
      >
        {labels[locale][reading ? 1 : 0]}
      </button>
      {reading ? (
        <article className="iv-readable">
          {rows.map((el) => {
            const text =
              (locale === 'en' ? el.textEn : locale === 'ar' ? el.textAr : el.textFa) || el.textFa;
            if (!text?.trim()) return null;
            return (
              <p
                key={el.id}
                dir="auto"
                className={el.type === 'BADGE' ? 'iv-when' : el.fontSize >= 28 ? 'iv-headline' : ''}
              >
                {text}
              </p>
            );
          })}
        </article>
      ) : (
        <TemplateSchemaRenderer template={template} locale={locale} scale={0.9} />
      )}
    </div>
  );
}
