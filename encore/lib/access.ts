// encore/lib/access.ts
// Session → tenant context resolution and org-scoped permission loading.
// Every call is filtered by the caller's active organization (tenant isolation
// at the service layer; the SQL schema mirrors this with RLS-ready policies).
import { APIError } from 'encore.dev/api';
import { sql } from '../lib/db';
import { currentUserId } from './auth';
import { makeTenantContext, requireOrgAccess, TenantContext } from './tenant';
import { allowed, resolveOrgPermissions, Role } from './rbac';

export interface Caller {
  userId: string;
  roleKey: string | null;
  ctx: TenantContext;
  permissions: string[]; // resolved permission keys for the active org
}

/** Resolve the caller from a bearer token; throws 401 when unauthenticated. */
export async function caller(authorization: string | undefined): Promise<Caller> {
  const userId = await currentUserId(authorization);
  if (!userId) throw APIError.unauthenticated('authentication required');

  const membership = await sql.queryRow<{ org_id: string | null; role_key: string | null; status: string | null }>`
    SELECT m.org_id, m.role AS role_key, m.status
    FROM org_memberships m
    WHERE m.user_id = ${userId} AND m.status = 'active'
    ORDER BY m.created_at ASC
    LIMIT 1
  `;
  const ctx = makeTenantContext(membership?.org_id ?? null, userId);
  const permissions = membership
    ? await loadOrgPermissions(membership.org_id, userId, membership.role_key)
    : [];
  return { userId, roleKey: membership?.role_key ?? null, ctx, permissions };
}

/** Resolve caller + assert access to a specific org (tenant boundary). */
export async function callerForOrg(authorization: string | undefined, orgId: string): Promise<Caller> {
  const c = await caller(authorization);
  requireOrgAccess(c.ctx, orgId);
  return c;
}

/** Throw 403 unless the caller holds (resource:action) in the active org. */
export function requirePermission(caller: Caller, resource: string, action: string): void {
  if (!allowed(caller.permissions, resource, action)) {
    throw APIError.permissionDenied(`missing permission ${resource}:${action}`);
  }
}

/** Load every permission key the user holds in an org: role (incl. inheritance) + direct grants.
 * Returns an empty set when the user has no organization context. */
export async function loadOrgPermissions(
  orgId: string | null,
  userId: string,
  roleKey: string | null,
  rolesByRoleKey?: Map<string, Role>,
): Promise<string[]> {
  if (!orgId) return [];
  const direct = await sql.queryAll<{ key: string }>`
    SELECT p.key
    FROM user_grants g
    JOIN permissions p ON p.id = g.permission_id
    WHERE g.org_id = ${orgId} AND g.user_id = ${userId}
  `;

  let roles: Map<string, Role>;
  if (rolesByRoleKey) {
    roles = rolesByRoleKey;
  } else {
    const roleRows = await sql.queryAll<{ key: string; name: string }>`
      SELECT r.key, r.name FROM org_roles r
      WHERE (r.org_id = ${orgId} OR r.org_id IS NULL)
    `;
    const permRows = await sql.queryAll<{ role_key: string; perm_key: string }>`
      SELECT r.key AS role_key, p.key AS perm_key
      FROM org_roles r
      JOIN role_permissions rp ON rp.role_id = r.id
      JOIN permissions p ON p.id = rp.permission_id
      WHERE (r.org_id = ${orgId} OR r.org_id IS NULL)
    `;
    roles = new Map();
    for (const row of roleRows) roles.set(row.key, { id: row.key, key: row.key, name: row.name, permissions: [] });
    for (const row of permRows) {
      const r = roles.get(row.role_key);
      if (r) r.permissions.push(row.perm_key);
    }
  }

  const membership = { roleKey: roleKey ?? 'guest', status: 'active' };
  return resolveOrgPermissions({ membership, rolesByKey: roles, directGrants: direct.map((d) => d.key) });
}