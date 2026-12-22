import 'server-only';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { db } from './db';

/**
 * Microsoft Entra ID sign-in (OpenID Connect, authorization code flow with PKCE, confidential client).
 * Env: AUTH_ENTRA_TENANT_ID, AUTH_ENTRA_CLIENT_ID, AUTH_ENTRA_CLIENT_SECRET. The app registration is single-tenant,
 * so only accounts in the TELDEV tenant can sign in at all. Delegated mail scopes power the Inbox tab.
 */

const tenant = () => process.env.AUTH_ENTRA_TENANT_ID!;
// Local testing only: ENTRA_LOGIN_HOST / GRAPH_HOST point at a mock server. Ignored in production builds.
const testHost = (name: string, real: string) => (process.env.NODE_ENV !== 'production' && process.env[name]) || real;
const authority = () => `${testHost('ENTRA_LOGIN_HOST', 'https://login.microsoftonline.com')}/${tenant()}/oauth2/v2.0`;
export const SCOPES = [
  'openid', 'profile', 'email', 'offline_access', 'User.Read',
  'Mail.ReadWrite', 'Mail.Send', 'Mail.ReadWrite.Shared', 'Mail.Send.Shared',
].join(' ');

/** Must match a redirect URI registered on the app: https://teldev.org/api/admin/auth/callback */
export function redirectUri(req: Request) {
  return process.env.AUTH_ENTRA_REDIRECT_URI || `${new URL(req.url).origin}/api/admin/auth/callback`;
}

export const b64url = (b: Buffer) => b.toString('base64url');
export const pkceChallenge = (verifier: string) => b64url(createHash('sha256').update(verifier).digest());

export function authorizeUrl(p: { redirectUri: string; state: string; nonce: string; verifier: string }) {
  const q = new URLSearchParams({
    client_id: process.env.AUTH_ENTRA_CLIENT_ID!,
    response_type: 'code',
    redirect_uri: p.redirectUri,
    response_mode: 'query',
    scope: SCOPES,
    state: p.state,
    nonce: p.nonce,
    code_challenge: pkceChallenge(p.verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  return `${authority()}/authorize?${q}`;
}

export type TokenSet = { access_token: string; refresh_token?: string; id_token?: string; expires_in: number };

async function tokenRequest(body: Record<string, string>): Promise<TokenSet> {
  const res = await fetch(`${authority()}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: process.env.AUTH_ENTRA_CLIENT_ID!, client_secret: process.env.AUTH_ENTRA_CLIENT_SECRET!, ...body }),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Microsoft sign-in failed: ${data.error_description || data.error || res.status}`);
  return data as TokenSet;
}

export const exchangeCode = (code: string, redirectUri: string, verifier: string) =>
  tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: redirectUri, code_verifier: verifier, scope: SCOPES });

/**
 * The id_token came straight from Microsoft's token endpoint over TLS in exchange for our client secret, so
 * (per OpenID Connect Core 3.1.3.7) its signature need not be checked again; its claims still are.
 */
export function checkIdToken(idToken: string | undefined, nonce: string) {
  if (!idToken) throw new Error('Microsoft returned no ID token.');
  const payload = JSON.parse(Buffer.from(idToken.split('.')[1] ?? '', 'base64url').toString('utf8')) as Record<string, unknown>;
  if (payload.aud !== process.env.AUTH_ENTRA_CLIENT_ID) throw new Error('ID token audience mismatch.');
  if (payload.tid !== tenant()) throw new Error('This account is not in the TELDEV organisation.');
  if (payload.nonce !== nonce) throw new Error('ID token nonce mismatch.');
  if (typeof payload.exp !== 'number' || payload.exp * 1000 < Date.now() - 60_000) throw new Error('ID token expired.');
  return { oid: String(payload.oid ?? ''), tid: String(payload.tid) };
}

export async function graph(accessToken: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`${testHost('GRAPH_HOST', 'https://graph.microsoft.com')}/v1.0${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${accessToken}`, ...(init.body && typeof init.body === 'string' ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
    cache: 'no-store',
  });
  return res;
}

export async function me(accessToken: string) {
  const res = await graph(accessToken, '/me?$select=id,displayName,mail,userPrincipalName');
  if (!res.ok) throw new Error('Could not read your Microsoft 365 profile.');
  const u = (await res.json()) as { id: string; displayName?: string; mail?: string | null; userPrincipalName?: string };
  // An account can have a mail address that differs from its sign-in name (for example a custom domain added
  // after the account was created). Admins are matched on either.
  const emails = [...new Set([u.mail, u.userPrincipalName].filter(Boolean).map((e) => e!.toLowerCase()))];
  return { oid: u.id, name: u.displayName || '', email: emails[0] || '', emails };
}

/** A small profile photo as a data URL, or null when the account has none. */
export async function photo(accessToken: string) {
  try {
    const res = await graph(accessToken, '/me/photos/64x64/$value');
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 60_000) return null;
    return `data:${res.headers.get('content-type') || 'image/jpeg'};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

/* ---------- stored tokens (encrypted) ---------- */

function key() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('ADMIN_SESSION_SECRET is missing or shorter than 32 characters.');
  return createHash('sha256').update(`teldev-admin-mail-tokens:${s}`).digest();
}
function encrypt(text: string) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return `${b64url(iv)}.${b64url(c.getAuthTag())}.${b64url(enc)}`;
}
function decrypt(text: string) {
  const [iv, tag, enc] = text.split('.');
  const d = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv!, 'base64url'));
  d.setAuthTag(Buffer.from(tag!, 'base64url'));
  return Buffer.concat([d.update(Buffer.from(enc!, 'base64url')), d.final()]).toString('utf8');
}

type Stored = { a: string; r?: string; e: number };

export async function storeTokens(sessionHash: string, t: TokenSet) {
  const stored: Stored = { a: t.access_token, r: t.refresh_token, e: Date.now() + t.expires_in * 1000 };
  await db()`UPDATE admin_sessions SET graph_token = ${encrypt(JSON.stringify(stored))} WHERE id_hash = ${sessionHash}`;
}

/** A current Microsoft Graph access token for this session, refreshed when needed; null if mail access is unavailable. */
export async function sessionGraphToken(sessionHash: string): Promise<string | null> {
  const row = (await db()`SELECT graph_token FROM admin_sessions WHERE id_hash = ${sessionHash}`)[0] as { graph_token: string | null } | undefined;
  if (!row?.graph_token) return null;
  let t: Stored;
  try {
    t = JSON.parse(decrypt(row.graph_token)) as Stored;
  } catch {
    return null;
  }
  if (t.e - 120_000 > Date.now()) return t.a;
  if (!t.r) return null;
  try {
    const fresh = await tokenRequest({ grant_type: 'refresh_token', refresh_token: t.r, scope: SCOPES });
    await storeTokens(sessionHash, { ...fresh, refresh_token: fresh.refresh_token || t.r });
    return fresh.access_token;
  } catch {
    return null;
  }
}
