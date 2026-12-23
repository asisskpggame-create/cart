import React, { useEffect, useRef } from 'react';
import { CinematicExperienceEngine } from '../../modules/cinematic-engine/CinematicExperienceEngine';
import { EventDetailsCard } from '../../modules/template-engine/EventDetailsCard';
import { personalizedTitle, type EventDetails } from '../../modules/template-engine/event-details';
import type { ValidatedTemplateSpec, SupportedLocale } from '../../modules/template-engine/template-schema';

/** Native modal keeps the original editor, draft, history and cursor state mounted. */
export function StudioGuestPreview({ template, locale, details, onDismiss }: {
  template: ValidatedTemplateSpec; locale: SupportedLocale; details: EventDetails; onDismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);
  return <dialog ref={dialog} onCancel={e => {e.preventDefault(); onDismiss();}} onClose={onDismiss}
    aria-labelledby="studio-preview-title" className="fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-none overflow-y-auto bg-paper text-ink p-0 backdrop:bg-black/70" dir="rtl">
    <div className="sticky top-0 z-50 flex items-center justify-between gap-3 bg-ink px-4 py-2 text-paper">
      <div><h2 id="studio-preview-title" className="text-sm font-bold">پیش‌نمایش مهمان</h2><p className="text-xs text-parchment">نمایش نسخه فعلی استودیو، بدون نیاز به انتشار</p></div>
      <button type="button" autoFocus onClick={onDismiss} className="min-h-11 rounded-lg bg-gold px-3 text-xs font-bold text-ink">بازگشت به ویرایش</button>
    </div>
    <div className="mx-auto max-w-7xl px-4 py-4 space-y-8">
      <CinematicExperienceEngine template={template} locale={locale} guestHonorificName="مهمان گرامی" />
      <EventDetailsCard title={personalizedTitle(template.localizedMeta.fa.title)} details={details} />
    </div>
  </dialog>;
}
