import React, { useEffect, useRef, useState } from 'react';
import { EnvelopeArtworkImage } from '../../modules/template-engine/EnvelopeArtworkImage';
import { isEnvelopeArtworkUrl, makeEnvelopeArtwork, type EnvelopeArtwork } from '../../modules/template-engine/envelope-artwork';

const LIMIT = 8 * 1024 * 1024;
/** Re-encode on the client to remove EXIF and downsize the texture, not the original file. */
async function prepareArtwork(file: File) {
  if (!['image/png','image/jpeg'].includes(file.type) || file.size > LIMIT)
    throw new Error('فقط PNG یا JPEG تا ۸ مگابایت قابل انتخاب است.');
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 60_000_000)
      throw new Error('ابعاد تصویر بیش از حد بزرگ است.');
    const scale = Math.min(1,2048 / Math.max(bitmap.width,bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(bitmap.width*scale));
    canvas.height = Math.max(1,Math.round(bitmap.height*scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('پردازش تصویر ممکن نیست.');
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve,file.type,.9));
    if (!blob || blob.size > LIMIT) throw new Error('حجم تصویر پردازش شده زیاد است.');
    return new File([blob], file.type === 'image/png' ? 'envelope-art.png' : 'envelope-art.jpg', { type:file.type });
  } finally { bitmap.close(); }
}

export function EnvelopeArtworkEditor({ label, artwork, upload, onChange }: {
  label:string; artwork?:EnvelopeArtwork; upload:(file:File)=>Promise<string>; onChange:(artwork:EnvelopeArtwork|undefined)=>void;
}) {
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const request = useRef(0);
  useEffect(() => () => { request.current++; }, []);
  const patch = (change:Partial<EnvelopeArtwork>) => { if (artwork) onChange({...artwork,...change}); };
  return <fieldset disabled={busy} className="space-y-2 border border-white/15 rounded p-2 disabled:opacity-70">
    <legend className="px-1 text-parchment">{label}</legend>
    <label className="block cursor-pointer rounded border border-white/20 p-2">
      {busy ? 'در حال پردازش و آپلود…' : artwork ? 'تعویض تصویر' : 'انتخاب تصویر PNG/JPEG'}
      <input type="file" accept="image/png,image/jpeg" className="block w-full text-xs mt-1" onChange={async e => {
        const file=e.currentTarget.files?.[0]; e.currentTarget.value=''; if (!file) return;
        const id=++request.current; setBusy(true); setNotice('');
        try {
          const prepared=await prepareArtwork(file);
          if (id!==request.current) return;
          const url=await upload(prepared);
          if (!isEnvelopeArtworkUrl(url)) throw new Error('آدرس تصویر معتبر نیست.');
          if (id===request.current) onChange(makeEnvelopeArtwork(url));
        } catch (error) {
          if (id===request.current) setNotice(error instanceof Error ? error.message : 'آماده‌سازی تصویر ناموفق بود.');
        } finally { if (id===request.current) setBusy(false); }
      }}/>
    </label>
    {notice && <p role="status">{notice}</p>}
    {artwork && <>
      <div className="eyvan-artwork-crop"><EnvelopeArtworkImage artwork={artwork}/></div>
      <label className="block">موقعیت افقی<input className="w-full" dir="ltr" type="range" min="0" max="1" step=".01" value={artwork.x} onChange={e=>patch({x:Number(e.target.value)})}/></label>
      <label className="block">موقعیت عمودی<input className="w-full" dir="ltr" type="range" min="0" max="1" step=".01" value={artwork.y} onChange={e=>patch({y:Number(e.target.value)})}/></label>
      <label className="block">بزرگ‌نمایی ({artwork.zoom.toFixed(2)}×)<input className="w-full" dir="ltr" type="range" min="1" max="3" step=".05" value={artwork.zoom} onChange={e=>patch({zoom:Number(e.target.value)})}/></label>
      <label className="block">شدت تصویر ({Math.round(artwork.opacity*100)}٪)<input className="w-full" dir="ltr" type="range" min=".1" max="1" step=".05" value={artwork.opacity} onChange={e=>patch({opacity:Number(e.target.value)})}/></label>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="text-gold" onClick={()=>onChange(makeEnvelopeArtwork(artwork.url))}>بازنشانی تنظیم تصویر</button>
        <button type="button" className="text-gold" onClick={()=>onChange(undefined)}>حذف از پاکت</button>
      </div>
    </>}
  </fieldset>;
}
