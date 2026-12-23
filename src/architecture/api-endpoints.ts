export interface ApiEndpointSpec {
  id: string;
  module: string;
  moduleLabelFa: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  accessLevel: 'PUBLIC' | 'USER' | 'OWNER' | 'ADMIN' | 'GATEWAY_CALLBACK';
  accessLabelFa: string;
  rateLimit: string;
  summaryFa: string;
  securityNotesFa: string;
  sampleRequest?: string;
  sampleResponse: string;
}

export const API_ENDPOINTS_SPEC: ApiEndpointSpec[] = [
  {
    id: 'ep-health',
    module: 'system',
    moduleLabelFa: 'سلامت و زیرساخت',
    method: 'GET',
    path: '/api/v1/health',
    accessLevel: 'PUBLIC',
    accessLabelFa: 'عمومی',
    rateLimit: '۱۲۰ درخواست در دقیقه',
    summaryFa: 'بررسی وضعیت اجرای سرور، اتصال دیتابیس PostgreSQL و درایور کش/صف.',
    securityNotesFa: 'هیچ اطلاعات حساسی از نسخه داخلی یا متغیرهای محیطی افشا نمیشود.',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "status": "ok", "db": "connected", "timezone": "Asia/Tehran" }\n}',
  },
  {
    id: 'ep-auth-register',
    module: 'auth',
    moduleLabelFa: 'احراز هویت و نشستها',
    method: 'POST',
    path: '/api/v1/auth/register',
    accessLevel: 'PUBLIC',
    accessLabelFa: 'عمومی',
    rateLimit: '۵ درخواست در دقیقه (هر IP)',
    summaryFa: 'ثبتنام کاربر جدید با شماره موبایل ایران، نام کامل و رمز عبور استاندارد.',
    securityNotesFa:
      'رمز عبور با Bcrypt (Cost 12) هش میشود و نقش کاربر همواره در سرور روی USER تنظیم میگردد.',
    sampleRequest:
      '{\n  "fullName": "دیان یوسفی",\n  "phoneNumber": "09123456789",\n  "password": "StrongPassword!1405"\n}',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "user": { "id": "usr_uuid", "fullName": "دیان یوسفی", "role": "USER" } }\n}',
  },
  {
    id: 'ep-auth-login',
    module: 'auth',
    moduleLabelFa: 'احراز هویت و نشستها',
    method: 'POST',
    path: '/api/v1/auth/login',
    accessLevel: 'PUBLIC',
    accessLabelFa: 'عمومی',
    rateLimit: '۵ درخواست در دقیقه + قفل موقت پس از ۵ خطا',
    summaryFa: 'ورود به حساب کاربری و دریافت Access Token + کوکی امن Refresh Token.',
    securityNotesFa: 'در صورت ۵ تلاش ناموفق متوالی، فیلد locked_until به مدت ۱۵ دقیقه فعال میشود.',
    sampleRequest: '{\n  "phoneNumber": "09123456789",\n  "password": "StrongPassword!1405"\n}',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "accessToken": "eyJhbG...", "expiresIn": 900 }\n}',
  },
  {
    id: 'ep-templates-list',
    module: 'templates',
    moduleLabelFa: 'کاتالوگ و موتور قالبها',
    method: 'GET',
    path: '/api/v1/templates',
    accessLevel: 'PUBLIC',
    accessLabelFa: 'عمومی',
    rateLimit: '۶۰ درخواست در دقیقه',
    summaryFa:
      'دریافت فهرست قالبهای منتشرشده با فیلتر دستهبندی (عروسی، تولد، نامزدی...)، رایگان/پولی و محبوبترینها.',
    securityNotesFa: 'فقط قالبهای دارای وضعیت PUBLISHED و آخرین نسخه معتبر آنها بازگردانده میشوند.',
    sampleResponse:
      '{\n  "success": true,\n  "data": {\n    "basePriceToman": 50000,\n    "items": [{ "slug": "royal-gold-wedding", "nameFa": "ققنوس طلایی (عروسی)", "finalPriceToman": 50000 }]\n  }\n}',
  },
  {
    id: 'ep-invitations-slug-check',
    module: 'invitations',
    moduleLabelFa: 'ویرایشگر دعوتنامه',
    method: 'POST',
    path: '/api/v1/invitations/check-slug',
    accessLevel: 'USER',
    accessLabelFa: 'کاربر واردشده',
    rateLimit: '۳۰ درخواست در دقیقه',
    summaryFa:
      'بررسی بلادرنگ آزاد بودن و استاندارد بودن اسلاگ اختصاصی (/i/:slug) بههمراه پیشنهاد جایگزین.',
    securityNotesFa: 'کلمات رزروشده سیستمی (admin, api, login) و اسلاگهای تکراری مسدود میشوند.',
    sampleRequest: '{\n  "slug": "dayan123"\n}',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "isValid": true, "publicUrl": "https://example.ir/i/dayan123", "suggestions": [] }\n}',
  },
  {
    id: 'ep-invitations-create',
    module: 'invitations',
    moduleLabelFa: 'ویرایشگر دعوتنامه',
    method: 'POST',
    path: '/api/v1/invitations',
    accessLevel: 'USER',
    accessLabelFa: 'کاربر واردشده',
    rateLimit: '۱۵ درخواست در دقیقه',
    summaryFa: 'ایجاد پیشنویس (DRAFT) دعوتنامه جدید و قفل کردن نسخه فعلی قالب در اسنپشات دعوتنامه.',
    securityNotesFa: 'مالکیت دعوتنامه منحصراً به شناسه کاربر توکن احراز هویت متصل میشود.',
    sampleRequest:
      '{\n  "templateId": "tpl_royal_wedding",\n  "slug": "dayan123",\n  "eventTitle": "جشن پیوند سارا و علی",\n  "hostNames": "خانوادههای محمدی و رضایی",\n  "eventJalaliLabel": "پنجشنبه ۲۴ آبان ۱۴۰۵"\n}',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "invitationId": "inv_uuid", "status": "DRAFT", "slug": "dayan123" }\n}',
  },
  {
    id: 'ep-public-invitation-view',
    module: 'public_rsvp',
    moduleLabelFa: 'دعوتنامه عمومی و RSVP',
    method: 'GET',
    path: '/api/v1/public/invitations/:slug',
    accessLevel: 'PUBLIC',
    accessLabelFa: 'عمومی (مهمانان)',
    rateLimit: '۶۰ درخواست در دقیقه',
    summaryFa: 'دریافت اطلاعات عمومی دعوتنامه فعال برای نمایش در مسیر /i/:slug و ثبت بازدید یکتا.',
    securityNotesFa:
      'فقط برای دعوتنامههای ACTIVE داده برمیگرداند. فهرست مهمانان یا شماره تماسهای خصوصی هرگز در این خروجی قرار نمیگیرد.',
    sampleResponse:
      '{\n  "success": true,\n  "data": {\n    "slug": "dayan123",\n    "eventTitle": "جشن پیوند سارا و علی",\n    "musicEnabled": true,\n    "autoplayAllowed": false,\n    "templateSnapshot": { "lockedVersionNumber": 1 }\n  }\n}',
  },
  {
    id: 'ep-public-rsvp-submit',
    module: 'public_rsvp',
    moduleLabelFa: 'دعوتنامه عمومی و RSVP',
    method: 'POST',
    path: '/api/v1/public/invitations/:slug/rsvp',
    accessLevel: 'PUBLIC',
    accessLabelFa: 'عمومی (مهمانان)',
    rateLimit: '۵ درخواست در ۱۰ دقیقه (ضد اسپم)',
    summaryFa: 'ثبت پاسخ حضور مهمان (حضور دارم / ندارم، تعداد همراهان و پیام تبریک برای میزبان).',
    securityNotesFa:
      'جلوگیری از ثبت پاسخ تکراری با هش شماره/نشست و بررسی سقف مجاز همراهان (max_companions_per_guest).',
    sampleRequest:
      '{\n  "respondentName": "امیرحسین کریمی",\n  "attendanceStatus": "ATTENDING",\n  "companionsCount": 2,\n  "guestMessage": "با آرزوی خوشبختی ابدی برای شما دو عزیز"\n}',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "rsvpId": "rsvp_uuid", "recordedStatus": "ATTENDING" }\n}',
  },
  {
    id: 'ep-orders-create',
    module: 'orders_payments',
    moduleLabelFa: 'پرداخت و سفارش',
    method: 'POST',
    path: '/api/v1/orders',
    accessLevel: 'USER',
    accessLabelFa: 'مالک دعوتنامه',
    rateLimit: '۱۰ درخواست در دقیقه',
    summaryFa:
      'ایجاد سفارش رسمی، محاسبه قیمت و تخفیف در سمت سرور و دریافت لینک هدایت به درگاه پرداخت ایرانی.',
    securityNotesFa:
      'مبلغ از سمت کلاینت دریافت نمیشود. کلید idempotencyKey از ثبت سفارش تکراری جلوگیری میکند.',
    sampleRequest:
      '{\n  "invitationId": "inv_uuid",\n  "couponCode": "BAHAR20",\n  "idempotencyKey": "idem_inv_uuid_1405"\n}',
    sampleResponse:
      '{\n  "success": true,\n  "data": {\n    "orderNumber": "INV-1405-89412",\n    "subtotalToman": 50000,\n    "discountToman": 10000,\n    "finalAmountToman": 40000,\n    "paymentRedirectUrl": "https://sandbox.zarinpal.com/pg/StartPay/A000000001"\n  }\n}',
  },
  {
    id: 'ep-payments-callback',
    module: 'orders_payments',
    moduleLabelFa: 'پرداخت و سفارش',
    method: 'POST',
    path: '/api/v1/payments/callback/:gateway',
    accessLevel: 'GATEWAY_CALLBACK',
    accessLabelFa: 'Callback درگاه بانکی',
    rateLimit: '۳۰ درخواست در دقیقه',
    summaryFa:
      'دریافت بازگشت از درگاه پرداخت، فراخوانی سرور-به-سرور VerifyPayment و فعالسازی دعوتنامه.',
    securityNotesFa:
      'صرف بازگشت کاربر با Status=OK باعث تایید نمیشود. قفل تراکنشی SELECT FOR UPDATE از پردازش مجدد Callback تکراری جلوگیری میکند.',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "orderStatus": "PAID", "invitationStatus": "ACTIVE", "referenceId": "1405998877" }\n}',
  },
  {
    id: 'ep-admin-pricing',
    module: 'admin',
    moduleLabelFa: 'پنل مدیریت (Admin)',
    method: 'PATCH',
    path: '/api/v1/admin/settings/pricing',
    accessLevel: 'ADMIN',
    accessLabelFa: 'فقط مدیر ارشد (ADMIN)',
    rateLimit: '۲۰ درخواست در دقیقه',
    summaryFa:
      'تغییر قیمت پایه دعوتنامه در کل پلتفرم بههمراه ثبت خودکار در جدول لاگ ممیزی (admin_logs).',
    securityNotesFa: 'نیازمند توکن معتبر با نقش ADMIN و مجوز pricing:manage.',
    sampleRequest: '{\n  "baseInvitationPriceToman": 50000\n}',
    sampleResponse:
      '{\n  "success": true,\n  "data": { "baseInvitationPriceToman": 50000, "auditLogId": "aud_uuid" }\n}',
  },
];
