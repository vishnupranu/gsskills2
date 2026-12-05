// encore/rbac/service.ts
// Roles and permissions: list, create role, check, my-permissions.
import { Header, APIError } from 'encore.dev/api';
import { sql } from '../lib/db';
import { caller, callerForOrg, loadOrgPermissions, requirePermission } from '../lib/access';
import { allowed } from '../lib/rbac';

export interface Permission {
  key: string;
  resource: string;
  action: string;
  description: string;
}

export interface Role {
  id: string;
  key: string;
  name: string;
  description: string | null;
  builtin: boolean;
  permissionKeys: string[];
}

//encore:api public
export async function permissions(): Promise<{ permissions: Permission[] }> {
  const rows = await sql.queryAll<{ key: string; resource: string; action: string; description: string }>`
    SELECT key, resource, action, description FROM permissions ORDER BY resource, action
  `;
  return { permissions: rows };
}

export interface RolesParams {
  orgId?: string;
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function roles(params: RolesParams): Promise<{ roles: Role[] }> {
  const c = await caller(params.accessToken);
  const orgId = params.orgId ?? c.ctx.orgId;
  if (!orgId) throw APIError.invalidArgument('organization is required');
  requirePermission(c, 'role', 'read');

  const roleRows = await sql.queryAll<{ key: string; name: string; description: string | null; builtin: boolean }>`
    SELECT r.key, r.name, r.description, r.builtin
    FROM org_roles r
    WHERE r.org_id = ${orgId} OR r.org_id IS NULL
    ORDER BY r.builtin DESC, r.name
  `;

  const permRows = await sql.queryAll<{ role_key: string; perm_key: string }>`
    SELECT r.key AS role_key, p.key AS perm_key
    FROM org_roles r
    JOIN role_permissions rp ON rp.role_id = r.id
    JOIN permissions p ON p.id = rp.permission_id
    WHERE (r.org_id = ${orgId} OR r.org_id IS NULL)
  `;

  const permsByRole = new Map<string, string[]>();
  for (const row of permRows) {
    const list = permsByRole.get(row.role_key) ?? [];
    list.push(row.perm_key);
    permsByRole.set(row.role_key, list);
  }

  return {
    roles: roleRows.map((r) => ({
      id: r.key,
      key: r.key,
      name: r.name,
      description: r.description,
      builtin: r.builtin,
      permissionKeys: permsByRole.get(r.key) ?? [],
    })),
  };
}

export interface CreateRoleParams {
  orgId: string;
  name: string;
  key: string;
  permissionKeys: string[];
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function createRole(params: CreateRoleParams): Promise<Role> {
  const c = await callerForOrg(params.accessToken, params.orgId);
  requirePermission(c, 'role', 'write');

  if (!/^[a-z][a-z0-9_]*$/.test(params.key)) {
    throw APIError.invalidArgument('key must be lowercase, alphanumeric or underscores');
  }

  const existing = await sql.queryRow<{ id: string }>`SELECT id FROM org_roles WHERE org_id = ${params.orgId} AND key = ${params.key}`;
  if (existing) throw APIError.alreadyExists('role key already exists in this organization');

  const validKey = /^[a-z][a-z0-9_]*$/;
  if (!validKey.test(params.key)) {
    throw APIError.invalidArgument('key must be lowercase, alphanumeric or underscores');
  }
  const validPerm = /^[a-z]+:[a-z]+(?::[a-z]+)?$|^\*:[a-z]+$|^\*:\*$/;
  const unknown = params.permissionKeys.filter((k) => !validPerm.test(k));
  if (unknown.length) throw APIError.invalidArgument('unknown permission keys');

  await sql.exec`
    INSERT INTO org_roles (org_id, name, key, description, builtin)
    VALUES (${params.orgId}, ${params.name.trim()}, ${params.key}, ${null}, ${false})
  `;
  const role = await sql.queryRow<{ id: string }>`SELECT id FROM org_roles WHERE org_id = ${params.orgId} AND key = ${params.key}`;
  if (!role) throw APIError.internal('failed to create role');

  for (const permKey of params.permissionKeys) {
    const perm = await sql.queryRow<{ id: string }>`SELECT id FROM permissions WHERE key = ${permKey}`;
    if (perm) {
      await sql.exec`INSERT INTO role_permissions (role_id, permission_id) VALUES (${role.id}, ${perm.id})`;
    }
  }

  return { id: role.id, key: params.key, name: params.name, description: null, builtin: false, permissionKeys: params.permissionKeys };
}

export interface CheckParams {
  orgId: string;
  resource: string;
  action: string;
  accessToken?: Header<'authorization'>;
}
export interface CheckResponse {
  allowed: boolean;
  permissions: string[];
}

//encore:api public
export async function check(params: CheckParams): Promise<CheckResponse> {
  const c = await callerForOrg(params.accessToken, params.orgId);
  const permissions = await loadOrgPermissions(params.orgId, c.userId, c.roleKey);
  const ok = allowed(permissions, params.resource, params.action);
  return { allowed: ok, permissions };
}

export interface MyPermissionsParams {
  orgId: string;
  accessToken?: Header<'authorization'>;
}
export interface MyPermissionsResponse {
  keys: string[];
}

//encore:api public
export async function myPermissions(params: MyPermissionsParams): Promise<MyPermissionsResponse> {
  const c = await callerForOrg(params.accessToken, params.orgId);
  const keys = await loadOrgPermissions(params.orgId, c.userId, c.roleKey);
  return { keys };
}
