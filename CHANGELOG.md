## 12.23 — Architecture governance
- قوانین اجباری اندازه و مسئولیت، مرزها، cycle و duplication.
- کنترل مستقل از وابستگی‌های نصب‌شده + baseline، 9 تست، اتصال lint و release-check.
- 31 زیرمرحله اصلاح معماری و گزارش QA. کد برنامه، صدا، CLI و dependencies بدون تغییر.

# 10.o — تطابق خروجی (PARTIAL)
پیش‌نمایش واقعی داخل استودیو بدون بازسازی پیش‌نویس، نمایش مشترک اطلاعات مراسم و اصلاح تاریخ بدون ساعت نمونه، اعتبارسنجی/ذخیره تنظیمات و حفظ مسیرهای مهمان با query متفاوت.

# نمایش پاکت v1.1 (PARTIAL)
پیش‌نمایش بسته و آستر باز در گالری، جزئیات و استودیو؛ تصحیح تعداد قالب‌ها، رنگ پیش‌فرض ورودی رنگ و پشت لنگه‌های پاکت. طرح کارت در جزئیات باقی است.

# بسته پاکت v1 (PARTIAL)
افزودن پنج تنظیم آماده حرکت، در دولنگه، کارت تاشو، افکت های اختیاری، رنگ پاکت و آستر، ورود/خروج JSON و سه گونه قالب جدید. فناوری و فایل‌های صوتی قبلی حفظ شده‌اند. پذیرش و ثبت سه قالب در Docker معوق است.

# 10.n
10.n (CODE-DONE در نسخه آزمایشی): لینک قطعی پروژه، بازیابی مستقل از localStorage، عدم انتخاب پروژه دیگر در لینک نامعتبر، امکان شروع پیش‌نویس از قالب پایه، هشدار قبل از پیش‌نمایش یک تغییر ذخیره‌نشده.

# 10.m
10.m (CODE-DONE در نسخه آزمایشی): اصلاح ذخیره خودکار استودیو هنگام ویرایش هم‌زمان با درخواست، خطای قابل تلاش مجدد و هشدار خروج از پیش‌نویس.

# 10.l
10.l (CODE-DONE): میان‌بر بازگشت و تکرار پس از کار با اسلایدر، تیک و رنگ هم عمل می‌کند. کار بعدی: 10.m.

# 21.l تکه‌ی چهارم
21.l تکه‌ی چهارم (CODE-DONE): قالب‌ها بین template-catalog.ts، minimal-emerald-templates.ts و floral-birthday-templates.ts تقسیم شدند. کار جاری همچنان 10.l.

# 21.l تکه‌ی سوم
21.l تکه‌ی سوم (CODE-DONE): داده‌ی پنج قالب از template-schema.ts به template-catalog.ts رفت. کار جاری همچنان 10.l.

# 21.l تکه‌ی دوم
21.l تکه‌ی دوم (CODE-DONE): ADR و رودمپ از specs.ts به adr-records.ts و roadmap-phases.ts رفتند. کار جاری همچنان 10.l.

# 21.l تکه‌ی اول
21.l تکه‌ی اول (CODE-DONE): داده‌ی جدول‌ها و APIها از specs.ts به database-tables.ts و api-endpoints.ts رفت. کار جاری همچنان 10.l.

# قانون دسته‌بندی کد
افزودن قانون دسته‌بندی کد و ردیف‌های 21.k و 21.l. کدی تغییر نکرد.

# قانون آزمون معوق
افزودن قانون آزمون معوق (CODE-DONE). 10.b تا 10.k به CODE-DONE رفتند؛ 10.a به دلیل ایراد دکمه‌ی «بستن» PARTIAL ماند. کار بعدی: 10.l.

# 10.k
اصلاح میان‌بر بازگشت در چیدمان فارسی (PARTIAL).

# 10.j
افزودن قفل و باز کردن قفل در پنل ویژگی (PARTIAL).

# 10.i
اصلاح ترتیب لایه‌ها (PARTIAL).

# 10.h
افزودن تراز لایه روی کارت (PARTIAL).

# 10.g
افزودن محدوده‌ی امن به استودیو (PARTIAL).

# 10.f
اصلاح جابه‌جایی لایه در استودیو (PARTIAL).

# 10.e
اصلاح انتخاب رنگ در استودیو (PARTIAL).

# 10.d
اصلاح کنترل اندازه‌ی قلم در استودیو (PARTIAL).

