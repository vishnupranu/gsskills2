// src/lib/api.ts
// Typed HTTP client for the Encore.ts backend (gsskills-api).
// Endpoints mirror `contract/openapi.yaml`. All calls require VITE_API_BASE_URL;
// when it is unset the client throws a clear error instead of pretending to work.
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const BASE = import.meta.env.VITE_API_BASE_URL;
const ENABLED = Boolean(BASE) && BASE !== 'http://localhost:4000';

function headersFor(token: string | undefined): HeadersInit {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

async function request<T>(path: string, opts: {
  method?: string;
  body?: unknown;
  token?: string;
} = {}): Promise<T> {
  if (!ENABLED) {
    throw new ApiError(0, 'VITE_API_BASE_URL is not configured — point it at the Encore backend (see .env.example)');
  }
  const res = await fetch(`${BASE}${path}`, {
    method: opts.method ?? 'GET',
    headers: headersFor(opts.token),
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  let message = res.statusText;
  let code: string | undefined;
  if (!res.ok) {
    try {
      const json = await res.json();
      message = json.message ?? message;
      code = json.code;
    } catch {
      // ignore malformed error bodies
    }
    throw new ApiError(res.status, message, code);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/* ---------------------------------------------------------------- auth */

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
export async function signUp(params: SignupParams): Promise<SignupResponse> {
  return request<SignupResponse>('/auth.signup', { method: 'POST', body: params });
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
export async function signIn(params: SigninParams): Promise<SigninResponse> {
  return request<SigninResponse>('/auth.signin', { method: 'POST', body: params });
}

export async function signOut(token: string): Promise<{ ok: boolean }> {
  return request('/auth.signout', { method: 'POST', token });
}

export interface MeResponse {
  userId: string;
  email: string;
  fullName: string;
  systemRole: string;
  tenantContext: { orgId: string | null; userId: string };
  orgs: { orgId: string; orgSlug: string; roleKey: string }[];
}
export async function me(token: string): Promise<MeResponse> {
  return request<MeResponse>('/auth.me', { token });
}

export function isConfigured(): boolean {
  return ENABLED;
}
/* ---------------------------------------------------------------- organizations */

export interface Tenant {
  orgId: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  ownerId: string | null;
  createdAt: string;
}

export interface CreateOrgParams {
  name: string;
  slug: string;
}
export async function createOrg(token: string, params: CreateOrgParams): Promise<Tenant> {
  return request<Tenant>('/orgs.create', { method: 'POST', body: params, token });
}
export async function getOrg(token: string, orgId: string): Promise<Tenant> {
  return request<Tenant>(`/orgs.get?orgId=${encodeURIComponent(orgId)}`, { token });
}
export interface ListOrgsResponse { orgs: Tenant[]; activeOrgId: string | null; }
export async function listOrgs(token: string): Promise<ListOrgsResponse> {
  return request<ListOrgsResponse>('/orgs.list', { token });
}
export interface CurrentOrgResponse {
  org: Tenant | null;
  membership: Membership | null;
}
export async function currentOrg(token: string): Promise<CurrentOrgResponse> {
  return request<CurrentOrgResponse>('/orgs.current', { token });
}

/* ---------------------------------------------------------------- members */

export interface Membership {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  status: 'active' | 'invited' | 'left' | 'removed';
  invitedAt: string | null;
  joinedAt: string | null;
}
export async function listMembers(token: string, orgId: string): Promise<{ members: Membership[] }> {
  return request(`/members.list?orgId=${encodeURIComponent(orgId)}`, { token });
}
export interface InviteMemberParams { email: string; roleKey: string; }
export async function inviteMember(token: string, orgId: string, params: InviteMemberParams): Promise<Membership> {
  return request<Membership>(`/members.invite?orgId=${encodeURIComponent(orgId)}`, { method: 'POST', body: params, token });
}
export async function acceptInvite(token: string, orgId: string): Promise<{ ok: boolean }> {
  return request(`/members.accept?orgId=${encodeURIComponent(orgId)}`, { method: 'POST', token });
}
export async function removeMember(token: string, orgId: string, userId: string): Promise<{ ok: boolean }> {
  return request(`/members.remove?orgId=${encodeURIComponent(orgId)}&userId=${encodeURIComponent(userId)}`, { method: 'DELETE', token });
}

/* ---------------------------------------------------------------- RBAC */

export interface Permission { key: string; resource: string; action: string; description: string; }
export interface Role { id: string; key: string; name: string; description: string | null; builtin: boolean; permissionKeys: string[]; }
export async function listRoles(token: string, orgId: string): Promise<{ roles: Role[] }> {
  return request(`/rbac.roles?orgId=${encodeURIComponent(orgId)}`, { token });
}
export interface CreateRoleParams { name: string; key: string; permissionKeys: string[]; }
export async function createRole(token: string, orgId: string, params: CreateRoleParams): Promise<Role> {
  return request<Role>(`/rbac.roles.create?orgId=${encodeURIComponent(orgId)}`, { method: 'POST', body: params, token });
}
export async function listPermissions(): Promise<{ permissions: Permission[] }> {
  return request('/rbac.permissions');
}
export interface CheckParams { resource: string; action: string; }
export interface CheckResponse { allowed: boolean; permissions: string[]; }
export async function checkPermission(token: string, orgId: string, params: CheckParams): Promise<CheckResponse> {
  return request(`/rbac.check?orgId=${encodeURIComponent(orgId)}&resource=${encodeURIComponent(params.resource)}&action=${encodeURIComponent(params.action)}`, { token });
}
export interface MyPermissionsResponse { keys: string[]; }
export async function myPermissions(token: string, orgId: string): Promise<MyPermissionsResponse> {
  return request(`/rbac.my-permissions?orgId=${encodeURIComponent(orgId)}`, { token });
}