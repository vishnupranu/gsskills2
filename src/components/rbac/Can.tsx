// src/components/rbac/Can.tsx
// Renders children when the active-org permission set allows `resource:action`.
// Optional inline feature: `fallback` is rendered when the permission is missing.
import type { ReactNode } from 'react';
import { useOrg } from '../../contexts/OrgContext';
import { allowed } from '../../lib/rbac';

export interface CanProps {
  /** "resource:action", e.g. "org:write" or "membership:invite" */
  permission: string;
  children?: ReactNode;
  fallback?: ReactNode;
}

export function Can({ permission, children, fallback }: CanProps) {
  const { permissions } = useOrg();
  const [resource, action] = permission.split(':') as [string, string];
  const ok = allowed(permissions, resource, action);
  return ok ? (children ?? null) : (fallback ?? null);
}
