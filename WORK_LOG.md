# تحویل V2 · Step65 CLI08
فقط اسناد و نقشه معماری به‌روز شدند. کار اول [4.a.1](CURRENT_TASK.md) باز است. [برنامه](docs/ROADMAP.md). برنامه و صدا تغییر نکرده‌اند. تست اجرایی و تطبیق با سرور انجام نشده.

## سوابق

# دفتر کار و تحویل پروژه — تا STEP65
تاریخ تدوین: 2026-12-22. این گزارش بازسازی تاریخچه از مستندات داخل بسته، سورس فعلی و گزارش‌های گفتگو است؛ گزارش تست جدید محسوب نمی‌شود.

| مرحله | تغییرات ثبت‌شده | وضعیت شواهد |
|---|---|---|
| 16–56 | زیرساخت، احراز هویت، RSVP، استودیو، قالب، صدا، پرداخت، امنیت، QA | گزارش‌های موجود در docs/steps؛ برخی partial هستند |
| 57–58 | اصلاحات و پنل مدیریت | تاریخچه کامل این دو مرحله در بسته موجود نیست؛ از حدس پرهیز شود |
| 59 | CLI، قفل عملیات، بکاپ، readiness، TLS/Firebase | docs/steps/STEP59.md |
| 60 | نام توصیفی، invite alias، پذیرش استقرار، حریم خصوصی کاتالوگ | docs/steps/STEP60.md |
| 61 | پرداخت و کوپن، کش مدیا، GainNode و چهار MP3 اختصاصی | docs/steps/STEP61.md |
| 62 | پنج پاکت، امیری، کارت شخصی‌سازی‌شده، گالری، اصلاح Docker | گزارش گفتگو؛ تست Chromium موبایل و build گزارش شده |
| 63 | بافت و مهر، آستر، توالی باز شدن، خروج کارت | گزارش گفتگو؛ تست پنج قالب گزارش شده |
| 64 | هماهنگی خروج پاکت، کنترل ثابت، مکث و ادامه | گزارش گفتگو؛ پنج اندازه 320–1280 و build گزارش شده |
| 65 | تعامل زاویه/نور، سایه، جزئیات لبه و مهر | گزارش گفتگو؛ تست پنج قالب و TypeScript گزارش شده |
| 65-docs | تکمیل قوانین، گزارش، رودمپ و راهنمای نصب | فقط مستندات؛ صحت ZIP و برابری بایت فایل‌های اجرایی بررسی می‌شود |

## استقرار واقعی ثبت‌شده
نسخه 61 با اصلاح Bun Alpine و مخزن آروان روی Ubuntu 24.04 نصب شد. خروجی ترمینال مالک: build موفق، typecheck موفق، migrate exit 0، PostgreSQL و app Healthy. خطاهای قبلی: Docker Hub 403، APK timeout، glibc/musl، کمبود دیسک. نسخه 65 روی VPS تأیید نشده است. HTTPS، Firebase و پرداخت واقعی همچنان نیازمند پذیرش‌اند.

## فایل‌های بصری فعلی
- src/modules/cinematic-engine/CinematicExperienceEngine.tsx، usePaperLight.ts، seal-runtime.ts
- src/modules/template-engine/GuestCard.tsx، TemplateSchemaRenderer.tsx، stationery.ts، template-schema.ts
- src/features/public-invitation/GuestExperienceView.tsx
- src/assets/stationery/ (SVG و WebP)

## قالب ثبت هر مرحله آینده
شماره/تاریخ؛ هدف؛ فایل‌های تغییرکرده؛ تصمیم و دلیل؛ تست و خروجی واقعی؛ ریسک/مانع؛ کار بعدی؛ نام ZIP و SHA256. گزارش شکست را حذف نکن.

## STEP65-CLI08 — owner-authorized CLI-only maintenance
Replaced flat menu with eight groups, live local status, explicit ZIP selection, confirmation and error recovery. Both executable names remain identical. Existing direct commands and update default retained. Explicit external ZIPs remain in place. Application and audio unchanged. Bash syntax, five existing mocked tests and three new menu tests passed locally; no real VPS/Docker deployment tested. See cli/reports/STEP-6.md.


## 4.a.1 — ممیزی DOUBLE_GOLD (2026-12-22) — PARTIAL
فایل: docs/qa/4.a.1.md (فقط سند؛ کد دست نخورد). روش: خواندن stationery.ts، TemplateSchemaRenderer، template-schema، usePaperLight و CSS مرتبط. شاهد: مسیر واقعی نماد ثبت شد. دو فرضیه (فریم foil ثابت، دو گرادیان پاکت) نیازمند رندر. تست اجرا نشد: هر چیز مرورگری، build و typecheck؛ مرورگر در محیط نبود. اقدام بعدی: اسکرین‌شات ۳۹۰px روی سیستم مرورگردار، سپس تکمیل همان فایل. نشانگر CURRENT_TASK جلو نرفت.

