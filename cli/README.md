# CLI مدیریت پلتفرم دعوت‌نامه — 0.7.0 (STEP 60)

نام تجاری پروژه هنوز انتخاب نشده است. دستور جدید **invite** صرفاً نام توصیفی CLI است؛ دستور قدیمی **eyvan**، مسیر /opt/eyvan و نام Compose/volume برای سازگاری با نسخه‌های نصب‌شده حفظ شده‌اند. هر دو فایل CLI محتوای یکسان دارند.

## نصب تازه روی Ubuntu 24.04 LTS

زیپ را از منبع مورد اعتماد خودت روی سرور بگذار. این CLI اسکریپت‌های ZIP را با دسترسی سرویس اجرا می‌کند؛ فایل ناشناس نصب نکن. نیاز به دسترسی sudo، مخازن apt و رجیستری‌های Docker/npm/Bun، یک دامنه واقعی و DNS صحیح دارد. اگر unzip نصب نیست:

```bash
sudo apt update
sudo apt install -y unzip
unzip invitation-step65-documented.zip -d invitation-src
sudo install -m 755 invitation-src/cli/invite /usr/local/bin/invite
sudo invite setup
sudo invite configure invite.your-domain.ir
sudo invite install invitation-step65-documented.zip
sudo invite status
```

دامنه مثال را عوض کن. setup فقط Ubuntu 24.04 را به‌صورت خودکار نصب می‌کند؛ Docker/Compose موجود را حفظ می‌کند. منوی تعاملی با `sudo invite` باز می‌شود. بدون دامنه و اینترنت واقعی، نصب production کامل نمی‌شود. اگر قبلاً پروژه نصب شده است، دوباره install نکن.

## ارتقا از STEP 58

```bash
sudo install -m 755 invitation-src/cli/invite /usr/local/bin/invite
sudo cp invitation-step65-documented.zip /opt/eyvan/updates/
sudo invite update
sudo invite status
```

نام پروژه Compose ثابت است: eyvan. دیتابیس و uploads حفظ می‌شوند. فایل env موجود بازنویسی نمی‌شود. ایمیج نسخه‌های STEP59 به بعد تگ جداگانه دارد؛ نسخه‌های قبلی با تگ قدیمی خود سازگارند. قبل از update بکاپ بررسی می‌شود؛ اگر deploy شکست بخورد، CLI تلاش می‌کند نسخه قبلی را دوباره build و اجرا کند. **Rollback دیتابیس یا migration را معکوس نمی‌کند** و در صورت تغییر ناسازگار schema ممکن است بازگشت کد هم کافی نباشد. برای migration ناسازگار باید خارج از CLI برنامه بازیابی تأییدشده داشت.

## دامنه و احراز هویت

DNS دامنه را به IP سرور متصل کن و دسترسی 80 و 443 را در فایروال/Cloud باز کن؛ CLI تنظیمات فایروال SSH را تغییر نمی‌دهد.
```bash
sudo invite domain invite.your-domain.ir operator@your-domain.ir
sudo invite firebase /path/to/firebase-service-account.json
sudo invite admin operator@gmail.com
```

domain فقط سایت جدیدی با نام eyvan می‌سازد و سایت موجود را بازنویسی نمی‌کند؛ برای تنظیمات قبلی Nginx، دستی اقدام کن. گواهی Let's Encrypt با certbot گرفته می‌شود. گواهی و تمدید عملی باید روی VPS بررسی شوند. اپ فقط روی loopback:3000 منتشر می‌شود؛ وقتی یک Nginx محلی کنترل‌شده نصب شد trust proxy=1 فعال می‌شود. اگر چند proxy یا CDN داری، توپولوژی را جدا بررسی کن. فایل Firebase باید service account متعلق به projectId موجود در firebase-applet-config.json باشد؛ فایل در shared/credentials قرار می‌گیرد و برای UID کانتینر 1001 خواندنی است. کلید را در ZIP/بکاپ عادی قرار نده، امن نگه دار. دامنه را در Firebase Authentication > Authorized domains ثبت کن؛ فعال بودن Google sign-in و دسترسی شبکه Firebase ضروری است. CLI پروژه Firebase جدید نمی‌سازد.

