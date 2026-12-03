'use client';

import { useActionState } from 'react';
import { login, type LoginState } from '@/app/admin/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="ds-card ds-stack" style={{ gap: '20px' }}>
      <Input id="password" name="password" type="password" label="Password" autoComplete="current-password" required error={state.error} />
      <Button type="submit" variant="primary" size="md" loading={pending}>
        Log in
      </Button>
    </form>
  );
}
