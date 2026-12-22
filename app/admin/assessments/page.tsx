import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/roles';
import { AssessmentsAdmin } from '@/components/admin/assessments-admin';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata: Metadata = { title: 'AI training · Admin', robots: { index: false, follow: false } };
// Welcome emails are sent in batches of about 25 seconds each.
export const maxDuration = 60;

export default async function AssessmentsAdminPage() {
  const admin = await requireAdmin('training.read');
  const readOnly = !can(admin.role, 'training.write');
  return (
    <AdminShell admin={admin} active="training">
      <div className="ds-admin-head">
        <h1 className="h2">AI training</h1>
        <a href="https://assess.teldev.org" target="_blank" rel="noreferrer" className="ds-btn ds-btn--ghost ds-btn--sm">Open assessment site</a>
      </div>
      {readOnly && <p className="ds-badge ds-badge--brand" style={{ display: 'block', padding: '10px 14px' }}>View only: your role can see results and leads but not change anything.</p>}
      <AssessmentsAdmin />
    </AdminShell>
  );
}