## 4.a.2 — ممیزی MINIMAL_HAIRLINE (2026-12-22) — PARTIAL
فایل: docs/qa/4.a.2.md (فقط سند). روش: خواندن stationery.ts، template-schema، ivory.svg و CSS. شاهد: کلاس .iv-stationery-frame در هیچ TSX نیست (قاعده‌های CSS فریم برای چهار قالب بی‌اثرند)؛ فریم با 100% 100% روی نسبت 520:720 حدود ۴.۵٪ کشیده می‌شود. تست اجرا نشد: هر چیز مرورگری، build و typecheck. اقدام بعدی: اسکرین‌شات ۳۹۰px یا ادامه به 4.a.3 به درخواست مالک. 4.a.1 هم PARTIAL ماند.

## 4.a.3 — ممیزی PERSIAN_ARCH (2026-12-22) — PARTIAL
فایل: docs/qa/4.a.3.md و دو تصویر (فقط سند). روش: رندر صفحه‌ی آزمایشی در Chromium با CSS، فونت، SVG و مختصات واقعی. شاهد: بیت روی خط طاق می‌افتد. تست اجرا نشد: برنامه‌ی واقعی، پاکت، build و typecheck (نصب وابستگی ناموفق، بدون شبکه). اقدام بعدی: با تأیید مالک اصلاح el_em_verse، وگرنه 4.a.4.

## 4.a.4 — ممیزی FLORAL_BOTANICAL (2026-12-22) — PARTIAL
فایل: docs/qa/4.a.4.md و یک تصویر (فقط سند). روش: رندر صفحه‌ی آزمایشی در Chromium. شاهد: چیدمان فارسی سالم؛ روز هفته‌ی تاریخ نمونه در هر پنج قالب غلط است. تست اجرا نشد: برنامه‌ی واقعی، پاکت، build و typecheck. اقدام بعدی: با تأیید مالک اصلاح تاریخ‌ها یا بیت طاق، وگرنه 4.a.5.

## 4.a.5 — ممیزی MODERN_BOLD (2026-12-22) — PARTIAL
فایل: docs/qa/4.a.5.md و دو تصویر (فقط سند). روش: رندر صفحه‌ی آزمایشی در Chromium. شاهد: کمان‌ها روی تیتر و نشانی می‌افتند. تست اجرا نشد: برنامه‌ی واقعی، پاکت، build و typecheck. اقدام بعدی: با تأیید مالک اصلاح‌های طاق، تاریخ و کمان؛ وگرنه 21.b.

## 21.b — مرز استودیو و رندر (2026-12-22) — DONE
فایل: docs/qa/21.b.md (فقط سند). روش: ردگیری el_royal_venue.textFa در کد و جستجوی ستون‌های مراسم. شاهد: elements سازگار است؛ مشخصات مراسم ارسال نمی‌شود و سرور مقدار نمونه می‌گذارد. تست اجرا نشد: build، typecheck، مرورگر، دیتابیس. اقدام بعدی: تأیید مالک برای اصلاح، وگرنه 21.c.

## 21.c — مرز حرکت و نمایش (2026-12-22) — DONE
فایل: docs/qa/21.c.md (فقط سند). روش: خواندن موتور حرکت و رندرر. شاهد: اندازه‌ی کارت پیش از تطبیق عرض خوانده می‌شود (استنتاج از ترتیب layout effect). تست اجرا نشد: مرورگر، build، typecheck. اقدام بعدی: تأیید مالک برای 21.b/21.c، وگرنه 21.d.

## 21.d — قرارداد snapshot (2026-12-22) — DONE
فایل: docs/qa/21.d.md (فقط سند). روش: جستجوی نوشتن و خواندن schemaSnapshotJson. شاهد: نوشته می‌شود، خوانده نمی‌شود. تست اجرا نشد: دیتابیس، مرورگر، build، typecheck. اقدام بعدی: تأیید مالک برای اصلاح‌ها، وگرنه 21.e.

## 21.e — تطبیق server.ts و app.ts (2026-12-22) — DONE
فایل: docs/qa/21.e.md (فقط سند). روش: مقایسه‌ی دو فایل و routerها. شاهد: تنظیم تکراری، فعلاً هم‌خوان. تست اجرا نشد: تست‌ها، سرور، build، typecheck. اقدام بعدی: تأیید مالک برای اصلاح‌ها، وگرنه 21.f.

## 21.f — مالکیت داده و تراکنش (2026-12-22) — DONE
فایل: docs/qa/21.f.md (فقط سند). روش: خواندن مسیرهای نوشتن invite و payments. شاهد: درج قالب و نسخه بدون تراکنش. تست اجرا نشد: دیتابیس، هم‌زمانی، build، typecheck. اقدام بعدی: تأیید مالک برای اصلاح‌ها، وگرنه 21.g.

