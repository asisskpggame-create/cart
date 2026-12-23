## Architecture check
قبل تحویل کد از ریشه پروژه npm run check:architecture و در تغییر کنترل npm run test:architecture را اجرا کنید. جزئیات [قوانین معماری](docs/ARCHITECTURE-RULES.md)، [QA](docs/qa/21.k.md) و [رودمپ اصلاح](docs/roadmap/21-refactoring.md). این ابزار نیازمند نصب dependency نیست و baseline بدهی قبلی را حفظ می‌کند.

# تحویل V2 · Step65 CLI08
فقط اسناد و نقشه معماری به‌روز شدند. کار اول [4.a.1](CURRENT_TASK.md) باز است. [برنامه](docs/ROADMAP.md). برنامه و صدا تغییر نکرده‌اند. تست اجرایی و تطبیق با سرور انجام نشده.

## سوابق

# پلتفرم دعوت‌نامه دیجیتال — STEP65

نام تجاری هنوز انتخاب نشده. برای وضعیت جاری و ادامه توسعه ابتدا [AGENTS.md](AGENTS.md)، [STATUS.md](STATUS.md)، [WORK_LOG.md](WORK_LOG.md)، [رودمپ](docs/ROADMAP.md)، [قواعد بصری](docs/DESIGN-RULES.md) و [نصب](docs/DEPLOYMENT.md) را بخوانید.

## مستندات قبلی (تاریخی؛ در تعارض، اسناد جاری مقدم‌اند)
# پلتفرم دعوت‌نامه دیجیتال (نام تجاری هنوز انتخاب نشده است)

یک پلتفرم SaaS چندکاربره، فارسی و راستچین (RTL) برای طراحی، شخصیسازی، فروش و مدیریت دعوتنامههای دیجیتال (عروسی، نامزدی، تولد، مهمانی، افتتاحیه و رویدادهای رسمی) ویژه بازار ایران با لینک اختصاصی مسیرمحور (`/i/:slug`)، سیستم ثبت پاسخ مهمانان (RSVP) و درگاه پرداخت ایرانی.

---

## ۱. وضعیت فعلی پروژه

- **فاز فعلی:** `Phase 0 — Discovery & Planning` (**تکمیل شده**)
- **نسخه مستندات و معماری:** `v0.1.0`
- **وضعیت اجرای سرور پیشنمایش:** داشبورد تعاملی بررسی معماری، ERD دیتابیس، قراردادهای API، تصمیمات فنی (ADR) و آزمایشگاه قوانین دامنه روی پورت `3000` فعال است.

---

## ۲. معماری کلان و فناوریهای منتخب

این پروژه بر پایه الگوی **Modular Monolith** طراحی شده است تا ضمن پرهیز از پیچیدگیهای غیرضروری Microservices در نسخه اول، امکان اجرای یکپارچه در محیط **Google AI Studio** (پورت `3000`) و استقرار تجاری روی **سرور اختصاصی لینوکس (Ubuntu 24.04 VPS)** با Docker Compose و Nginx را فراهم کند:

| لایه | فناوری منتخب در محیط استقرار (VPS) | تطبیق در محیط پیشنمایش (AI Studio) |
| :--- | :--- | :--- |
| **Frontend** | React 19 + TypeScript + Tailwind CSS v4 + Vite | اجرای یکپارچه از طریق Vite Middleware روی Express |
| **Backend API** | Node.js + Express + TypeScript (لایهبندی Controller / Service / Repository) | اجرای همزمان در `server.ts` روی پورت `3000` |
| **Database** | PostgreSQL 16 + Drizzle ORM / Prisma Migrations | پشتیبانی از Cloud SQL PostgreSQL یا لایه Repository سازگار |
| **Cache & Queue** | Redis 7 + BullMQ Worker | آداپتور دوگانه (`InMemoryQueueAdapter` / `BullMQAdapter`) |
| **Payment** | درگاه پرداخت ایرانی (زرینپال / زیبال) با الگوی Adapter | `MockIranianGatewayAdapter` تا زمان دریافت کلید واقعی درگاه |
| **Storage** | S3-Compatible Object Storage (آروانکلاد / MinIO) | آداپتور فایل محلی/ابری با بررسی MIME و امضای بایتها |

---

## ۳. ساختار پوشههای پروژه (تطبیقیافته و قابلاجرا)

به دلیل اجرای اپلیکیشن در محیط کانتینری استاندارد Node.js و Vite، بهجای تحمیل پیچیدگی Monorepo سنگین (Turborepo/Nx) که بیلد محیط AI Studio را مختل میکند، معماری **Modular Monolith در قالب پکیج واحد** پیادهسازی میشود:

