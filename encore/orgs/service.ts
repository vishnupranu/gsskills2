// encore/orgs/service.ts
// Organization (tenant) lifecycle: create, get, list, current organization.
import { Header, APIError } from 'encore.dev/api';
import { sql } from '../lib/db';
import { caller, callerForOrg, requirePermission } from '../lib/access';

export interface Tenant {
  orgId: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  ownerId: string | null;
  createdAt: string;
}

function mapTenant(row: { id: string; name: string; slug: string; plan: string; status: string; owner_id: string | null; created_at: string }): Tenant {
  return {
    orgId: row.id,
    name: row.name,
    slug: row.slug,
    plan: row.plan,
    status: row.status,
    ownerId: row.owner_id,
    createdAt: row.created_at,
  };
}

export interface CreateOrgParams {
  name: string;
  slug: string;
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function create(params: CreateOrgParams): Promise<Tenant> {
  const c = await caller(params.accessToken);

  const name = params.name.trim();
  const slug = params.slug.trim().toLowerCase();
  if (!name) throw APIError.invalidArgument('name is required');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw APIError.invalidArgument('slug must be lowercase alphanumeric with hyphens');
  }

  const existing = await sql.queryRow<{ id: string }>`SELECT id FROM tenants WHERE slug = ${slug}`;
  if (existing) throw APIError.alreadyExists('organization slug already taken');

  const org = await sql.queryRow<{ id: string }>`
    INSERT INTO tenants (name, slug, plan, status, owner_id)
    VALUES (${name}, ${slug}, 'free', 'active', ${c.userId})
    RETURNING id
  `;
  if (!org) throw APIError.internal('failed to create organization');

  await sql.exec`
    INSERT INTO org_memberships (org_id, user_id, role, status, invited_by)
    VALUES (${org.id}, ${c.userId}, 'owner', 'active', ${c.userId})
  `;

  return mapTenant({ id: org.id, name, slug, plan: 'free', status: 'active', owner_id: c.userId, created_at: new Date().toISOString() });
}

export interface GetOrgParams {
  orgId: string;
  accessToken?: Header<'authorization'>;
}

//encore:api public
export async function get(params: GetOrgParams): Promise<Tenant> {
  const c = await callerForOrg(params.accessToken, params.orgId);
  requirePermission(c, 'org', 'read');

  const org = await sql.queryRow<{ id: string; name: string; slug: string; plan: string; status: string; owner_id: string | null; created_at: string }>`
    SELECT id, name, slug, plan, status, owner_id, created_at FROM tenants WHERE id = ${params.orgId}
  `;
  if (!org) throw APIError.notFound('organization not found');
  return mapTenant(org);
}

export interface ListOrgsParams {
  accessToken?: Header<'authorization'>;
}
export interface ListOrgsResponse {
  orgs: Tenant[];
  activeOrgId: string | null;
}

//encore:api public
export async function list(params: ListOrgsParams): Promise<ListOrgsResponse> {
  const c = await caller(params.accessToken);

  const memberships = await sql.queryAll<{ id: string; name: string; slug: string; plan: string; status: string; owner_id: string | null; created_at: string }>`
    SELECT t.id, t.name, t.slug, t.plan, t.status, t.owner_id, t.created_at
    FROM org_memberships m
    JOIN tenants t ON t.id = m.org_id
    WHERE m.user_id = ${c.userId} AND m.status = 'active'
    ORDER BY m.created_at ASC
  `;

  return {
    orgs: memberships.map(mapTenant),
    activeOrgId: c.ctx.orgId,
  };
}

export interface CurrentOrgParams {
  accessToken?: Header<'authorization'>;
}
export interface Membership {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
  invitedAt: string | null;
  joinedAt: string | null;
}

export interface CurrentOrgResponse {
  org: Tenant | null;
  membership: Membership | null;
}

//encore:api public
export async function current(params: CurrentOrgParams): Promise<CurrentOrgResponse> {
  const c = await caller(params.accessToken);
  if (!c.ctx.orgId) return { org: null, membership: null };

  const org = await sql.queryRow<{ id: string; name: string; slug: string; plan: string; status: string; owner_id: string | null; created_at: string }>`
    SELECT id, name, slug, plan, status, owner_id, created_at FROM tenants WHERE id = ${c.ctx.orgId}
  `;
  const membership = await sql.queryRow<{
    user_id: string;
    email: string;
    full_name: string;
    role: string;
    status: string;
    invited_at: string | null;
    joined_at: string | null;
  }>`
    SELECT m.role, m.user_id, u.email, u.full_name, m.status, m.invited_at, m.joined_at
    FROM org_memberships m
    JOIN users u ON u.id = m.user_id
    WHERE m.org_id = ${c.ctx.orgId} AND m.user_id = ${c.userId} AND m.status = 'active'
  `;
  return {
    org: org ? mapTenant(org) : null,
    membership: membership
      ? {
          userId: membership.user_id,
          email: membership.email,
          fullName: membership.full_name,
          role: membership.role,
          status: membership.status,
          invitedAt: membership.invited_at,
          joinedAt: membership.joined_at,
        }
      : null,
  };
}
