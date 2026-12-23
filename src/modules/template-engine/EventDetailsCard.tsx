import React from 'react';
import { visibleEventFields, type EventDetails } from './event-details';

/** Same event header and facts used for local preview and the public invitation. */
export function EventDetailsCard({ title, details, children }: { title: string; details: EventDetails; children?: React.ReactNode }) {
  const fields = visibleEventFields(details);
  return <section className="rounded-2xl border border-ink/10 bg-paper p-6 text-ink space-y-3" dir="rtl">
    <h2 className="text-xl font-bold">{title}</h2>
    {fields.map(({key,label,value}) => <p key={key} dir="auto"><span className="sr-only">{label}: </span>{value}</p>)}
    {children}
  </section>;
}
