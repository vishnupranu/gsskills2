// encore/auth/service.ts
// Authentication: signup, signin, signout, current session.
// Endpoints are exposed over HTTP; session state lives in the `sessions` table.
import { Header, APIError } from 'encore.dev/api';
import { sql } from '../lib/db';
import {
  hashPassword,
  verifyPassword,
  mintSessionToken,
  hashToken,
  bearerToken,
  currentUserId,
} from '../lib/auth';
import { makeTenantContext, type TenantContext } from '../lib/tenant';

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface SignupParams {
  email: string;
  password: string;
  fullName: string;
}
export interface SignupResponse {
  userId: string;
  email: string;
  token: string;
  expiresAt: string;
}

//encore:api public
export async function signup(params: SignupParams): Promise<SignupResponse> {
  const email = params.email.trim().toLowerCase();
  if (!email.includes('@')) throw APIError.invalidArgument('invalid email address');
  if (params.password.length < 8) throw APIError.invalidArgument('password must be at least 8 characters');
  if (!params.fullName.trim()) throw APIError.invalidArgument('full name is required');

  const existing = await sql.queryRow<{ id: string }>`SELECT id FROM users WHERE email = ${email}`;
  if (existing) throw APIError.alreadyExists('email already registered');

  const { hash, salt } = hashPassword(params.password);
  const user = await sql.queryRow<{ id: string }>`
    INSERT INTO users (email, password_hash, full_name, system_role)
    VALUES (${email}, ${hash}:${salt}, ${params.fullName.trim()}, 'member')
    RETURNING id
  `;
  if (!user) throw APIError.internal('failed to create user');

  const { token, tokenHash } = mintSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await sql.exec`
    INSERT INTO sessions (user_id, token_hash, expires_at)
    VALUES (${user.id}, ${tokenHash}, ${expiresAt.toISOString()})
  `;

  return { userId: user.id, email, token, expiresAt: expiresAt.toISOString() };
}

export interface SigninParams {
  email: string;
  password: string;
}
export interface SigninResponse {
  userId: string;
  email: string;
  token: string;
  expiresAt: string;
}

//encore:api public
export async function signin(params: SigninParams): Promise<SigninResponse> {
  const email = params.email.trim().toLowerCase();
  const user = await sql.queryRow<{ id: string; email: string; password_hash: string }>`
    SELECT id, email, password_hash FROM users WHERE email = ${email}
  `;
  if (!user) throw APIError.unauthenticated('invalid email or password');

  const sep = user.password_hash.lastIndexOf(':');
  if (sep === -1) throw APIError.internal('invalid stored credentials');
  if (
    !verifyPassword(params.password, {
      hash: user.password_hash.slice(0, sep),
      salt: user.password_hash.slice(sep + 1),
    })
  ) {
    throw APIError.unauthenticated('invalid email or password');
  }

  const { token, tokenHash } = mintSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await sql.exec`
    INSERT INTO sessions (user_id, token_hash, expires_at)
    VALUES (${user.id}, ${tokenHash}, ${expiresAt.toISOString()})
  `;
  await sql.exec`UPDATE users SET last_signed_in_at = ${expiresAt.toISOString()} WHERE id = ${user.id}`;

  return { userId: user.id, email: user.email, token, expiresAt: expiresAt.toISOString() };
}

export interface SignoutParams {
  accessToken?: Header<'authorization'>;
}
export interface SignoutResponse {
  ok: boolean;
}

//encore:api public
export async function signout(params: SignoutParams): Promise<SignoutResponse> {
  const token = bearerToken(params.accessToken);
  if (token) {
    await sql.exec`DELETE FROM sessions WHERE token_hash = ${hashToken(token)}`;
  }
  return { ok: true };
}

export interface OrgSummary {
  orgId: string;
  orgSlug: string;
  roleKey: string;
}
export interface MeParams {
  accessToken?: Header<'authorization'>;
}
export interface MeResponse {
  userId: string;
  email: string;
  fullName: string;
  systemRole: string;
  tenantContext: TenantContext;
  orgs: OrgSummary[];
}

//encore:api public
export async function me(params: MeParams): Promise<MeResponse> {
  const userId = await currentUserId(params.accessToken);
  if (!userId) throw APIError.unauthenticated('invalid or expired session');

  const user = await sql.queryRow<{ id: string; email: string; full_name: string; system_role: string }>`
    SELECT id, email, full_name, system_role FROM users WHERE id = ${userId}
  `;
  if (!user) throw APIError.notFound('user not found');

  const memberships = await sql.queryAll<{ org_id: string; slug: string; role: string }>`
    SELECT m.org_id AS org_id, t.slug AS slug, m.role AS role
    FROM org_memberships m
    JOIN tenants t ON t.id = m.org_id
    WHERE m.user_id = ${userId} AND m.status = 'active'
    ORDER BY m.created_at ASC
  `;

  const activeOrg = memberships[0]?.org_id ?? null;
  return {
    userId: user.id,
    email: user.email,
    fullName: user.full_name,
    systemRole: user.system_role,
    tenantContext: makeTenantContext(activeOrg, user.id),
    orgs: memberships.map((m) => ({ orgId: m.org_id, orgSlug: m.slug, roleKey: m.role })),
  };
}
