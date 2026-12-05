# Tasks

Status legend: `[x]` done · `[~]` in progress · `[ ]` pending. Run `node scripts/gs.mjs tasks` to list open items.

## 🏁 Milestone 1 — Multi-tenant foundation (done)

- [x] Repository architecture: `encore/` backend, `contract/`, PostgreSQL migrations, frontend API client + contexts + RBAC guards
- [x] Encore.ts services: auth, orgs, members, rbac (type-checked against `encore.dev`)
- [x] PostgreSQL migrations 001–004: tenants, users, sessions, memberships, roles, permissions, grants, seed data
- [x] Authentication: scrypt password hashing, bearer sessions, sign-up/sign-in/sign-out/me
- [x] Tenant isolation: service-layer org boundary enforcement; RLS enabled on all tables
- [x] RBAC: roles, permissions, role inheritance, wildcard grants, org-scoped resolution
- [x] Frontend: typed API client, AuthContext, OrgContext, `Can` / `RequirePermission` guards
- [x] Tests: 24 Vitest tests (RBAC, auth, tenant isolation, API client) — all passing
- [x] API contract: `contract/openapi.yaml` + `docs/API_CONTRACTS.md`

## ✅ Done

- [x] Locked app shell (fixed top bar, left rail, right rail, bottom tabs; only the centre scrolls)
- [x] Container-query responsive layout + Web / Tablet / Mobile device preview
- [x] 14 course types with colour tones, icons and type-specific CTAs and metadata
- [x] 2,000-course catalogue (28 curated + 1,972 generated, deterministic)
- [x] Infinite scroll + "Load more" pagination; search with highlighting; sort; grid/list
- [x] Share form with live preview; 21 channels incl. WhatsApp phone targeting; native share
- [x] Course detail drawer / bottom sheet with syllabus accordion and quick share
- [x] Enrolment, progress, completion → certificate (PNG download, Add to LinkedIn)
- [x] Live & upcoming sessions with reminders and seat meters
- [x] Universal accounts: email, Google/Apple (demo), guest; roles learner/instructor/admin
- [x] PayPal checkout (sandbox) with coupons, order history and demo fallback
- [x] Light/dark theme, reduced-motion switch, toasts, skeletons, empty states
- [x] GS brand logo (SVG) + favicon
- [x] Design-system page
- [x] CI (Node 20/22), GitHub Pages deploy, tagged releases, Dependabot, PR template
- [x] CLI (`scripts/gs.mjs`): doctor, pipeline, size, tasks, env, clean
- [x] README, ARCHITECTURE, DESIGN_SYSTEM, SKILLS, AGENTS, CONTRIBUTING, CHANGELOG

## 🚧 In progress

- [~] Accessibility audit (focus order in sheets, live-region announcements for toasts)
- [~] Bundle optimisation (lazy-load PayPal + certificate renderer)

## 📋 Pending

- [ ] Server-side PayPal order creation/capture + webhook verification (required for production)
- [ ] Real auth provider (Auth0 / Clerk / Supabase / Firebase) replacing the local demo auth
- [ ] Backend API + database for catalogue, enrolments, orders and certificates
- [ ] Instructor studio: create / edit / publish courses
- [ ] Team admin console: seats, invoices, reporting
- [ ] Video / audio player with resume position and captions
- [ ] Course reviews and ratings submission
- [ ] i18n (EN, ES, FR, AR with RTL)
- [ ] PWA: service worker, offline catalogue, install prompt
- [ ] Unit tests (Vitest) for share-link builders, search and store reducers
- [ ] E2E tests (Playwright) for share, checkout and certificate flows in CI
- [ ] Open Graph image generation per course for richer link previews
- [ ] Analytics events (share clicks per channel, checkout funnel)
- [ ] Lighthouse CI budget (performance ≥ 90, accessibility ≥ 95)
