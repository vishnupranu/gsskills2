// src/lib/rbac.ts
// Client-side RBAC helpers mirroring encore/lib/rbac.ts. Used by UI guards
// (Can, RequirePermission) so permission checks work offline against the
// permissions resolved from the backend.
export const ROLE_RANK: Record<string, number> = { guest: 0, member: 1, admin: 2, owner: 3 };

export function roleRank(key: string): number {
  return ROLE_RANK[key] ?? 0;
}

/** Check whether a permission key set authorizes (resource:action). */
export function allowed(permissions: string[], resource: string, action: string): boolean {
  const exact = `${resource}:${action}`;
  return (
    permissions.includes(exact) ||
    permissions.includes(`${resource}:*`) ||
    permissions.includes('*:*')
  );
}
