import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin/session';
import { db, ensureSchema } from '@/lib/admin/db';
import { ROLE_LABELS, ROLES } from '@/lib/admin/roles';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminRow, InviteForm, MailboxForm, MailboxRow } from '@/components/admin/users-admin';

export const metadata: Metadata = { title: 'Admins · Admin', robots: { index: false, follow: false } };

export default async function UsersPage() {
  const me = await requireAdmin('admins.manage', { sso: true });
  await ensureSchema();
  const admins = (await db()`
    SELECT a.id, a.email, a.name, a.role, a.status, a.photo, a.last_login_at, a.created_at,
      (SELECT count(*)::int FROM admin_sessions s WHERE s.admin_id = a.id AND NOT s.revoked AND s.expires_at > now()) AS sessions
    FROM admins a ORDER BY a.status = 'disabled', a.role, a.email`) as unknown as {
    id: string; email: string; name: string; role: string; status: string; photo: string | null; last_login_at: Date | null; sessions: number;
  }[];
  const mailboxes = (await db()`SELECT address, label FROM shared_mailboxes ORDER BY address`) as unknown as { address: string; label: string }[];

  return (
    <AdminShell admin={me} active="users">
      <div className="ds-admin-head"><h1 className="h2">Admins</h1></div>
      <div className="ds-card ds-stack" style={{ gap: '12px' }}>
        <h2 className="h6">Add an admin</h2>
        <p className="small text-text-muted" style={{ margin: 0 }}>They sign in with their Microsoft 365 account. No password is created. Their access is removed if you disable them here, or if their Microsoft 365 account is disabled.</p>
        <InviteForm />
        <ul className="ds-admin-list">
          {ROLES.map((r) => <li key={r}><b>{ROLE_LABELS[r].name}</b><span className="caption text-text-muted" style={{ textAlign: 'right' }}>{ROLE_LABELS[r].summary}</span></li>)}
        </ul>
      </div>
      <div className="ds-admin-scroll" style={{ maxHeight: 'none' }}>
        <table className="ds-admin-table">
          <thead><tr><th>Admin</th><th>Role</th><th>Status</th><th>Last sign-in</th><th>Active sessions</th><th></th></tr></thead>
          <tbody>
            {admins.map((a) => (
              <AdminRow key={a.id} self={a.id === me.id} a={{ ...a, last_login_at: a.last_login_at ? new Date(a.last_login_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '' }} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="ds-card ds-stack" style={{ gap: '12px' }}>
        <h2 className="h6">Shared mailboxes in the Inbox</h2>
        <p className="small text-text-muted" style={{ margin: 0 }}>For example contact@teldev.org. Each admin sees a mailbox only if Microsoft 365 gives them Full Access to it (Exchange admin centre, Mailboxes, the mailbox, Delegation). To send from it they also need Send As.</p>
        <MailboxForm />
        <ul className="ds-admin-list">
          {mailboxes.map((m) => <MailboxRow key={m.address} m={m} />)}
          {mailboxes.length === 0 && <li className="caption text-text-muted">None yet.</li>}
        </ul>
      </div>
    </AdminShell>
  );
}