## 21.g — مرز رسانه و ذخیره‌سازی (2026-12-22) — DONE
فایل: docs/qa/21.g.md (فقط سند). روش: خواندن media.routes.ts و media-owner.ts. شاهد: قفل مانده پاک نمی‌شود. تست اجرا نشد: قطع پردازه، آپلود، build، typecheck. اقدام بعدی: 21.h.

## 21.h — ADR برای snapshot (2026-12-22) — DONE
فایل: docs/ADR.md (فقط سند). روش: تطبیق ADR-003 با یافته‌ی 21.d. شاهد: تصمیم مصوب پیاده نشده است. تست لازم نبود؛ کدی تغییر نکرد. اقدام بعدی: تصمیم مالک درباره‌ی ADR-010، سپس 21.i.

## 21.i — تست وابستگی ممنوع (2026-12-22) — DONE
فایل: src/architecture/import-boundary.test.ts، package.json. دستور: node --experimental-strip-types --test src/architecture/import-boundary.test.ts (Node 22.24). شاهد: pass؛ با فایل آزمایشی ناقض fail شد و فایل حذف شد. تست اجرا نشد: کل مجموعه‌ی تست، build، typecheck. اقدام بعدی: 21.j.

## 21.j — برنامه‌ی مهاجرت (2026-12-22) — DONE
فایل: docs/qa/21.j.md (فقط سند). روش: خواندن migrate.ts، پوشه‌ی drizzle و مسیر انتشار. تست اجرا نشد: همه‌ی مراحل مهاجرت. اقدام بعدی: تأیید مالک برای 21.b.

## اصلاح 21.b (2026-12-22) — PARTIAL
فایل: InvitationStudioEditor.tsx. روش: فرم چهارفیلدی و ارسال در save-project. شاهد: بررسی نحو بدون خطا. تست اجرا نشد: typecheck کامل، build، مرورگر، دیتابیس. اقدام بعدی: آزمون واقعی؛ تصمیم درباره‌ی ساعت مراسم.

## اصلاح 21.c (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx. روش: اندازه‌گیری کارت یک فریم دیرتر. شاهد: docs/qa/21.c.md (مقیاس شروع در عرض 360 از 0.644 به 0.967). تست اجرا نشد: برنامه‌ی کامل، typecheck کامل، build، گوشی. اقدام بعدی: آزمون واقعی؛ تصمیم درباره‌ی 21.b.

## 4.c — ضخامت لبه (2026-12-22) — PARTIAL
فایل: src/index.css. روش: رندر قبل/بعد در صفحه‌ی آزمایشی Chromium. شاهد: docs/qa/4.c.md. تست اجرا نشد: برنامه‌ی واقعی، build، typecheck، گوشی. اقدام بعدی: آزمون واقعی؛ تصمیم درباره‌ی 21.b.

## 5.a — هندسه‌ی پاکت (2026-12-22) — PARTIAL
فایل: docs/qa/5.a.md (کد تغییر نکرد). روش: رندر و اندازه‌گیری. شاهد: شکاف و انحراف دیده نشد. تست اجرا نشد: برنامه‌ی واقعی، در دولنگه، حرکت، گوشی. اقدام بعدی: 5.b.

## 5.b — آستر پاکت (2026-12-22) — PARTIAL
فایل: src/index.css. روش: رندر قبل/بعد. شاهد: docs/qa/5.b.md. تست اجرا نشد: برنامه‌ی واقعی، build، typecheck، گوشی. اقدام بعدی: 5.c.

## 5.c — خط تا (2026-12-22) — PARTIAL
فایل: docs/qa/5.c.md (کد تغییر نکرد). روش: تطبیق مختصات CSS. شاهد: خط تا منطبق است. تست اجرا نشد: برنامه‌ی واقعی، گوشی. اقدام بعدی: 5.d.

## 5.d — اتصال لایه‌ها (2026-12-22) — PARTIAL
فایل: src/index.css. روش: رندر قبل/بعد. شاهد: docs/qa/5.d.md. تست اجرا نشد: برنامه‌ی واقعی، build، typecheck، گوشی. اقدام بعدی: 5.e.

## 5.e — سایه‌ی داخلی (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx، src/index.css. روش: رندر قبل/بعد و بررسی نحو. شاهد: docs/qa/5.e.md. تست اجرا نشد: typecheck کامل، build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 5.f.

## 5.f — فرم مهر (2026-12-22) — PARTIAL
فایل: docs/qa/5.f.md (کد تغییر نکرد). روش: تصویر و کد. شاهد: لبه‌ی نامنظم و برجستگی موجود است. تست اجرا نشد: برنامه‌ی واقعی، گوشی. اقدام بعدی: 5.g؛ تصمیم درباره‌ی حروف مهر.

