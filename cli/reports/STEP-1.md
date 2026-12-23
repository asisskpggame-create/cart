# گزارش استپ ۱: هسته‌ی CLI

## ساخته شد
- `cli/eyvan` با دستورهای `help`، `version` و `doctor`
- مسیر روت `/opt/eyvan` (قابل تغییر با `EYVAN_HOME`)
- خروجی CLI انگلیسی است، چون ترمینال لینوکس فارسی را معمولاً به‌هم‌ریخته نشان می‌دهد.

## تست شد (سندباکس)
- `bash -n`، `help`، `version` (با و بدون اپ)، دستور ناشناس (کد خروج ۲)
- `doctor`: نبود Docker و خالی بودن `POSTGRES_PASSWORD` را درست گزارش داد.

## تست نشد
- حالت موفق Docker و Compose (در سندباکس نصب نیست)
- پر بودن پورت ۳۰۰۰ و کم بودن فضای دیسک

## تست روی لینوکس تو
از داخل پوشه‌ای که زیپ را باز کرده‌ای:

```bash
chmod +x cli/eyvan
./cli/eyvan help
./cli/eyvan doctor
```

## استپ بعد
`install`، `start`، `stop`، `restart`، `status`، `logs`
