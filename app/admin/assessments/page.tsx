import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Section } from '@/components/section';
import { isAdmin } from '@/lib/admin/session';
import { logout } from '../actions';
import { AssessmentsAdmin } from '@/components/admin/assessments-admin';

export const metadata: Metadata = { title: 'Assessments admin', robots: { index: false, follow: false } };
// Welcome emails are sent in batches of about 25 seconds each.
export const maxDuration = 60;

export default async function AssessmentsAdminPage() {
  if (!(await isAdmin())) redirect('/admin/login');
  return (
    <Section>
      <div className="ds-row ds-wrap" style={{ justifyContent: 'space-between', gap: '16px', alignItems: 'center' }}>
        <h1 className="h2">AI assessments</h1>
        <div className="ds-row ds-wrap" style={{ gap: '8px' }}>
          <Link href="/admin" className="ds-btn ds-btn--ghost ds-btn--sm">Blog</Link>
          <a href="https://assess.teldev.org" target="_blank" rel="noreferrer" className="ds-btn ds-btn--ghost ds-btn--sm">Open assessment site</a>
          <form action={logout}><button type="submit" className="ds-btn ds-btn--ghost ds-btn--sm">Log out</button></form>
        </div>
      </div>
      <AssessmentsAdmin />
    </Section>
  );
}