## 5.g — بازتاب موم (2026-12-22) — PARTIAL
فایل: docs/qa/5.g.md (کد تغییر نکرد). روش: رندر با دو جهت نور. شاهد: بازتاب عوض می‌شود. تست اجرا نشد: لمس واقعی، گوشی. اقدام بعدی: 5.h.

## 5.i — روبان (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx، src/index.css. روش: مقایسه‌ی CSS محاسبه‌شده. شاهد: docs/qa/5.i.md. تست اجرا نشد: GSAP، build، typecheck، گوشی. اقدام بعدی: 5.j؛ 5.h منتظر تصمیم.

## 5.j — نور یکپارچه (2026-12-22) — PARTIAL
فایل: docs/qa/5.j.md (کد تغییر نکرد). روش: CSS و تصویر. تست اجرا نشد: برنامه‌ی واقعی، گوشی. اقدام بعدی: اجرای واقعی برنامه پیش از فاز 6.

## 6.a — خط زمانی (2026-12-22) — PARTIAL
فایل: docs/qa/6.a.md (کد تغییر نکرد). روش: محاسبه از کد. تست اجرا نشد: برنامه‌ی واقعی، گوشی. اقدام بعدی: آزمون واقعی، 6.b.

## 6.b — دوربین (2026-12-22) — PARTIAL
فایل: docs/qa/6.b.md (کد تغییر نکرد). روش: محاسبه. تست اجرا نشد: رندر، گوشی. اقدام بعدی: آزمون واقعی، 6.c.

## 6.c — لمس مهر (2026-12-22) — PARTIAL
فایل: docs/qa/6.c.md (کد تغییر نکرد). روش: خواندن کد. تست اجرا نشد: لمس واقعی، گوشی. اقدام بعدی: 6.d.

## 6.d — جدایی مهر (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx. روش: محاسبه‌ی زمان‌بندی از کد. شاهد: docs/qa/6.d.md. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 6.e.

## 6.e — چرخش در (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx، src/index.css. روش: خواندن کد. شاهد: docs/qa/6.e.md. تست اجرا نشد: build، رندر، گوشی. اقدام بعدی: 6.f.

## 6.f — لایه‌های جانبی (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx. روش: خواندن کد. شاهد: docs/qa/6.f.md. تست اجرا نشد: build، رندر، گوشی. اقدام بعدی: 6.g.

## 6.g — خروج کارت (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx. روش: خواندن کد. شاهد: docs/qa/6.g.md. تست اجرا نشد: build، رندر، گوشی. اقدام بعدی: 6.h.

## 6.h — توقف نرم (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx. روش: خواندن کد. شاهد: docs/qa/6.h.md. تست اجرا نشد: build، رندر، گوشی. اقدام بعدی: 6.i.

## 6.i — سایه متحرک (2026-12-22) — PARTIAL
فایل: usePaperLight.ts، src/index.css. روش: رندر قبل/بعد. شاهد: docs/qa/6.i.md. تست اجرا نشد: typecheck کامل، build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 6.j.

## 6.j — لمس و لغو (2026-12-22) — PARTIAL
فایل: CinematicExperienceEngine.tsx. روش: خواندن کد و بررسی نحو. شاهد: docs/qa/6.j.md. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 6.k.

## 6.k — تکرار و مکث (2026-12-22) — PARTIAL
فایل: docs/qa/6.k.md (کد تغییر نکرد). روش: خواندن کد. تست اجرا نشد: برنامه‌ی واقعی، گوشی. اقدام بعدی: 6.l.

## 6.l — اندازه‌گیری فریم (2026-12-22) — BLOCKED
فایل: docs/qa/6.l.md. مانع: وابستگی‌ها نصب نیستند. تست اجرا نشد: همه. اقدام بعدی: ضبط روی گوشی واقعی.

## 7.a — قالب سفید (2026-12-22) — PARTIAL
فایل: src/assets/stationery/ivory.svg. روش: رندر قبل/بعد. شاهد: docs/qa/7.a.md. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 7.b.

## 7.b — قالب ایرانی (2026-12-22) — BLOCKED
فایل: docs/qa/7.b.md (کد تغییر نکرد). روش: رندر فعلی/پیشنهاد. مانع: تأیید مالک برای بیت طاق. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: تصمیم مالک، سپس 7.c.

## 7.c — قالب طلایی (2026-12-22) — PARTIAL
فایل: docs/qa/7.c.md (کد تغییر نکرد). روش: رندر کارت. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 7.d.