admin آدرس را برای ارتقا هنگام ورود تأییدشده Firebase تعیین می‌کند؛ ادمین قبلی خودکار حذف نمی‌شود. برای حذف صریح: `sudo invite revoke-admin old@example.org`؛ پس از تأیید، سرویس برای مدت کوتاهی متوقف، bootstrap matching حذف و نقش‌های ADMIN و SUPER_ADMIN همان ایمیل در دیتابیس USER می‌شوند. قبل از حذف آخرین ادمین، حساب جایگزین را بررسی کن.

## دستورات مدیریت

| دستور | کار |
|---|---|
| invite / eyvan menu | منوی ۲۱ گزینه‌ای |
| invite setup / doctor | نصب و بررسی پیش‌نیازها |
| invite configure domain | ساخت تنظیمات و رمز تصادفی دیتابیس |
| invite install ZIP | نصب |
| invite start / stop / restart | کنترل سرویس؛ حفظ داده |
| invite status / logs -f | سلامت واقعی اپ و SELECT 1 دیتابیس / لاگ |
| invite backup | بکاپ PostgreSQL و آپلودها + بررسی checksum |
| invite restore-check DIRECTORY | بازیابی آزمایشی دیتابیس جدید و موقت |
| invite update / rollback | ارتقا و بازگشت کد |
| invite admin / revoke-admin EMAIL | مدیریت دسترسی ادمین |
| invite firebase FILE | نصب کلید Firebase |
| invite domain DOMAIN EMAIL | Nginx و TLS |
| invite storage | گزارش دیسک |
| invite prune | حذف تأییدشده releaseهای بدون استفاده قدیمی‌تر از ۳۰ روز |
| invite prune-backups N | نگهداری N بکاپ معتبر جدید، حذف قدیمی‌تر فقط با تأیید |
| invite version / help | نسخه و راهنما |

## پذیرش استقرار

پس از نصب یا ارتقا: `sudo invite acceptance`؛ برای تست فقط محلی بدون HTTPS: `sudo invite acceptance --local-only`. این فرمان compose، loopback، سلامت DB، hash مهاجرت‌ها، دسترسی نوشتن آپلود، asset و TLS را به صورت read-only بررسی می‌کند. Firebase، ورود واقعی، پرداخت واقعی و مرورگر/دستگاه واقعی هنوز پذیرش جداگانه نیاز دارند. نتیجه شامل PASS/FAIL/PENDING است.

## محدودیت‌ها
- هیچ دستور پاک‌کردن volume یا حذف دائمی سایت اضافه نشده است.
- بکاپ دیتابیس و فایل‌ها دو مرحله‌ای است، snapshot اتمیک نیست؛ در زمان کم‌ترافیک بگیر و یک کپی خارج از سرور نگه دار. بازیابی آزمایشی فقط دیتابیس را restore می‌کند؛ آپلودها از نظر tar/checksum چک می‌شوند.
- بکاپ دوره‌ای خودکار در این نسخه تنظیم نمی‌شود؛ تصمیم زمان‌بندی و مقصد خارج از سرور با مدیر سرور است.
- پرداخت واقعی به صورت پیش‌فرض فعال نمی‌شود. مقدار merchant و حالت واقعی باید مدیریت و تست شوند.
- تست‌های CLI با Docker/HTTP شبیه‌سازی‌شده و تست HTTP readiness انجام شده‌اند؛ اجرای واقعی Ubuntu/docker و certbot، Firebase login، reboot و pg_restore واقعی هنوز انجام نشده‌اند.

## به‌روزرسانی وضعیت
نسخه 61 اصلاح‌شده روی VPS واقعی نصب شد؛ گزارش و راهنمای جاری در ../docs/DEPLOYMENT.md. نسخه 65 هنوز پذیرش واقعی VPS ندارد.

## CLI 0.8.0 — categorized menu
Run `invite` for eight groups and live local readiness, disk, Docker, release, domain and local TLS probe. TLS is not a public-domain acceptance test. Select ZIPs in Installation & Updates; newest first, or enter an explicit path. `invite update [zip]` preserves the old default and accepts a selected archive. External archives are not moved. Existing installed CLI binaries are not automatically replaced by application updates. To upgrade CLI alone from the trusted ZIP:

```bash
unzip -p /root/invitation-step65-cli08.zip cli/invite > /root/invite-new
bash -n /root/invite-new && sudo install -m 755 /root/invite-new /usr/local/bin/invite
invite version
invite
```
If using the legacy `eyvan` executable, update that separately with the identical script. No application rebuild is required for CLI-only changes.
