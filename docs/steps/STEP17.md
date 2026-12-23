# STEP 17 — UI/UX polish (implementation, pending runtime verification)
- Responsive schema preview and locale-aware transform origin; Persian category labels and clearer primary gallery action.
- Template switching guards against unsaved edits and in-flight saves.
- Audio track keyboard controls, status/error feedback, local file validation (20 MiB), object URL cleanup, stop on unmount, custom track replay.
- Cinematic preview defaults to muted, respects initial OS reduced-motion preference, shows progress, supports stopping automatic scene advancement and manual navigation.
- Existing template definitions and server routes unchanged. Audio controller changed narrowly for playback error handling.
- Verification: TypeScript parser: 71 source files, zero syntax diagnostics. Build and tests attempted but vite/tsx unavailable. No browser, PostgreSQL or Firebase runtime verification.
- Pending: real responsive and audio playback testing, custom audio fade behavior, complete project restore, RSVP deduplication/rate limits, full build and integration tests.
