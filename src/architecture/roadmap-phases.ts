export interface PhaseRoadmapSpec {
  phaseNumber: number;
  code: string;
  titleEn: string;
  titleFa: string;
  status: 'COMPLETED' | 'NEXT_READY' | 'PLANNED';
  deliverablesFa: string[];
  verificationGateFa: string;
}

export const ROADMAP_PHASES_SPEC: PhaseRoadmapSpec[] = [
  {
    phaseNumber: 0,
    code: 'Phase 0',
    titleEn: 'Discovery & Planning',
    titleFa: 'بررسی محیط، طراحی معماری، دیتابیس، API و مستندات پایه',
    status: 'COMPLETED',
    deliverablesFa: [
      'تحلیل امکانات و محدودیتهای محیط Google AI Studio و سرور Ubuntu 24.04 VPS',
      'طراحی کامل ۲۱ جدول دیتابیس PostgreSQL، کلیدهای خارجی، ایندکسها و ERD',
      'تعریف قراردادهای REST API و ثبت ۸ تصمیم معماری (ADR-001 تا ADR-008)',
      'پیادهسازی و تست واحد قوانین دامنه (اسلاگ، قیمتگذاری سمت سرور، اسنپشات قالب)',
      'ایجاد تمامی فایلهای مستندات الزامی داخل سورس پروژه',
    ],
    verificationGateFa:
      'اجرای موفق تستهای واحد node:test، بیلد TypeScript بدون خطا و تایید کارفرما.',
  },
  {
    phaseNumber: 1,
    code: 'Phase 1',
    titleEn: 'Project Foundation',
    titleFa: 'زیرساخت پروژه، سرور Express، ابزارهای کیفیت کد، Docker و Health Check',
    status: 'COMPLETED',
    deliverablesFa: [
      'ایجاد ساختار واقعی پوشههای Modular Monolith در src/server، src/features و infrastructure',
      'راهاندازی سرور ماژولار در server.ts با اتصال Vite Middleware روی پورت 3000',
      'پیکربندی ESLint 10، Prettier، TypeScript Strict، مدیریت متغیرهای محیطی، Logger ساختاریافته و Error Handler متمرکز',
      'پیادهسازی Endpointهای زنده (/api/v1/health و /api/v1/foundation/status) و فایلهای Dockerfile، docker-compose.yml و Nginx',
    ],
    verificationGateFa:
      'اجرای موفق ۱۰ تست واحد و یکپارچه (node:test)، عبور از ESLint/TypeScript و تست زنده Health Check.',
  },
  {
    phaseNumber: 2,
    code: 'Phase 2',
    titleEn: 'Database Foundation',
    titleFa: 'پیکربندی دیتابیس، اسکیما، مایگریشنها و دادههای اولیه (Seed)',
    status: 'NEXT_READY',
    deliverablesFa: [
      'پیادهسازی اسکیمای ۲۱ جدول، ایندکسها و قیدهای یکتایی',
      'اسکریپت Seed برای نقشها، مجوزها، قیمت پایه ۵۰٬۰۰۰ تومان و ۶ دستهبندی قالب',
    ],
    verificationGateFa: 'اجرای تست یکپارچگی دیتابیس، بررسی قیدهای کلید خارجی و تراکنشها.',
  },
  {
    phaseNumber: 3,
    code: 'Phase 3',
    titleEn: 'Authentication & RBAC',
    titleFa: 'ثبتنام، ورود، مدیریت نشستها و کنترل دسترسی نقشها',
    status: 'PLANNED',
    deliverablesFa: [
      'ثبتنام، ورود، خروج، بازیابی رمز عبور و مدیریت نشستهای فعال (user_sessions)',
      'محدودیت تلاش ورود (Rate Limit & Account Lockout) و میانافزار RBAC',
    ],
    verificationGateFa: 'تست کامل سناریوهای ثبتنام، ورود، توکن نامعتبر و مسدودسازی تلاش تکراری.',
  },
  {
    phaseNumber: 4,
    code: 'Phase 4',
    titleEn: 'Design System & Base UI',
    titleFa: 'سیستم طراحی فارسی (RTL)، کامپوننتهای پایه و صفحات معرفی',
    status: 'PLANNED',
    deliverablesFa: [
      'کامپوننتهای استاندارد فارسی (Button, Input, Modal, Toast, Skeleton, Empty/Error State)',
      'طراحی صفحه اصلی (Landing Page) و معرفی امکانات محصول با رویکرد Mobile-First',
    ],
    verificationGateFa:
      'بررسی ریسپانسیو در موبایل (390x844) و دسکتاپ (1440x900) و کنتراست استاندارد.',
  },
  {
    phaseNumber: 5,
    code: 'Phase 5',
    titleEn: 'Template Management',
    titleFa: 'سیستم مدیریت قالبها، ۶ دستهبندی و حداقل ۶ قالب حرفهای',
    status: 'PLANNED',
    deliverablesFa: [
      'کاتالوگ قالبها با جستجو، فیلتر دستهبندی، برچسب جدید/محبوب و رایگان/پولی',
      'آمادهسازی حداقل ۶ قالب حرفهای (عروسی، تولد، نامزدی، مهمانی، افتتاحیه، سایر)',
    ],
    verificationGateFa: 'تست فیلتر قالبها، نسخهبندی قالب و مشاهده جزئیات هر قالب.',
  },
  {
    phaseNumber: 6,
    code: 'Phase 6',
    titleEn: 'Template Engine',
    titleFa: 'موتور رندر مرکزی قالبها، نسخهبندی و Snapshot تغییرناپذیر',
    status: 'PLANNED',
    deliverablesFa: [
      'رندر امن قالبها از روی JSON Schema بدون امکان اجرای کد جاوااسکریپت دلخواه',
      'پشتیبانی از تایپوگرافی، رنگبندی، بخشهای پویا، موسیقی و انیمیشنهای قالب',
    ],
    verificationGateFa: 'تست عدم تغییر دعوتنامههای قبلی پس از انتشار نسخه جدید قالب.',
  },
  {
    phaseNumber: 7,
    code: 'Phase 7',
    titleEn: 'Invitation Builder',
    titleFa: 'ویرایشگر تعاملی دعوتنامه، پیشنمایش زنده و ذخیره پیشنویس',
    status: 'PLANNED',
    deliverablesFa: [
      'فرم گامبهگام موبایلفرندلی برای ویرایش میزبانها، تاریخ شمسی، ساعت، آدرس، نقشه و متن دعوت',
      'تنظیم موسیقی و انیمیشن، بررسی زنده اسلاگ (/i/:slug) و ذخیره پیشنویس',
    ],
    verificationGateFa: 'تست ساخت دعوتنامه، ویرایش فیلدها و ذخیره پیشنویس در حساب کاربر.',
  },
  {
    phaseNumber: 8,
    code: 'Phase 8',
    titleEn: 'Public Invitation Page',
    titleFa: 'صفحه عمومی دعوتنامه (/i/:slug)، اشتراکگذاری، موسیقی و سئو',
    status: 'PLANNED',
    deliverablesFa: [
      'صفحه عمومی فوقسریع برای مهمانان با پخش موسیقی پس از تعامل کاربر',
      'متادیتای OpenGraph برای اشتراکگذاری در شبکههای اجتماعی و دکمه مسیریابی',
    ],
    verificationGateFa:
      'تست بارگذاری لینک اختصاصی، عدم پخش اجباری صدا و بررسی متادیتای اشتراکگذاری.',
  },
  {
    phaseNumber: 9,
    code: 'Phase 9',
    titleEn: 'Order & Payment',
    titleFa: 'سفارش، قیمتگذاری سمت سرور، کد تخفیف و آداپتور درگاه پرداخت',
    status: 'PLANNED',
    deliverablesFa: [
      'محاسبه قیمت سمت سرور، اعمال کوپن، ایجاد سفارش و اتصال به آداپتور درگاه ایرانی/Sandbox',
      'بررسی Callback در سمت سرور، جلوگیری از پرداخت تکراری و فعالسازی دعوتنامه',
    ],
    verificationGateFa: 'تست پرداخت موفق، پرداخت ناموفق، Callback جعلی و Callback تکراری.',
  },
  {
    phaseNumber: 10,
    code: 'Phase 10',
    titleEn: 'Guest & RSVP',
    titleFa: 'ثبت پاسخ مهمانان، مدیریت لیست حضور و حفاظت از حریم خصوصی',
    status: 'PLANNED',
    deliverablesFa: [
      'فرم ثبت حضور مهمان (حضور دارم / ندارم، تعداد همراهان، پیام تبریک)',
      'پنل مدیریت پاسخها برای میزبان و جلوگیری از افشای لیست مهمانان در API عمومی',
    ],
    verificationGateFa: 'تست ثبت پاسخ مهمان، منع ثبت تکراری و بررسی عدم افشا در API عمومی.',
  },
  {
    phaseNumber: 11,
    code: 'Phase 11',
    titleEn: 'User Dashboard',
    titleFa: 'داشبورد جامع کاربر، مدیریت دعوتنامهها، سفارشها و آمار بازدید',
    status: 'PLANNED',
    deliverablesFa: [
      'نمایش دعوتنامههای فعال و پیشنویس، وضعیت پرداختها و آمار بازدید و پاسخ مهمانان',
    ],
    verificationGateFa: 'تست داشبورد کاربر و بررسی عدم دسترسی به دعوتنامه سایر کاربران (IDOR).',
  },
  {
    phaseNumber: 12,
    code: 'Phase 12',
    titleEn: 'Admin Panel',
    titleFa: 'پنل مدیریت مجزا (کاربران، قالبها، قیمت پایه، تخفیفها و لاگها)',
    status: 'PLANNED',
    deliverablesFa: [
      'مدیریت کاربران، قالبها، تغییر قیمت پایه ۵۰٬۰۰۰ تومان، کدهای تخفیف، سفارشها و Audit Logs',
    ],
    verificationGateFa: 'تست مسدود بودن دسترسی کاربر عادی به پنل مدیریت و ثبت لاگ تغییرات ادمین.',
  },
  {
    phaseNumber: 13,
    code: 'Phase 13',
    titleEn: 'Security & Optimization',
    titleFa: 'ممیزی امنیتی، بهینهسازی کوئریها، کش و بهینهسازی رسانهها',
    status: 'PLANNED',
    deliverablesFa: ['تکمیل لایههای امنیتی، کش صفحات عمومی و بهینهسازی حجم تصاویر و باندلها'],
    verificationGateFa: 'اجرای تستهای امنیتی (XSS, IDOR, Upload MIME, Rate Limit).',
  },
  {
    phaseNumber: 14,
    code: 'Phase 14',
    titleEn: 'QA & Final Testing',
    titleFa: 'تست جامع رگرسیون، تست بار (k6) و تست Backup/Restore',
    status: 'PLANNED',
    deliverablesFa: [
      'اجرای کامل سناریوهای حیاتی، اسکریپت تست بار ۵۰۰ تا ۲۰۰۰ کاربر همزمان و تست بازیابی بکاپ',
    ],
    verificationGateFa: 'گزارش واقعی نتایج تستها بدون سبز کاذب.',
  },
  {
    phaseNumber: 15,
    code: 'Phase 15',
    titleEn: 'Production Deployment',
    titleFa: 'آمادهسازی نهایی Docker Production، Nginx، SSL و مانیتورینگ VPS',
    status: 'PLANNED',
    deliverablesFa: [
      'فایلهای نهایی استقرار Ubuntu 24.04 VPS، پیکربندی SSL، بکاپ خودکار و مانیتورینگ',
    ],
    verificationGateFa: 'تکمیل چکلیست استقرار تجاری روی دامنه اختصاصی.',
  },
  {
    phaseNumber: 16,
    code: 'Phase 16',
    titleEn: 'Future Expansion',
    titleFa: 'توسعه آتی (چندزبانه، PWA، پیامک اطلاعرسانی و گزارشهای پیشرفته)',
    status: 'PLANNED',
    deliverablesFa: ['آمادهسازی هوکهای توسعه برای چندزبانه شدن، اپلیکیشن PWA و اتصال سرویس پیامک'],
    verificationGateFa: 'مستندسازی نقاط توسعه آتی.',
  },
];
