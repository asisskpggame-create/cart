# STEP29 — Production QA (partial, release blocked)
- Fixed production start script to use local tsx; Docker uses Bun frozen lockfile instead of unlocked npm install (Bun major tag selected; pin digest after verification).
- Compose now passes SQL credentials expected by Drizzle. PostgreSQL init uses current database name. Production startup fails if frontend build is absent.
- Build attempted: vite missing. Test attempted: tsx missing. Typecheck attempted: vite/client missing. Offline dependency install attempted: ENOTCACHED (@eslint/js). No Docker, Bun or PostgreSQL CLI available here.
- Static syntax check with global TypeScript 5.8.3 is not a typecheck. Nine test files exist; E2E, integration, performance and security directories only contain placeholders.
- Release blockers: TypeScript 7 vs typescript-eslint peer range; dependency installation and CI/Docker verification; real database migrations including legacy data; Firebase; media ownership/private access/quota; complete editor recovery and published template/media; RSVP without token; real payment verification/entitlements; browser/mobile visual and audio tests; realistic licensed media assets. Do not deploy commercially until resolved.
- No UI or engine redesign in this step. No live test success claimed.
