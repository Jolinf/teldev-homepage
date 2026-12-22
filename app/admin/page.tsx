import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/roles';
import { getAllBlogPosts } from '@/lib/content';
import { assessApi, assessConfigured } from '@/lib/admin/assess';
import { analyticsConfigured, analyticsSummary } from '@/lib/admin/analytics';
import { db, ensureSchema } from '@/lib/admin/db';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Overview · Admin', robots: { index: false, follow: false } };

const fmt = (d: string | Date) => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

async function trainingStats() {
  const [a, l] = await Promise.all([assessApi('attempts'), assessApi('leads')]);
  const week = Date.now() - 7 * 86400_000;
  const attempts = (a.attempts ?? []) as { submitted_at: string | null; status: string; test: string }[];
  const leads = (l.leads ?? []) as { status: string; company: string; created_at: string }[];
  return {
    weekDone: attempts.filter((x) => x.status === 'submitted' && x.submitted_at && new Date(x.submitted_at).getTime() > week).length,
    guests: attempts.filter((x) => x.test === 'guest' && x.status === 'submitted').length,
    newLeads: leads.filter((x) => x.status === 'new').length,
    latestLeads: leads.slice(0, 4),
  };
}

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ denied?: string; setup?: string }> }) {
  const admin = await requireAdmin();
  const { denied, setup } = await searchParams;
  const posts = getAllBlogPosts();

  const [training, analytics, activity] = await Promise.all([
    can(admin.role, 'training.read') && assessConfigured() ? trainingStats().catch(() => null) : Promise.resolve(null),
    can(admin.role, 'analytics.read') && analyticsConfigured() ? analyticsSummary(7).catch(() => null) : Promise.resolve(null),
    can(admin.role, 'audit.read') && admin.sessionHash
      ? ensureSchema().then(() => db()`SELECT at, admin_email, action, target FROM audit_log ORDER BY at DESC LIMIT 6`).catch(() => [])
      : Promise.resolve([]),
  ]);

  return (
    <AdminShell admin={admin} active="overview">
      <div className="ds-admin-head">
        <h1 className="h2">Welcome{admin.name ? `, ${admin.name.split(' ')[0]}` : ''}</h1>
      </div>
      {(setup || !admin.sessionHash) && <p className="ds-badge ds-badge--warning" style={{ display: 'block', padding: '10px 14px' }}>Setup mode: you signed in with the shared password. Admins, Inbox, Profile and the activity log turn on once Microsoft sign-in is configured (AUTH_ENTRA_* and ADMIN_DATABASE_URL), and the password login then switches off.</p>}
      {denied && <p className="ds-badge ds-badge--warning" style={{ display: 'block', padding: '10px 14px' }}>Your role does not include that page.</p>}

      <div className="ds-admin-stats">
        {training && (
          <>
            <div className="ds-card ds-admin-stat"><span className="caption text-text-muted">New training leads</span><b>{training.newLeads}</b><Link className="ds-link small" href="/admin/assessments">Open AI training</Link></div>
            <div className="ds-card ds-admin-stat"><span className="caption text-text-muted">Assessments this week</span><b>{training.weekDone}</b><span className="caption text-text-muted">{training.guests} free assessments in total</span></div>
          </>
        )}
        {analytics && <div className="ds-card ds-admin-stat"><span className="caption text-text-muted">Page views, last 7 days</span><b>{analytics.total.toLocaleString()}</b><Link className="ds-link small" href="/admin/analytics">Open analytics</Link></div>}
        {can(admin.role, 'blog.write') && <div className="ds-card ds-admin-stat"><span className="caption text-text-muted">Blog posts</span><b>{posts.length}</b><Link className="ds-link small" href="/admin/blog">Write a post</Link></div>}
      </div>

      <div className="ds-admin-row">
        {training && training.latestLeads.length > 0 && (
          <div className="ds-card ds-stack" style={{ gap: '8px' }}>
            <h2 className="h6">Latest training leads</h2>
            <ul className="ds-admin-list">{training.latestLeads.map((l, i) => <li key={i}><span>{l.company}</span><span className="caption text-text-muted">{l.status} · {fmt(l.created_at)}</span></li>)}</ul>
          </div>
        )}
        <div className="ds-card ds-stack" style={{ gap: '8px' }}>
          <h2 className="h6">Latest blog posts</h2>
          <ul className="ds-admin-list">{posts.slice(0, 4).map((p) => <li key={p.slug}><Link className="ds-link" href={`/blog/${p.slug}`}>{p.frontmatter.title}</Link><span className="caption text-text-muted">{p.frontmatter.date}</span></li>)}</ul>
        </div>
        {activity.length > 0 && (
          <div className="ds-card ds-stack" style={{ gap: '8px' }}>
            <h2 className="h6">Recent activity</h2>
            <ul className="ds-admin-list">{activity.map((a, i) => <li key={i}><span>{a.admin_email || 'system'}: {a.action} {a.target}</span><span className="caption text-text-muted">{fmt(a.at)}</span></li>)}</ul>
            <Link className="ds-link small" href="/admin/activity">Full activity log</Link>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
