# 21.l — کوچک‌سازی مرحله‌ای فایل‌های بزرگ
هر شناسه یک نوبت مستقل برای AI با سقف سه فایل اجرایی هدف است. تست‌ها، baseline و مستندات همراه تغییر الزامی‌اند. هر استخراج باید رفتار قبلی را حفظ کند. مکان‌ها از نسخه 12.23-engineering گرفته شده‌اند و قبل از ویرایش دوباره با سورس تطبیق داده شوند. استخراج بیش از سقف فایل، به زیرشناسه اضافی تقسیم شود. هیچ‌کدام از اصلاحات اجرایی زیر در این بسته انجام نشده‌اند.

ترتیب پیشنهادی: پذیرش 10.u فعلی، سپس کار معماری 21.l.1 به بعد به‌صورت مستقل یا قبل از قابلیت جدید در فایل مربوط. کار جاری تغییر نکرده است. کارهای نیازمند اجازه در انتها محفوظ‌اند. طبق قواعد موجود، تکمیل بررسی فقط‌خواندنی مساوی رفع مشکل نیست.

## 21.l.1 تا 21.l.9 — استودیو (2335 خط → هدف 300 برای orchestrator)
| ID | کار کوچک | پذیرش هدفمند |
|---|---|---|
| 21.l.1 | نقشه state/refs/effects و ورودی InvitationStudioEditor؛ گزارش بدون کد | مالک state، محل undo/restore/save/Konva، audio lock |
| 21.l.2 | یک helper محاسبه fitCanvas و اندازه workspace به فایل کوچک | مقایسه اندازه و zoom |
| 21.l.3 | استخراج بخش انتخاب لایه و عملیات pure به layer-tools موجود در صورت هم‌معنایی | حفظ selection گروهی، locked، zIndex |
| 21.l.4 | استخراج یک بخش مستقل undo/redo یا تاریخچه با API محدود | undo/redo، grouping و عدم mutation |
| 21.l.5 | جداسازی یک جزء نمایشی نوار ابزار یا پنل لایه | RTL، keyboard، focus و selection |
| 21.l.6 | استخراج decode/restore خالص با validation موجود | پیش‌نویس معتبر/قدیمی/ناقص؛ حفظ داده |
| 21.l.7 | جداسازی یک واحد save-state بدون عوض کردن قرارداد API | save همزمان، خطا، retry، unmount |
| 21.l.8 | استخراج عملیات ایجاد/cleanup Konva از effect در چند تکه کوچک (شروع فقط یک تکه) | رفتار selection/drag/guides و cleanup |
| 21.l.9 | بررسی باقیمانده orchestrator؛ تقسیم پنل‌ها یک‌به‌یک با شناسه 21.l.9.a و ... | برابری ظاهری/رفتاری استودیو و guest؛ باقی‌مانده بدهی و برنامه آن |

## 21.l.10 تا 21.l.14 — CSS و Layout
| ID | کار | پذیرش |
|---|---|---|
| 21.l.10 | نقشه src/index.css (1581 خط)، layer و import order | گزارش محدوده، وابستگی توکن |
| 21.l.11 | انتقال فقط یک گروه CSS مرتبط به فایل کوچک | screenshot قبل/بعد، همان cascade/layer |
| 21.l.12 | تکرار 21.l.11 با زیرشناسه برای گروه بعدی؛ حفظ @theme | بدون تغییر ظاهر و breakpoint |
| 21.l.13 | PublicInvitationLayout.tsx (1094 خط) تقسیم renderInteractiveEnvelopeByStyle یا بخش مستقل envelope grid | ظاهر بسته/باز، replay و RTL |
| 21.l.14 | PublicInvitationLayout استخراج یک بخش RSVP یا نمایش اطلاعات، بدون تغییر handler/auth/audio | فرم، خطا، keyboard؛ زیرشناسه برای بخش‌های باقی‌مانده |

