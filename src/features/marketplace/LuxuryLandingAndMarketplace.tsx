import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Search,
  Eye,
  Wand2,
  ShieldCheck,
  Globe2,
  Layers,
  Music,
  ChevronLeft,
  ChevronRight,
  Heart,
} from 'lucide-react';
import { useStoredState } from '../../use-stored-state';
import {
  INITIAL_MASTER_TEMPLATES,
  type ValidatedTemplateSpec,
  type SupportedLocale,
} from '../../modules/template-engine/template-schema';
import { TemplateSchemaRenderer } from '../../modules/template-engine/TemplateSchemaRenderer';
import { EnvelopePreview } from '../../modules/template-engine/EnvelopePreview';
import { envelopeFeatures } from '../../modules/template-engine/envelope-design';

// Arabic and Persian keyboards differ in ی/ک; spaces and half-spaces are interchangeable
const searchKey = (text: string) =>
  text
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s\u200c]+/g, '');

const STYLE_WORDS: Record<string, string> = {
  wedding: 'عروسی سلطنتی ایرانی',
  minimal: 'مینیمال عاجی',
  'emerald-luxury': 'زمردی مجلل',
  'floral-romantic': 'گل‌آرایی رمانتیک گلدار',
  birthday: 'تولد مدرن',
};

interface LandingAndMarketplaceProps {
  onSelectTemplateForStudio: (template: ValidatedTemplateSpec, locale: SupportedLocale) => void;
  onSelectTemplateForCinematic: (template: ValidatedTemplateSpec, locale: SupportedLocale) => void;
  /** Standalone /templates page: gallery only, without hero and pricing */
  galleryOnly?: boolean;
}