## 7.d — مشکی (2026-12-22) — BLOCKED
فایل: docs/qa/7.d.md (کد تغییر نکرد). روش: رندر فعلی/پیشنهاد. مانع: تأیید مالک برای کمان‌ها. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: تصمیم مالک، سپس 7.e.

## 7.e — گل طبیعی (2026-12-22) — PARTIAL
فایل: docs/qa/7.e.md (کد تغییر نکرد). روش: رندر کارت. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: تصمیم مالک درباره‌ی 7.f.

## 7.f — دست‌ساز (2026-12-22) — BLOCKED
فایل: docs/qa/7.f.md (کد تغییر نکرد). روش: جست‌وجو در کد. مانع: نمونه‌ای وجود ندارد. تست اجرا نشد: همه. اقدام بعدی: تصمیم مالک؛ سپس 8.a.

## 8.a — عنوان (2026-12-22) — PARTIAL
فایل: docs/qa/8.a.md (کد تغییر نکرد). روش: خواندن کد. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 8.b.

## 8.b — نمونه زنده (2026-12-22) — PARTIAL
فایل: docs/qa/8.b.md (کد تغییر نکرد). روش: خواندن کد. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 8.c.

## 8.c — دعوت به ساخت (2026-12-22) — PARTIAL
فایل: docs/qa/8.c.md (کد تغییر نکرد). روش: خواندن کد. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 8.d.

## 8.d — پیشنهاد قالب (2026-12-22) — PARTIAL
فایل: docs/qa/8.d.md (کد تغییر نکرد). روش: خواندن کد. تست اجرا نشد: build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 8.e.

## 8.e — مراحل ساخت (2026-12-22) — PARTIAL
فایل: src/features/marketplace/LuxuryLandingAndMarketplace.tsx (یک جمله). روش: تطبیق با کد استودیو. شاهد: docs/qa/8.e.md. تست اجرا نشد: typecheck، build، برنامه‌ی واقعی، گوشی. اقدام بعدی: 8.f.

## 8.f — قیمت (2026-12-22) — PARTIAL
فایل: docs/qa/8.f.md (کد تغییر نکرد). روش: خواندن کد. تست اجرا نشد: برنامه‌ی واقعی، پایگاه داده، درگاه. اقدام بعدی: 8.g.

## 8.g — پرسش‌ها (2026-12-22) — PARTIAL
فایل: src/features/marketplace/LuxuryLandingAndMarketplace.tsx. روش: افزودن سه پرسش؛ typecheck، build، eslint، npm test (48/49). شاهد: docs/qa/8.g.md. تست اجرا نشد: برنامه‌ی واقعی، گوشی. اقدام بعدی: 8.h.

## 8.h — ناوبری موبایل (2026-12-22) — PARTIAL
فایل: src/App.tsx. روش: اندازه‌گیری 360 و 390 در Chromium؛ typecheck، build، eslint، npm test (48/49). شاهد: docs/qa/8.h.md. تست اجرا نشد: سرور کامل، گوشی. اقدام بعدی: 9.a.

## 9.a — تصویر اولیه (2026-12-22) — PARTIAL
فایل: docs/qa/9.a.md (کد تغییر نکرد). روش: Chromium با شبکه‌ی کند، عرض 360. تست اجرا نشد: سرور کامل، گوشی. اقدام بعدی: 9.b.

## 9.b — فیلتر (2026-12-22) — PARTIAL
فایل: docs/qa/9.b.md (کد تغییر نکرد). روش: Chromium، کلیک همه‌ی دسته‌ها و reload. تست اجرا نشد: سرور کامل، گوشی. اقدام بعدی: 9.c.

## 9.c — جستجو (2026-12-22) — PARTIAL
فایل: src/features/marketplace/LuxuryLandingAndMarketplace.tsx. روش: Chromium قبل/بعد؛ typecheck، build، eslint، npm test (48/49). شاهد: docs/qa/9.c.md. تست اجرا نشد: سرور کامل، گوشی. اقدام بعدی: 9.d.

## 9.d — پیش‌نمایش (2026-12-22) — PARTIAL
فایل: src/features/marketplace/LuxuryLandingAndMarketplace.tsx. روش: Chromium قبل/بعد؛ typecheck، build، eslint، npm test (48/49). شاهد: docs/qa/9.d.md. تست اجرا نشد: سرور کامل، گوشی. اقدام بعدی: 9.e.

## 9.e — علاقه‌مندی (2026-12-22) — PARTIAL
فایل: src/use-stored-state.ts. روش: Chromium قبل/بعد؛ typecheck، build، eslint، npm test (48/49). شاهد: docs/qa/9.e.md. تست اجرا نشد: سرور کامل، گوشی. اقدام بعدی: 9.f.

