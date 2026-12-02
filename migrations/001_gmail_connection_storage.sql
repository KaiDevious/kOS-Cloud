-- kOS-Cloud Gmail connection storage.
-- Apply with: psql "$DATABASE_URL" -f migrations/001_gmail_connection_storage.sql
-- Tokens are encrypted by the application before insertion. Never store plaintext tokens.

CREATE TABLE IF NOT EXISTS google_connections (
  id text PRIMARY KEY,
  owner_subject text NOT NULL,
  provider text NOT NULL DEFAULT 'google' CHECK (provider = 'google'),
  email_address text,
  refresh_token_envelope text NOT NULL,
  granted_scopes text[] NOT NULL DEFAULT '{}',
  history_id text,
  sync_enabled boolean NOT NULL DEFAULT true,
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (owner_subject, provider)
);

CREATE INDEX IF NOT EXISTS google_connections_sync_enabled_idx
  ON google_connections (sync_enabled, updated_at);

-- OAuth state is one-time, short-lived, and stored only as a SHA-256 hash.
CREATE TABLE IF NOT EXISTS google_oauth_states (
  state_hash text PRIMARY KEY,
  owner_subject text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz
);

CREATE INDEX IF NOT EXISTS google_oauth_states_expiry_idx
  ON google_oauth_states (expires_at);

-- Durable queue allows background sync to continue while kOS-Mail is closed.
CREATE TABLE IF NOT EXISTS gmail_sync_jobs (
  connection_id text PRIMARY KEY
    REFERENCES google_connections(id) ON DELETE CASCADE,
  next_run_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  last_error_code text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Keep this index immutable: PostgreSQL forbids now() in index predicates.
-- The worker filters expired locks at query time using this composite index.
CREATE INDEX IF NOT EXISTS gmail_sync_jobs_due_idx
  ON gmail_sync_jobs (next_run_at, locked_until);

-- Keep OAuth state bounded even if the cleanup worker is temporarily offline.
DELETE FROM google_oauth_states
WHERE expires_at < now() - interval '1 day';
