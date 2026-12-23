# STEP 61 — payment, media, audio and final local stabilization

Base: STEP60; retained its privacy fix, neutral display names and CLI. Adopted and verified prepared STEP57 fixes against latest source.
- Checkout now reserves a REQUESTING order in a short transaction with coupon quota and authoritative amount; network request/verify outside transaction. PENDING orders retain their price/coupon; stale REQUESTING reservations are released on linked checkout/coupon use. Callback is idempotent and only verified orders become PAID. Coupon field and price breakdown shown in studio.
- Authenticated rate buckets use UID; unauthenticated use IP. The STEP59 one-proxy config remains.
- Media cache private max-age=300 must-revalidate, ETag and range support; no shared caching. UUID access is a bearer URL.
- Four original synthesized, multivoice MP3s (104, 123, 110, 72 seconds), no third-party recordings. Project-authored generator included; no stock or musician recording claimed. Existing catalog metadata corrected with idempotent data-only migration, preserving customized record titles. GainNode handles uploaded and bundled audio volume/fades; lookahead fallback scheduler uses AudioContext time.
- Old docs archived, all available STEP notes moved under docs/steps. No artificial progress percentages.

## Verified in this pass
- TypeScript typecheck and production Vite build: pass (existing build warnings).
- Changed checkout tests: owner, quote, callback replay, publication and guest design; coupon limit, unlocked network call, concurrent checkout, gateway failure/release, abandoned request: pass with PGlite + mocked gateway.
- Proxy separate client buckets, spoofed header direct mode, media 304/206: pass, actual HTTP.
- MP3 file decode/metadata durations ffprobe: pass all four.
- Chromium real playback: built-in and upload with simulated read-only volume; gain, offset, fade, pause/resume and cleanup pass. Test fixture scripts/audio-browser-smoke.py. This is not a real iPhone test.
- Music migration applied twice in embedded PostgreSQL-compatible fixture: pass with custom titles retained.
- Earlier unrelated passing tests not rerun.

## Remaining
No native Docker, physical iOS/Android, live Firebase or real gateway. Need final VPS acceptance, financial reconciliation of PENDING orders, independent security and listening review. Do not mark as approved production. See STATUS.md and KNOWN-ISSUES.md.
