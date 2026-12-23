# 10.o — تطابق خروجی

پیش‌نمایش مهمان داخل استودیو (بدون خروج از پیش‌نویس)، استفاده از نمایش مشترک اطلاعات مراسم و اصلاح تاریخ ذخیره‌شده آماده شد. PARTIAL تا پذیرش آزمون Docker و مقایسه بصری (docs/qa/10.o.md).

بسته پاکت v1 طبق درخواست مالک آماده شده (PARTIAL؛ docs/ENVELOPE-PACK.md). قبل از پذیرش 10.o، خروجی هر مدل جدید در پیش‌نمایش، ذخیره و لینک مهمان مقایسه شود.
مرجع: docs/roadmap/10.md. آزمون زنده 10.m و 10.n معوق است (docs/qa/10.m.md و docs/qa/10.n.md). باز از قبل: 10.a (PARTIAL) و 21.b (PARTIAL؛ ساعت مراسم و پیش‌فرض‌های سرور نیازمند تأیید).

## در انتظار تأیید مالک
- **مهم (21.b):** استودیو مشخصات مراسم را ذخیره نمی‌کند و مهمان مقدار نمونه می‌بیند.
- (21.d) snapshot نسخه‌ی قالب استفاده نمی‌شود.
- (21.c) اصلاح شد (PARTIAL)؛ آزمون در برنامه‌ی واقعی باقی است.
- (21.e، کم) دو بار بودن تنظیم سرور.
- تاریخ‌های نمونه، بیت طاق، کمان‌های MODERN_BOLD.
- (21.f، کم) درج قالب و نسخه بدون تراکنش.
- (21.g) قفل آپلود پس از توقف ناگهانی باقی می‌ماند.

## 10.p — Envelope personalization (PARTIAL)
Personal wax and paper finish code prepared; pending Docker and visual acceptance. Prior 10.o acceptance remains open. Next focus: envelope personalization and editing experience. See docs/qa/10.p.md.

## 10.p.1 — Original photo wax restoration (PARTIAL)
Default photo restored; other seal modes optional. Pending Docker and browser acceptance. See docs/qa/10.p-photo-seal.md.

## 10.q — Envelope decorations (PARTIAL)
Lining, trim and ribbon code complete; prior photo restoration included. Pending Docker and browser acceptance. See docs/qa/10.q.md.

## 10.r — Personal envelope artwork (PARTIAL)
Upload and crop code prepared; prior photo and decoration adjustments included. Pending Docker and browser acceptance. See docs/qa/10.r.md.

## 10.s — Envelope lookbook (PARTIAL)
Ready looks and independent motifs prepared. Previous changes integrated. Pending Docker and browser acceptance. See docs/qa/10.s.md.

## 10.t — Envelope visual quality (PARTIAL)
Baseline visually inspected; improved candidate awaits installation and actual browser review before expanding features. See docs/qa/10.t.md.


## 10.u - Shamse physical-paper pilot (PARTIAL)
First scoped envelope material/edge and seal-release pass. 41 offline tests passed; Docker build and actual visual QA pending. See docs/qa/10.u.md.


## کنترل معماری برای ادامه همین کار
قبل و بعد تغییر کد npm run check:architecture را اجرا کن و قوانین docs/ARCHITECTURE-RULES.md را رعایت کن. کار جاری 10.u همچنان PARTIAL است؛ به علت اضافه شدن guard پذیرش بصری تکمیل‌شده محسوب نمی‌شود. برنامه 21.l برای بازآرایی‌های مستقل در docs/roadmap/21-refactoring.md قرار دارد.
