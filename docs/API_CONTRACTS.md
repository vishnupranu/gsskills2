# API contracts — Milestone 1: multi-tenant foundation

**Backend:** `encore/` — Encore.ts services + PostgreSQL
**Contract:** `contract/openapi.yaml` (OpenAPI 3.0)
**Frontend client:** `src/lib/api.ts`
**Domain types:** `src/types.ts` (Org, Membership, OrgRole, Permission, Session, TenantContext)

## 1. Architecture

```
encore/                          Encore.ts backend
├── encore.app                   App manifest (gsskills-api)
├── auth/service.ts              signup, signin, signout, me
├── orgs/service.ts              create, get, list, current organization
├── members/service.ts           list, invite, accept, remove members
├── rbac/service.ts              roles, permissions, check, my-permissions
├── lib/                         shared server logic
│   ├── db.ts                    runtime-bound PostgreSQL `sql` client
│   ├── auth.ts                  scrypt passwords, session tokens, currentUserId
│   ├── access.ts                caller resolution, tenant boundary, permission enforcement
│   ├── rbac.ts                  pure RBAC: roles, inheritance, wildcard permissions
│   └── tenant.ts                tenant context helpers
└── migrations/                  PostgreSQL migrations (up/down)
    ├── 001_initial_schema       tenants, users, sessions
    ├── 002_org_memberships      org_memberships
    ├── 003_roles_permissions    org_roles, permissions, role_permissions, user_grants
    └── 004_seed_defaults        permissions, builtin roles, default org + seed owner
```

Services are plain exported async functions annotated `//encore:api public`; the Encore CLI wires routing, the `sql` database client, and migration application at deploy time. The runtime Encore CLI + a PostgreSQL server are required to run the backend (`encore run` / `encore test`); neither is installed in this sandbox, so the contract, migrations and type-checks are the verified artifacts here (see §7).

## 2. Authentication & sessions

- `POST /auth.signup` — creates a `users` row (password hashed with scrypt, stored as `hash:salt`) and a `sessions` row; returns a bearer session token (30-day TTL).
- `POST /auth.signin` — verifies password (constant-time), creates a session, updates `last_signed_in_at`.
- `POST /auth.signout` — deletes the session by token hash.
- `GET /auth.me` — profile + tenant context (active org) + the caller's org memberships.
- Errors: `401 unauthenticated` for invalid/expired sessions; `409 already_exists` for duplicate email.

## 3. Organizations (tenants) & tenant isolation

- `POST /orgs.create` — creates a `tenants` row plus an `owner` membership for the caller.
- `GET /orgs.get`, `GET /orgs.list`, `GET /orgs.current` — read organization data.

**Tenant isolation:** every org-scoped service call resolves the caller from the bearer token, loads the caller's active organization, and requires `ctx.orgId === requested orgId` before any data access (`lib/tenant.requireOrgAccess`). Cross-tenant requests are rejected with `403 permission_denied`. All org-scoped tables carry an `org_id` foreign key to `tenants`, and RLS is enabled on every table as defense in depth. There is no global "all orgs" data path.

## 4. Role-based access control

- `permissions` — system permissions keyed `resource:action` (e.g. `org:write`, `membership:invite`, `*:*`).
- `org_roles` — roles keyed per org (or system-wide when `org_id IS NULL`); builtin roles: `owner`, `admin`, `member`, `guest`.
- `role_permissions` — many-to-many grants.
- `user_grants` — direct permission grants to a user in an org (additive, never subtractive).

Permission resolution (`lib/rbac.resolveOrgPermissions`): direct user grants ∪ resolved role permissions (role permissions + inherited roles + implicit coverage of all weaker builtin ranks). Stronger roles cover weaker ones: owner ⊇ admin ⊇ member ⊇ guest.

Endpoints:
- `GET /rbac.permissions` — all permissions
- `GET /rbac.roles?orgId` — roles visible to an org
- `POST /rbac.roles.create?orgId` — custom role (`role:write` required)
- `GET /rbac.check?orgId&resource&action` — `{ allowed, permissions }`
- `GET /rbac.my-permissions?orgId` — caller's effective permission keys

Frontend mirrors the pure logic in `src/lib/rbac.ts` and exposes it through `Can` and `RequirePermission` guard components.

## 5. Error contract

All failures return `Application/json` bodies shaped `{ message: string, code: string }` using gRPC-style codes (`invalid_argument`, `unauthenticated`, `permission_denied`, `not_found`, `already_exists`, `failed_precondition`, `internal`) mapped to HTTP status 400/401/403/404/409/500 by Encore.

## 6. Frontend integration

`src/lib/api.ts` is a typed fetch client against `VITE_API_BASE_URL` (default Encore port `4000`). It throws `ApiError` (status/code/message) on non-2xx responses. `AuthContext` persists the session token in `localStorage` (`skillora.session.v1`); `OrgContext` persists the active org (`skillora.org.v1`) and loads org, membership, roles and permissions from the backend. When `VITE_API_BASE_URL` is unset the client throws a clear configuration error and AuthSheet falls back to the existing local demo account.

## 7. Verification status (this sandbox)

| Check | Result |
|---|---|
| `encore/` TypeScript (`tsc --noEmit`) | ✅ passes |
| Frontend TypeScript (`tsc --noEmit`) | ✅ passes |
| Vite production build | ✅ passes |
| Vitest unit tests | ✅ 24/24 pass |
| `encore run` / `encore test` | ⚠️ not runnable here — no Encore CLI binary and no PostgreSQL server available in this sandbox |

The OpenAPI spec in `contract/openapi.yaml` is the machine-readable contract; frontend types in `src/lib/api.ts` mirror it by hand.
