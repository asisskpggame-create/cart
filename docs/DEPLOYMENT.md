# استقرار جاری — Ubuntu 24.04 / STEP65
معماری واقعی compose.production.yml: PostgreSQL 16 Alpine، migrate، app Node 22 Alpine؛ Nginx روی میزبان اختیاری، پورت app فقط 127.0.0.1:3000. Redis/S3/BullMQ در Compose تولید فعلی نیستند. سند طراحی تاریخی در history/DEPLOYMENT-pre-step65.md.

## نصب تازه (نه روی نصب موجود)
```bash
sudo apt install -y unzip
unzip invitation-step65-documented.zip -d invitation-src
sudo install -m 755 invitation-src/cli/invite /usr/local/bin/invite
sudo invite setup
sudo invite configure example.ir
sudo invite install invitation-step65-documented.zip
sudo invite status
```
دامنه نمونه را عوض کن. نام فنی eyvan و volumeها را حفظ کن. فایل ZIP فقط از منبع معتبر. روی نصب موجود configure/install مجدد نزن.

## ارتقا روی VPS موجود
ابتدا `sudo invite status`، `df -h /`، `docker system df`، `sudo invite backup`؛ بکاپ را خارج سرور هم نگه دار. روی دیسک 10GB بیلد قبلاً شکست خورده؛ فضای موقت بیشتر از حجم نهایی است. در صورت کمبود فضا ارتقا را متوقف کن، نه حذف داده.
```bash
sudo mkdir -p /opt/eyvan/updates
sudo cp invitation-step65-documented.zip /opt/eyvan/updates/
sudo invite update
sudo invite status
sudo invite acceptance --local-only
```
فقط ZIP موردنظر را در صف update قرار بده و انتخاب CLI را بررسی کن. پس از اطمینان از سلامت می‌توان `docker builder prune -af` زد؛ کش بیلد حذف می‌شود. از `docker compose down -v` و `docker system prune --volumes` استفاده نکن. rollback کد، migration را معکوس نمی‌کند.

## مشکلات واقعی نصب و راه‌حل
- Docker Hub 403: دسترسی registry/mirror معتبر را با docker pull بررسی کن. تنظیمات daemon موجود را کورکورانه بازنویسی نکن.
- Alpine timeout: Dockerfile فعلی ALPINE_MIRROR=https://mirror.arvancloud.ir/alpine دارد و نسخه Alpine را از /etc/alpine-release می‌خواند. آروان در VPS مالک موفق بود؛ دسترسی آینده تضمین نیست.
- Bun: از oven/bun:1-alpine استفاده شده، نه glibc معمولی.
- فضای دیسک: chown فقط روی uploads انجام می‌شود، نه کل node_modules. هنوز همه وابستگی‌های base وارد production می‌شوند؛ حجم زیر 1GB تضمین نشده. برای VPS کوچک ساخت ایمیج خارج سرور گزینه آینده است.

## پذیرش
```bash
curl -fsS http://127.0.0.1:3000/api/v1/ready
sudo invite acceptance --local-only
```
برای دامنه جدید با DNS درست و پورت 80/443: `sudo invite domain example.ir admin@example.ir`؛ سایت موجود را بازنویسی نمی‌کند. برای TLS موجود از وضعیت nginx/certbot مطمئن شو. `sudo invite acceptance` برای پذیرش دامنه. Firebase و ادمین مطابق cli/README.md؛ پرداخت واقعی پیش‌فرض خاموش است. کلیدها خارج ZIP و بکاپ معمولی نگهداری شوند.

نسخه 61 اصلاح‌شده در VPS مالک با migrate exit 0 و app Healthy نصب شد؛ این نتیجه برای نسخه 65 تضمین نیست. تست واقعی TLS، Firebase، پرداخت، restore و گوشی باقی است.

## CLI upgrade
See cli/README.md for replacing /usr/local/bin/invite without rebuilding the app. CLI 0.8.0 supports selecting ZIPs or entering a path.
