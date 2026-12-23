import { lazy, Suspense, useEffect, useState } from 'react';
import { useStoredState } from './use-stored-state';
import { navigate, useRoute } from './router';
import { Sparkles, Wand2, Play, ShieldCheck, Layout, Crown } from 'lucide-react';
import {
  INITIAL_MASTER_TEMPLATES,
  type ValidatedTemplateSpec,
  type SupportedLocale,
} from './modules/template-engine/template-schema';
import { LuxuryLandingAndMarketplace } from './features/marketplace/LuxuryLandingAndMarketplace';

const InvitationStudioEditor = lazy(() =>
  import('./features/builder/InvitationStudioEditor').then((m) => ({
    default: m.InvitationStudioEditor,
  }))
);
const GuestExperienceView = lazy(() =>
  import('./features/public-invitation/GuestExperienceView').then((m) => ({
    default: m.GuestExperienceView,
  }))
);
const InviteAdminDashboard = lazy(() =>
  import('./features/admin/InviteAdminDashboard').then((m) => ({ default: m.InviteAdminDashboard }))
);
const DashboardLayout = lazy(() =>
  import('./layouts/DashboardLayout').then((m) => ({ default: m.DashboardLayout }))
);
const PublicInvitationLayout = lazy(() =>
  import('./layouts/PublicInvitationLayout').then((m) => ({ default: m.PublicInvitationLayout }))
);

const TITLES = {
  home: 'ویترین',
  templates: 'قالب‌ها',
  studio: 'استودیو',
  invite: 'دعوت‌نامه',
  dashboard: 'داشبورد',
  admin: 'مدیریت',
  showcase: 'پوسته‌ها',
  notFound: 'پیدا نشد',
};
const BASE_TITLE = document.title;

export default function App() {
  const route = useRoute();
  useEffect(() => {
    document.title = `${TITLES[route.name]} | ${BASE_TITLE}`;
  }, [route.name]);
  const [selectedTemplate, setSelectedTemplate] = useState<ValidatedTemplateSpec>(
    INITIAL_MASTER_TEMPLATES[0]
  );
  const [selectedLocale, setSelectedLocale] = useStoredState<SupportedLocale>(
    'invite.locale',
    'fa'
  );

  const param = 'param' in route ? route.param : undefined;
  // Only catalog selection is retained here; local draft preview stays in the editor.
  const routeTemplate =
    selectedTemplate.id === param
      ? selectedTemplate
      : INITIAL_MASTER_TEMPLATES.find((t) => t.id === param);
  const isGuestPage = route.name === 'invite' && Boolean(routeTemplate);
  const editing = route.name === 'studio' && Boolean(routeTemplate);
  const nav = [
    { to: '/', label: 'ویترین', Icon: Sparkles },
    { to: '/templates', label: 'قالب‌ها', Icon: Layout },
    { to: `/studio/${selectedTemplate.id}`, label: 'استودیو', Icon: Wand2 },
    { to: `/i/${selectedTemplate.id}`, label: 'پیش‌نمایش مهمان', Icon: Play },
    { to: '/dashboard', label: 'داشبورد', Icon: Crown },
    { to: '/admin', label: 'مدیریت', Icon: ShieldCheck },
    { to: '/showcase', label: 'پوسته‌ها', Icon: Layout },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-paper text-ink selection:bg-gold/30">
      {/* LUXURY MASTER NAVIGATION HEADER */}
      {!isGuestPage && !editing && (
        <header className="relative z-40 border-b border-gold/35 bg-ink text-paper shadow-lg">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-2">
            {/* Brand Logo */}
            <div
              onClick={() => navigate('/')}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/')}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/50 bg-gold/15 text-gold shadow-inner">
                <Crown className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold tracking-wide text-paper">
                    پلتفرم دعوت‌نامه
                  </span>
                </div>
              </div>
            </div>

            <nav
              aria-label="ناوبری اصلی"
              className="grid w-full grid-cols-4 gap-1.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center"
            >
              {nav.map(({ to, label, Icon }) => (
                <a
                  key={to}
                  href={to}
                  aria-current={window.location.pathname === to ? 'page' : undefined}
                  onClick={(e) => {
                    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    navigate(to);
                  }}
                  className="flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-xl bg-white/5 px-1 py-1.5 text-center sm:flex-row sm:gap-1.5 sm:px-3.5 sm:py-2 text-xs font-bold text-parchment/80 hover:bg-white/10 aria-[current=page]:bg-gold aria-[current=page]:text-ink"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </a>
              ))}
            </nav>
          </div>
        </header>
      )}

      {/* MAIN WORKSPACE CONTAINER */}
      <main
        className={editing ? 'min-h-dvh bg-ink' : 'mx-auto max-w-7xl px-4 sm:px-6 py-4 sm:py-8'}
      >
        <Suspense fallback={<p className="py-24 text-center font-bold">در حال بارگذاری…</p>}>
          {(route.name === 'home' || route.name === 'templates') && (
            <LuxuryLandingAndMarketplace
              galleryOnly={route.name === 'templates'}
              onSelectTemplateForStudio={(tpl, loc) => {
                setSelectedTemplate(tpl);
                setSelectedLocale(loc);
                const fresh = new URLSearchParams(location.search).get('new') === '1';
                navigate(`/studio/${tpl.id}` + (fresh ? '?new=1' : ''));
              }}
              onSelectTemplateForCinematic={(tpl, loc) => {
                setSelectedTemplate(tpl);
                setSelectedLocale(loc);
                navigate(`/i/${tpl.id}`);
              }}
            />
          )}
          {route.name === 'studio' && routeTemplate && (
            <InvitationStudioEditor
              key={routeTemplate.id}
              initialTemplate={routeTemplate}
              initialLocale={selectedLocale}
            />
          )}
          {isGuestPage && routeTemplate && (
            <GuestExperienceView key={routeTemplate.id + window.location.search} activeTemplate={routeTemplate} locale={selectedLocale} />
          )}
          {isGuestPage && window.history.state?.inApp && (
            <button
              type="button"
              onClick={() => window.history.back()}
              className="fixed bottom-4 left-4 z-50 rounded-full bg-ink px-4 py-2 text-xs font-bold text-paper"
            >
              بازگشت
            </button>
          )}
          {route.name === 'dashboard' && <DashboardLayout />}
          {route.name === 'admin' && <InviteAdminDashboard />}
          {route.name === 'showcase' && <PublicInvitationLayout slug="royal-niavaran-1405" />}
          {(route.name === 'notFound' || (param && !routeTemplate)) && (
            <div className="space-y-4 py-24 text-center">
              <p className="text-lg font-bold">این صفحه پیدا نشد.</p>
              <button
                type="button"
                onClick={() => navigate('/templates')}
                className="min-h-11 rounded-xl bg-ink px-5 text-sm font-bold text-paper"
              >
                دیدن قالب‌ها
              </button>
            </div>
          )}
        </Suspense>
      </main>

      {/* LUXURY EDITORIAL FOOTER */}
      {!isGuestPage && !editing && (
        <footer className="mt-16 border-t border-gold/30 bg-ink py-8 text-xs text-parchment/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6">
            <div className="flex items-center gap-2">
              <Crown className="h-4 w-4 text-gold" />
              <span className="font-bold text-paper">
                پلتفرم دعوت‌نامه‌های دیجیتال لوکس
              </span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
