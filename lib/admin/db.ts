import 'server-only';
import postgres from 'postgres';

/**
 * The admin's own database (a Neon database separate from the assessment site's).
 * Connection string: ADMIN_DATABASE_URL, else DATABASE_URL / POSTGRES_URL, which the Vercel Neon integration
 * adds by itself. Tables are created on first use.
 */
let client: ReturnType<typeof postgres> | null = null;
const dbUrl = () => process.env.ADMIN_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

export function adminDbConfigured() {
  return Boolean(dbUrl());
}

export function db() {
  if (!client) {
    const url = dbUrl();
    if (!url) throw new Error('No database: connect Neon to the project, or set ADMIN_DATABASE_URL');
    let host = '';
    try { host = new URL(url).hostname; } catch { /* treated as remote */ }
    const local = host === 'localhost' || host === '127.0.0.1' || host === '::1';
    // Remote: TLS with the server certificate verified.
    client = postgres(url, { max: 1, prepare: false, ssl: local ? false : { rejectUnauthorized: true }, idle_timeout: 20 });
  }
  return client;
}

let ready: Promise<void> | null = null;
export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      const s = db();
      await s`
        CREATE TABLE IF NOT EXISTS admins (
          id uuid PRIMARY KEY,
          email text NOT NULL UNIQUE,
          name text NOT NULL DEFAULT '',
          role text NOT NULL,
          status text NOT NULL DEFAULT 'invited',
          oid text UNIQUE,
          photo text,
          invited_by uuid,
          created_at timestamptz NOT NULL DEFAULT now(),
          last_login_at timestamptz
        )`;
      await s`
        CREATE TABLE IF NOT EXISTS admin_sessions (
          id_hash text PRIMARY KEY,
          admin_id uuid NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
          created_at timestamptz NOT NULL DEFAULT now(),
          last_seen timestamptz NOT NULL DEFAULT now(),
          expires_at timestamptz NOT NULL,
          ip text NOT NULL DEFAULT '',
          user_agent text NOT NULL DEFAULT '',
          revoked boolean NOT NULL DEFAULT false
        )`;
      await s`CREATE INDEX IF NOT EXISTS admin_sessions_admin ON admin_sessions (admin_id)`;
      await s`
        CREATE TABLE IF NOT EXISTS audit_log (
          id bigserial PRIMARY KEY,
          at timestamptz NOT NULL DEFAULT now(),
          admin_id uuid,
          admin_email text NOT NULL DEFAULT '',
          action text NOT NULL,
          target text NOT NULL DEFAULT '',
          detail jsonb NOT NULL DEFAULT '{}'::jsonb,
          ip text NOT NULL DEFAULT ''
        )`;
      await s`CREATE INDEX IF NOT EXISTS audit_log_at ON audit_log (at DESC)`;
      // Microsoft tokens for the Inbox, encrypted, kept only for the life of the session.
      await s`ALTER TABLE admin_sessions ADD COLUMN IF NOT EXISTS graph_token text`;
      // Shared mailboxes (contact@, assessments@ ...) offered in the Inbox. Microsoft 365 decides who can open each.
      await s`
        CREATE TABLE IF NOT EXISTS shared_mailboxes (
          address text PRIMARY KEY,
          label text NOT NULL DEFAULT '',
          added_at timestamptz NOT NULL DEFAULT now()
        )`;
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}