export const LuxuryLandingAndMarketplace: React.FC<LandingAndMarketplaceProps> = ({
  onSelectTemplateForStudio,
  onSelectTemplateForCinematic,
  galleryOnly = false,
}) => {
  const [locale, setLocale] = useStoredState<SupportedLocale>('invite.locale', 'fa');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => new URLSearchParams(window.location.search).get('cat') ?? 'all'
  );
  const [favorites, setFavorites] = useStoredState<string[]>('invite.favorites', []);
  const [searchQuery, setSearchQuery] = useState<string>(
    () => new URLSearchParams(window.location.search).get('q') ?? ''
  );

  // Keep /templates filters in the address so refresh and shared links restore them
  useEffect(() => {
    if (!galleryOnly) return;
    const params = new URLSearchParams();
    if (new URLSearchParams(location.search).get('new') === '1') params.set('new', '1');
    if (searchQuery) params.set('q', searchQuery);
    if (selectedCategory !== 'all') params.set('cat', selectedCategory);
    const url = params.toString() ? `?${params}` : window.location.pathname;
    window.history.replaceState(window.history.state, '', url);
  }, [galleryOnly, searchQuery, selectedCategory]);
  const [activeModalTemplate, setActiveModalTemplate] = useState<ValidatedTemplateSpec | null>(
    null
  );

  const isRtl = locale === 'fa' || locale === 'ar';

  const filteredTemplates = INITIAL_MASTER_TEMPLATES.filter((tpl) => {
    const matchesCat =
      selectedCategory === 'all' ||
      (selectedCategory === 'favorites'
        ? favorites.includes(tpl.id)
        : tpl.categorySlug === selectedCategory);
    const q = searchKey(searchQuery);
    if (!q) return matchesCat;
    const { fa, en, ar } = tpl.localizedMeta;
    return (
      matchesCat &&
      [fa.title, en.title, ar.title, fa.subtitle, STYLE_WORDS[tpl.categorySlug] ?? '', ...envelopeFeatures(tpl.openingSequence.design)].some((text) =>
        searchKey(text).includes(q)
      )
    );
  });

  const closeRef = useRef<HTMLButtonElement>(null);
  // Dialog behaviour: Escape closes, the page stays put, focus returns to the opener
  useEffect(() => {
    if (!activeModalTemplate) return;
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setActiveModalTemplate(null);
      if (e.key !== 'Tab') return;
      // Keep keyboard focus inside the dialog
      const buttons = closeRef.current
        ?.closest('[role="dialog"]')
        ?.querySelectorAll<HTMLButtonElement>('button');
      if (!buttons?.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const edge = e.shiftKey ? first : last;
      if (document.activeElement === edge || !edge.closest('[role="dialog"]')?.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [activeModalTemplate]);

  const [index, setIndex] = useState(0);
  const featured = INITIAL_MASTER_TEMPLATES[index];
  const shift = (delta: number) =>
    setIndex(
      (i) => (i + delta + INITIAL_MASTER_TEMPLATES.length) % INITIAL_MASTER_TEMPLATES.length
    );
  const GalleryHeading = galleryOnly ? 'h1' : 'h2';
  const languageSwitcher = (
    <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-black/40 p-1 text-xs">
      <Globe2 className="h-3.5 w-3.5 text-gold mx-1.5" />
      {(['fa', 'en', 'ar'] as SupportedLocale[]).map((loc) => (
        <button
          key={loc}
          type="button"
          aria-pressed={loc === locale}
          onClick={() => setLocale(loc)}
          className={`min-h-11 rounded-lg px-2.5 py-1 font-bold transition ${
            locale === loc ? 'bg-gold text-ink' : 'text-parchment/75 hover:text-white'
          }`}
        >
          {loc === 'fa' ? 'فارسی' : loc === 'en' ? 'English' : 'العربية'}
        </button>
      ))}
    </div>
  );

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-14 text-ink">
      {!galleryOnly && (
        <section className="atelier" dir="rtl" aria-label="انتخاب دعوت‌نامه">
          <div className="intro">
            <h1>
              یک دعوت‌نامه،
              <br /> <em>به سلیقهٔ شما</em>
            </h1>
            <p>طرح دلخواهتان را انتخاب کنید و متن، عکس و موسیقی کارت را تغییر دهید.</p>
          </div>
          <div className="sample" data-finish={featured.palette.borderStyle}>
            <div className="still">
              <div className="sleeve" aria-hidden="true" />
              <div className="sheet" key={featured.id}>
                <TemplateSchemaRenderer template={featured} locale={locale} scale={0.57} />
              </div>
            </div>
            <div className="picker">
              <button aria-label="طرح قبلی" onClick={() => shift(-1)}>
                <ChevronRight />
              </button>
              <span aria-live="polite">
                {featured.localizedMeta[locale].title.split('(')[0]}{' '}
                <small>
                  {featured.isFree
                    ? 'رایگان'
                    : featured.priceToman.toLocaleString('fa-IR') + ' تومان'}
                </small>
              </span>
              <button aria-label="طرح بعدی" onClick={() => shift(1)}>
                <ChevronLeft />
              </button>
            </div>
          </div>
          <div className="choices">
            <div className="actions">
              <button onClick={() => onSelectTemplateForStudio(featured, locale)}>
                طراحی با این قالب
              </button>
              <button onClick={() => onSelectTemplateForCinematic(featured, locale)}>
                <Eye size={18} />
                دیدن نمونه
              </button>
            </div>
            <div className="flex items-center flex-wrap gap-2 text-sm text-parchment">
              زبان کارت {languageSwitcher}
            </div>
          </div>
        </section>
      )}
      {/* 2. TEMPLATE MARKETPLACE WITH CATEGORY FILTER, SEARCH & LIVE PREVIEW */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-forest">
              مجموعهٔ قالب‌ها
            </span>
            <GalleryHeading className="mt-1 text-2xl sm:text-3xl font-extrabold text-ink">
              قالب‌های دعوت‌نامه
            </GalleryHeading>
          </div>

          {galleryOnly && <div className="rounded-xl bg-ink">{languageSwitcher}</div>}

          {/* Search & Category Filter */}
          <div className="flex w-full min-w-0 flex-wrap items-center gap-3 sm:w-auto">
            <div className="relative w-full sm:w-auto">
              <Search className="h-4 w-4 text-ink/50 absolute right-3 top-2.5" />
              <input
                type="search"
                aria-label="جست‌وجوی قالب"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی نام یا سبک قالب..."
                className="min-h-11 w-full rounded-xl border border-ink/20 bg-white pr-9 pl-3.5 py-2 text-xs font-medium text-ink focus:border-gold focus:outline-none"
              />
            </div>

            <div
              role="group"
              aria-label="دسته‌بندی قالب‌ها"
              className="flex w-full gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap"
            >
              {[
              { slug: 'all', label: `همه قالب‌ها (${INITIAL_MASTER_TEMPLATES.length.toLocaleString('fa-IR')})` },
                { slug: 'wedding', label: 'عروسی سلطنتی ایرانی' },
                { slug: 'minimal', label: 'مینیمال عاجی' },
                { slug: 'emerald-luxury', label: 'زمردی مجلل' },
                { slug: 'floral-romantic', label: 'گل‌آرایی رمانتیک' },
                { slug: 'birthday', label: 'تولد مدرن' },
                { slug: 'favorites', label: '♥ علاقه‌مندی‌ها' },
              ].map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  aria-pressed={selectedCategory === cat.slug}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`min-h-11 shrink-0 rounded-xl px-3 py-2 sm:min-h-0 text-xs font-bold transition ${
                    selectedCategory === cat.slug
                      ? 'bg-ink text-paper shadow'
                      : 'border border-ink/15 bg-parchment/60 text-ink hover:border-gold'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p aria-live="polite" className="text-xs font-bold text-ink/60">
          {filteredTemplates.length.toLocaleString('fa-IR')} قالب
        </p>
        {filteredTemplates.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gold/60 p-10 text-center">
            <p className="mb-4 text-sm font-bold">
              {selectedCategory === 'favorites' && favorites.length === 0
                ? 'هنوز علاقه‌مندی نداری؛ روی قلب هر قالب بزن.'
                : 'قالبی با این فیلتر پیدا نشد.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="min-h-11 rounded-xl bg-ink px-5 text-sm font-bold text-paper"
            >
              نمایش همه قالب‌ها
            </button>
          </div>
        )}

        {/* 5 Distinct Master Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
          {filteredTemplates.map((tpl) => (
            <article
              key={tpl.id}
              className="group relative flex flex-col justify-between rounded-2xl border border-gold/35 bg-paper p-5 shadow-md hover:shadow-xl transition"
            >
              <button
                type="button"
                aria-label={
                  favorites.includes(tpl.id) ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'
                }
                aria-pressed={favorites.includes(tpl.id)}
                onClick={() =>
                  setFavorites((list) =>
                    list.includes(tpl.id) ? list.filter((id) => id !== tpl.id) : [...list, tpl.id]
                  )
                }
                className="absolute left-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#9B2C2C] shadow"
              >
                <Heart className={`h-5 w-5 ${favorites.includes(tpl.id) ? 'fill-current' : ''}`} />
              </button>
              <div>
                <EnvelopePreview template={tpl} locale={locale} />

                <div className="mt-4 flex items-center justify-between">
                  <span className="rounded-md border border-gold/40 bg-parchment px-2.5 py-0.5 text-[11px] font-bold text-ink">
                    {
                      {
                        wedding: 'عروسی',
                        minimal: 'مینیمال',
                        'emerald-luxury': 'زمردی',
                        'floral-romantic': 'گل‌دار',
                        birthday: 'تولد',
                      }[tpl.categorySlug]
                    }
                  </span>
                  <span className="text-sm font-extrabold text-forest">
                    {tpl.isFree ? 'رایگان' : tpl.priceToman.toLocaleString('fa-IR') + ' تومان'}
                  </span>
                </div>

                <h3 className="mt-2 text-lg font-extrabold text-ink">
                  {tpl.localizedMeta[locale].title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink/75">
                  {tpl.localizedMeta[locale].subtitle}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 pt-3 border-t border-ink/10">
                <button
                  type="button"
                  onClick={() => setActiveModalTemplate(tpl)}
                  className="min-h-11 flex items-center justify-center gap-1 rounded-xl border border-ink/20 bg-white py-2.5 text-xs font-bold text-ink hover:border-gold"
                >
                  <Eye className="h-3.5 w-3.5 text-gold" />
                  <span>جزئیات</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTemplateForCinematic(tpl, locale)}
                  className="min-h-11 flex items-center justify-center gap-1 rounded-xl bg-forest py-2.5 text-xs font-bold text-paper hover:bg-forest/90"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  <span>باز کردن کارت</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTemplateForStudio(tpl, locale)}
                  className="col-span-2 min-h-11 flex items-center justify-center gap-1 rounded-xl bg-ink py-2.5 text-xs font-bold text-paper hover:bg-gold hover:text-ink transition"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>شخصی‌سازی قالب</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {!galleryOnly && (
        <section
          dir="rtl"
          className="grid gap-6 rounded-2xl bg-parchment/60 p-6 sm:grid-cols-3 sm:p-10"
        >
          {(
            [
              [Layers, 'انتخاب طرح', 'قیمت هر قالب زیر نمونهٔ آن آمده است.'],
              [Music, 'شخصی‌سازی', 'برای ذخیرهٔ کارت، قبل از ویرایش وارد حساب شوید.'],
              [ShieldCheck, 'ارسال دعوت‌نامه', 'مشخصات مراسم را کامل و کارت را منتشر کنید، سپس لینک را برای مهمان‌ها بفرستید.'],
            ] as const
          ).map(([Icon, title, body]) => (
            <div key={title}>
              <Icon className="text-forest" />
              <h2 className="my-2 text-lg font-bold">{title}</h2>
              <p className="text-sm leading-7 text-ink/80">{body}</p>
            </div>
          ))}
        </section>
      )}
      {!galleryOnly && (
        <section dir="rtl" aria-labelledby="faq-title" className="mx-auto w-full max-w-3xl">
          <h2 id="faq-title" className="mb-3 text-2xl font-extrabold text-ink">
            پرسش‌های پرتکرار
          </h2>
          {[
            [
              'هزینه چقدر است؟',
              'قیمت هر قالب کنار آن آمده است و قالب‌های رایگان مشخص شده‌اند. پیش از پرداخت، مبلغ برای تأیید نشان داده می‌شود.',
            ],
            [
              'کی باید وارد حساب شوم؟',
              'برای ذخیرهٔ کارت، پیش از شروع ویرایش وارد حساب شوید.',
            ],
            [
              'کارت چطور به دست مهمان‌ها می‌رسد؟',
              'پس از تکمیل مشخصات مراسم و انتشار کارت، لینک آن را برای مهمان‌ها بفرستید.',
            ],
          ].map(([question, answer]) => (
            <details key={question} className="border-b border-ink/15">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-ink">
                {question}
              </summary>
              <p className="pb-4 text-sm leading-7 text-ink/80">{answer}</p>
            </details>
          ))}
        </section>
      )}
      {/* Template Details Modal */}
      {activeModalTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={(e) => e.target === e.currentTarget && setActiveModalTemplate(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-dialog-title"
            className="max-h-[90dvh] overflow-y-auto max-w-3xl w-full rounded-2xl border border-gold bg-ink p-6 text-paper shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <h3 id="template-dialog-title" className="text-lg font-bold text-gold">
                  {activeModalTemplate.localizedMeta[locale].title}
                </h3>
                <p className="text-xs text-parchment/70">
                  {activeModalTemplate.elements.length.toLocaleString('fa-IR')} لایه قابل ویرایش
                </p>
              </div>
              <button
                type="button"
                ref={closeRef}
                onClick={() => setActiveModalTemplate(null)}
                className="min-h-11 rounded-lg bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20"
              >
                بستن ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="flex flex-col items-center gap-3 rounded-xl bg-black/40 p-3">
                <EnvelopePreview template={activeModalTemplate} locale={locale} compact />
                <TemplateSchemaRenderer
                  template={activeModalTemplate}
                  locale={locale}
                  scale={0.45}
                />
              </div>
              <div className="space-y-4 text-xs">
                <p className="leading-relaxed text-parchment/85">
                  {activeModalTemplate.localizedMeta[locale].subtitle}
                </p>
                <div className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-1.5">
                  <p>
                    <strong className="text-gold">سبک پاکت:</strong>{' '}
                    {activeModalTemplate.openingSequence.envelopeStyle}
                  </p>
                  <p>
                    <strong className="text-gold">مونوگرام مهر موم:</strong>{' '}
                    {activeModalTemplate.openingSequence.waxSealMonogram}
                  </p>
                  <p>
                    <strong className="text-gold">زبان‌های پشتیبانی‌شده:</strong> فارسی، English،
                    العربية
                  </p>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const tpl = activeModalTemplate;
                      setActiveModalTemplate(null);
                      onSelectTemplateForStudio(tpl, locale);
                    }}
                    className="min-h-11 flex-1 rounded-xl bg-gold py-2.5 font-bold text-ink"
                  >
                    ویرایش کارت
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const tpl = activeModalTemplate;
                      setActiveModalTemplate(null);
                      onSelectTemplateForCinematic(tpl, locale);
                    }}
                    className="min-h-11 flex-1 rounded-xl border border-gold py-2.5 font-bold text-gold"
                  >
                    پخش سینمایی ۹ صحنه‌ای
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
