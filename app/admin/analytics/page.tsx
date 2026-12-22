import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/session';
import { analyticsConfigured, analyticsSummary, type Row } from '@/lib/admin/analytics';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Analytics · Admin', robots: { index: false, follow: false } };

function Table({ title, rows }: { title: string; rows: Row[] }) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <div className="ds-card ds-stack" style={{ gap: '8px' }}>
      <h2 className="h6">{title}</h2>
      {rows.length === 0 ? <p className="caption text-text-muted">No data yet.</p> : (
        <ul className="ds-admin-list">
          {rows.map((r) => (
            <li key={r.key} style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', inset: '4px auto 4px 0', width: `${(r.views / max) * 100}%`, background: 'color-mix(in srgb, var(--primary) 10%, transparent)', borderRadius: 4 }} />
              <span style={{ position: 'relative', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.key}</span>
              <b style={{ position: 'relative' }}>{r.views.toLocaleString()}</b>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const admin = await requireAdmin('analytics.read');
  const days = [7, 30, 90].includes(Number((await searchParams).days)) ? Number((await searchParams).days) : 30;
  let data: Awaited<ReturnType<typeof analyticsSummary>> | null = null;
  let error = '';
  if (analyticsConfigured()) {
    try { data = await analyticsSummary(days); } catch (e) { error = e instanceof Error ? e.message : 'Could not load analytics.'; }
  }
  const max = Math.max(1, ...(data?.daily.map((d) => d.views) ?? [1]));

  return (
    <AdminShell admin={admin} active="analytics">
      <div className="ds-admin-head">
        <h1 className="h2">Analytics</h1>
        <div className="ds-row" style={{ gap: '6px' }}>
          {[7, 30, 90].map((d) => <Link key={d} href={`/admin/analytics?days=${d}`} className={`ds-btn ds-btn--sm ${d === days ? 'ds-btn--primary' : 'ds-btn--ghost'}`}>{d} days</Link>)}
        </div>
      </div>
      {!analyticsConfigured() && (
        <div className="ds-card ds-stack" style={{ gap: '8px' }}>
          <h2 className="h6">Not connected yet</h2>
          <p className="body text-text-muted">Add <code>VERCEL_ANALYTICS_TOKEN</code> (a Vercel access token, from Account Settings, Tokens) and <code>VERCEL_PROJECT_ID</code> to the teldev.org project in Vercel, plus <code>VERCEL_TEAM_ID</code> if the project is in a team, then redeploy.</p>
        </div>
      )}
      {error && <p className="ds-badge ds-badge--danger" style={{ display: 'block', padding: '10px 14px' }}>{error}</p>}
      {data && (
        <>
          <div className="ds-card ds-stack" style={{ gap: '4px' }}>
            <span className="caption text-text-muted">Page views, last {days} days</span>
            <b style={{ fontSize: 30 }}>{data.total.toLocaleString()}</b>
            <span className="caption text-text-muted">{data.visitors.toLocaleString()} visitor-days (each day counts a visitor once)</span>
            <div className="ds-admin-bars" aria-label="Page views per day">
              {data.daily.map((d) => <span key={d.key} data-label={`${d.key}: ${d.views}`} style={{ height: `${(d.views / max) * 100}%` }} />)}
            </div>
          </div>
          <div className="ds-admin-row">
            <Table title="Top pages" rows={data.pages} />
            <Table title="Countries" rows={data.countries} />
            <Table title="Referrers" rows={data.referrers} />
            <Table title="Devices" rows={data.devices} />
          </div>
        </>
      )}
    </AdminShell>
  );
}
