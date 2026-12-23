# STEP48 — Release candidate preparation (not production approved)
Added fail-closed automated release check, deployment typecheck before database startup/migration, and updated image tag to step48-rc. No version promotion to stable. Run `bash scripts/release-check.sh` after installing locked dependencies and configuring the test database. Never run tests against production data.

Release blockers: full typecheck/build/test suite, live browser/mobile acceptance, private media authorization, real PostgreSQL restore, Firebase, real payment and coupon integration, security review, real visual/audio quality validation. Automated checks alone do not authorize production release.
