# STEP 60 — Deployment acceptance and public catalog privacy

Base: STEP 59 delivered ZIP. Product name not approved: removed the unapproved visible labels from navigation, marketplace, guest footer, metadata and payment description. Used generic Invitation Platform / پلتفرم دعوت‌نامه. Added neutral `invite` CLI command; legacy `eyvan` CLI, /opt/eyvan, Compose project, database identifiers and volume names remain compatible on purpose. No new commercial brand selected.

## Changes
- Production HTTP: hashed Vite static files are cached immutably; SPA HTML is revalidated; missing assets return 404 instead of returning the SPA. Uploaded customer media cache policy unchanged.
- Docker runs Node directly and Node handles SIGTERM/SIGINT with bounded graceful shutdown. Deployment waits bounded for infrastructure readiness and prints migration logs when wait fails.
- New read-only `invite acceptance [--local-only]` checks Compose, loopback port, live readiness, exact migration SQL hashes, upload directory permissions/non-root app, frontend/assets, TLS and Firebase file readability. It reports pending manual checks separately; no payment or mutation is performed.
- P0 found during review: unauthenticated bootstrap previously returned every customer event row, including drafts, and hidden/inactive catalog records and arbitrary settings. Now returns only active categories/assets, published templates in active categories, two allowed public settings and an empty legacy events array. Public invitation sharing by a specific slug and authenticated owner routes remain unchanged.

## Tests newly executed
- TypeScript typecheck and Vite production build: PASS (existing warnings for Vite config and bundle chunk size; not claimed resolved).
- Real local Node production smoke (8 checks): root/neutral title, hashed JS + cache, missing asset 404, SPA deep link, unknown API JSON 404, unauthenticated private route 401, real PG driver failure when DB intentionally absent returns 503, SIGTERM graceful exit. PASS.
- Acceptance wrapper: simulated Compose/HTTP success and wrong migration hash reported FAIL; PASS test. Not actual Docker.
- Public catalog regression: real HTTP server and embedded PostgreSQL-compatible PGlite test fixture; seeded event rows never exposed, draft templates/inactive media/private settings filtered; PASS.
- Bash syntax and CLI alias byte equality: PASS.
- Existing unrelated passing tests were not rerun.

## Real environment still required
No Docker CLI/daemon, native PostgreSQL server or Ubuntu 24.04 available on the execution host (Debian 13). Actual Docker image build, migration on PostgreSQL 16, real pg_dump/restore, Nginx/TLS, Firebase login, live payment, mobile browser, reboot and production acceptance remain pending. The local build does not establish that the VPS is deployed. The Step 57 cloud-review audio/commerce issues were not addressed by this deployment step.
