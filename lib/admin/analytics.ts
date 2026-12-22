import 'server-only';

/**
 * Vercel Web Analytics (the @vercel/analytics script already on the site), read through Vercel's REST API.
 * Env: VERCEL_ANALYTICS_TOKEN (a Vercel access token), VERCEL_PROJECT_ID (project id or name), and
 * VERCEL_TEAM_ID when the project belongs to a team. Results are cached for 10 minutes.
 */
export function analyticsConfigured() {
  return Boolean(process.env.VERCEL_ANALYTICS_TOKEN && process.env.VERCEL_PROJECT_ID);
}

export type Row = { key: string; views: number; visitors: number };

const num = (v: unknown) => (typeof v === 'number' ? v : 0);

async function aggregate(by: string, days: number, limit = 10): Promise<Row[]> {
  const until = new Date();
  const since = new Date(until.getTime() - days * 86400_000);
  const q = new URLSearchParams({ projectId: process.env.VERCEL_PROJECT_ID!, since: since.toISOString(), until: until.toISOString(), limit: String(limit) });
  q.append('by', by);
  if (process.env.VERCEL_TEAM_ID) q.set('teamId', process.env.VERCEL_TEAM_ID);
  const res = await fetch(`https://api.vercel.com/v1/query/web-analytics/visits/aggregate?${q}`, {
    headers: { Authorization: `Bearer ${process.env.VERCEL_ANALYTICS_TOKEN}` },
    next: { revalidate: 600 },
  });
  if (!res.ok) throw new Error(`Vercel Analytics returned ${res.status}${res.status === 404 ? ': check VERCEL_PROJECT_ID and that Web Analytics is enabled' : ''}.`);
  const data = (await res.json()) as { data?: Record<string, unknown>[] };
  return (data.data ?? []).map((r) => ({
    key: String(by === 'day' ? String(r.timestamp ?? '').slice(0, 10) : (r[by] ?? '') || '(none)'),
    views: num(r.pageviews),
    visitors: num(r.visitors),
  }));
}

export async function analyticsSummary(days = 30) {
  const [daily, pages, countries, referrers, devices] = await Promise.all([
    aggregate('day', days, 100),
    aggregate('requestPath', days, 10),
    aggregate('country', days, 8),
    aggregate('referrerHostname', days, 8),
    aggregate('deviceType', days, 5),
  ]);
  daily.sort((a, b) => a.key.localeCompare(b.key));
  return { daily, pages, countries, referrers, devices, total: daily.reduce((n, r) => n + r.views, 0), visitors: daily.reduce((n, r) => n + r.visitors, 0) };
}