## 9.f — مقایسه (2026-12-22) — BLOCKED
فایل: docs/qa/9.f.md (کد تغییر نکرد). روش: جست‌وجو در کد. مانع: قابلیت وجود ندارد. تست اجرا نشد: همه. اقدام بعدی: تصمیم مالک؛ سپس 9.g.

## 9.g — حفظ پیمایش (2026-12-22) — PARTIAL
فایل: docs/qa/9.g.md (کد تغییر نکرد). روش: Chromium، بازگشت مرورگر. تست اجرا نشد: سرور کامل، گوشی، Safari. اقدام بعدی: 10.a.

## 10.a — انتخاب لایه (2026-12-22) — PARTIAL
فایل: src/features/builder/InvitationStudioEditor.tsx. روش: Chromium قبل/بعد در 360؛ build، eslint. شاهد: docs/qa/10.a.md. تست اجرا نشد: لمس روی کارت، سرور کامل، گوشی. اقدام بعدی: 10.b.

## 10.b — ویرایش متن (2026-12-22) — PARTIAL
فایل: src/features/builder/InvitationStudioEditor.tsx. روش: Chromium قبل/بعد؛ typecheck، build، eslint، npm test (48/49). شاهد: docs/qa/10.b.md. تست اجرا نشد: ذخیره، گوشی. اقدام بعدی: 10.c.

## 10.c — فونت (2026-12-22) — PARTIAL
فایل: src/features/builder/InvitationStudioEditor.tsx. روش: Chromium؛ typecheck، build، eslint، npm test (48/49). شاهد: docs/qa/10.c.md. تست اجرا نشد: ذخیره، صفحه‌ی مهمان، گوشی. اقدام بعدی: 10.d.

## 10.d — اندازه‌ی قلم (2026-12-23) — PARTIAL
فایل‌ها: FontSizeField.tsx، InvitationStudioEditor.tsx، docs/qa/10.d.md. روش: آزمون کامپوننت در Chromium و بررسی نحو. تست اجرا نشد: برنامه‌ی کامل، typecheck، build، eslint، گوشی. اقدام بعدی: 10.e.

## 10.e — رنگ (2026-12-23) — PARTIAL
فایل‌ها: ColorField.tsx، InvitationStudioEditor.tsx، docs/qa/10.e.md. روش: آزمون کامپوننت در Chromium و بررسی نحو. تست اجرا نشد: برنامه‌ی کامل، typecheck، build، eslint، گوشی. اقدام بعدی: 10.f.

## 10.f — جابجایی (2026-12-23) — PARTIAL
فایل‌ها: PositionField.tsx، InvitationStudioEditor.tsx، docs/qa/10.f.md. روش: آزمون کامپوننت در Chromium و بررسی نحو. تست اجرا نشد: canvas، برنامه‌ی کامل، typecheck، build، eslint، گوشی. اقدام بعدی: 10.g.

## 10.g — محدوده‌ی امن (2026-12-23) — PARTIAL
فایل‌ها: layer-tools.ts، layer-tools.test.ts، InvitationStudioEditor.tsx، docs/qa/10.g.md. روش: تست تابع و بررسی نحو. تست اجرا نشد: canvas، typecheck، build، eslint، گوشی. اقدام بعدی: 10.h.

## 10.h — تراز (2026-12-23) — PARTIAL
فایل‌ها: layer-tools.ts، layer-tools.test.ts، InvitationStudioEditor.tsx، docs/qa/10.h.md. روش: تست تابع و بررسی نحو. تست اجرا نشد: برنامه، typecheck، build، eslint، گوشی. اقدام بعدی: 10.i.

## 10.i — ترتیب (2026-12-23) — PARTIAL
فایل‌ها: layer-tools.ts، layer-tools.test.ts، InvitationStudioEditor.tsx، docs/qa/10.i.md. روش: تست تابع و بررسی نحو. تست اجرا نشد: برنامه، typecheck، build، eslint، گوشی. اقدام بعدی: 10.j.

## 10.j — قفل (2026-12-23) — PARTIAL
فایل‌ها: InvitationStudioEditor.tsx، docs/qa/10.j.md. روش: بررسی نحو. تست اجرا نشد: برنامه، typecheck، build، eslint، گوشی. اقدام بعدی: 10.k.

## 10.k — بازگردانی (2026-12-23) — PARTIAL
فایل‌ها: layer-tools.ts، layer-tools.test.ts، InvitationStudioEditor.tsx، docs/qa/10.k.md. روش: تست تابع و بررسی نحو. تست اجرا نشد: مرورگر، typecheck، build، eslint. اقدام بعدی: 10.l.

## قانون آزمون معوق (2026-12-23) — DONE
فایل‌ها: AGENTS.md، CONTRIBUTING.md، CURRENT_TASK.md، docs/PENDING-TESTS.md، وضعیت‌ها در docs/qa و docs/roadmap/10.md. فقط سند؛ کد تغییر نکرد. شاهد: npm run test:offline با 17 موفق (Node 22). اجرا نشد: typecheck، build، eslint، تست کامل. اقدام بعدی: 10.l.

