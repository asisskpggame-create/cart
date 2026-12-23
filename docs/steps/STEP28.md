# STEP28 — Commerce hardening (partial)
- Orders default to PENDING via a forward migration; existing rows unchanged.
- Validate coupon code and integer discount (5–90%) server-side; default validity 90 days.
- Exclude seed-owner orders from revenue; display customer email when available.
- Localize order statuses, empty state and admin failure feedback.
- No gateway integration, checkout, payment verification or entitlement enforcement implemented. Existing sample records may still appear in admin. Migration and build require real dependencies and database.
