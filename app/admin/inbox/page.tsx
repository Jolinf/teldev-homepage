import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin/session';
import { AdminShell } from '@/components/admin/admin-shell';
import { InboxApp } from '@/components/admin/inbox-app';

export const metadata: Metadata = { title: 'Inbox · Admin', robots: { index: false, follow: false } };

export default async function InboxPage() {
  const admin = await requireAdmin(undefined, { sso: true });
  return (
    <AdminShell admin={admin} active="inbox">
      <div className="ds-admin-head"><h1 className="h2">Inbox</h1></div>
      <InboxApp />
    </AdminShell>
  );
}
