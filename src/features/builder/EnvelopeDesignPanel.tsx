import React, { useRef, useState } from 'react';
import { OPENING_PRESETS, resolveEnvelopeDesign, envelopeAppearance, sealAppearance, envelopeDecoration, type EnvelopeDesign } from '../../modules/template-engine/envelope-design';
import { EnvelopePreview } from '../../modules/template-engine/EnvelopePreview';
import { exportPortableTemplate, importPortableTemplate } from '../../modules/template-engine/portable-template';
import type { CanvasElementSpec, SupportedLocale, ValidatedTemplateSpec } from '../../modules/template-engine/template-schema';
import { EnvelopeArtworkEditor } from './EnvelopeArtworkEditor';
import type { ArtworkSurface, EnvelopeArtwork } from '../../modules/template-engine/envelope-artwork';
import { EnvelopeLookbook } from './EnvelopeLookbook';
import { ENVELOPE_MOTIFS, type EnvelopeMotifId } from '../../modules/template-engine/envelope-motifs';

type Sequence = ValidatedTemplateSpec['openingSequence'];
const styles: Record<Sequence['envelopeStyle'], string> = {
  ROYAL_WAX_SEAL: 'مهر مومی', PERSIAN_TERMEH_ARCH: 'ترمه', SILK_RIBBON_TIE: 'روبان',
  BOTANICAL_VELLUM_GATE: 'کالک گل‌دار', MODERN_ARCH_POCKET: 'جیب مدرن',
};
const presetLabels: Record<keyof typeof OPENING_PRESETS, string> = {
  classic: 'کلاسیک', folded: 'نامه تاشو', gatefold: 'دولنگه گلبرگ', celebration: 'جشن', romantic: 'رمانتیک',
};

