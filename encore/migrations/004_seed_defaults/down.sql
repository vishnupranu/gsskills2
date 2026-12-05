DELETE FROM org_memberships WHERE user_id IN (SELECT id FROM users WHERE email = 'demo@gsacademy.test');
DELETE FROM users WHERE email = 'demo@gsacademy.test';
DELETE FROM tenants WHERE slug = 'gs-academy';
DELETE FROM role_permissions USING org_roles r
WHERE role_permissions.role_id = r.id AND r.builtin;
DELETE FROM org_roles WHERE builtin;
DELETE FROM permissions WHERE key IN (
  'org:read','org:write','org:delete',
  'membership:read','membership:write','membership:invite',
  'role:read','role:write','permission:read',
  'user:read','user:write','audit:read'
);