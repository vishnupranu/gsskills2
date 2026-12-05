// src/contexts/OrgContext.tsx
// Organization (tenant) context: active org, membership, permissions.
// The active org id is persisted in localStorage (skillora.org.v1).
// Permissions are resolved against the Encore backend; without a configured
// backend the permission set is empty, so UI guards render their fallback.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { currentOrg, listOrgs, listRoles, myPermissions, createOrg, type Tenant } from '../lib/api';
import type { Membership, OrgRole } from '../types';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'skillora.org.v1';

interface OrgContextValue {
  orgs: Tenant[];
  activeOrgId: string | null;
  org: Tenant | null;
  membership: Membership | null;
  roles: OrgRole[];
  permissions: string[];
  loading: boolean;
  setActiveOrg: (orgId: string | null) => Promise<void>;
  createOrg: (name: string, slug: string) => Promise<Tenant>;
}

function loadActiveOrgId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

export const OrgContext = createContext<OrgContextValue | null>(null);

export function useOrg(): OrgContextValue {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error('useOrg must be used inside <OrgProvider>');
  return ctx;
}

export function OrgProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [orgs, setOrgs] = useState<Tenant[]>([]);
  const [activeOrgId, setActiveOrgId] = useState<string | null>(() => loadActiveOrgId());
  const [org, setOrg] = useState<Tenant | null>(null);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [roles, setRoles] = useState<OrgRole[]>([]);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!session?.token || !activeOrgId) {
      setOrg(null);
      setMembership(null);
      setPermissions([]);
      setRoles([]);
      setLoading(false);
      return;
    }
    try {
      const [current, roleList] = await Promise.all([currentOrg(session.token), listRoles(session.token, activeOrgId)]);
      setOrg(current.org ?? null);
      setMembership(current.membership ?? null);
      setRoles(roleList.roles as OrgRole[]);
      const keys = await myPermissions(session.token, activeOrgId);
      setPermissions(keys.keys);
    } catch {
      // backend unreachable: keep empty permission set (guards render fallback)
    } finally {
      setLoading(false);
    }
  }, [session?.token, activeOrgId]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (activeOrgId) {
        const mine = await listOrgs(session?.token ?? '');
        setOrgs(mine.orgs);
      }
      await refresh();
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [session?.token, activeOrgId, refresh]);

  const doSetActiveOrg = useCallback(
    async (orgId: string | null) => {
      try {
        localStorage.setItem(STORAGE_KEY, orgId ?? '');
      } catch {
        // storage unavailable
      }
      setActiveOrgId(orgId);
      await refresh();
    },
    [refresh],
  );

  const doCreateOrg = useCallback(
    async (name: string, slug: string) => {
      if (!session) throw new Error('not authenticated');
      const created = await createOrg(session.token, { name, slug });
      setOrgs((prev) => [created, ...prev]);
      await doSetActiveOrg(created.orgId);
      return created;
    },
    [session?.token, doSetActiveOrg],
  );

  const value = useMemo<OrgContextValue>(
    () => ({ orgs, activeOrgId, org, membership, roles, permissions, loading, setActiveOrg: doSetActiveOrg, createOrg: doCreateOrg }),
    [orgs, activeOrgId, org, membership, roles, permissions, loading, doSetActiveOrg, doCreateOrg],
  );

  return <OrgContext.Provider value={value}>{children}</OrgContext.Provider>;
}
