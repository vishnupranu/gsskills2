// encore/lib/rbac.ts
// Role-based access control: permission keys, role inheritance, org-scoped resolution.
// Pure logic — no database dependency, so it is fully unit-testable.

export interface Permission {
  key: string;        // e.g. "org:write"
  resource: string;   // e.g. "org"
  action: string;     // e.g. "write"
  description: string;
}

export interface Role {
  id: string;
  key: string;        // e.g. "owner", "admin", "member", "guest"
  name: string;
  permissions: string[]; // direct permission keys
  inherits?: string[];   // role keys this role inherits permissions from
}

/** Builtin role strength, weakest → strongest. Stronger roles implicitly cover weaker ones. */
export const ROLE_RANK: Record<string, number> = {
  guest: 0,
  member: 1,
  admin: 2,
  owner: 3,
};

export function roleRank(key: string): number {
  return ROLE_RANK[key] ?? 0;
}

/**
 * Resolve the complete permission key set for a role:
 * direct permissions + inherited roles + implicit coverage of weaker ranks.
 * Cycle-safe (max depth 8).
 */
export function resolveRolePermissions(role: Role, rolesByKey: Map<string, Role>): string[] {
  const keys = new Set<string>();
  const visit = (rk: string, depth: number): void => {
    if (depth > 8 || keys.has(rk)) return;
    keys.add(rk);
    const r = rolesByKey.get(rk);
    if (!r) return;
    for (const p of r.permissions) keys.add(p);
    for (const inherited of r.inherits ?? []) visit(inherited, depth + 1);
    const rank = roleRank(rk);
    for (const [otherKey, other] of rolesByKey) {
      if (roleRank(otherKey) < rank) {
        for (const p of other.permissions) keys.add(p);
      }
    }
  };
  visit(role.key, 0);
  return [...keys];
}

/**
 * Check whether a permission key set authorizes (resource, action).
 * Supports exact match, resource:* wildcard and *:* super-wildcard.
 */
export function allowed(permissions: string[], resource: string, action: string): boolean {
  const exact = `${resource}:${action}`;
  return (
    permissions.includes(exact) ||
    permissions.includes(`${resource}:*`) ||
    permissions.includes('*:*')
  );
}

/**
 * Org-scoped permission resolution for a user:
 * direct user grants + the active membership's resolved role permissions.
 * Returns an empty set when the user has no active membership in the org.
 */
export function resolveOrgPermissions(input: {
  membership: { roleKey: string; status: string } | null;
  rolesByKey: Map<string, Role>;
  directGrants: string[];
}): string[] {
  const keys = new Set<string>(input.directGrants);
  if (input.membership?.status === 'active') {
    const role = input.rolesByKey.get(input.membership.roleKey);
    if (role) {
      for (const p of resolveRolePermissions(role, input.rolesByKey)) keys.add(p);
    }
  }
  return [...keys];
}
