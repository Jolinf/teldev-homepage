'use server';

import { revalidatePath } from 'next/cache';
import { db, ensureSchema } from '@/lib/admin/db';
import { audit } from '@/lib/admin/audit';
import { graph, sessionGraphToken } from '@/lib/admin/entra';
import { allowed, getAdmin, newId } from '@/lib/admin/session';
import { isRole, ROLE_LABELS, type Role } from '@/lib/admin/roles';

export type ActionResult = { ok: boolean; message?: string; error?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

async function owner() {
  const check = await allowed('admins.manage');
  if ('error' in check) return check;
  await ensureSchema();
  return check;
}

/** Refuses changes that would leave nobody able to manage admins. */
async function wouldRemoveLastOwner(adminId: string) {
  const rows = await db()`SELECT id FROM admins WHERE role = 'owner' AND status = 'active'`;
  return rows.length <= 1 && rows.some((r) => r.id === adminId);
}

export async function inviteAdmin(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const check = await owner();
  if ('error' in check) return { ok: false, error: check.error };
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const role = String(form.get('role') ?? '');
  if (!EMAIL.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  if (!isRole(role)) return { ok: false, error: 'Pick a role.' };
  const existing = (await db()`SELECT id FROM admins WHERE email = ${email}`)[0];
  if (existing) return { ok: false, error: 'That person is already on the admin list.' };
  await db()`INSERT INTO admins (id, email, role, status, invited_by) VALUES (${newId()}, ${email}, ${role}, 'invited', ${check.admin.id})`;
  await audit(check.admin, 'admin.invite', email, { role });

  // The invitation comes from the inviting Owner's own mailbox.
  let sent = false;
  const token = check.admin.sessionHash ? await sessionGraphToken(check.admin.sessionHash) : null;
  if (token) {
    const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://teldev.org';
    const html = `<p>Hello,</p><p>${esc(check.admin.name || check.admin.email)} has added you to the TELDEV admin as <b>${ROLE_LABELS[role as Role].name}</b>: ${esc(ROLE_LABELS[role as Role].summary)}</p>
      <p><a href="${site}/admin/login">Sign in to the TELDEV admin</a> with your Microsoft 365 account (${esc(email)}).</p><p>TELDEV Technologies</p>`;
    const res = await graph(token, '/me/sendMail', {
      method: 'POST',
      body: JSON.stringify({ message: { subject: 'You have been added to the TELDEV admin', body: { contentType: 'HTML', content: html }, toRecipients: [{ emailAddress: { address: email } }] }, saveToSentItems: true }),
    });
    sent = res.ok;
  }
  revalidatePath('/admin/users');
  return { ok: true, message: sent ? `Invitation sent to ${email}.` : `${email} added. The invitation email could not be sent: tell them to sign in at teldev.org/admin.` };
}

export async function changeRole(adminId: string, role: string): Promise<ActionResult> {
  const check = await owner();
  if ('error' in check) return { ok: false, error: check.error };
  if (!isRole(role)) return { ok: false, error: 'Unknown role.' };
  if (role !== 'owner' && (await wouldRemoveLastOwner(adminId))) return { ok: false, error: 'There must always be at least one active Owner.' };
  const r = (await db()`UPDATE admins SET role = ${role} WHERE id = ${adminId} RETURNING email`)[0];
  if (!r) return { ok: false, error: 'Admin not found.' };
  await audit(check.admin, 'admin.role', r.email, { role });
  revalidatePath('/admin/users');
  return { ok: true };
}

export async function setDisabled(adminId: string, disabled: boolean): Promise<ActionResult> {
  const check = await owner();
  if ('error' in check) return { ok: false, error: check.error };
  if (adminId === check.admin.id) return { ok: false, error: 'You cannot disable your own account.' };
  if (disabled && (await wouldRemoveLastOwner(adminId))) return { ok: false, error: 'There must always be at least one active Owner.' };
  const r = (await db()`UPDATE admins SET status = ${disabled ? 'disabled' : 'active'} WHERE id = ${adminId} AND status <> 'invited' RETURNING email`)[0];
  if (!r) return { ok: false, error: 'Admin not found, or they have not signed in yet.' };
  if (disabled) await db()`UPDATE admin_sessions SET revoked = true, graph_token = NULL WHERE admin_id = ${adminId}`;
  await audit(check.admin, disabled ? 'admin.disable' : 'admin.enable', r.email);
  revalidatePath('/admin/users');
  return { ok: true };
}

export async function removeAdmin(adminId: string): Promise<ActionResult> {
  const check = await owner();
  if ('error' in check) return { ok: false, error: check.error };
  if (adminId === check.admin.id) return { ok: false, error: 'You cannot remove yourself.' };
  if (await wouldRemoveLastOwner(adminId)) return { ok: false, error: 'There must always be at least one active Owner.' };
  const r = (await db()`DELETE FROM admins WHERE id = ${adminId} RETURNING email`)[0];
  if (!r) return { ok: false, error: 'Admin not found.' };
  await audit(check.admin, 'admin.remove', r.email);
  revalidatePath('/admin/users');
  return { ok: true };
}

export async function signOutEverywhere(adminId: string): Promise<ActionResult> {
  const check = await owner();
  if ('error' in check) return { ok: false, error: check.error };
  const r = (await db()`SELECT email FROM admins WHERE id = ${adminId}`)[0];
  if (!r) return { ok: false, error: 'Admin not found.' };
  await db()`UPDATE admin_sessions SET revoked = true, graph_token = NULL WHERE admin_id = ${adminId} AND NOT revoked`;
  await audit(check.admin, 'admin.signout-all', r.email);
  revalidatePath('/admin/users');
  return { ok: true };
}

/* ---------- shared mailboxes offered in the Inbox ---------- */

export async function addSharedMailbox(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const check = await owner();
  if ('error' in check) return { ok: false, error: check.error };
  const address = String(form.get('address') ?? '').trim().toLowerCase();
  const label = String(form.get('label') ?? '').trim().slice(0, 60);
  if (!EMAIL.test(address)) return { ok: false, error: 'Enter a valid mailbox address.' };
  await db()`INSERT INTO shared_mailboxes (address, label) VALUES (${address}, ${label}) ON CONFLICT (address) DO UPDATE SET label = EXCLUDED.label`;
  await audit(check.admin, 'mailbox.add', address);
  revalidatePath('/admin/users');
  return { ok: true, message: `${address} added. Admins see it in the Inbox if Microsoft 365 gives them access to it.` };
}

export async function removeSharedMailbox(address: string): Promise<ActionResult> {
  const check = await owner();
  if ('error' in check) return { ok: false, error: check.error };
  await db()`DELETE FROM shared_mailboxes WHERE address = ${address}`;
  await audit(check.admin, 'mailbox.remove', address);
  revalidatePath('/admin/users');
  return { ok: true };
}

/* ---------- own sessions (profile) ---------- */

export async function endMySession(idHashPrefix: string): Promise<ActionResult> {
  const me = await getAdmin();
  if (!me?.sessionHash) return { ok: false, error: 'Not available.' };
  if (!/^[0-9a-f]{12}$/.test(idHashPrefix)) return { ok: false, error: 'Unknown session.' };
  await db()`UPDATE admin_sessions SET revoked = true, graph_token = NULL
    WHERE admin_id = ${me.id} AND left(id_hash, 12) = ${idHashPrefix} AND id_hash <> ${me.sessionHash}`;
  await audit(me, 'session.end', idHashPrefix);
  revalidatePath('/admin/profile');
  return { ok: true };
}

export async function endOtherSessions(): Promise<ActionResult> {
  const me = await getAdmin();
  if (!me?.sessionHash) return { ok: false, error: 'Not available.' };
  await db()`UPDATE admin_sessions SET revoked = true, graph_token = NULL WHERE admin_id = ${me.id} AND id_hash <> ${me.sessionHash} AND NOT revoked`;
  await audit(me, 'session.end-others');
  revalidatePath('/admin/profile');
  return { ok: true };
}
