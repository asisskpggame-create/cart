# STEP 59 — Ubuntu CLI and deployment hardening

Source: eyvan-step58-admin.zip. App design and payment engine unchanged.
Changes:
- CLI 0.6.0; 20-option interactive menu, guarded Ubuntu 24.04 apt setup, domain configuration/random DB secret.
- Explicit Nginx/Certbot setup, single trusted proxy setting and forwarded header replacement.
- Firebase credential mount (read-only), service-account installer, explicit admin revocation with parameterized SQL.
- Deployment readiness endpoint verifies SELECT 1 via a dedicated bounded PostgreSQL pool; HTTP 503 on failure.
- Exclusive flock for mutations; validated ZIP entries/CRC; atomic symlink replacement; release-specific image tag; verification of exact backup; old release compatibility.
- Disk report, confirmed pruning with current/previous protected, verified backup retention and disposable restore check.
- Updated CLI instructions and release check.

Tests actually run:
- Syntax: each Bash script via bash -n (pass).
- Python CLI regression tests: 4 pass, including fixture install/update/failure/rollback/backup/prune, path traversal and symlink rejection, configuration permission, lock, bad readiness response. Docker and HTTP intentionally mocked.
- Node HTTP readiness and proxy tests: 2 pass (mock SQL probe, real HTTP listener).
- TypeScript typecheck: pass.
- Existing already-passing suites not rerun as user requested.
- No Docker daemon or Ubuntu 24.04 environment is available here; current host Debian. Actual image build, migration, TLS, Firebase login, admin revocation SQL, reboot and restoration require VPS acceptance. No claim of production approval.

Safety: rollback is code only, backup isn't atomic across media/DB, no automatic destructive volume management, credentials excluded from normal backups, explicit prune, no firewall changes. Existing cloud-review items unrelated to deployment (audio, payment transaction/coupons, media caching) are not represented as fixed by Step 59.
