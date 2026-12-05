// encore/members/service.ts
// Organization membership: list, invite, accept, remove.
// All calls are scoped to the caller's active organization (tenant isolation).
import { Header, APIError } from 'encore.dev/api';
import { sql } from '../lib/db';
import { caller, callerForOrg, requirePermission } from '../lib/access';

export interface Membership {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  invitedAt: string | null;
  joinedAt: string | null;
}

export interface ListMembersParams {
  orgId: string;
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function list(params: ListMembersParams): Promise<{ members: Membership[] }> {
  const c = await callerForOrg(params.accessToken, params.orgId);
  requirePermission(c, 'membership', 'read');

  const rows = await sql.queryAll<{
    user_id: string;
    email: string;
    full_name: string;
    role: string;
    status: string;
    invited_at: string | null;
    joined_at: string | null;
  }>`
    SELECT m.user_id AS user_id, u.email, u.full_name, m.role, m.status, m.invited_at, m.joined_at
    FROM org_memberships m
    JOIN users u ON u.id = m.user_id
    WHERE m.org_id = ${params.orgId}
    ORDER BY m.created_at ASC
  `;

  return {
    members: rows.map((r) => ({
      userId: r.user_id,
      email: r.email,
      fullName: r.full_name,
      role: r.role,
      status: r.status,
      invitedAt: r.invited_at,
      joinedAt: r.joined_at,
    })),
  };
}

export interface InviteMemberParams {
  orgId: string;
  email: string;
  roleKey: string;
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function invite(params: InviteMemberParams): Promise<Membership> {
  const c = await callerForOrg(params.accessToken, params.orgId);
  requirePermission(c, 'membership', 'invite');

  const email = params.email.trim().toLowerCase();
  if (!email.includes('@')) throw APIError.invalidArgument('invalid email address');

  const user = await sql.queryRow<{ id: string }>`SELECT id FROM users WHERE email = ${email}`;
  if (!user) throw APIError.notFound('user not found — they must sign up first');

  const existing = await sql.queryRow<{ status: string }>`
    SELECT status FROM org_memberships WHERE org_id = ${params.orgId} AND user_id = ${user.id}
  `;
  if (existing) throw APIError.alreadyExists('user is already a member of this organization');

  await sql.exec`
    INSERT INTO org_memberships (org_id, user_id, role, status, invited_by, invited_at)
    VALUES (${params.orgId}, ${user.id}, ${params.roleKey || 'member'}, 'invited', ${c.userId}, ${new Date().toISOString()})
  `;

  const u = await sql.queryRow<{ full_name: string }>`SELECT full_name FROM users WHERE id = ${user.id}`;
  return {
    userId: user.id,
    email,
    fullName: u?.full_name ?? '',
    role: params.roleKey || 'member',
    status: 'invited',
    invitedAt: new Date().toISOString(),
    joinedAt: null,
  };
}

export interface AcceptInviteParams {
  orgId: string;
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function accept(params: AcceptInviteParams): Promise<{ ok: boolean }> {
  const c = await caller(params.accessToken);
  if (!c.ctx.orgId || c.ctx.orgId !== params.orgId) {
    throw APIError.permissionDenied('you are not invited to this organization');
  }

  const membership = await sql.queryRow<{ status: string }>`
    SELECT status FROM org_memberships WHERE org_id = ${params.orgId} AND user_id = ${c.userId}
  `;
  if (!membership || membership.status !== 'invited') {
    throw APIError.notFound('no pending invitation for you in this organization');
  }

  await sql.exec`
    UPDATE org_memberships
    SET status = 'active', joined_at = ${new Date().toISOString()}
    WHERE org_id = ${params.orgId} AND user_id = ${c.userId}
  `;
  return { ok: true };
}

export interface RemoveMemberParams {
  orgId: string;
  userId: string;
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function remove(params: RemoveMemberParams): Promise<{ ok: boolean }> {
  const c = await callerForOrg(params.accessToken, params.orgId);
  requirePermission(c, 'membership', 'write');

  if (params.userId === c.userId) throw APIError.invalidArgument('cannot remove yourself');

  const target = await sql.queryRow<{ role: string; status: string }>`
    SELECT role, status FROM org_memberships WHERE org_id = ${params.orgId} AND user_id = ${params.userId}
  `;
  if (!target) throw APIError.notFound('user is not a member of this organization');
  if (target.status !== 'active') throw APIError.invalidArgument('member is not active');

  const callerMembership = await sql.queryRow<{ role: string }>`
    SELECT role FROM org_memberships WHERE org_id = ${params.orgId} AND user_id = ${c.userId} AND status = 'active'
  `;
  if (!callerMembership) throw APIError.permissionDenied('you are not a member of this organization');
  if (target.role === 'owner' && callerMembership.role !== 'owner') {
    throw APIError.permissionDenied('only an owner can remove the owner');
  }

  await sql.exec`DELETE FROM org_memberships WHERE org_id = ${params.orgId} AND user_id = ${params.userId}`;
  return { ok: true };
}
