# Source audit — invitation-12.23
Static targeted inspection of ZIP, package.json, entrypoints, engine directories, current task, architecture and selected QA/roadmap files. Not a complete line-by-line audit or security certification.

- Current task: 10.u Shamse physical-paper pilot PARTIAL; prior 10.o parity and other acceptance remain open.
- 41/41 offline tests independently passed on Node 22.16.0. No full typecheck/build/Docker/browser/device run.
- Large files: InvitationStudioEditor.tsx 2335 lines; invite.service.ts 1237; database-tables.ts 1106; PublicInvitationLayout.tsx 1094; CinematicExperienceEngine.tsx 851; LuxuryLandingAndMarketplace.tsx 507. Split only in scoped tasks; architecture specs may be declarative and need not be split solely by size.
- QA 21.d reports snapshot written but not consumed; reverify against current source before fixing, owner approval required for API/DB changes. QA 21.b event-details issue has later partial fixes; verify current behavior rather than assume old report remains true.
- Dockerfile copies full node_modules from base including dev dependencies; measure before optimizing. Node 22 + Bun frozen lock and Arvan mirror preserved.
- ZIP contains a legacy non-ASCII filename with local/central header mismatch reported by unzip; original entry retained, no runtime changes.
- See ENGINEERING-STACK.md for recommended technology ownership and small tasks.
