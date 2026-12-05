import { describe, expect, it } from 'vitest';
import { allowed, roleRank } from '../rbac';

describe('roleRank', () => {
  it('orders builtin roles weakest → strongest', () => {
    expect(roleRank('guest')).toBe(0);
    expect(roleRank('member')).toBe(1);
    expect(roleRank('admin')).toBe(2);
    expect(roleRank('owner')).toBe(3);
    expect(roleRank('unknown')).toBe(0);
  });
});

describe('allowed', () => {
  it('matches exact permission', () => {
    expect(allowed(['org:write'], 'org', 'write')).toBe(true);
    expect(allowed(['org:read'], 'org', 'write')).toBe(false);
  });
  it('supports resource:* wildcard', () => {
    expect(allowed(['org:*'], 'org', 'delete')).toBe(true);
    expect(allowed(['org:*'], 'membership', 'read')).toBe(false);
  });
  it('supports *:* super-wildcard', () => {
    expect(allowed(['*:*'], 'audit', 'read')).toBe(true);
  });
  it('returns false for empty permissions', () => {
    expect(allowed([], 'org', 'read')).toBe(false);
  });
});
