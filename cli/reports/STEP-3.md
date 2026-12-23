# گزارش استپ ۳: آپدیت

## ساخته شد
`eyvan update`: جدیدترین زیپ `updates/` ← چک زیپ ← بکاپ ← build و migration ← چک سلامت ← سوییچ.
- موفق: زیپ به `updates/applied/` می‌رود.
- ناموفق: نسخه‌ی قبلی دوباره deploy می‌شود و زیپ سر جایش می‌ماند.

## تست شد (با Docker و curl ساختگی)
- آپدیت سالم، build خراب (برگشت به قبلی)، زیپ خراب، پوشه‌ی خالی

## تست نشد
- build، migration و بکاپ واقعی

## محدودیت
برگشت فقط کد را برمی‌گرداند، نه دیتابیس را. بکاپ قبل از آپدیت در `backups/` است.

## تست روی لینوکس تو
```bash
sudo cp NEW.zip /opt/eyvan/updates/
sudo ./cli/eyvan update
sudo ./cli/eyvan status
```

## استپ بعد
دستورهای `backup` و `rollback`
