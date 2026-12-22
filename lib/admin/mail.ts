import 'server-only';
import { db, ensureSchema } from './db';
import { graph, sessionGraphToken } from './entra';
import { getAdmin, type AdminUser } from './session';

/** Mailbox ids used by the Inbox: "me" for the admin's own mailbox, or a shared mailbox address on the list. */
export const FOLDERS = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'sentitems', label: 'Sent' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'archive', label: 'Archive' },
  { id: 'deleteditems', label: 'Deleted' },
] as const;
export type FolderId = (typeof FOLDERS)[number]['id'];
export const isFolder = (f: unknown): f is FolderId => FOLDERS.some((x) => x.id === f);

export class MailError extends Error {}

export async function mailContext(): Promise<{ admin: AdminUser; token: string }> {
  const admin = await getAdmin();
  if (!admin?.sessionHash) throw new MailError('Your session has ended. Reload the page and sign in again.');
  const token = await sessionGraphToken(admin.sessionHash);
  if (!token) throw new MailError('Mail access is not available for this session. Sign out and sign in again, and make sure the app has the mail permissions.');
  return { admin, token };
}

/** Graph path prefix for a mailbox; only "me" or an address an Owner added to the shared list. */
export async function base(mailbox: string) {
  if (mailbox === 'me') return '/me';
  await ensureSchema();
  const ok = (await db()`SELECT 1 FROM shared_mailboxes WHERE address = ${mailbox.toLowerCase()}`).length > 0;
  if (!ok) throw new MailError('That mailbox is not available in the admin.');
  return `/users/${encodeURIComponent(mailbox.toLowerCase())}`;
}

export async function g(token: string, path: string, init: RequestInit = {}) {
  const res = await graph(token, path, init);
  if (res.status === 403 || res.status === 404) throw new MailError('Microsoft 365 did not allow that. You may not have access to this mailbox or message.');
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new MailError(body?.error?.message || `Microsoft 365 returned an error (${res.status}).`);
  }
  return res;
}
