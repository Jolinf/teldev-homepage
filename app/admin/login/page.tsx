import { redirect } from 'next/navigation';
import { Section } from '@/components/section';
import { isAdmin } from '@/lib/admin/session';
import { LoginForm } from '@/components/admin/login-form';

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect('/admin');
  return (
    <Section>
      <div className="ds-stack" style={{ gap: '24px', maxWidth: '420px', margin: '0 auto' }}>
        <h1 className="h2">TELDEV admin</h1>
        <LoginForm />
      </div>
    </Section>
  );
}
