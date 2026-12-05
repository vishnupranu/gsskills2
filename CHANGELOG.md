# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/), versioning: [SemVer](https://semver.org/).

## [1.1.0] — Milestone 1: multi-tenant foundation

### Added
- `encore/` — Encore.ts backend: auth, organizations, members and RBAC services with scrypt password hashing, bearer sessions and org-scoped access control
- `encore/migrations/` — PostgreSQL migrations 001–004: tenants, users, sessions, org memberships, roles, permissions, grants, seed data (builtin roles owner/admin/member/guest, default GS Academy org)
- `contract/openapi.yaml` — OpenAPI 3.0 API contract; `docs/API_CONTRACTS.md` — human-readable contract and security model
- `src/lib/api.ts` — typed fetch client for the backend; `src/lib/rbac.ts` — client-side permission checks
- `src/contexts/AuthContext.tsx`, `src/contexts/OrgContext.tsx` — session + active-org context (localStorage persisted)
- `src/components/rbac/Can.tsx`, `src/components/rbac/RequirePermission.tsx` — RBAC guard components
- `src/types.ts` — Org, Membership, OrgRole, Permission, Session, TenantContext types
- `scripts/gs.mjs test` + `npm run test`; Vitest suite with 24 passing tests
- `vite.config.ts`/`tsconfig.json` unchanged; `encore/tsconfig.json` for backend type-checks

### Changed
- `App.tsx` — app wrapped in `AuthProvider` + `OrgProvider`
- `AuthSheet.tsx` — sign-up/sign-in call the backend API when configured, with local-demo fallback
- `TASKS.md` — Milestone 1 section added

## [1.0.0] — 2026

### Added
- GS Academy brand: GS ring logo (SVG), favicon, central `config/brand.ts`.
- 2,000-course catalogue (28 curated + 1,972 generated) across 14 course types and 9 categories.
- Infinite scroll and "Load more" paging on Discover.
- Universal accounts: email, Google/Apple (demo), guest; roles learner / instructor / team admin.
- PayPal checkout (sandbox) with coupons, order history and a demo-payment fallback.
- Design-system page.
- CI (Node 20/22), GitHub Pages deploy, tagged releases, Dependabot, PR template.
- CLI `scripts/gs.mjs` (doctor, pipeline, size, tasks, env, clean).
- Docs: README, ARCHITECTURE, DESIGN_SYSTEM, TASKS, SKILLS, AGENTS, CONTRIBUTING.

## [0.1.0]

### Added
- Locked responsive shell with Web / Tablet / Mobile device preview.
- Course cards, detail drawer, share composer with 21 channels incl. WhatsApp.
- Learning, Live, Saved, Certificates, Share hub and Profile views; light/dark themes.
