import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db, ensureSchema } from '@/lib/admin/db';
import { checkIdToken, exchangeCode, me, photo, redirectUri, storeTokens } from '@/lib/admin/entra';
import { audit } from '@/lib/admin/audit';
import { createSession, newId, safeEqual, sign, ssoConfigured } from '@/lib/admin/session';

export const dynamic = 'force-dynamic';

const fail = (req: Request, code: string) => NextResponse.redirect(new URL(`/admin/login?error=${code}`, req.url));

/** Emails that become Owners on their first sign-in, so the first admin can get in (ADMIN_OWNER_EMAILS, comma-separated). */
const bootstrapOwners = () => (process.env.ADMIN_OWNER_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

export async function GET(req: Request) {
  if (!ssoConfigured()) return fail(req, 'setup');
  const url = new URL(req.url);
  const jar = await cookies();
  const raw = jar.get('teldev_admin_flow')?.value || '';
  jar.delete({ name: 'teldev_admin_flow', path: '/api/admin/auth' });
  const [value, sig] = raw.split('.');
  if (!value || !sig || !safeEqual(sig, sign(value))) return fail(req, 'expired');
  const flow = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as { state: string; nonce: string; verifier: string };
  if (url.searchParams.get('error')) return fail(req, 'cancelled');
  if (!url.searchParams.get('state') || !safeEqual(url.searchParams.get('state')!, flow.state)) return fail(req, 'expired');
  const code = url.searchParams.get('code');
  if (!code) return fail(req, 'cancelled');

  try {
    const tokens = await exchangeCode(code, redirectUri(req), flow.verifier);
    checkIdToken(tokens.id_token, flow.nonce);
    const user = await me(tokens.access_token);
    if (!user.email) return fail(req, 'noemail');

    await ensureSchema();
    const s = db();
    type A = { id: string; email: string; status: string; oid: string | null };
    let admin = (await s`SELECT id, email, status, oid FROM admins WHERE oid = ${user.oid} OR email IN ${s(user.emails)} ORDER BY (oid = ${user.oid}) DESC LIMIT 1`)[0] as A | undefined;
    if (!admin && user.emails.some((e) => bootstrapOwners().includes(e))) {
      const id = newId();
      await s`INSERT INTO admins (id, email, name, role, status, oid) VALUES (${id}, ${user.email}, ${user.name}, 'owner', 'active', ${user.oid})`;
      admin = { id, email: user.email, status: 'active', oid: user.oid };
      await audit({ id, email: user.email }, 'admin.bootstrap', user.email);
    }
    if (!admin) {
      await audit(null, 'signin.denied', user.email, { reason: 'not an admin', addresses: user.emails });
      // Show the person which account Microsoft signed them in with, so a mismatch is easy to spot.
      const res = fail(req, 'notadmin');
      res.cookies.set('teldev_admin_denied', user.emails.join(', '), { httpOnly: true, secure: true, sameSite: 'lax', path: '/admin/login', maxAge: 120 });
      return res;
    }
    // An address reassigned to a different person in Microsoft 365 must not inherit the old person's access.
    if (admin.oid && admin.oid !== user.oid) {
      await audit(null, 'signin.denied', user.email, { reason: 'account id changed' });
      return fail(req, 'changed');
    }
    if (admin.status === 'disabled') {
      await audit({ id: admin.id, email: admin.email }, 'signin.denied', user.email, { reason: 'disabled' });
      return fail(req, 'disabled');
    }

    await s`UPDATE admins SET oid = ${user.oid}, name = ${user.name}, email = ${user.email}, status = 'active',
      photo = ${await photo(tokens.access_token)}, last_login_at = now() WHERE id = ${admin.id}`;
    const sessionHash = await createSession(admin.id);
    await storeTokens(sessionHash, tokens);
    await audit({ id: admin.id, email: user.email }, 'signin', user.email);
    return NextResponse.redirect(new URL('/admin', req.url));
  } catch (e) {
    console.error('admin sign-in failed', e);
    return fail(req, 'failed');
  }
}