# 10.c
حذف دو فونت بدون فایل از استودیو (PARTIAL).

# 10.b
اصلاح «بازگشت» در ویرایش متن (PARTIAL).

# 10.a
اصلاح نمایش و انتخاب لایه‌ها در استودیو (PARTIAL).

# 9.g
بررسی حفظ پیمایش؛ کد تغییر نکرد.

# 9.f
بررسی مقایسه؛ کد تغییر نکرد.

# 9.e
اصلاح خواندن داده‌ی ذخیره‌شده (PARTIAL).

# 9.d
اصلاح پنجره‌ی پیش‌نمایش قالب (PARTIAL).

# 9.c
اصلاح جستجوی قالب‌ها (PARTIAL).

# 9.b
بررسی فیلتر گالری؛ کد تغییر نکرد.

# 9.a
بررسی تصویر اولیه‌ی گالری؛ کد تغییر نکرد.

# 8.h
ناوبری موبایل از اسکرول افقی به شبکه تغییر کرد (PARTIAL).

# 8.g
سه پرسش پرتکرار به صفحه‌ی خانه افزوده شد (PARTIAL).

# 8.f
بررسی قیمت؛ کد تغییر نکرد.

# 8.e
متن مرحله‌ی ارسال دعوت‌نامه اصلاح شد (PARTIAL).

# 8.d
بررسی پیشنهاد قالب؛ کد تغییر نکرد.

# 8.c
بررسی دکمه‌ی ساخت؛ کد تغییر نکرد.

# 8.b
بررسی نمونه‌ی زنده؛ کد تغییر نکرد.

# 8.a
بررسی عنوان خانه؛ کد تغییر نکرد.

# 7.f
بررسی ثبت شد؛ کد تغییر نکرد.

# 7.e
بررسی قالب گلدار؛ کد تغییر نکرد.

# 7.d
بررسی کارت تیره و ثبت پیشنهاد برای کمان‌ها؛ کد تغییر نکرد.

# 7.c
بررسی قالب طلایی؛ کد تغییر نکرد.

# 7.b
بررسی قالب ایرانی و ثبت پیشنهاد برای بیت طاق؛ کد تغییر نکرد.

# 7.a
خط پایین کارت عاج کوتاه شد تا از متن آدرس رد نشود (PARTIAL).

# 6.l
- روش اندازه‌گیری فریم ثبت شد؛ بدون تغییر کد.

# 6.k
- بررسی مکث و تکرار؛ بدون تغییر کد.

# 6.j
- Enter یا Space دوم روی مهر دیگر به کارت نهایی نمی‌پرد.

# 6.i
- سایه‌ی پاکت و کارت هنگام کج کردن، عمودی هم حرکت می‌کند.

# 6.h
پرش چرخش کارت پس از توقف رفع شد (PARTIAL). کار بعدی: 6.i.

# 6.g
کارت در برگشت مرحله دیگر نمی‌پرد (PARTIAL). کار بعدی: 6.h.

# 6.f
کاغذ پوستی کامل محو می‌شود (PARTIAL). کار بعدی: 6.g.

# 6.e
آستر در هنگام بسته شدن تا پایان چرخش می‌ماند (PARTIAL). کار بعدی: 6.f.

# 6.d
مهر اول جدا و سپس محو می‌شود (PARTIAL). کار بعدی: 6.e.

# 6.c
لمس مهر از روی کد پذیرفتنی است (PARTIAL). کار بعدی: 6.d.

# 6.b
بزرگ‌نمایی کارت محاسبه شد؛ برخورد با نوار پخش باید دیده شود (PARTIAL). کار بعدی: 6.c.

# 6.a
زمان‌بندی صحنه‌ها از روی کد بررسی شد (PARTIAL). کار بعدی: آزمون واقعی و 6.b.

# 5.j
نور پاکت هم‌خوان است (PARTIAL). 5.h منتظر تصمیم مالک. کار بعدی: آزمون واقعی، سپس فاز 6.

# 5.i
روبان ابریشمی هنگام باز شدن هم‌خوان شد و کامل محو می‌شود (PARTIAL). 5.h منتظر تصمیم مالک. کار بعدی: 5.j.

# 5.g
بازتاب موم بررسی شد؛ ایرادی دیده نشد (PARTIAL). کار بعدی: 5.h.

