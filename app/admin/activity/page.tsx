import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/session';
import { db, ensureSchema } from '@/lib/admin/db';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'Activity log · Admin', robots: { index: false, follow: false } };
const PAGE = 100;

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const admin = await requireAdmin('audit.read', { sso: true });
  const sp = await searchParams;
  const q = (sp.q || '').trim().slice(0, 80);
  const page = Math.max(0, Number(sp.page) || 0);
  await ensureSchema();
  const like = `%${q}%`;
  const rows = (await db()`
    SELECT at, admin_email, action, target, detail, ip FROM audit_log
    WHERE ${q} = '' OR admin_email ILIKE ${like} OR action ILIKE ${like} OR target ILIKE ${like}
    ORDER BY at DESC LIMIT ${PAGE + 1} OFFSET ${page * PAGE}`) as unknown as { at: Date; admin_email: string; action: string; target: string; detail: Record<string, unknown>; ip: string }[];
  const more = rows.length > PAGE;

  return (
    <AdminShell admin={admin} active="activity">
      <div className="ds-admin-head">
        <h1 className="h2">Activity log</h1>
        <form className="ds-row" style={{ gap: '8px' }}>
          <input className="ds-control" name="q" defaultValue={q} placeholder="Search admin, action or target" style={{ maxWidth: 280 }} aria-label="Search" />
          <button className="ds-btn ds-btn--secondary ds-btn--sm">Search</button>
        </form>
      </div>
      <div className="ds-admin-scroll" style={{ maxHeight: 'none' }}>
        <table className="ds-admin-table">
          <thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th><th>IP</th></tr></thead>
          <tbody>
            {rows.slice(0, PAGE).map((r, i) => (
              <tr key={i}>
                <td>{new Date(r.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'medium' })}</td>
                <td>{r.admin_email || 'unknown'}</td>
                <td><code className="ds-code">{r.action}</code></td>
                <td>{r.target}</td>
                <td className="caption">{Object.keys(r.detail || {}).length ? JSON.stringify(r.detail) : ''}</td>
                <td className="caption">{r.ip}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="caption text-text-muted">Nothing recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="ds-row" style={{ gap: '8px' }}>
        {page > 0 && <Link className="ds-btn ds-btn--ghost ds-btn--sm" href={`/admin/activity?q=${encodeURIComponent(q)}&page=${page - 1}`}>Newer</Link>}
        {more && <Link className="ds-btn ds-btn--ghost ds-btn--sm" href={`/admin/activity?q=${encodeURIComponent(q)}&page=${page + 1}`}>Older</Link>}
      </div>
    </AdminShell>
  );
}