export function EnvelopeDesignPanel({ template, elements, locale, disabled, onChange, onImport, uploadMedia, onArtworkChange }: {
  template: ValidatedTemplateSpec; elements: CanvasElementSpec[]; disabled: boolean;
  locale:SupportedLocale;
  onChange: (patch: Partial<Sequence>) => void;
  onImport: (opening: Sequence, layers: CanvasElementSpec[]) => void;
  uploadMedia: (file: File) => Promise<string>;
  onArtworkChange: (surface:ArtworkSurface, artwork:EnvelopeArtwork|undefined) => void;
}) {
  const design = resolveEnvelopeDesign(template.openingSequence.design);
  const appearance = envelopeAppearance(template.openingSequence.envelopeStyle, template.openingSequence.design);
  const seal = sealAppearance(template.openingSequence.waxSealColorHex, template.openingSequence.waxSealMonogram);
  const decoration = envelopeDecoration(template.openingSequence.envelopeStyle, template.openingSequence.design);
  const file = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState('');
  const update = (patch: EnvelopeDesign) => onChange({ design: { ...design, ...patch } });
  const inputStyle = 'w-full rounded border border-white/20 bg-ink px-2 py-2 text-paper';
  return <details className="rounded-lg border border-white/15 p-3 text-xs space-y-3" open>
    <summary className="cursor-pointer text-gold font-bold">پاکت و حرکت</summary>
    <EnvelopePreview template={template} locale={locale} elements={elements} compact />
    <fieldset disabled={disabled} className="space-y-3 disabled:opacity-50">
      <EnvelopeLookbook template={template} elements={elements} locale={locale} onChange={onChange}/>
      <label className="block">مدل پاکت<select className={inputStyle} value={template.openingSequence.envelopeStyle} onChange={(e) => onChange({ envelopeStyle: e.target.value as Sequence['envelopeStyle'] })}>
        {Object.entries(styles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <div className="grid grid-cols-2 gap-1">{Object.entries(OPENING_PRESETS).map(([id, preset]) => <button key={id} type="button" className="rounded border border-white/15 p-2 hover:border-gold" onClick={() => update(preset)}>{presetLabels[id as keyof typeof OPENING_PRESETS]}</button>)}</div>
      <label className="flex gap-2 items-center"><input type="checkbox" checked={design.gate} onChange={e => update({ gate: e.target.checked })}/> در دولنگه</label>
      <label className="flex gap-2 items-center"><input type="checkbox" checked={design.fold} onChange={e => update({ fold: e.target.checked })}/> باز شدن کارت تاشو</label>
      <label className="flex gap-2 items-center"><input type="checkbox" checked={design.float} onChange={e => update({ float: e.target.checked })}/> شناور بودن پاکت</label>
      <label className="block">افکت<select className={inputStyle} value={design.effect} onChange={e => update({ effect: e.target.value as EnvelopeDesign['effect'] })}><option value="none">بدون افکت</option><option value="petals">گلبرگ</option><option value="hearts">قلب</option><option value="confetti">کاغذ رنگی</option></select></label>
      <div className="grid grid-cols-2 gap-2">
        <label>رنگ پاکت<input type="color" className="w-full" value={appearance.stock} onChange={e => update({ envelopeColor: e.target.value })}/></label>
        <label>رنگ آستر<input type="color" className="w-full" value={appearance.lining} onChange={e => update({ liningColor: e.target.value })}/></label>
      </div>
      <label className="block">جنس و پرداخت پاکت<select className={inputStyle} value={design.paperMaterial} onChange={e => update({ paperMaterial: e.target.value as EnvelopeDesign['paperMaterial'] })}>
        <option value="linen">کاغذ بافت‌دار</option>
        <option value="smooth">کاغذ صاف و مات</option>
        <option value="satin">ساتن براق</option>
      </select></label>
      <div className="space-y-2 border-t border-white/15 pt-3">
        <p className="font-bold text-gold">تصویر اختصاصی پاکت</p>
        {(['body','lining'] as const).map(surface=>{
          const motifKey=surface==='body'?'bodyMotif':'liningMotif';
          const opacityKey=surface==='body'?'bodyMotifOpacity':'liningMotifOpacity';
          return <div key={surface} className="space-y-1">
            <label className="block">طرح آماده {surface==='body'?'بدنه':'آستر'}<select className={inputStyle} value={design[motifKey]??''} onChange={e=>{const motif=(e.target.value||undefined) as EnvelopeMotifId|undefined;update(surface==='body'?{bodyMotif:motif}:{liningMotif:motif});}}>
              <option value="">بدون طرح اضافه</option>{Object.entries(ENVELOPE_MOTIFS).map(([id,title])=><option value={id} key={id}>{title}</option>)}
            </select></label>
            {design[motifKey]&&<label className="block">شدت طرح آماده<input className="w-full" type="range" min=".1" max="1" step=".05" value={design[opacityKey]??.85} onChange={e=>update(surface==='body'?{bodyMotifOpacity:Number(e.target.value)}:{liningMotifOpacity:Number(e.target.value)})}/></label>}
          </div>;
        })}
        <EnvelopeArtworkEditor label="تصویر بدنه" artwork={design.bodyArtwork} upload={uploadMedia} onChange={art=>onArtworkChange('bodyArtwork',art)}/>
        <EnvelopeArtworkEditor label="تصویر آستر داخلی" artwork={design.liningArtwork} upload={uploadMedia} onChange={art=>onArtworkChange('liningArtwork',art)}/>
        <p className="text-parchment/70">تصویر با پیوند مستقیم فایل قابل مشاهده است؛ عکس محرمانه انتخاب نکنید. تصاویر شخصی در خروجی JSON گنجانده نمی‌شوند.</p>
      </div>
      <div className="space-y-2 border-t border-white/15 pt-3">
        <p className="font-bold text-gold">تزئینات پاکت</p>
        <label className="block">طرح آستر<select className={inputStyle} value={design.liningPattern} onChange={e => update({ liningPattern:e.target.value as EnvelopeDesign['liningPattern'] })}>
          <option value="template">طرح اصلی قالب</option><option value="plain">ساده</option><option value="diamond">لوزی</option><option value="botanical">گل‌دار</option><option value="termeh">ترمه</option><option value="stripe">راه‌راه</option>
        </select></label>
        <label className="block">حاشیه پاکت<select className={inputStyle} value={design.trim} onChange={e => update({ trim:e.target.value as EnvelopeDesign['trim'] })}>
          <option value="template">حاشیه اصلی قالب</option><option value="fine">خط ظریف</option><option value="double">دو خط</option><option value="stitched">دوخت تزئینی</option>
        </select></label>
        {design.trim !== 'template' && <label className="block">رنگ حاشیه<input type="color" className="w-full h-9" value={decoration.trimColor} onChange={e => update({ trimColor:e.target.value })}/></label>}
        <label className="block">روبان<select className={inputStyle} value={design.ribbonMode} onChange={e => update({ ribbonMode:e.target.value as EnvelopeDesign['ribbonMode'] })}>
          <option value="template">حالت اصلی قالب</option><option value="none">بدون روبان</option><option value="silk">روبان ساتن سفارشی</option>
        </select></label>
        {design.ribbonMode === 'silk' && <div className="grid grid-cols-2 gap-2 items-end">
          <label className="block">پهنای روبان<select className={inputStyle} value={design.ribbonWidth ?? 'classic'} onChange={e => update({ ribbonWidth:e.target.value as EnvelopeDesign['ribbonWidth'] })}>
            <option value="slim">باریک</option><option value="classic">معمولی</option><option value="wide">پهن</option>
          </select></label>
          <label className="block">رنگ روبان<input className="w-full h-9" type="color" value={decoration.ribbonColor} onChange={e => update({ ribbonColor:e.target.value })}/></label>
        </div>}
        <button type="button" className="text-gold" onClick={() => update({ liningPattern:'template',trim:'template',trimColor:undefined,ribbonMode:'template',ribbonColor:undefined,ribbonWidth:undefined })}>بازگردانی تزئینات اصلی</button>
      </div>
      <div className="space-y-2 border-t border-white/15 pt-3">
        <p className="font-bold text-gold">مهر شخصی</p>
        <label className="block">نوع مهر<select className={inputStyle} value={design.sealMode} onChange={e => update({ sealMode: e.target.value as EnvelopeDesign['sealMode'] })}>
          <option value="original">مهر تصویری اصلی قالب</option>
          <option value="photo-tint">مهر تصویری با رنگ دلخواه</option>
          <option value="custom">مهر سفارشی با حروف دلخواه</option>
        </select></label>
        {design.sealMode === 'photo-tint' && <label className="flex items-center gap-2"><input type="checkbox" checked={design.photoEngraving} onChange={e => update({ photoEngraving: e.target.checked })}/> نمایش حروف روی تصویر</label>}
        {(design.sealMode === 'custom' || (design.sealMode === 'photo-tint' && design.photoEngraving)) && <label className="block">نوشته یا حروف روی مهر<input type="text" dir="auto" className={inputStyle} maxLength={16} value={template.openingSequence.waxSealMonogram} placeholder="آ و ن" onChange={e => onChange({ waxSealMonogram: e.target.value })}/></label>}
        {design.sealMode !== 'original' && <div className="grid grid-cols-2 gap-2 items-end">
          {design.sealMode === 'custom' && <label className="block">شکل مهر<select className={inputStyle} value={design.sealShape} onChange={e => update({ sealShape: e.target.value as EnvelopeDesign['sealShape'] })}>
            <option value="organic">مومی دست‌ساز</option><option value="round">گرد</option><option value="square">مربع</option>
          </select></label>}
          <label className="block">رنگ موم<input type="color" className="block w-full h-9" value={seal.color} onChange={e => onChange({ waxSealColorHex: e.target.value })}/></label>
        </div>}
      </div>
      <button type="button" className="text-gold" onClick={() => update({ envelopeColor: undefined, liningColor: undefined })}>رنگ پیش‌فرض قالب</button>
      <label className="block">زمان حرکت ({template.openingSequence.durationMultiplier.toFixed(1)}×)<input className="w-full" type="range" min="0.4" max="2.5" step="0.1" value={template.openingSequence.durationMultiplier} onChange={e => onChange({ durationMultiplier: Number(e.target.value) })}/></label>
      <label className="block">بزرگ شدن کارت ({design.zoom.toFixed(2)}×)<input className="w-full" type="range" min="1" max="1.7" step="0.05" value={design.zoom} onChange={e => update({ zoom: Number(e.target.value) })}/></label>
      <label className="block">نوع حرکت<select className={inputStyle} value={template.openingSequence.easingPreset} onChange={e => onChange({ easingPreset: e.target.value as Sequence['easingPreset'] })}><option value="power3.inOut">نرم</option><option value="expo.out">سریع و آرام‌شونده</option><option value="back.out">بازگشتی</option></select></label>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="border rounded p-2" onClick={() => {
          const url = URL.createObjectURL(new Blob([exportPortableTemplate(template, elements)], { type: 'application/json' }));
          const a = document.createElement('a'); a.href = url; a.download = `${template.slug}.eyvan.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        }}>خروجی قالب</button>
        <button type="button" className="border rounded p-2" onClick={() => file.current?.click()}>ورود قالب JSON</button>
      </div>
      <input hidden ref={file} type="file" accept=".json,application/json" onChange={async e => {
        const selected = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (!selected) return;
        try { if (selected.size > 1_000_000) throw new Error('فایل بیش از حد بزرگ است.'); const data = importPortableTemplate(await selected.text(), template);
          if (!window.confirm('لایه‌ها و تنظیمات پاکت فعلی با فایل جایگزین شوند؟')) return;
          onImport(data.openingSequence, data.elements); setNotice('قالب وارد شد. تصاویر را دوباره بارگذاری کنید.');
        } catch (error) { setNotice(error instanceof Error ? error.message : 'فایل قابل خواندن نیست.'); }
      }}/>
      <p className="text-parchment/70">فایل قالب شامل لایه‌ها و حرکت است؛ تصاویر بارگذاری‌شده منتقل نمی‌شوند.</p>
      {notice && <p role="status">{notice}</p>}
    </fieldset>
  </details>;
}