# 5.f
فرم مهر پذیرفتنی است (PARTIAL). حروف مهر نمایش داده نمی‌شود؛ نیازمند تصمیم مالک. کار بعدی: 5.g.

# 5.e
دهانه‌ی جیب روی کارت سایه می‌اندازد (PARTIAL). کار بعدی: 5.f.

# 5.d
خط کم‌رنگ دور کارت داخل پاکت حذف شد (PARTIAL). کار بعدی: 5.e.

# 5.c
خط تای پاکت بررسی شد؛ ایرادی دیده نشد (PARTIAL). کار بعدی: 5.d.

# 5.b
شمسه‌ی آستر پاکت زمردی دیده می‌شود (PARTIAL). کار بعدی: 5.c.

# 5.a
هندسه‌ی پاکت بسته بررسی شد؛ ایرادی دیده نشد (PARTIAL). کار بعدی: 5.b.

# اصلاح 4.c
لبه‌ی کارت داخل پاکت و کارت نهایی یکسان شد (PARTIAL؛ فقط صفحه‌ی آزمایشی). 21.b همچنان منتظر اجازه‌ی تغییر سرور است.

## اصلاح 21.c — 2026-12-22
- کارت در انیمیشن ورود، در صفحه‌ی باریک از اندازه‌ی درست شروع می‌شود.

## اصلاح 21.b — 2026-12-22
فرم مشخصات مراسم در استودیو و توقف انتشار تا تکمیل آن. سرور و صدا تغییر نکرده‌اند.

## 21.j — 2026-12-22
فقط برنامه‌ی مهاجرت؛ برنامه و صدا تغییر نکرده‌اند.

## 21.i — 2026-12-22
تست مرز import مرورگر و سرور اضافه و در test و test:offline ثبت شد. برنامه و صدا تغییر نکرده‌اند.

## 21.h — 2026-12-22
فقط ADR-010؛ برنامه و صدا تغییر نکرده‌اند.

## 21.g — 2026-12-22
فقط سند بررسی رسانه و ذخیره‌سازی؛ برنامه و صدا تغییر نکرده‌اند.

## 21.f — 2026-12-22
فقط سند بررسی مالکیت داده و تراکنش؛ برنامه و صدا تغییر نکرده‌اند.

## 21.e — 2026-12-22
فقط سند تطبیق server.ts و app.ts؛ برنامه و صدا تغییر نکرده‌اند.

## 21.d — 2026-12-22
فقط سند بررسی snapshot؛ برنامه و صدا تغییر نکرده‌اند.

## 21.c — 2026-12-22
فقط سند بررسی مرز حرکت و نمایش؛ برنامه و صدا تغییر نکرده‌اند.

## 21.b — 2026-12-22
فقط سند بررسی مرز استودیو و رندر؛ برنامه و صدا تغییر نکرده‌اند.

## 4.a.5 — 2026-12-22
فقط سند ممیزی MODERN_BOLD؛ برنامه و صدا تغییر نکرده‌اند.

## 4.a.4 — 2026-12-22
فقط سند ممیزی FLORAL_BOTANICAL؛ برنامه و صدا تغییر نکرده‌اند.

# تحویل V2 · Step65 CLI08
فقط اسناد و نقشه معماری به‌روز شدند. کار اول [4.a.1](CURRENT_TASK.md) باز است. [برنامه](docs/ROADMAP.md). برنامه و صدا تغییر نکرده‌اند. تست اجرایی و تطبیق با سرور انجام نشده.

## سوابق

# تاریخچه تغییرات پروژه (CHANGELOG.md)

تمامی تغییرات قابل‌توجه این پروژه به تفکیک مراحل و نسخه‌ها در این فایل ثبت می‌شوند.

---

## [Unreleased] — ۲۰۲۶-۱۲-۲۱ (فاز ۰ جهانی‌سازی، قدم‌های ۱۱ تا ۱۵)

### افزوده شده (Added)
- فونت‌های self-host (`src/fonts.css`، `src/assets/fonts`) با preload زیرمجموعه فارسی در `index.html`.
- design tokens رنگ در `src/index.css` و تست `src/design-tokens.test.ts`.
- `src/features/admin/admin-types.ts`، ۱۱ پنل در `src/features/admin/panels/` و تست رندر `panels.test.ts`.
- migration پایه Drizzle (`drizzle/0000_*.sql`) و اسکریپت‌های `db:generate`، `db:push`، `db:migrate`.
- سرویس PostgreSQL ۱۶ و مرحله `db:migrate` در CI.

