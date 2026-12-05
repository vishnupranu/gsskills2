import { describe, expect, it } from 'vitest';
import { allowed, resolveOrgPermissions, resolveRolePermissions, roleRank } from './rbac';

const roles = new Map<string, { id: string; key: string; name: string; permissions: string[]; inherits?: string[] }>([
  ['guest', { id: 'r1', key: 'guest', name: 'Guest', permissions: ['org:read', 'membership:read', 'role:read', 'permission:read'] }],
  ['member', { id: 'r2', key: 'member', name: 'Member', permissions: ['org:read', 'membership:read', 'role:read', 'permission:read', 'user:read'], inherits: ['guest'] }],
  ['admin', { id: 'r3', key: 'admin', name: 'Admin', permissions: ['org:write', 'membership:write', 'membership:invite', 'user:write'], inherits: ['member'] }],
  ['owner', { id: 'r4', key: 'owner', name: 'Owner', permissions: ['org:delete', 'role:write'], inherits: ['admin'] }],
]);

describe('roleRank', () => {
  it('ranks builtin roles weakest → strongest', () => {
    expect(roleRank('guest')).toBeLessThan(roleRank('member'));
    expect(roleRank('member')).toBeLessThan(roleRank('admin'));
    expect(roleRank('admin')).toBeLessThan(roleRank('owner'));
    expect(roleRank('missing')).toBe(0);
  });
});

describe('resolveRolePermissions', () => {
  it('merges direct permissions, inheritance and weaker-rank coverage', () => {
    const perms = resolveRolePermissions(roles.get('owner')!, roles);
    expect(perms).toContain('org:delete');      // direct
    expect(perms).toContain('membership:invite'); // inherited via admin → member
    expect(perms).toContain('org:read');        // weaker rank (guest) coverage
    expect(perms).not.toContain('teleport:mars');
  });
  it('is cycle-safe', () => {
    const cyclic = new Map([['a', { id: 'a', key: 'a', name: 'A', permissions: ['x:*'], inherits: ['b'] }], ['b', { id: 'b', key: 'b', name: 'B', permissions: ['y:*'], inherits: ['a'] }]]);
    expect(() => resolveRolePermissions(cyclic.get('a')!, cyclic)).not.toThrow();
  });
});

describe('allowed', () => {
  it('matches exact, wildcard and super-wildcard permissions', () => {
    expect(allowed(['org:write'], 'org', 'write')).toBe(true);
    expect(allowed(['org:*'], 'org', 'delete')).toBe(true);
    expect(allowed(['*:*'], 'anything', 'any')).toBe(true);
    expect(allowed(['org:read'], 'org', 'write')).toBe(false);
  });
});

describe('resolveOrgPermissions', () => {
  it('combines active membership role permissions with direct grants', () => {
    const perms = resolveOrgPermissions({
      membership: { roleKey: 'admin', status: 'active' },
      rolesByKey: roles,
      directGrants: ['audit:read'],
    });
    expect(perms).toContain('membership:invite'); // from admin role
    expect(perms).toContain('audit:read');        // direct grant
    expect(perms).toContain('org:read');          // inherited via member
  });
  it('excludes role permissions for non-active memberships', () => {
    const perms = resolveOrgPermissions({
      membership: { roleKey: 'owner', status: 'invited' },
      rolesByKey: roles,
      directGrants: [],
    });
    expect(perms).not.toContain('org:delete');
  });
  it('returns only direct grants with no membership', () => {
    const perms = resolveOrgPermissions({ membership: null, rolesByKey: roles, directGrants: ['user:read'] });
    expect(perms).toEqual(['user:read']);
  });
});
