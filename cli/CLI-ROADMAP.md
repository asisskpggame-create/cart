# رودمپ CLI لینوکس «ایوان»

وضعیت: کد استپ‌های ۱ تا ۵ نوشته شده است. تست واقعی Docker روی لینوکس هنوز انجام نشده است.

## گزارش بررسی پروژه (cart-main step56)

- برنامه با Node 22، Express و PostgreSQL 16 است و `compose.production.yml` دارد. CLI روی همین Docker Compose سوار می‌شود.
- اسکریپت‌های `deploy.sh`، `backup.sh`، `verify-backup.sh` و `restore-drill.sh` موجودند و دوباره استفاده می‌شوند.
- اپ روی `127.0.0.1:3000` بالا می‌آید و مسیر سلامت آن `/api/v1/health` است.
- **خطر داده:** اگر هر نسخه در پوشه‌ی جدا باشد، Compose برای آن volume جدا می‌سازد و دیتابیس خالی دیده می‌شود. CLI باید همیشه نام پروژه‌ی ثابت `eyvan` را بدهد.
- **ایمیج:** تگ `eyvan:step48-rc` ثابت است. برای rollback باید نسخه‌ی قبلی دوباره build شود یا تگ جدا بگیرد.
- **Migration:** برگشت خودکار ندارد. قبل از هر آپدیت بکاپ لازم است.

## ساختار روی سرور

مسیر پیش‌فرض `/opt/eyvan` است و با `EYVAN_HOME` عوض می‌شود.

```
/opt/eyvan/
  updates/     ← زیپ آپدیت جدید را اینجا بگذار
  releases/    ← هر نسخه در پوشه‌ی خودش
  current      ← لینک به نسخه‌ی فعال
  shared/      ← فایل .env.production (در آپدیت دست نمی‌خورد)
  backups/
  logs/
```

## دستورها

| دستور | کار |
|---|---|
| `eyvan doctor` | چک Docker، پورت، دیسک و env |
| `eyvan install <zip>` | نصب اولیه |
| `eyvan start / stop / restart` | کنترل سرویس |
| `eyvan status` | وضعیت، نسخه و سلامت |
| `eyvan logs [-f]` | دیدن لاگ |
| `eyvan update` | نصب جدیدترین زیپ داخل `updates/` |
| `eyvan rollback` | برگشت کد به نسخه‌ی قبل |
| `eyvan backup` | بکاپ دیتابیس و آپلودها |
| `eyvan version / help` | نسخه و راهنما |

## استپ‌ها (هر کدام سبک و قابل تست)

### استپ ۱: هسته
- [x] فایل `cli/eyvan` (Bash)، مسیرها، `help`، `version`، `doctor`
- تست: `./cli/eyvan doctor`

### استپ ۲: نصب و کنترل
- [x] `install`، `start`، `stop`، `restart`، `status`، `logs`
- تست: نصب، باز شدن مسیر سلامت، ریستارت

### استپ ۳: آپدیت
- [x] خواندن زیپ از `updates/` و چک سلامت آن
- [x] بکاپ، build، migration، سوییچ و چک سلامت
- [x] در صورت خطا، برگشت کد به نسخه‌ی قبل
- تست: یک زیپ سالم و یک زیپ خراب

### استپ ۴: بکاپ و برگشت
- [x] `backup` و `rollback`
- تست: بکاپ، آپدیت، rollback و سالم ماندن داده

### استپ ۵: تحویل
- [x] `cli/README.md` فارسی و چک‌لیست تست لینوکس
- [x] گزارش نهایی

در پایان هر استپ، گزارشی در `cli/reports/STEP-N.md` نوشته می‌شود: چه ساخته شد، چه تست شد و چه چیزی تست نشد.

## پیش‌نیاز تست روی سیستم تو

- اوبونتو یا دبیان (پیشنهاد)
- Docker و Docker Compose v2
- `unzip` و `curl`

در محیط من Docker نصب نیست. اجرای واقعی کانتینرها را باید روی لینوکس خودت تست کنی.

## CLI 0.8.0
Categorized menu and selected ZIP updates; local mocked tests passed, VPS pending.
