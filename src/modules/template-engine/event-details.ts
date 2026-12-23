export const EVENT_FIELDS = [
  ['hostNames', 'میزبانان'],
  ['eventDateDisplay', 'تاریخ مراسم'],
  ['venueName', 'نام محل برگزاری'],
  ['venueAddress', 'نشانی'],
] as const;
export type EventDetails = Record<(typeof EVENT_FIELDS)[number][0], string>;
export const EMPTY_EVENT: EventDetails = { hostNames: '', eventDateDisplay: '', venueName: '', venueAddress: '' };

/** Missing legacy fields fall back to stored data; an explicitly empty field stays empty. */
export function readEventDetails(value: unknown, fallback: EventDetails = EMPTY_EVENT): EventDetails {
  const source = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const result = { ...fallback };
  for (const [key] of EVENT_FIELDS) if (typeof source[key] === 'string') result[key] = source[key] as string;
  return result;
}

export function legacyEventDetails(row: {hostsHeadlineFa?: string | null; eventDateJalali?: string | null; eventTimeText?: string | null; venueTitleFa?: string | null; venueAddressFa?: string | null}): EventDetails {
  return {
    hostNames: row.hostsHeadlineFa ?? '',
    eventDateDisplay: [row.eventDateJalali, row.eventTimeText].filter(v => v?.trim()).join(' — '),
    venueName: row.venueTitleFa ?? '',
    venueAddress: row.venueAddressFa ?? '',
  };
}

export function visibleEventFields(details: EventDetails) {
  return EVENT_FIELDS.flatMap(([key, label]) => details[key].trim() ? [{key, label, value: details[key]}] : []);
}

export function personalizedTitle(templateTitle: string) { return `${templateTitle} — نسخه شخصی‌سازی‌شده`; }
