# Engineering stack and engine ownership
Status: recommended engineering policy, not a dependency migration. Existing owner restrictions in AGENTS.md prevail.

## Existing stack
TypeScript, React 19, Vite 8, Tailwind 4, Express 4, PostgreSQL 16, Drizzle, Zod, Firebase, Node 22, Bun frozen lock, Docker, Bash CLI. Exact dependency ranges are in package.json; do not assume installed versions or upgrade automatically. Preserve modular monolith and single port 3000. No Next.js, microservices, new runtime or database migration without ADR and owner approval.

## Rendering ownership
- Native Konva.Stage in src/features/builder/InvitationStudioEditor.tsx: editing, selection, drag, guides. Keep serializable data independent of Konva nodes. Do not migrate to react-konva merely because installed.
- src/modules/template-engine: canonical portable schema, envelope-design, event-details, stationery, shared DOM/SVG renderers. Reuse shared geometry/material parameters in gallery, studio and guest; no separate incompatible template contracts.
- src/modules/cinematic-engine/CinematicExperienceEngine.tsx: GSAP owns scene timeline and animated transforms; clean up on unmount/replay. usePaperLight owns lighting interaction; avoid two writers on same transform. seal-runtime.ts uses Three.js WebGL for seal; use MeshPhysicalMaterial only when justified, cap DPR, dispose resources, fallback to existing photo/CSS when WebGL fails. Do not convert entire page to WebGL. Use CSS/SVG and licensed/original raster textures for paper edges, lining, contact shadows and folds. Respect reduced motion.
- Motion is optional for UI transitions only, not a second cinematic timeline. No new animation engine. Audio engine and all audio assets locked until explicit owner approval.
- Express validation/controller/service/repository boundaries; server owns auth, ownership, price. PostgreSQL transactions and backwards-compatible migrations only with approval. Preserve /opt/eyvan, volumes, CLI and public API.

## Library decisions
Playwright recommended for browser acceptance (separate small task, dev-only); axe-core optional for accessibility. Sharp optional for media processing only after resource and security review. Zustand/TanStack Query only after evidence existing state/network patterns cannot be maintained; no blanket adoption. No dependency added in this documentation revision. Audit apparently unused react-konva, motion and @google/genai before removal; search dynamic imports and build paths. Check package-lock.json and bun.lock consistency; production uses Bun frozen lock. Never install arbitrary latest versions.

## Architecture microtasks (proposed, not started)
- A.1: inventory import graph and actual entrypoints; one report, no code.
- A.2: map editor state ownership and save/restore contract; no code.
- A.3: extract one pure editor helper, preserve behavior, targeted test.
- A.4: extract one editor UI component, no behavior changes.
- A.5: map cinematic timeline ownership and cleanup; one report.
- A.6: extract one pure cinematic helper, targeted pose test.
- A.7: verify template snapshot consumption; document compatibility and request owner approval before changing API/DB.
- A.8: compare active server.ts routes with src/server/app.ts; report drift only.
- A.9: inventory dependency usage and lockfile consistency; report only.
- A.10: design production image size measurement; no live deployment.
Map these to existing 21.a/21.k/21.l and related IDs before execution; do not duplicate completed work or change current task automatically. Maximum 3 executable files per microtask, docs excluded. Large-file extraction is incremental, no blanket refactor.

## Acceptance and release
Latest source 10.u is PARTIAL. First acceptance: Shamse pilot gallery/studio/guest, closed/open/replay, reduced motion, colors, original and alternate seals, custom artwork, gate exclusion, mobile/desktop. Do not extend pilot until visual approval. Run typecheck/build and relevant tests when dependencies available. Browser acceptance and real device are distinct. Offline command `npm run test:offline` passed 41/41 on Node 22.16.0 in this audit; no full build or live test. Pending tests are release blockers; record actual evidence. Never publish or deploy without approval.


## الزامات معماری
[ARCHITECTURE-RULES.md](ARCHITECTURE-RULES.md) اجباری است. پیشنهادهای A.1 تا A.10 بالا به شناسه‌های 21.a/21.k/21.l و [رودمپ خردشده 21.l](roadmap/21-refactoring.md) نگاشت شوند و دوباره به عنوان وظیفه جدا اجرا نشوند. npm run check:architecture کنترل مستقل از وابستگی نصب‌شده است.