## 21.l.15 تا 21.l.19 — موتور حرکت و مسیر مهمان
| ID | کار | پذیرش |
|---|---|---|
| 21.l.15 | CinematicExperienceEngine.tsx (851 خط) نقشه timeline و cleanup | مرز GSAP/Three/DOM، بدون کد، audio قفل |
| 21.l.16 | یک helper خالص pose یا geometry به ماژول کوچک | pose تست‌شده، reduced motion |
| 21.l.17 | یک گروه render پاکت/مهر به component با props مشخص | همان ref، همان transform، همان ظاهر |
| 21.l.18 | استخراج فقط یک بخش timeline بدون تغییر صدا، زمان‌بندی یا ترتیب صحنه | replay، pause، unmount، reduced motion؛ 10.u parity |
| 21.l.19 | GuestExperienceView.tsx (372 خط) جداکردن یک بخش نمایش مستقل از fetch و قرارداد | event details و نمایش لینک مهمان یکسان |

## 21.l.20 تا 21.l.24 — کاتالوگ و مرز مشترک
| ID | کار | پذیرش |
|---|---|---|
| 21.l.20 | بازبینی 6 یال چرخه: template-schema re-export کاتالوگ و type imports سه فایل | گزارش تفکیک type/runtime و همه مصرف‌کننده‌ها |
| 21.l.21 | طرح import مستقیم یا استخراج قرارداد خالص؛ فقط یک مصرف‌کننده را مهاجرت بده، اگر بدون شکستن قرارداد امکان دارد | typecheck، schema و catalog exports ثابت |
| 21.l.22 | مهاجرت باقی مصرف‌کننده‌ها در تکه‌های حداکثر سه فایل با 21.l.22.a و ...؛ حذف re-export فقط پس از اثبات سازگاری | چرخه کاهش یابد، هیچ مصرف‌کننده شکسته نشود |
| 21.l.23 | minimal-emerald-templates.ts (444)، floral-birthday-templates.ts (441): جداسازی یک family اعلانی در هر نوبت اگر ارزش نگهداری دارد | slug/id/order/template JSON برابر |
| 21.l.24 | بررسی پنجره‌های تکرار TemplateSchemaRenderer، template-schema، CinematicEngine؛ یک تکرار واقعاً مشترک را استخراج کن | برابری دو مصرف‌کننده؛ baseline کاهش یابد |

## 21.l.25 تا 21.l.31 — سایر بدهی‌ها
| ID | کار | پذیرش |
|---|---|---|
| 21.l.25 | LuxuryLandingAndMarketplace.tsx (507): یک بخش نمایشی مستقل | ناوبری، RTL و responsive |
| 21.l.26 | rtl-utils.ts (339): یک گروه خالص کمکی با مسئولیت مشخص | آزمون RTL/locale و API قبلی |
| 21.l.27 | architecture/database-tables.ts (1106)، specs.ts (407): بررسی داده‌های اعلانی و grouping؛ فقط استخراج منطقی یا ADR استثنا | specs.test، exports و داده برابر |
| 21.l.28 | invite.service.ts (1237): نقشه وظایف getPublicBootstrapData، guest-view، RSVP، save، publish و admin، فقط گزارش | مالکیت، قیمت/پرداخت، تراکنش و API ثبت شود |
| 21.l.29 | پس از اجازه مالک؛ استخراج مرحله‌ای یک service خالص یا read-only مسئولیت، هر بار یک واحد با زیرشناسه | تست مالکیت، قرارداد، پرداخت، داده قدیمی؛ typecheck/build |
| 21.l.30 | CLI eyvan / invite (هرکدام 574) و audio synth (458): ثبت قفل و طرح آینده بدون کد | بدون تغییر CLI یا موسیقی تا مجوز جداگانه |
| 21.l.31 | کنترل مجدد baseline و بازبینی مسئولیت، تکرار، UI و release checklist | check/test معماری، diff بدهی، موارد تست معوق |

پذیرش نهایی 21.l تنها با رفع موارد توافق‌شده، یا استثناهای روشن و مورد تأیید مالک برای موارد اعلانی و قفل‌شده انجام می‌شود. آن را خودکار DONE نکن. فایل هدف الزاماً نباید به قیمت خوانایی از سقف پایین‌تر برود؛ استثنا با شواهد، تصمیم و حد مشخص ثبت شود.
