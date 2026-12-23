import React, { useState } from 'react';
import { ENVELOPE_LOOKS, LOOK_CATEGORIES, applyEnvelopeLook, lookAppearance, restoreLookAppearance, type LookCategory } from '../../modules/template-engine/envelope-lookbook';
import { EnvelopePreview } from '../../modules/template-engine/EnvelopePreview';
import type { CanvasElementSpec, SupportedLocale, ValidatedTemplateSpec } from '../../modules/template-engine/template-schema';

type Sequence=ValidatedTemplateSpec['openingSequence'];
export function EnvelopeLookbook({template,elements,locale,onChange}:{template:ValidatedTemplateSpec;elements:CanvasElementSpec[];locale:SupportedLocale;onChange:(patch:Partial<Sequence>)=>void}) {
  const [category,setCategory]=useState<LookCategory|'all'>('all');
  const [selected,setSelected]=useState<string>();
  const [previous,setPrevious]=useState<ReturnType<typeof lookAppearance>>();
  const [notice,setNotice]=useState('');
  const look=ENVELOPE_LOOKS.find(item=>item.id===selected);
  const candidate=look ? applyEnvelopeLook(template.openingSequence,look) : undefined;
  const looks=ENVELOPE_LOOKS.filter(item=>category==='all'||item.category===category);
  return <details className="rounded border border-white/15 p-2 space-y-3">
    <summary className="cursor-pointer font-bold text-gold">ترکیب‌های آماده پاکت</summary>
    <label className="block">سبک<select className="w-full rounded border border-white/20 bg-ink px-2 py-2 text-paper" value={category} onChange={e=>{setCategory(e.target.value as LookCategory|'all');setSelected(undefined);}}>
      <option value="all">همه سبک‌ها</option>
      {Object.entries(LOOK_CATEGORIES).map(([id,title])=><option key={id} value={id}>{title}</option>)}
    </select></label>
    <div className="grid grid-cols-2 gap-2">
      {looks.map(item=><button type="button" key={item.id} aria-pressed={selected===item.id}
        className={`p-2 rounded border text-right ${selected===item.id?'border-gold bg-white/10':'border-white/15 hover:border-gold'}`}
        onClick={()=>{setSelected(item.id);setNotice('');}}>
        <div className="flex h-7 rounded overflow-hidden mb-1" aria-hidden="true">
          {[item.design.envelopeColor,item.design.liningColor,item.wax].map((color,i)=><div key={i} style={{backgroundColor:color}} className="flex-1"/>)}
        </div>
        <span className="block text-xs">{item.title}</span>
      </button>)}
    </div>
    {candidate && look && <div className="space-y-2">
      <EnvelopePreview template={{...template,openingSequence:{...template.openingSequence,...candidate}}} elements={elements} locale={locale} compact/>
      <p className="text-parchment/70">عکس‌ها، نوشته مهر، اطلاعات مراسم و مدل باز شدن فعلی حفظ می‌شوند؛ روبان ممکن است مرحله باز شدن مخصوص خودش را اضافه کند.</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="rounded border border-gold p-2 text-gold" onClick={()=>{setPrevious(lookAppearance(template.openingSequence));onChange(candidate);setNotice(`ترکیب ${look.title} اعمال شد.`);setSelected(undefined);}}>اعمال ترکیب</button>
        <button type="button" className="rounded border border-white/20 p-2" onClick={()=>setSelected(undefined)}>انصراف</button>
      </div>
    </div>}
    {previous && <button type="button" className="text-gold" onClick={()=>{onChange(restoreLookAppearance(template.openingSequence,previous));setPrevious(undefined);setSelected(undefined);setNotice('ظاهر قبل از انتخاب آخر بازگردانده شد.');}}>بازگردانی ظاهر قبل از آخرین ترکیب</button>}
    {notice && <p role="status">{notice}</p>}
  </details>;
}
