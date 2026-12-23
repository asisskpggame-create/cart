import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, CheckCircle2, ShieldCheck, UserCheck } from 'lucide-react';
import {
  TemplateSchemaZod,
  INITIAL_MASTER_TEMPLATES,
  type ValidatedTemplateSpec,
  type SupportedLocale,
} from '../../modules/template-engine/template-schema';
import { CinematicExperienceEngine } from '../../modules/cinematic-engine/CinematicExperienceEngine';
import { EventDetailsCard } from '../../modules/template-engine/EventDetailsCard';
interface GuestExperienceProps {
  activeTemplate?: ValidatedTemplateSpec;
  locale?: SupportedLocale;
}

interface PersonalizedGuestInfo {
  guestName: string;
  salutation: string;
  maxAllowedGuests: number;
  vipTier: string;
  token: string;
  tokenStatus: string;
}

export const GuestExperienceView: React.FC<GuestExperienceProps> = ({
  activeTemplate = INITIAL_MASTER_TEMPLATES[0],
  locale = 'fa',
}) => {
  const [design, setDesign] = useState<{
    template: ValidatedTemplateSpec;
    locale: SupportedLocale;
  } | null>(null);
  // Tokenized Guest Experience State
  const selectedToken = new URLSearchParams(window.location.search).get('token') ?? '';
  const eventSlug = new URLSearchParams(window.location.search).get('event');
  const [loadStatus, setLoadStatus] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const submittingRef = useRef(false);
  const [personalizedGuest, setPersonalizedGuest] = useState<PersonalizedGuestInfo | null>(null);
  const [eventData, setEventData] = useState<{
    id: number;
    slug: string;
    title: string;
    hostNames: string;
    eventDateDisplay: string;
    venueName: string;
    venueAddress: string;
    isPublished: boolean;
  } | null>(null);
  // RSVP Form State
  const [respondentName, setRespondentName] = useState<string>('');
  const [attendanceStatus, setAttendanceStatus] = useState<'attending' | 'maybe' | 'declined'>(
    'attending'
  );
  const [guestCount, setGuestCount] = useState<number>(1);
  const [dietaryPreference, setDietaryPreference] = useState<string>('پذیرایی کامل سلطنتی (معمول)');
  const [valetParking, setValetParking] = useState<string>('بله، لطفاً رزرو شود');
  const [messageToHosts, setMessageToHosts] = useState<string>('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState<boolean>(false);
  const [submittingRsvp, setSubmittingRsvp] = useState<boolean>(false);

  // Fetch Public Invitation & Tokenized Guest Greeting from PostgreSQL
  useEffect(() => {
    let active = true;
    setDesign(null);
    setEventData(null);
    setPersonalizedGuest(null);
    setRsvpSubmitted(false);
    if (!eventSlug) {
      setLoadStatus('پیش‌نمایش قالب؛ ثبت پاسخ برای مراسم منتشرشده فعال است.');
      return;
    }
    setLoadStatus('در حال دریافت دعوت‌نامه…');
    const loadGuestView = async () => {
      try {
        const query = selectedToken ? `?token=${encodeURIComponent(selectedToken)}` : '';
        const res = await fetch(
          `/api/v1/invite/guest-view/${encodeURIComponent(eventSlug)}${query}`
        );
        if (!res.ok) throw new Error('load');
        const json = await res.json();
        if (!active || !json.data) return;

        const saved = json.data.design;
        if (saved) {
          const base = INITIAL_MASTER_TEMPLATES.find((t) => t.slug === saved.templateSlug);
          if (!base) throw Error();
          const template = TemplateSchemaZod.parse({
            ...base,
            elements: saved.elements,
            audioConfig: saved.audioConfig,
            openingSequence: saved.openingSequence,
          });
          setDesign({
            template,
            locale: ['fa', 'en', 'ar'].includes(saved.locale) ? saved.locale : 'fa',
          });
        } else setDesign(null);
        setEventData(json.data.event);
        setPersonalizedGuest(json.data.personalizedGuest);

        if (json.data.personalizedGuest) {
          setRespondentName(json.data.personalizedGuest.guestName);
          setGuestCount(Math.min(2, json.data.personalizedGuest.maxAllowedGuests));
        }
      } catch {
        if (active) setLoadStatus('دعوت‌نامه در دسترس نیست. لطفاً لینک را بررسی کنید.');
      }
    };
    void loadGuestView();
    return () => {
      active = false;
    };
  }, [selectedToken, eventSlug]);

  // Submit RSVP to PostgreSQL
  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!respondentName.trim() || !eventData?.id || submittingRef.current || rsvpSubmitted) return;
    submittingRef.current = true;
    setRsvpError('');
    setSubmittingRsvp(true);
    try {
      const res = await fetch('/api/v1/invite/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: eventData.id,
          token: selectedToken || undefined,
          respondentName,
          attendanceStatus,
          guestCount: attendanceStatus === 'declined' ? 0 : guestCount,
          dietaryNotes: dietaryPreference,
          customAnswersJson: {
            dietary_pref: dietaryPreference,
            valet_parking: valetParking,
          },
          messageToHosts,
        }),
      });
      if (res.ok) {
        setRsvpSubmitted(true);
      } else {
        setRsvpError('ثبت پاسخ انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید.');
      }
    } catch {
      setRsvpError('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.');
    } finally {
      submittingRef.current = false;
      setSubmittingRsvp(false);
    }
  };

  return (
    <div dir="rtl" className="space-y-8">
      {(!eventSlug || eventData) && (
        <CinematicExperienceEngine
          template={design?.template ?? activeTemplate}
          locale={design?.locale ?? locale}
          guestHonorificName={personalizedGuest?.salutation ?? 'مهمان گرامی'}
        />
      )}
      {eventData && (
        <EventDetailsCard title={eventData.title} details={eventData}>
          {eventData.venueAddress && (
            <a
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventData.venueName + ' ' + eventData.venueAddress)}`}
            >
              مسیریابی مراسم
            </a>
          )}
          {!selectedToken && (
            <button
              type="button"
              className="block underline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    window.location.origin +
                      window.location.pathname +
                      '?event=' +
                      encodeURIComponent(eventData.slug)
                  );
                  setShareStatus('لینک کپی شد');
                } catch {
                  setShareStatus('کپی لینک ممکن نیست.');
                }
              }}
            >
              کپی لینک عمومی
            </button>
          )}
          <p role="status">{shareStatus}</p>
        </EventDetailsCard>
      )}
      {!eventData && (
        <p role="status" className="text-center">
          {loadStatus}
        </p>
      )}
      {eventData && (
        <div className="rounded-2xl border border-gold/40 bg-paper p-6 sm:p-8 text-ink shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-5 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest">
                <Sparkles className="h-4 w-4 text-gold" />
                پاسخ به دعوت
              </span>
              <h3 className="mt-1 text-xl font-bold text-ink">
                {personalizedGuest ? personalizedGuest.salutation : 'تأیید حضور در مراسم'}
              </h3>
            </div>
          </div>
          {rsvpError && (
            <p role="alert" className="text-red-700">
              {rsvpError}
            </p>
          )}
          {rsvpSubmitted ? (
            <div className="rounded-2xl border border-forest/30 bg-forest/10 p-6 text-center">
              <CheckCircle2 className="mx-auto mb-2 h-10 w-10 text-forest" />
              <h4 className="text-base font-bold text-forest">
                پاسخ شما ثبت شد. سپاس از همراهی شما.
              </h4>
              <p className="mt-1 text-xs text-ink/80">
                نام ثبت‌شده: <strong>{respondentName}</strong> • تعداد همراهان:{' '}
                <strong>{attendanceStatus === 'declined' ? 0 : guestCount} نفر</strong> • رژیم
                غذایی: <strong>{dietaryPreference}</strong>
              </p>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    نام و نام خانوادگی مهمان (یا خانواده محترم):
                  </label>
                  <input
                    type="text"
                    required
                    value={respondentName}
                    onChange={(e) => setRespondentName(e.target.value)}
                    className="w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    وضعیت حضور در مراسم (Attendance Status):
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'attending', label: 'با کمال میل حضور دارم' },
                      { id: 'maybe', label: 'هنوز مطمئن نیستم' },
                      { id: 'declined', label: 'متاسفانه قادر به حضور نیستم' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAttendanceStatus(opt.id as 'attending' | 'maybe' | 'declined')
                        }
                        className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                          attendanceStatus === opt.id
                            ? 'border-forest bg-forest text-paper'
                            : 'border-ink/15 bg-white text-ink/80 hover:border-gold'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    تعداد نفرات حاضر (سقف مجاز توکن شما:{' '}
                    {personalizedGuest ? personalizedGuest.maxAllowedGuests : 4} نفر):
                  </label>
                  <select
                    value={guestCount}
                    disabled={attendanceStatus === 'declined'}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink"
                  >
                    {Array.from(
                      { length: Math.min(100, personalizedGuest?.maxAllowedGuests ?? 4) },
                      (_, i) => i + 1
                    ).map((n) => (
                      <option key={n} value={n}>
                        {n} نفر
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Custom Host Questions */}
              <div className="md:col-span-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    سوال اختصاصی ۱: ترجیحات پذیرایی و رژیم غذایی
                  </label>
                  <select
                    value={dietaryPreference}
                    onChange={(e) => setDietaryPreference(e.target.value)}
                    className="w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink"
                  >
                    <option value="پذیرایی کامل سلطنتی (معمول)">پذیرایی کامل سلطنتی (معمول)</option>
                    <option value="منوی گیاه‌خواری (Vegetarian)">
                      منوی گیاه‌خواری (Vegetarian)
                    </option>
                    <option value="منوی بدون گلوتن (Gluten-Free)">
                      منوی بدون گلوتن (Gluten-Free)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    سوال اختصاصی ۲: رزرو جایگاه پارکینگ تشریفاتی (VIP Valet)
                  </label>
                  <select
                    value={valetParking}
                    onChange={(e) => setValetParking(e.target.value)}
                    className="w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink"
                  >
                    <option value="بله، لطفاً رزرو شود">بله، لطفاً رزرو شود</option>
                    <option value="خیر، نیاز به پارکینگ ندارم">خیر، نیاز به پارکینگ ندارم</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1.5">
                    یادداشت و دل‌نوشته یادگاری برای میزبانان:
                  </label>
                  <input
                    type="text"
                    value={messageToHosts}
                    onChange={(e) => setMessageToHosts(e.target.value)}
                    placeholder="آرزوی خوشبختی و شادکامی برای شما..."
                    className="w-full rounded-xl border border-ink/20 bg-white px-3.5 py-2.5 text-xs text-ink"
                  />
                </div>
              </div>

              <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-ink/10">
                <div className="flex items-center gap-2 text-xs text-ink/70">
                  <ShieldCheck className="h-4 w-4 text-forest" />
                  <span>پاسخ شما برای میزبان مراسم ارسال می‌شود.</span>
                </div>

                <button
                  type="submit"
                  disabled={submittingRsvp}
                  className="flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-xs font-bold text-paper shadow-lg hover:bg-forest transition"
                >
                  <UserCheck className="h-4 w-4 text-gold" />
                  <span>{submittingRsvp ? 'در حال ثبت…' : 'ثبت پاسخ حضور'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
