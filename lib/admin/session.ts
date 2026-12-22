import 'server-only';
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminDbConfigured, db, ensureSchema } from './db';
import { can, isRole, type Permission, type Role } from './roles';

/**
 * Admin sessions.
 *
 * Normal mode (Microsoft sign-in): AUTH_ENTRA_TENANT_ID, AUTH_ENTRA_CLIENT_ID, AUTH_ENTRA_CLIENT_SECRET and
 * ADMIN_DATABASE_URL are set. Each sign-in gets a random session id in a cookie; only its hash is stored, so a
 * session can be listed, ended remotely, and it ends after IDLE_MINUTES without use or ABSOLUTE_HOURS in total.
 *
 * Setup mode: until those are set, the old single ADMIN_PASSWORD login still works so the site is never locked
 * out. It signs in as an Owner. As soon as Microsoft sign-in is configured, the password login is switched off.
 */

const COOKIE = 'teldev_admin_sid';
const LEGACY_COOKIE = 'teldev_admin';
const IDLE_MINUTES = 60;
const ABSOLUTE_HOURS = 12;

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  photo: string | null;
  sessionHash: string | null; // null in setup mode
};

export function ssoConfigured() {
  return Boolean(
    process.env.AUTH_ENTRA_TENANT_ID && process.env.AUTH_ENTRA_CLIENT_ID && process.env.AUTH_ENTRA_CLIENT_SECRET && adminDbConfigured(),
  );
}

/* ---------- small helpers ---------- */

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('ADMIN_SESSION_SECRET is missing or shorter than 32 characters.');
  return s;
}
export const sign = (value: string) => createHmac('sha256', secret()).update(value).digest('hex');
const sha = (v: string) => createHash('sha256').update(v).digest('hex');
export function safeEqual(a: string, b: string) {
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}

export async function requestInfo() {
  const h = await headers();
  return {
    ip: (h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || '').slice(0, 64),
    userAgent: (h.get('user-agent') || '').slice(0, 300),
  };
}

const cookieOptions = (expires: Date) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  // Lax, not Strict: the cookie is set at the end of the Microsoft sign-in redirect chain, and Strict cookies
  // are not sent on the next page load of a chain that started on another site. Server actions check the origin.
  sameSite: 'lax' as const,
  path: '/',
  expires,
});

/* ---------- setup mode (password) ---------- */

export function passwordLoginAvailable() {
  return !ssoConfigured() && Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET && process.env.GITHUB_TOKEN);
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && safeEqual(input, expected!);
}

export async function startLegacySession() {
  const expires = Date.now() + ABSOLUTE_HOURS * 3600_000;
  (await cookies()).set(LEGACY_COOKIE, `${expires}.${sign(String(expires))}`, cookieOptions(new Date(expires)));
}

async function legacyAdmin(): Promise<AdminUser | null> {
  if (ssoConfigured()) return null;
  const value = (await cookies()).get(LEGACY_COOKIE)?.value;
  if (!value) return null;
  const [expires, sig] = value.split('.');
  if (!expires || !sig || Number(expires) < Date.now()) return null;
  try {
    if (!safeEqual(sig, sign(expires))) return null;
  } catch {
    return null;
  }
  return { id: '00000000-0000-0000-0000-000000000000', email: 'setup@teldev.org', name: 'Setup admin', role: 'owner', photo: null, sessionHash: null };
}

/* ---------- sessions ---------- */

export async function createSession(adminId: string) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + ABSOLUTE_HOURS * 3600_000);
  const { ip, userAgent } = await requestInfo();
  await db()`INSERT INTO admin_sessions (id_hash, admin_id, expires_at, ip, user_agent)
    VALUES (${sha(token)}, ${adminId}, ${expires}, ${ip}, ${userAgent})`;
  (await cookies()).set(COOKIE, token, cookieOptions(expires));
  return sha(token);
}

/** The signed-in admin, or null. Cached for one request. */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  if (!ssoConfigured()) return legacyAdmin();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length < 30) return null;
  await ensureSchema();
  const hash = sha(token);
  const rows = await db()`
    SELECT a.id, a.email, a.name, a.role, a.photo, s.last_seen FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
    WHERE s.id_hash = ${hash} AND NOT s.revoked AND s.expires_at > now()
      AND s.last_seen > now() - make_interval(mins => ${IDLE_MINUTES}) AND a.status = 'active'`;
  const r = rows[0] as { id: string; email: string; name: string; role: string; photo: string | null; last_seen: Date } | undefined;
  if (!r || !isRole(r.role)) return null;
  if (Date.now() - new Date(r.last_seen).getTime() > 5 * 60_000) await db()`UPDATE admin_sessions SET last_seen = now() WHERE id_hash = ${hash}`;
  return { id: r.id, email: r.email, name: r.name, role: r.role, photo: r.photo, sessionHash: hash };
});

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && ssoConfigured()) await db()`UPDATE admin_sessions SET revoked = true, graph_token = NULL WHERE id_hash = ${sha(token)}`;
  jar.delete(COOKIE);
  jar.delete(LEGACY_COOKIE);
}

/* ---------- checks ---------- */

/** Kept for older callers: true when someone is signed in. */
export async function isAdmin() {
  return Boolean(await getAdmin());
}

/** For pages: sends visitors to the login page, and admins without the permission to the overview. */
export async function requireAdmin(permission?: Permission, opts: { sso?: boolean } = {}): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  if (permission && !can(admin.role, permission)) redirect('/admin?denied=1');
  // Pages that need the admin database and Microsoft sign-in are not available in setup mode.
  if (opts.sso && !admin.sessionHash) redirect('/admin?setup=1');
  return admin;
}

/** For server actions: the admin if allowed, otherwise an error message. */
export async function allowed(permission: Permission): Promise<{ admin: AdminUser } | { error: string; loggedOut?: boolean }> {
  const admin = await getAdmin();
  if (!admin) return { error: 'Your session has ended. Reload the page and sign in again.', loggedOut: true };
  if (!can(admin.role, permission)) return { error: 'Your role does not allow this.' };
  return { admin };
}

export const newId = () => randomUUID();