## قانون دسته‌بندی کد (2026-12-23) — DONE
فایل‌ها: AGENTS.md، docs/roadmap/21.md، STATUS.md، CHANGELOG.md. روش: ویرایش سند. تست اجرا نشد (کدی تغییر نکرد). اقدام بعدی: 10.l؛ سپس در نوبت ممیزی 21.k.

## 21.l تکه‌ی اول — تقسیم specs.ts (2026-12-23) — CODE-DONE
فایل‌ها: src/architecture/{specs,database-tables,api-endpoints}.ts. شاهد: tsc strict همین سه فایل موفق؛ خروجی‌های specs با نسخه‌ی قبل برابر؛ تست‌های architecture ‏6 موفق؛ test:offline ‏17 موفق. اجرا نشد: typecheck کل پروژه، eslint، prettier، build. اقدام بعدی: ADR و رودمپ از specs.ts جدا شوند. درخواست مستقیم مالک؛ پیش از ممیزی 21.k.

## 21.l تکه‌ی دوم — تقسیم specs.ts (2026-12-23) — CODE-DONE
فایل‌ها: src/architecture/{specs,adr-records,roadmap-phases}.ts. شاهد: tsc strict پنج فایل موفق؛ خروجی‌ها با نسخه‌ی قبل از تقسیم برابر؛ تست‌های architecture و test:offline موفق. اجرا نشد: typecheck کل پروژه، eslint، prettier، build. اقدام بعدی: 21.k پیش از تقسیم فایل بعدی.

## 21.l تکه‌ی سوم — تقسیم template-schema.ts (2026-12-23) — CODE-DONE
فایل‌ها: src/modules/template-engine/{template-schema,template-catalog}.ts. شاهد: tsc strict و برابری خروجی‌ها با zod ‏3.25.76 (پروژه ^4.6.7 دارد)؛ test:offline ‏17 موفق. اجرا نشد: بررسی با zod 4، invite.test.ts، typecheck کل، eslint، prettier، build. اقدام بعدی: اجرای آزمون‌های معوق.

## 21.l تکه‌ی چهارم — تقسیم داده‌ی قالب‌ها (2026-12-23) — CODE-DONE
فایل‌ها: src/modules/template-engine/{template-catalog,minimal-emerald-templates,floral-birthday-templates}.ts. شاهد: tsc strict و برابری هر پنج قالب با zod ‏3.25.76؛ test:offline موفق. اجرا نشد: zod 4، invite.test.ts، typecheck کل، eslint، prettier، build. اقدام بعدی: اجرای آزمون‌های معوق.

## 10.l — تکرار تغییر (2026-12-23) — CODE-DONE
فایل‌ها: layer-tools.ts، InvitationStudioEditor.tsx، docs/qa/10.l.md. روش: آزمون انتخابگر در Chromium، بررسی نحو، test:offline. اجرا نشد: برنامه، typecheck، build، eslint. اقدام بعدی: 10.m.

## 10.m — ذخیره خودکار (2026-12-23) — CODE-DONE در نسخه آزمایشی
فایل‌ها: InvitationStudioEditor.tsx، draft-save-state.ts، layer-tools.test.ts، docs/qa/10.m.md. شاهد: npm run test:offline (19 موفق) و بررسی نحو TSX با esbuild. ذخیره در حال ارسال با ویرایش جدید قطع نمی‌شود؛ پس از موفقیت نسخه قدیمی، تغییر تازه دوباره وارد چرخه ذخیره می‌شود. در شکست، پیام خطا و ذخیره دستی فعال است. اجرا نشد: typecheck، build، eslint، npm test کامل، سناریوی مرورگر و دیتابیس واقعی. به دلیل دسترسی نوشتن محدود، فایل‌ها ابتدا در نسخه آزمایشی آماده شدند؛ انتقال به Desktop و پذیرش معوق است. اقدام بعدی: 10.n.

## 10.m — تأیید استقرار محلی (2026-12-23)
مالک اجرای verify-eyvan-autosave.ps1 را گزارش کرد؛ ده فایل تأیید، bind mount Desktop صحیح، 19 تست آفلاین داخل Docker موفق، tsc --noEmit موفق، restart برنامه موفق و readiness HTTP 200 با database ok. آزمون ذخیره با حساب واقعی، build، eslint و تست کامل معوق است.

