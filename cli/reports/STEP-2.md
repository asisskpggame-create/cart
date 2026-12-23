# گزارش استپ ۲: نصب و کنترل سرویس

## ساخته شد
- `install`، `start`، `stop`، `restart`، `status`، `logs`
- نام ثابت Compose (`eyvan`) تا داده بین نسخه‌ها گم نشود
- `.env.production` در `shared/` می‌ماند

## تست شد (با Docker و curl ساختگی)
- نصب مرحله‌ی اول (ساخت env) و دوم (اجرای `deploy.sh`)
- رد کردن رمز خالی، نصب دوباره و زیپ خراب
- ترتیب دستورهای Docker، و مسیر دارای فاصله

## تست نشد
- build واقعی، typecheck داخل کانتینر، migration و health واقعی

## تست روی لینوکس تو
`PROJECT.zip` همان زیپ پروژه است.

```bash
sudo ./cli/eyvan install PROJECT.zip   # فایل env را می‌سازد
sudo nano /opt/eyvan/shared/.env.production
sudo ./cli/eyvan install PROJECT.zip   # نصب اصلی
sudo ./cli/eyvan status
sudo ./cli/eyvan restart
```

برای تست روی همان سیستم: `APP_URL=http://localhost:3000` و یک `POSTGRES_PASSWORD` دلخواه.

## استپ بعد
`update` از پوشه‌ی `updates/`
