import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin/session';
import { db, ensureSchema } from '@/lib/admin/db';
import { can, PERMISSION_LABELS, ROLE_LABELS } from '@/lib/admin/roles';
import { AdminShell, initials } from '@/components/admin/admin-shell';
import { SessionButtons } from '@/components/admin/session-buttons';

export const metadata: Metadata = { title: 'Profile · Admin', robots: { index: false, follow: false } };

export default async function ProfilePage() {
  const admin = await requireAdmin(undefined, { sso: true });
  await ensureSchema();
  const sessions = (await db()`SELECT id_hash, created_at, last_seen, ip, user_agent FROM admin_sessions
    WHERE admin_id = ${admin.id} AND NOT revoked AND expires_at > now() ORDER BY last_seen DESC`) as unknown as { id_hash: string; created_at: Date; last_seen: Date; ip: string; user_agent: string }[];
  const mine = (await db()`SELECT at, action, target FROM audit_log WHERE admin_id = ${admin.id} ORDER BY at DESC LIMIT 15`) as unknown as { at: Date; action: string; target: string }[];
  const when = (d: Date) => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  const device = (ua: string) => `${/Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown'} · ${/Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'browser'}`;

  return (
    <AdminShell admin={admin} active="profile">
      <div className="ds-admin-head"><h1 className="h2">Profile</h1></div>
      <div className="ds-card ds-row ds-wrap" style={{ gap: '20px', alignItems: 'center' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small data: URL from Microsoft 365 */}
        {admin.photo ? <img src={admin.photo} alt="" className="ds-admin-avatar" /> : <span className="ds-admin-initials" style={{ width: 88, height: 88, fontSize: 28 }}>{initials(admin.name, admin.email)}</span>}
        <div className="ds-stack" style={{ gap: '4px' }}>
          <h2 className="h4" style={{ margin: 0 }}>{admin.name}</h2>
          <span className="body text-text-muted">{admin.email}</span>
          <span className="ds-badge ds-badge--brand" style={{ alignSelf: 'flex-start' }}>{ROLE_LABELS[admin.role].name}</span>
        </div>
        <p className="small text-text-muted" style={{ flexBasis: '100%', margin: 0 }}>Your name and photo come from Microsoft 365 and update each time you sign in. To change your password or sign-in methods, use your Microsoft account settings.</p>
      </div>
      <div className="ds-admin-row">
        <div className="ds-card ds-stack" style={{ gap: '8px' }}>
          <h2 className="h6">What your role can do</h2>
          <ul className="ds-admin-list">{Object.entries(PERMISSION_LABELS).map(([p, label]) => <li key={p}><span>{label}</span><b>{can(admin.role, p as never) ? 'Yes' : 'No'}</b></li>)}</ul>
        </div>
        <div className="ds-card ds-stack" style={{ gap: '8px' }}>
          <h2 className="h6">Where you are signed in</h2>
          <p className="caption text-text-muted" style={{ margin: 0 }}>Sessions end after 60 minutes without use, and after 12 hours at most.</p>
          <ul className="ds-admin-list">
            {sessions.map((s) => (
              <li key={s.id_hash}>
                <span>{device(s.user_agent)}{s.id_hash === admin.sessionHash ? ' (this device)' : ''}<br /><span className="caption text-text-muted">{s.ip || 'unknown IP'} · signed in {when(s.created_at)} · last active {when(s.last_seen)}</span></span>
                {s.id_hash !== admin.sessionHash && <SessionButtons one={s.id_hash.slice(0, 12)} />}
              </li>
            ))}
          </ul>
          {sessions.length > 1 && <SessionButtons />}
        </div>
      </div>
      <div className="ds-card ds-stack" style={{ gap: '8px' }}>
        <h2 className="h6">Your recent activity</h2>
        <ul className="ds-admin-list">{mine.map((a, i) => <li key={i}><span>{a.action} {a.target}</span><span className="caption text-text-muted">{when(a.at)}</span></li>)}</ul>
      </div>
    </AdminShell>
  );
}
