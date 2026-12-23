# STEP45 — Security & Privacy (partial)
- Shared filesystem atomic per-user directory lock serializes quota checks across processes. Five-second timeout fails closed. After abrupt process death, an orphan lock requires operator removal only after verifying no writer is active. Not a distributed lock for independent storage volumes.
- Media responses disable caching and set no-referrer; dotfiles denied. Media URLs remain public bearer-like URLs; authenticated private delivery and published-reference authorization remain open. No claim of private access control.
- Added independent child-process quota regression test. Offline suite: 12 passed. Full build/browser tests not run.
