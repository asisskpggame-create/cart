# STEP42 — stabilization (partial)
- npm ci offline failed ENOTCACHED; online failed DNS EAI_AGAIN. No full build/typecheck or Docker runtime verification.
- Added dependency-free Node 22 test command and media ownership/quota regression test; 9 tests passed, zero failed.
- Missing media no longer counts against quota; missing media cannot be accepted by ownership validation. Existing legacy policy and public GET remain unchanged. Single-process quota only.
- Reject unsafe numeric payment reference IDs to avoid precision loss.
- Deployment explicitly checks migration exit code before app startup; shell syntax checked, Docker not installed.
- Ignore uploaded media in Git; allow production example env file.
- Remaining: full build, browser tests, actual payment/database/Firebase, private media, distributed quota, restore drill and visual/audio acceptance. Not production approved.
