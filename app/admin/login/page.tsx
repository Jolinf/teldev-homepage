import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Section } from '@/components/section';
import { getAdmin, passwordLoginAvailable, ssoConfigured } from '@/lib/admin/session';
import { LoginForm } from '@/components/admin/login-form';

const ERRORS: Record<string, string> = {
  notadmin: 'Your Microsoft 365 account is not on the TELDEV admin list. Ask an Owner to add you.',
  disabled: 'Your admin access has been disabled. Ask an Owner if this is a mistake.',
  changed: 'This email address now belongs to a different Microsoft 365 account. Ask an Owner to add you again.',
  expired: 'The sign-in took too long or was started in another window. Please try again.',
  cancelled: 'Sign-in was cancelled.',
  noemail: 'Your Microsoft 365 account has no email address.',
  setup: 'Microsoft sign-in is not configured yet.',
  failed: 'Sign-in failed. Please try again.',
};

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getAdmin()) redirect('/admin');
  const { error } = await searchParams;
  const deniedAs = error === 'notadmin' ? (await cookies()).get('teldev_admin_denied')?.value : undefined;
  return (
    <Section>
      <div className="ds-stack" style={{ gap: '24px', maxWidth: '420px', margin: '0 auto' }}>
        <h1 className="h2">TELDEV admin</h1>
        {error && ERRORS[error] && <p className="ds-badge ds-badge--danger" style={{ display: 'block', padding: '10px 14px' }}>{ERRORS[error]}{deniedAs && <><br /><span style={{ fontWeight: 400 }}>Microsoft signed you in as {deniedAs}. If you expected a different account, sign out of Microsoft or use another browser profile.</span></>}</p>}
        {ssoConfigured() && (
          <div className="ds-card ds-stack" style={{ gap: '16px' }}>
            <p className="body text-text-muted" style={{ margin: 0 }}>Sign in with your TELDEV Microsoft 365 account.</p>
            {/* A plain link: the sign-in is a full-page redirect to Microsoft. */}
            <a href="/api/admin/auth/start" className="ds-btn ds-btn--primary ds-btn--md" style={{ justifyContent: 'center', gap: 10 }}>
              <svg width="18" height="18" viewBox="0 0 21 21" aria-hidden="true"><rect x="1" y="1" width="9" height="9" fill="#f25022" /><rect x="11" y="1" width="9" height="9" fill="#7fba00" /><rect x="1" y="11" width="9" height="9" fill="#00a4ef" /><rect x="11" y="11" width="9" height="9" fill="#ffb900" /></svg>
              Sign in with Microsoft
            </a>
          </div>
        )}
        {passwordLoginAvailable() && (
          <>
            <p className="caption text-text-muted" style={{ margin: 0 }}>Setup mode: Microsoft sign-in is not configured yet, so the shared password still works.</p>
            <LoginForm />
          </>
        )}
      </div>
    </Section>
  );
}
