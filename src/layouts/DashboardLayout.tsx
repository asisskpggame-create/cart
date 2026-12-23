import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Plus, Copy, ArrowUpLeft, PenLine, Mail, Users } from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase';
import { INITIAL_MASTER_TEMPLATES } from '../modules/template-engine/template-schema';
import { stationery } from '../modules/template-engine/stationery';

type Card = {
  id: number;
  slug: string;
  title: string;
  templateSlug: string;
  status: string;
  updated: string | null;
  responses: number;
  attending: number;
};
type Reply = {
  id: number;
  name: string;
  status: string;
  count: number;
  message: string;
  answer: string;
};
const fa = (n: number) => n.toLocaleString('fa-IR');
function useRows<T>(user: User, path: string) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setRows(null);
    setFailed(false);
    async function load() {
      const token = await user.getIdToken();
      const r = await fetch('/api/v1/invite/my-cards' + path, {
        signal: controller.signal,
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!r.ok) throw Error();
      const { data } = await r.json();
      if (!Array.isArray(data)) throw Error();
      if (!controller.signal.aborted) setRows(data);
    }
    load().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [user, path, revision]);
  return { rows, failed, retry: () => setRevision((v) => v + 1) };
}
function Pending({ failed, retry }: { failed: boolean; retry: () => void }) {
  return (
    <div role="status" className="py-6">
      {failed ? (
        <>
          دریافت اطلاعات ناموفق بود. <button onClick={retry}>تلاش دوباره</button>
        </>
      ) : (
        'در حال دریافت اطلاعات…'
      )}
    </div>
  );
}
function Replies({ user, id }: { user: User; id: number }) {
  const result = useRows<Reply>(user, '/' + id + '/replies');
  if (!result.rows) return <Pending {...result} />;
  return (
    <ul className="mt-4 divide-y divide-ink/10 border-t border-ink/10">
      {!result.rows.length && <li className="pt-4">هنوز پاسخی ثبت نشده است.</li>}
      {result.rows.map((r) => (
        <li key={r.id} className="py-3">
          <div className="flex flex-wrap justify-between gap-2">
            <strong>{r.name}</strong>
            <span>
              {r.status === 'ATTENDING'
                ? 'حاضر · ' + fa(r.count) + ' نفر'
                : r.status === 'NOT_ATTENDING'
                  ? 'غایب'
                  : 'نامطمئن'}
            </span>
          </div>
          {r.message && <p dir="auto">{r.message}</p>}
          {r.answer && <p dir="auto">{r.answer}</p>}
        </li>
      ))}
    </ul>
  );
}
function Project({ card: c, user }: { card: Card; user: User }) {
  const [open, setOpen] = useState(false);
  const [copy, setCopy] = useState('');
  const t = INITIAL_MASTER_TEMPLATES.find((t) => t.slug === c.templateSlug);
  const live = c.status === 'PUBLISHED';
  const link =
    live && t ? location.origin + '/i/' + t.id + '?event=' + encodeURIComponent(c.slug) : '';
  return (
    <article className="rounded-2xl bg-white border border-ink/10 p-4 sm:p-6">
      <div className="flex gap-4 items-center">
        {t && (
          <div
            className="h-24 w-[70px] p-1 shrink-0 rounded shadow-md"
            style={{ background: t.palette.surfaceHex }}
          >
            <div
              className="h-full bg-size-[100%_100%]"
              style={{ backgroundImage: `url(${stationery[t.palette.borderStyle]})` }}
            />
          </div>
        )}
        <div>
          <p className="text-sm text-forest">
            {live ? 'منتشرشده' : c.status === 'UNPUBLISHED' ? 'انتشار متوقف شده' : 'پیش‌نویس'} ·
            شماره {fa(c.id)}
          </p>
          <h3 className="font-bold text-lg my-1">{c.title.split(' — نسخه شخصی‌سازی‌شده')[0]}</h3>
          <p className="text-sm text-ink/70">
            {c.updated && new Date(c.updated).toLocaleDateString('fa-IR')} · {fa(c.attending)} نفر
            حضورشان را تأیید کرده‌اند
          </p>
        </div>
      </div>
      <div className="host-actions mt-5">
        {t ? (
          <a
            href={
              '/studio/' + t.id + '?project=' + c.id + '&template=' + encodeURIComponent(t.slug)
            }
          >
            <PenLine />
            ویرایش
          </a>
        ) : (
          <span>قالب در دسترس نیست</span>
        )}
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          <Users />
          پاسخ‌ها ({fa(c.responses)})
        </button>
        {link && (
          <>
            <a href={link} target="_blank" rel="noopener noreferrer">
              <ArrowUpLeft />
              نمای مهمان
            </a>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  setCopy('لینک کپی شد');
                } catch {
                  setCopy(link);
                }
              }}
            >
              <Copy />
              کپی لینک
            </button>
          </>
        )}
      </div>
      {copy && (
        <p role="status" className="select-all mt-3" dir="auto">
          {copy}
        </p>
      )}
      {open && <Replies user={user} id={c.id} />}
    </article>
  );
}
function Cards({ user }: { user: User }) {
  const result = useRows<Card>(user, '');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  if (!result.rows) return <Pending {...result} />;
  const list = result.rows;
  if (!list.length)
    return (
      <section className="text-center p-10">
        <Mail className="mx-auto mb-4 text-forest" />
        <h2 className="text-xl font-bold">هنوز کارتی نساخته‌اید</h2>
        <p>برای شروع، یک قالب انتخاب کنید.</p>
      </section>
    );
  const visible = list.filter(
    (c) =>
      (filter === 'all' || (filter === 'live') === (c.status === 'PUBLISHED')) &&
      (c.title + ' ' + c.id + ' ' + fa(c.id)).includes(query.trim())
  );
  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          ['کارت‌ها', list.length],
          ['پاسخ‌ها', list.reduce((a, c) => a + c.responses, 0)],
          ['نفرات قطعی', list.reduce((a, c) => a + c.attending, 0)],
        ].map(([label, n]) => (
          <div key={label} className="rounded-xl border border-ink/10 bg-white p-3 sm:p-5 text-sm">
            {label}
            <strong className="block text-2xl text-forest">{fa(Number(n))}</strong>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          className="rounded-xl border border-ink/20 bg-white px-3 min-w-0 w-full sm:w-auto grow min-h-11"
          type="search"
          aria-label="جست‌وجوی کارت"
          placeholder="نام یا شماره کارت"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="rounded-xl border border-ink/20 bg-white px-3 min-h-11"
          aria-label="وضعیت انتشار"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">همه کارت‌ها</option>
          <option value="live">منتشرشده</option>
          <option value="other">منتشرنشده</option>
        </select>
        <button onClick={result.retry}>به‌روزرسانی</button>
      </div>
      {!visible.length && <p>کارتی با این مشخصات پیدا نشد.</p>}
      {visible.map((c) => (
        <Project key={c.id} user={user} card={c} />
      ))}
    </>
  );
}
export function DashboardLayout() {
  const [user, setUser] = useState<User | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  async function login() {
    setBusy(true);
    setError('');
    try {
      if (user) await signOut(auth);
      else await signInWithPopup(auth, googleAuthProvider);
    } catch {
      setError('تغییر حساب انجام نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div dir="rtl" className="host-home font-vazirmatn mx-auto max-w-4xl space-y-5">
      <header className="bg-forest text-paper rounded-2xl p-6 sm:p-9 flex flex-wrap items-center justify-between gap-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">دعوت‌نامه‌های من</h1>
          <p className="text-parchment">
            {user === undefined
              ? 'در حال بررسی حساب…'
              : user
                ? user.displayName || user.email || 'حساب میزبان'
                : 'برای دیدن کارت‌ها و پاسخ مهمان‌ها وارد شوید.'}
          </p>
        </div>
        <div className="host-actions">
          {user !== undefined && (
            <button disabled={busy} onClick={login}>
              {busy ? 'لطفاً صبر کنید…' : user ? 'خروج از حساب' : 'ورود با گوگل'}
            </button>
          )}
          <a href="/templates?new=1">
            <Plus />
            ساخت کارت
          </a>
        </div>
      </header>
      {error && <p role="alert">{error}</p>}
      {user && <Cards user={user} key={user.uid} />}
    </div>
  );
}