### تغییر کرد (Changed)
- `InviteAdminDashboard.tsx` از ۱۲۳۳ به حدود ۲۵۰ خط کاهش یافت. فرم‌های هر ماژول اکنون با تعویض ماژول خالی می‌شوند.
- لایه Drizzle از `src/db` به `src/server/db` منتقل شد (`index.ts` به `client.ts` و `users.ts` به `drizzle-users.ts` تغییر نام یافت).
- ESLint و Prettier در CI مسدودکننده شدند.

### حذف شد (Removed)
- لینک‌های Google Fonts و `preconnect` مربوط به آن از `index.html`.

---

## [v0.4.0] — ۲۰۲۶-۱۱-۰۷ (Core RTL Layouts: DashboardLayout & PublicInvitationLayout)

### افزوده شده (Added)
- **پوسته اصلی پنل کاربری و مدیریت (`src/layouts/DashboardLayout.tsx`):**
  - پیاده‌سازی چیدمان راست‌به‌چپ (`dir="rtl"`) با فونت `Vazirmatn` و اعداد هم‌عرض (`tabular-nums`).
  - سایدبار دسکتاپ در سمت راست و دراور کشویی ریسپانسیو موبایل با رعایت حداقل ابعاد لمسی `44px`.
  - ناوبری هوشمند مبتنی بر نقش (`USER` در برابر `ADMIN`) شامل بخش‌های میز کار میزبان، دعوت‌نامه‌های من، ساخت دعوت‌نامه جدید (`۵۰٬۰۰۰ تومان`)، گالری قالب‌ها، مهمانان و RSVP، و بخش مدیریت سامانه.
  - پیاده‌سازی سوییچر زنده ۴ وضعیت استاندارد رابط کاربری (`Populated`, `Loading Skeleton`, `Empty State`, `Error State`).
- **پوسته صفحه عمومی دعوت‌نامه دیجیتال (`src/layouts/PublicInvitationLayout.tsx`):**
  - طراحی Mobile-First و تشریفاتی برای آدرس‌های مسیرمحور (`/i/:slug` مانند `https://example.ir/i/dayan123`).
  - پیاده‌سازی پاکت دعوت‌نامه تعاملی با مهر موم طلایی («گشودن کارت دعوت») و کنترل شناور پخش موسیقی.
  - پشتیبانی از ۴ تم تشریفاتی (`طلایی سلطنتی`, `زمرد ایرانی`, `رز مخملی`, `عاجی رسمی`) و سوییچ نمای موبایل/تمام‌صفحه.
  - بخش‌های تاریخ شمسی، شمارش معکوس زنده هم‌عرض، مسیریابی با نشان/بلد/گوگل‌مپ و فرم تعاملی ثبت حضور مهمانان (RSVP).
- **ابزارهای تایپوگرافی فارسی و تست‌های واحد (`src/layouts/rtl-utils.ts` & `src/layouts/layouts.test.ts`):**
  - افزودن ۵ تست خودکار جدید (مجموعاً ۲۰ تست موفق در کل پروژه).

---

## [v0.3.0] — ۲۰۲۶-۱۱-۰۷ (Phase 2 — Database Foundation: Auth & Users Entities, Migrations & Repositories)

### افزوده شده (Added)
- ایجاد دایرکتوری‌های `src/server/db/entities`، `src/server/db/migrations`، `src/server/db/repositories` و `src/server/db/seed`.
- مایگریشن `001_auth_and_users.sql`، `MigrationRunner`، موجودیت‌های احراز هویت و ریپازیتوری‌های `RolesRepository`، `PermissionsRepository`، `UsersRepository` و `UserSessionsRepository`.

---

## [v0.2.0] — ۲۰۲۶-۱۱-۰۶ (Phase 1 — Project Foundation)

### افزوده شده (Added)
- راه‌اندازی سرور یکپارچه Express 4 + Vite Middleware، مدیریت خطای متمرکز، لاگر ساختاریافته، ESLint/Prettier و فایل‌های Docker.

---

## [v0.1.0] — ۲۰۲۶-۱۱-۰۶ (Phase 0 — Discovery & Planning)

### افزوده شده (Added)
- مستندات معماری، طراحی ۲۱ جدول دیتابیس، قراردادهای API و مشخصات دامنه.

