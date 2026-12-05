// encore/lib/tenant.ts
// Tenant (organization) isolation helpers. Every org-scoped service call is
// filtered by the active org_id from the caller's session context.

export interface TenantContext {
  orgId: string | null;
  userId: string | null;
}

export function makeTenantContext(orgId: string | null, userId: string | null): TenantContext {
  return { orgId, userId };
}

/** Throw unless the caller's active org matches the requested org. */
export function requireOrgAccess(ctx: TenantContext, orgId: string): void {
  if (!ctx.orgId) {
    throw new Error('no active organization selected');
  }
  if (ctx.orgId !== orgId) {
    throw new Error('cross-tenant access denied');
  }
}
