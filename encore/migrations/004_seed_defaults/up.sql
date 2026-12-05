-- 004_seed_defaults — system permissions, builtin roles, default organization.

-- System permissions (idempotent)
INSERT INTO permissions (key, description, resource, action) VALUES
  ('org:read', 'Read organization details', 'org', 'read'),
  ('org:write', 'Update organization details', 'org', 'write'),
  ('org:delete', 'Delete an organization', 'org', 'delete'),
  ('membership:read', 'List organization members', 'membership', 'read'),
  ('membership:write', 'Update member roles', 'membership', 'write'),
  ('membership:invite', 'Invite new members', 'membership', 'invite'),
  ('role:read', 'List roles', 'role', 'read'),
  ('role:write', 'Create/update roles', 'role', 'write'),
  ('permission:read', 'List permissions', 'permission', 'read'),
  ('user:read', 'Read user profiles', 'user', 'read'),
  ('user:write', 'Write user profiles', 'user', 'write'),
  ('audit:read', 'Read audit log', 'audit', 'read')
ON CONFLICT (key) DO NOTHING;

-- Builtin roles (org_id NULL = visible to every organization)
INSERT INTO org_roles (org_id, name, key, description, builtin) VALUES
  (NULL, 'Owner', 'owner', 'Full access to the organization', true),
  (NULL, 'Admin', 'admin', 'Can manage members, roles and settings', true),
  (NULL, 'Member', 'member', 'Default member role', true),
  (NULL, 'Guest', 'guest', 'Read-only access', true)
ON CONFLICT (org_id, key) DO NOTHING;

-- Builtin role → permission grants
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM org_roles r CROSS JOIN permissions p
WHERE r.builtin AND r.key = 'owner'
  AND p.key IN (
    'org:read','org:write','org:delete',
    'membership:read','membership:write','membership:invite',
    'role:read','role:write','permission:read',
    'user:read','user:write','audit:read'
  )
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM org_roles r CROSS JOIN permissions p
WHERE r.builtin AND r.key = 'admin'
  AND p.key IN (
    'org:read','org:write',
    'membership:read','membership:write','membership:invite',
    'role:read','permission:read','user:read'
  )
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM org_roles r CROSS JOIN permissions p
WHERE r.builtin AND r.key = 'member'
  AND p.key IN ('org:read','membership:read','role:read','permission:read','user:read')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM org_roles r CROSS JOIN permissions p
WHERE r.builtin AND r.key = 'guest'
  AND p.key IN ('org:read','membership:read','role:read','permission:read')
ON CONFLICT DO NOTHING;

-- Default organization + seed owner user
DO $$
DECLARE
  demo_org UUID;
  demo_user UUID;
BEGIN
  INSERT INTO tenants (name, slug, plan, status)
  VALUES ('GUIDESOFT IT & AI TRAININGS', 'guidesoft-it-ai-trainings', 'free', 'active')
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO demo_org;

  IF demo_org IS NULL THEN
    SELECT id INTO demo_org FROM tenants WHERE slug = 'gs-academy';
  END IF;

  INSERT INTO users (email, password_hash, full_name, system_role)
  VALUES ('demo@gsacademy.test', '24e5e5cb0d9ebe841191bc839c3b247e6269bd46481ff08da87d3e947494d4f9:d8e30b9aff5f564e21d674e496870c39', 'Demo Owner', 'super_admin')
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO demo_user;

  IF demo_user IS NULL THEN
    SELECT id INTO demo_user FROM users WHERE email = 'demo@gsacademy.test';
  END IF;

  INSERT INTO org_memberships (org_id, user_id, role, status, invited_by, joined_at)
  VALUES (demo_org, demo_user, 'owner', 'active', demo_user, now())
  ON CONFLICT (org_id, user_id) DO NOTHING;
END $$;