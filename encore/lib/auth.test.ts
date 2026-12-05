import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword, bearerToken, hashToken } from './auth';
import * as crypto from 'node:crypto';

describe('hashPassword / verifyPassword', () => {
  it('verifies the correct password and rejects wrong ones', async () => {
    const hashed = hashPassword('Secret12345!');
    expect(hashed.hash.length).toBeGreaterThan(0);
    expect(hashed.salt.length).toBe(32);
    expect(verifyPassword('Secret12345!', hashed)).toBe(true);
    expect(verifyPassword('wrong', hashed)).toBe(false);
  });
  it('produces a different salt each time (no rainbow tables)', () => {
    const a = hashPassword('same');
    const b = hashPassword('same');
    expect(a.salt).not.toBe(b.salt);
  });
  it('hash round-trips through raw scrypt', () => {
    const password = 'check12345';
    const hashed = hashPassword(password);
    const check = crypto.scryptSync(password, hashed.salt, 32).toString('hex');
    expect(check).toBe(hashed.hash);
    expect(`${hashed.hash}:${hashed.salt}`).toBe(`${check}:${hashed.salt}`);
  });
});

describe('bearerToken', () => {
  it('parses Bearer tokens and rejects malformed headers', () => {
    expect(bearerToken('Bearer abc123')).toBe('abc123');
    expect(bearerToken('Bearer  ')).toBe(null);
    expect(bearerToken('Basic xyz')).toBe(null);
    expect(bearerToken(undefined)).toBe(null);
  });
});

describe('hashToken', () => {
  it('produces a stable 256-bit hash', () => {
    const h1 = hashToken('token');
    const h2 = hashToken('token');
    expect(h1).toBe(h2);
    expect(h1.length).toBe(64);
    expect(hashToken('other')).not.toBe(h1);
  });
});