## 10.n — بازیابی (2026-12-23) — CODE-DONE در نسخه آزمایشی
فایل‌ها: InvitationStudioEditor.tsx، draft-reference.ts، layer-tools.test.ts، docs/qa/10.n.md. شاهد: npm run test:offline (23 موفق) و بررسی نحو TSX با esbuild. شناسه صریح و قالب اعتبارسنجی می‌شوند؛ خطای storage نتیجه سرور را باطل نمی‌کند؛ آدرس پس از ذخیره/بازیابی به پروژه قطعی اشاره دارد؛ تعویض قالب مسیر جدا دارد؛ پروژه جدید داده قبلی را حذف نمی‌کند. اجرا نشد: typecheck، build، eslint، تست کامل و پذیرش زنده 10.n. نوشتن روی Desktop و Docker از Codex محدود است؛ بسته اعمال آماده شد. اقدام بعدی: 10.o.
## بسته پاکت v1 (2026-12-23) — PARTIAL
درخواست مستقیم مالک: توسعه قابلیت‌های انتخابی از سه نمونه متن‌باز. کد مستقل React/GSAP، سه گونه قالب از طرح‌های فعلی، پنل تنظیم حرکت و JSON. 26 تست آفلاین و بررسی نحو موفق؛ typecheck/build/Docker و پذیرش بصری اجرا نشده. مرجع docs/ENVELOPE-PACK.md. 10.o باز می‌ماند.
## نمایش پاکت v1.1 (2026-12-23) — PARTIAL
پس از گزارش مالک، 8 قالب در API و رابط ویترین مشاهده شد؛ طرح کارت مشترک باعث نامشخص شدن تفاوت پاکت‌ها بود. نمای بسته و آستر باز با رنگ مشترک مهمان، نمایش فوری در استودیو و جست‌وجوی ویژگی‌ها اضافه شد؛ بدون تغییر مسیرها یا داده‌ها. آزمون بصری و typecheck/build در Docker باقی است. docs/ENVELOPE-PREVIEW.md.
## 10.o — تطابق خروجی (2026-12-23) — PARTIAL
آزمون 30/30 آفلاین و بررسی نحو موفق. مسیر preview قبلی استودیو را unmount می‌کرد؛ native dialog روی همان ادیتور و موتور واقعی مهمان اضافه شد. نمایش و ذخیره اطلاعات مراسم مشترک شد؛ تاریخ آزاد جدید بدون ساعت نمونه ذخیره می‌شود. تست PGlite و پذیرش کاربر در Docker باقی است. docs/qa/10.o.md.

## 10.p — 2026-12-23 — PARTIAL
Implemented envelope stock finishes and shared customizable wax seal. Offline 32/32, esbuild syntax checks passed. Docker integration/typecheck/build and manual QA pending. No schema migration, seed, site navigation or audio change. See docs/qa/10.p.md.

## 10.p.1 — 2026-12-23 — PARTIAL
Restored original wax photo, added explicit photo tint and custom modes. 33/33 offline tests and syntax checks passed. Docker and browser QA pending. No asset, audio, database or site navigation changes.

## 10.q — 2026-12-23 — PARTIAL
Implemented optional envelope decoration and incorporated 10.p.1 photo restoration. Offline 35/35 and syntax checks passed. Docker integration/typecheck/build and visual QA pending. No asset, audio, database or site navigation changes.

## 10.r — 2026-12-23 — PARTIAL
Implemented personal envelope images with client re-encoding, bounded crop and strict ownership checks. 36/36 offline and syntax checks passed. Docker integration/typecheck/build and visual QA pending. Existing media delivery is link-accessible; no asset, audio, database migration or site navigation changes.

## 10.s — 2026-12-23 — PARTIAL
Ten curated envelope looks and six existing asset motifs with independent opacity. Previous corrections included. Offline 38/38 and syntax checks passed. Docker integration/typecheck/build and browser QA pending; no source art, database migration, audio or general navigation changes.

## 10.t — 2026-12-23 — PARTIAL
Inspected live local gallery and royal sample. Replaced grey placeholder lines with real card renderer and improved static composition/material presentation. Offline 39/39 and syntax checks passed. Docker and visual acceptance pending. See docs/qa/10.t.md.


10.u (PARTIAL): Implemented Shamse-only physical-paper pilot; 41/41 offline tests. No DB changes. Requires Docker and visual acceptance.


## 2026-12-23 · 21.k / 21.m · DONE (معماری و کنترل)
فایل‌های ابزار scripts/architecture/* و package.json/scripts/release-check.sh، docs/ARCHITECTURE-RULES.md، docs/architecture-baseline.json، docs/roadmap/21-refactoring.md و اسناد مرتبط. npm run check:architecture PASS، npm run test:architecture 9/9، bash -n scripts/release-check.sh PASS. شواهد docs/qa/21.k.md. اصلاح بدهی 21.l باز، 10.u همچنان PARTIAL. تست‌های پیشین نامرتبط تکرار نشدند؛ Node22/Docker/typecheck/UI اینجا اجرا نشدند.
