-- 001_initial_schema — core identity schema (tenants, users, sessions)
-- Tenant isolation is enforced in the service layer; every org-scoped query is
-- filtered by the active org_id from the caller's session context. RLS is
-- enabled below as defense in depth for direct database access.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE tenants (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name      TEXT NOT NULL,
  slug      TEXT NOT NULL UNIQUE,
  plan      TEXT NOT NULL DEFAULT 'free'
            CHECK (plan IN ('free', 'starter', 'growth', 'enterprise')),
  status    TEXT NOT NULL DEFAULT 'active'
            CHECK (status IN ('active', 'suspended', 'closed')),
  owner_id  UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT NOT NULL UNIQUE,
  email_verified  BOOLEAN NOT NULL DEFAULT false,
  password_hash   TEXT NOT NULL,              -- scrypt hash, stored as "hash:salt"
  full_name       TEXT NOT NULL DEFAULT '',
  avatar_url      TEXT,
  system_role     TEXT NOT NULL DEFAULT 'member'
            CHECK (system_role IN ('super_admin', 'member')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_signed_in_at TIMESTAMPTZ
);

CREATE TABLE sessions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip          TEXT,
  user_agent  TEXT
);

CREATE INDEX idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;