```text
/
├── src/
│   ├── architecture/          # مشخصات دامنه، مدلها، قوانین قیمتگذاری و اسنپشات (قابل تست با node:test)
│   ├── components/            # کامپوننتهای رابط کاربری و Design System
│   ├── features/              # صفحه‌ها: admin, builder, marketplace, public-invitation
│   ├── layouts/               # پوسته‌های داشبورد و کارت عمومی
│   ├── modules/               # موتورهای مشترک: قالب، سینمایی، صدا
│   ├── server/                # کدهای سمت سرور (در فاز ۱ به بعد فعال میشود)
│   │   ├── modules/           # ماژولهای دامنه (auth, users, templates, invitations, rsvp, orders, payments, admin, analytics)
│   │   ├── adapters/          # آداپتورهای درگاه پرداخت، ذخیرهسازی، کش و صف
│   │   ├── middleware/        # احراز هویت، RBAC، Rate Limiter، مدیریت خطای متمرکز
│   │   └── db/                # اسکیما، مایگریشنها و Seed دیتابیس
│   ├── App.tsx                # ورودی اصلی فرانتاند
│   └── main.tsx               # نقطه اتصال React DOM
├── drizzle/                   # migrationهای SQL تولیدشده از src/server/db/schema.ts (bun run db:generate)
├── docs/                      # معماری، دیتابیس، API، امنیت، استقرار، نقشه راه، ADR و Design System
├── infrastructure/            # فایلهای Docker, Nginx و اسکریپتهای استقرار VPS (در فاز ۱ و ۱۵)
├── README.md                  # راهنمای جامع پروژه
├── STATUS.md                  # گزارش وضعیت واقعی مراحل، تستها و اقدامات بعدی
├── CHANGELOG.md               # تاریخچه تغییرات نسخهها
├── MANUAL-TESTS.md            # چکلیست تستهای دستی کارفرما در هر فاز
├── KNOWN-ISSUES.md            # محدودیتهای محیطی و ریسکهای فنی ثبتشده
└── .env.example               # الگوی متغیرهای محیطی بدون اطلاعات حساس
```

---

## ۴. راهنمای نصب و اجرا

### پیشنمایش و توسعه
```bash
# ۱. نصب وابستگیها
bun install   # یا npm install --legacy-peer-deps (KNOWN-ISSUES: TOOL-01)

# ۲. کپی فایل متغیرهای محیطی
cp .env.example .env

# ۲-۱. ساخت جدول‌ها روی PostgreSQL (مقادیر SQL_* را در .env بگذارید)
bun run db:migrate

# ۳. اجرای تستهای واحد منطق دامنه و معماری
bun run test   # همه تست‌ها؛ تست API به PostgreSQL نیاز دارد

# ۴. بررسی صحت تایپهای TypeScript
npm run lint

# ۵. اجرای سرور توسعه روی پورت 3000
npm run dev
```

---

## ۵. فهرست مستندات مرجع داخل مخزن

1. [`ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — معماری فنی، الگوی Modular Monolith و آداپتورها
2. [`docs/ADR.md`](./docs/ADR.md) — ثبت تصمیمات معماری (ADR-001 تا ADR-009)
3. [`DATABASE.md`](./docs/DATABASE.md) — طراحی دیتابیس، ERD، ایندکسها و سیاستهای تراکنش مالی
4. [`API.md`](./docs/API.md) — مستندات کامل Endpointهای REST API
5. [`SECURITY.md`](./docs/SECURITY.md) — استانداردهای امنیتی و کنترل دسترسی
6. [`docs/DESIGN-SYSTEM.md`](./docs/DESIGN-SYSTEM.md) — سیستم طراحی رابط کاربری فارسی (RTL)
7. [`ROADMAP.md`](./docs/ROADMAP.md) — نقشه راه خردشده فاز ۰ تا ۱۶
8. [`DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — راهنمای استقرار Production روی VPS
9. [`STATUS.md`](./STATUS.md) — وضعیت فعلی پروژه و گزارش فاز ۰
10. [`MANUAL-TESTS.md`](./MANUAL-TESTS.md) — راهنمای تستهای دستی کارفرما
11. [`KNOWN-ISSUES.md`](./KNOWN-ISSUES.md) — محدودیتهای فنی و ریسکها

For the STEP41 production deployment candidate, see [STEP41.md](docs/steps/STEP41.md). Do not use the development Compose for public deployment.

### Backup verification and restore drill
Run `bash scripts/verify-backup.sh backups/<directory>` and `bash scripts/restore-drill.sh backups/<directory>` on the Docker host. The drill restores to a disposable database, not production. Back up during a write-free maintenance window.

### STEP48 release candidate
Run `bash scripts/release-check.sh` in an isolated test environment. A nonzero exit blocks release. Passing it does not replace live acceptance. See docs/steps/STEP48.md.

## مدیریت سرور (STEP 59)
راهنمای اجرایی نصب و مدیریت Ubuntu 24.04: [CLI README](cli/README.md).
گزارش تغییرات و محدودیت‌های تست: [STEP59](docs/steps/STEP59.md).

**STEP 60:** [راهنمای پذیرش استقرار](docs/steps/STEP60.md) و دستور جدید `invite acceptance`.

**STEP 61:** [گزارش نهایی تثبیت محلی](docs/steps/STEP61.md) · [وضعیت](STATUS.md) · [محدودیت‌ها](KNOWN-ISSUES.md).

