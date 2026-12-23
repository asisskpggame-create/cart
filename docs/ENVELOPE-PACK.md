# Envelope pack v1 — PARTIAL (browser and Docker acceptance pending)

## Scope
- Studio > قالب و لایه‌ها > پاکت و حرکت: five motion presets, independent double-gate and fold controls, floating, petals/hearts/confetti, envelope and lining colors, duration, easing, extraction zoom.
- Three catalog variants: Folded Ivory Letter, Rose Double Gate, Celebration Envelope. They inherit the base template price, card artwork, and editable layers; no new external graphic or music was imported.
- The optional `openingSequence.design` fields persist via existing validated draft save/recovery and guest design APIs. Old templates retain their previous defaults.
- Portable `eyvan-template-v1` JSON imports editable layers and opening settings into the same selected base template. No arbitrary HTML/JS, SVG code, cross-account media or custom audio is imported. Exported photo placeholders require freshly uploaded images.
- Run `npx tsx src/server/db/seed/envelope-pack.seed.ts` in the app container after the base catalog exists, tests and build pass. It adds only the three new slugs transactionally; existing rows are not updated or deleted. New installations include the variants in the normal seed.

## Reference review
Local `file/3D-Love-Letter-main`, `animated-envelope-main`, `wedding-invite-main` (MIT code). The floating, fold, gate and particle concepts were independently implemented using existing React/GSAP/CSS; no upstream code, copyrighted artwork, personal photos or media copied. No new dependency. Original folders and ZIPs remain untouched. `.dockerignore` excludes `file/` from future images.

## Acceptance checklist
- [ ] Existing five templates: opening/playback/replay/rewind, seal and final card on desktop and 320/390px mobile.
- [ ] All three new variants: check overlap, double hinges, fold alignment and responsive size, optional effects and pause/reduced-motion.
- [ ] Edit motion and layers, save/reload draft, open preview, publish and compare the guest view (step 10.o remains open).
- [ ] Export JSON from a selected base, re-import, verify layer editability; reject wrong-base and malformed/oversize files and external URLs.
- [ ] Confirm all three catalog rows are present; rerun seed; count unchanged; old prices and data unchanged.
- [ ] Typecheck, Vite build, schema tests, readiness and actual visual review inside Docker.

Local validation: 23 existing offline tests + 3 envelope logic tests passed; TS/TSX syntax checked using esbuild. Docker engine permission denied in the agent environment; schema tests, full typecheck, live visual review and DB installation must be performed on the user's Docker session.
