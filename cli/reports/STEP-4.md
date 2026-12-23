# گزارش استپ ۴: بکاپ و برگشت

## ساخته شد
- `backup`: بکاپ دیتابیس و آپلودها + چک checksum
- `rollback`: تأیید می‌گیرد، بکاپ می‌گیرد و به نسخه‌ی قبل برمی‌گردد. اگر خطا بدهد، نسخه‌ی فعلی می‌ماند.

## تست شد (با Docker و curl ساختگی)
بکاپ، نبود نسخه‌ی قبلی، لغو، rollback موفق و rollback خراب

## تست نشد
بکاپ و restore واقعی دیتابیس

## محدودیت
- `rollback` دیتابیس را برنمی‌گرداند.
- دستور restore روی دیتابیس اصلی در رودمپ نیست. برای تست قابل‌بازیابی بودن بکاپ، `restore-drill.sh` پروژه را بزن:

```bash
cd /opt/eyvan/current
sudo COMPOSE_PROJECT_NAME=eyvan bash scripts/restore-drill.sh /opt/eyvan/backups/NAME
```

## استپ بعد
راهنمای نصب، چک‌لیست تست لینوکس و گزارش نهایی