## STEP 16 (partial)
- Added real PostgreSQL migration command and isolated demo SQL fixture. See STEP16.md for remaining blockers.

## STEP 17 — UI/UX polish
See STEP17.md for implementation and verification limits.

## STEP38 (partial)
- Cinematic autoplay visibility and manual navigation fixes; persistent reveal states. Syntax checked only.

## STEP39 (partial)
- Recover pending payments through gateway verification; do not trust callback Status.

## STEP40 (partial)
- Added gateway regression tests and offline QA evidence; full build blocked by registry access.

## STEP41 (partial)
Production deployment preparation, backup scripts and Firebase Docker config fix. See STEP41.md.

## STEP42 — Stabilization (partial)
See STEP42.md and docs/qa/step42-tests.log.

## STEP43
- Image crop controls, batch layer movement, selection history repair. See STEP43.md.

## STEP44
- Responsive toolbar/sheet geometry and touch accessibility fixes; offline tests passed. Browser acceptance pending.

## STEP45 (partial)
Shared filesystem quota lock, media response hardening and cross-process regression test. See STEP45.md.

## STEP46 (partial)
- Procedural audio offset and tactile envelope refinements; wax contact shadow polish. See STEP46.md.

## STEP47
- Added backup verification and isolated database restore drill; live execution pending.

## STEP48
Release candidate checks and deployment typecheck gate; production approval remains blocked.

## STEP 59
- Ubuntu 24.04 CLI 0.6.0, interactive management, guarded deployment and verified DB readiness.
- Firebase credential setup, explicit admin revocation, Nginx/TLS setup.
- Release locking, archive validation, verified backups and safe retention.
- See STEP59.md and cli/README.md for tests and acceptance gaps.

## STEP 60
- Neutral product presentation; compatible CLI alias invite (0.7.0).
- Read-only VPS acceptance, actual local production smoke and static asset handling.
- Public catalog privacy: no customer event enumeration, hidden templates/media or arbitrary settings.
- See STEP60.md for tests and remaining VPS acceptance.

## STEP 61
- Server payment request/verify outside transaction locks; coupon reservation and recovery; studio discount breakdown.
- Per-user authenticated limiter; private media cache with ETag/ranges.
- Four bundled original synthesized music arrangements and WebAudio gain; idempotent catalog migration.
- Archived legacy status and step notes. See docs/steps/STEP61.md for test evidence and live acceptance gaps.

## STEP 62–65
- بازطراحی پاکت، کارت، آستر، مهر، توالی انیمیشن، مکث و نور تعاملی؛ جزئیات و حدود شواهد در WORK_LOG.md.
## STEP65-docs
- تکمیل AGENTS، وضعیت، رودمپ، قواعد بصری، راهنمای استقرار و گزارش مراحل. بدون تغییر کد یا صدا.

## STEP65-CLI08
CLI 0.8.0 only; eight menus, live local status, ZIP selection and failure recovery. Eight local tests passed; VPS pending.


## 4.a.1 (PARTIAL)
سند ممیزی docs/qa/4.a.1.md اضافه شد. کد و صدا تغییر نکرد.

## 4.a.2 (PARTIAL)
سند ممیزی docs/qa/4.a.2.md اضافه شد. کد و صدا تغییر نکرد.

## 4.a.3
فقط سند: ممیزی PERSIAN_ARCH. کد تغییر نکرد.

## 10.p — Envelope personalization
- Editable wax stamp shape, color, monogram and three stock finishes; shared studio/guest renderer and portable JSON support.

## 10.p.1 — Restore photo wax
- Original photographic seal and existing style-specific finishes restored as default. Optional tint and text overlay retain the photo; custom shape remains separate.

## 10.q — Envelope decorations
- Added optional lining patterns, colored border/stitch and satin ribbon width/color/release scene. Legacy defaults and assets preserved.

## 10.r — Envelope artwork
- PNG/JPEG upload and bounded crop controls for exterior and lining; ownership validation and portable export exclusion. Includes 10.p.1 and 10.q.

## 10.s — Envelope lookbook
- Coordinated presets, non-destructive preview/apply/restore, and optional original motif library for body and lining.

## 10.t — Envelope visual realism
- Real artwork in open envelope preview, distinct style lighting, refined seams and contact shadows, current locale and edited elements. Original assets untouched.


10.u - Added scoped paper cut-edge and fold shadows in Shamse gallery/studio/guest, plus intact wax lift. Existing photos and customization preserved.
