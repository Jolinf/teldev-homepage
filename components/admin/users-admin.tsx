'use client';

import { useActionState, useState, useTransition } from 'react';
import {
  addSharedMailbox, changeRole, inviteAdmin, removeAdmin, removeSharedMailbox, setDisabled, signOutEverywhere, type ActionResult,
} from '@/app/admin/users/actions';
import { ROLE_LABELS, ROLES } from '@/lib/admin/roles';

function Msg({ r }: { r: ActionResult | null }) {
  if (!r) return null;
  if (r.error) return <span className="caption" style={{ color: 'var(--danger)' }}>{r.error}</span>;
  return r.message ? <span className="caption" style={{ color: 'var(--success)' }}>{r.message}</span> : null;
}

export function InviteForm() {
  const [state, action, pending] = useActionState<ActionResult, FormData>(inviteAdmin, { ok: false });
  return (
    <form action={action} className="ds-row ds-wrap" style={{ gap: '10px', alignItems: 'center' }}>
      <input className="ds-control" name="email" type="email" required placeholder="name@teldev.org" style={{ maxWidth: 280 }} aria-label="Email" />
      <select className="ds-control" name="role" defaultValue="editor" style={{ maxWidth: 180 }} aria-label="Role">
        {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r].name}</option>)}
      </select>
      <button className="ds-btn ds-btn--primary ds-btn--sm" disabled={pending}>{pending ? 'Adding...' : 'Add and send invitation'}</button>
      <Msg r={state.ok || state.error ? state : null} />
    </form>
  );
}

type A = { id: string; email: string; name: string; role: string; status: string; photo: string | null; last_login_at: string; sessions: number };

export function AdminRow({ a, self }: { a: A; self: boolean }) {
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionResult | null>(null);
  const run = (fn: () => Promise<ActionResult>, confirm?: string) => {
    if (confirm && !window.confirm(confirm)) return;
    start(async () => setR(await fn()));
  };
  const badge = a.status === 'active' ? 'ds-badge--success' : a.status === 'invited' ? 'ds-badge--brand' : 'ds-badge--danger';
  return (
    <tr>
      <td>{a.name || '(not signed in yet)'}{self ? ' (you)' : ''}<br /><span className="caption text-text-muted">{a.email}</span></td>
      <td>
        <select className="ds-control" value={a.role} disabled={pending} onChange={(e) => run(() => changeRole(a.id, e.target.value))} aria-label={`Role of ${a.email}`}>
          {ROLES.map((x) => <option key={x} value={x}>{ROLE_LABELS[x].name}</option>)}
        </select>
      </td>
      <td><span className={`ds-badge ${badge}`}>{a.status}</span></td>
      <td>{a.last_login_at}</td>
      <td>{a.sessions}</td>
      <td>
        <div className="ds-row ds-wrap" style={{ gap: '6px' }}>
          {!self && a.status !== 'invited' && (
            <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" disabled={pending} onClick={() => run(() => setDisabled(a.id, a.status === 'active'))}>
              {a.status === 'active' ? 'Disable' : 'Enable'}
            </button>
          )}
          {a.sessions > 0 && (
            <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" disabled={pending} onClick={() => run(() => signOutEverywhere(a.id), `Sign ${a.email} out on every device?`)}>Sign out everywhere</button>
          )}
          {!self && (
            <button type="button" className="ds-btn ds-btn--link ds-btn--sm" style={{ color: 'var(--danger)' }} disabled={pending}
              onClick={() => run(() => removeAdmin(a.id), `Remove ${a.email} from the admin? They will lose access straight away.`)}>Remove</button>
          )}
        </div>
        <Msg r={r} />
      </td>
    </tr>
  );
}

export function MailboxForm() {
  const [state, action, pending] = useActionState<ActionResult, FormData>(addSharedMailbox, { ok: false });
  return (
    <form action={action} className="ds-row ds-wrap" style={{ gap: '10px', alignItems: 'center' }}>
      <input className="ds-control" name="address" type="email" required placeholder="contact@teldev.org" style={{ maxWidth: 260 }} aria-label="Mailbox address" />
      <input className="ds-control" name="label" placeholder="Label, e.g. Contact form" style={{ maxWidth: 220 }} aria-label="Label" />
      <button className="ds-btn ds-btn--secondary ds-btn--sm" disabled={pending}>Add mailbox</button>
      <Msg r={state.ok || state.error ? state : null} />
    </form>
  );
}

export function MailboxRow({ m }: { m: { address: string; label: string } }) {
  const [pending, start] = useTransition();
  return (
    <li>
      <span>{m.label ? `${m.label} · ` : ''}{m.address}</span>
      <button type="button" className="ds-btn ds-btn--link ds-btn--sm" style={{ color: 'var(--danger)' }} disabled={pending}
        onClick={() => window.confirm(`Remove ${m.address} from the Inbox?`) && start(async () => { await removeSharedMailbox(m.address); })}>Remove</button>
    </li>
  );
}
