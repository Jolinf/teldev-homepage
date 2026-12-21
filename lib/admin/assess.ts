import 'server-only';

/**
 * Talks to the assessment site (assess.teldev.org) on behalf of a logged-in admin.
 * ASSESS_URL is the site's address; ASSESS_ADMIN_KEY is the shared secret, set to the
 * same value in both Vercel projects. The key never reaches the browser.
 */
export function assessConfigured() {
  return Boolean(process.env.ASSESS_URL && (process.env.ASSESS_ADMIN_KEY ?? '').length >= 32);
}

export async function assessApi(action: string, extra: Record<string, unknown> = {}) {
  const base = (process.env.ASSESS_URL || '').replace(/\/$/, '');
  const res = await fetch(`${base}/api/admin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.ASSESS_ADMIN_KEY}` },
    body: JSON.stringify({ action, ...extra }),
    cache: 'no-store',
    signal: AbortSignal.timeout(58_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `The assessment site returned an error (${res.status}).`);
  return data;
}
