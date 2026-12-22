import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { authorizeUrl, redirectUri } from '@/lib/admin/entra';
import { sign, ssoConfigured } from '@/lib/admin/session';

export const dynamic = 'force-dynamic';

// Starts Microsoft sign-in. state, nonce and the PKCE verifier live in a short, signed, httpOnly cookie.
export async function GET(req: Request) {
  if (!ssoConfigured()) return NextResponse.redirect(new URL('/admin/login?error=setup', req.url));
  const flow = { state: randomBytes(16).toString('base64url'), nonce: randomBytes(16).toString('base64url'), verifier: randomBytes(32).toString('base64url') };
  const value = Buffer.from(JSON.stringify(flow)).toString('base64url');
  (await cookies()).set('teldev_admin_flow', `${value}.${sign(value)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/admin/auth', maxAge: 600,
  });
  return NextResponse.redirect(authorizeUrl({ redirectUri: redirectUri(req), ...flow }));
}
