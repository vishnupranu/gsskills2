// src/components/rbac/RequirePermission.tsx
// Gates a UI section on a permission: renders children when allowed, otherwise
// `fallback` (or null). Use `Can` for optional inline features and this for
// gated sections.
import type { ReactNode } from 'react';
import { useOrg } from '../../contexts/OrgContext';
import { allowed } from '../../lib/rbac';

export interface RequirePermissionProps {
  permission: string;
  children?: ReactNode;
  fallback?: ReactNode;
}

export function RequirePermission({ permission, children, fallback }: RequirePermissionProps) {
  const { permissions } = useOrg();
  const [resource, action] = permission.split(':') as [string, string];
  const ok = allowed(permissions, resource, action);
  return ok ? (children ?? null) : (fallback ?? null);
}
