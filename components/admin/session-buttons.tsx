'use client';

import { useTransition } from 'react';
import { endMySession, endOtherSessions } from '@/app/admin/users/actions';

export function SessionButtons({ one }: { one?: string }) {
  const [pending, start] = useTransition();
  if (one)
    return <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" disabled={pending} onClick={() => start(async () => { await endMySession(one); })}>Sign out</button>;
  return <button type="button" className="ds-btn ds-btn--secondary ds-btn--sm" style={{ alignSelf: 'flex-start' }} disabled={pending} onClick={() => start(async () => { await endOtherSessions(); })}>Sign out of every other device</button>;
}
