// encore/lib/auth.ts
// Password hashing and opaque session tokens for the auth service.
// Uses Node's built-in scrypt (no third-party crypto dependency).
import * as crypto from 'node:crypto';
import { sql } from '../lib/db';

const SALT_BYTES = 16;
const KEY_BYTES = 32;

/** Result of hashing a password. Store `hash` and `salt` together. */
export interface PasswordHash {
  hash: string;
  salt: string;
}

/** Hash a plaintext password with scrypt (100k cost). */
export function hashPassword(password: string): PasswordHash {
  const salt = crypto.randomBytes(SALT_BYTES).toString('hex');
  const derived = crypto.scryptSync(password, salt, KEY_BYTES);
  return { hash: derived.toString('hex'), salt };
}

/** Verify a plaintext password against a stored hash+salt (constant-time). */
export function verifyPassword(password: string, expected: PasswordHash): boolean {
  const derived = crypto.scryptSync(password, expected.salt, KEY_BYTES);
  const a = Buffer.from(derived.toString('hex'), 'hex');
  const b = Buffer.from(expected.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** SHA-256 hash of a session token (what we persist). */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/** Mint an opaque session token and its SHA-256 hash (what we persist). */
export function mintSessionToken(): { token: string; tokenHash: string } {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, tokenHash: crypto.createHash('sha256').update(token).digest('hex') };
}

/** Parse "Bearer <token>" from an Authorization header. */
export function bearerToken(authorization: string | undefined): string | null {
  if (!authorization) return null;
  const match = /^Bearer\s+(\S+)$/.exec(authorization.trim());
  return match ? match[1] : null;
}

/** Resolve the authenticated user ID from a bearer session token. */
export async function currentUserId(authorization: string | undefined): Promise<string | null> {
  const token = bearerToken(authorization);
  if (!token) return null;
  const session = await sql.queryRow<{ user_id: string; expires_at: string }>`
    SELECT user_id, expires_at FROM sessions WHERE token_hash = ${hashToken(token)}
  `;
  if (!session) return null;
  if (new Date(session.expires_at) < new Date()) return null;
  return session.user_id;
}
