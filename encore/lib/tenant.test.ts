import { describe, expect, it } from 'vitest';
import { makeTenantContext, requireOrgAccess } from './tenant';

describe('makeTenantContext', () => {
  it('builds a tenant context from org and user ids', () => {
    const ctx = makeTenantContext('org_1', 'user_1');
    expect(ctx).toEqual({ orgId: 'org_1', userId: 'user_1' });
  });
  it('allows a null org (no organization selected yet)', () => {
    expect(makeTenantContext(null, 'user_1').orgId).toBeNull();
  });
});

describe('requireOrgAccess', () => {
  it('passes when the caller is already in the requested org', () => {
    expect(() => requireOrgAccess(makeTenantContext('org_1', 'user_1'), 'org_1')).not.toThrow();
  });
  it('throws when no organization is selected', () => {
    expect(() => requireOrgAccess(makeTenantContext(null, 'user_1'), 'org_1')).toThrow('no active organization');
  });
  it('throws on cross-tenant access (tenant isolation)', () => {
    expect(() => requireOrgAccess(makeTenantContext('org_1', 'user_1'), 'org_2')).toThrow('cross-tenant access denied');
  });
});
