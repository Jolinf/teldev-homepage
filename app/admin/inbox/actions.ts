'use server';

import { audit } from '@/lib/admin/audit';
import { db, ensureSchema } from '@/lib/admin/db';
import { base, g, isFolder, mailContext, MailError } from '@/lib/admin/mail';

type R<T> = { ok: true; data: T } | { ok: false; error: string };
async function run<T>(fn: () => Promise<T>): Promise<R<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (!(e instanceof MailError)) console.error('inbox', e);
    return { ok: false, error: e instanceof MailError ? e.message : 'Something went wrong talking to Microsoft 365.' };
  }
}

const enc = encodeURIComponent;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const textToHtml = (t: string) => `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px">${esc(t).replace(/\r?\n/g, '<br>')}</div>`;
const recipients = (list: string) => {
  const out = list.split(/[,;\s]+/).map((x) => x.trim()).filter(Boolean);
  for (const a of out) if (!EMAIL.test(a)) throw new MailError(`"${a}" is not a valid email address.`);
  if (out.length > 50) throw new MailError('Up to 50 recipients.');
  return out.map((address) => ({ emailAddress: { address } }));
};

export type Mailbox = { id: string; address: string; label: string };
export type ListItem = { id: string; subject: string; from: string; fromAddress: string; to: string; received: string; isRead: boolean; hasAttachments: boolean; preview: string };
export type FullMessage = ListItem & { cc: string; html: string; attachments: { id: string; name: string; size: number }[]; remoteImages: boolean };

/** The admin's own mailbox plus each shared mailbox that Microsoft 365 lets them open. */
export async function listMailboxes() {
  return run(async () => {
    const { admin, token } = await mailContext();
    await ensureSchema();
    const shared = (await db()`SELECT address, label FROM shared_mailboxes ORDER BY address`) as unknown as { address: string; label: string }[];
    const checks = await Promise.all(shared.map(async (m) => {
      try { await g(token, `/users/${enc(m.address)}/mailFolders/inbox?$select=id`); return m; } catch { return null; }
    }));
    const boxes: Mailbox[] = [{ id: 'me', address: admin.email, label: 'My mailbox' }];
    for (const m of checks) if (m) boxes.push({ id: m.address, address: m.address, label: m.label || m.address });
    return boxes;
  });
}

const person = (r?: { emailAddress?: { name?: string; address?: string } }) => r?.emailAddress?.name || r?.emailAddress?.address || '';
type GMsg = {
  id: string; subject?: string; from?: { emailAddress?: { name?: string; address?: string } }; toRecipients?: { emailAddress?: { name?: string; address?: string } }[];
  ccRecipients?: { emailAddress?: { name?: string; address?: string } }[]; receivedDateTime?: string; isRead?: boolean; hasAttachments?: boolean; bodyPreview?: string;
  body?: { contentType?: string; content?: string };
};
const item = (m: GMsg): ListItem => ({
  id: m.id, subject: m.subject || '(no subject)', from: person(m.from), fromAddress: m.from?.emailAddress?.address || '',
  to: (m.toRecipients || []).map(person).join(', '), received: m.receivedDateTime || '', isRead: !!m.isRead, hasAttachments: !!m.hasAttachments,
  preview: (m.bodyPreview || '').slice(0, 160),
});

export async function listMessages(mailbox: string, folder: string, search = '', next = '') {
  return run(async () => {
    const { token } = await mailContext();
    if (!isFolder(folder)) throw new MailError('Unknown folder.');
    const b = await base(mailbox);
    const select = '$select=id,subject,from,toRecipients,receivedDateTime,isRead,hasAttachments,bodyPreview';
    let path: string;
    if (next) {
      // Only follow Graph's own paging links for this mailbox and folder.
      const u = new URL(next);
      if (u.origin !== 'https://graph.microsoft.com' || !u.pathname.startsWith(`/v1.0${b}/mailFolders/${folder}/messages`)) throw new MailError('Invalid page.');
      path = u.pathname.replace('/v1.0', '') + u.search;
    } else if (search.trim()) {
      path = `${b}/mailFolders/${folder}/messages?$top=25&${select}&$search=${enc(`"${search.trim().replace(/"/g, '').slice(0, 100)}"`)}`;
    } else {
      path = `${b}/mailFolders/${folder}/messages?$top=25&${select}&$orderby=receivedDateTime desc`;
    }
    const data = (await (await g(token, path)).json()) as { value: GMsg[]; '@odata.nextLink'?: string };
    return { items: data.value.map(item), next: data['@odata.nextLink'] || '' };
  });
}

export async function getMessage(mailbox: string, id: string, showImages = false) {
  return run(async () => {
    const { token } = await mailContext();
    const b = await base(mailbox);
    const m = (await (await g(token, `${b}/messages/${enc(id)}?$select=id,subject,from,toRecipients,ccRecipients,receivedDateTime,isRead,hasAttachments,bodyPreview,body`)).json()) as GMsg;
    const atts = m.hasAttachments
      ? ((await (await g(token, `${b}/messages/${enc(id)}/attachments?$select=id,name,size,contentType,isInline`)).json()) as { value: { id: string; name: string; size: number; contentType: string; isInline: boolean }[] }).value
      : [];
    let html = m.body?.contentType === 'html' ? m.body.content || '' : textToHtml(m.body?.content || '');
    // Inline images (cid:) are embedded as data URLs so the message renders without remote loading.
    for (const a of atts.filter((x) => x.isInline && x.size < 1_500_000 && /^image\//.test(x.contentType)).slice(0, 10)) {
      try {
        const full = (await (await g(token, `${b}/messages/${enc(id)}/attachments/${enc(a.id)}`)).json()) as { contentId?: string; contentBytes?: string };
        if (full.contentId && full.contentBytes) html = html.split(`cid:${full.contentId}`).join(`data:${a.contentType};base64,${full.contentBytes}`);
      } catch { /* leave the image out */ }
    }
    if (!m.isRead) await graph_patch(token, `${b}/messages/${enc(id)}`, { isRead: true });
    const remoteImages = /<img[^>]+src=["']?https?:/i.test(html);
    // Rendered by the client in a sandboxed iframe (no scripts, no same-origin) with this policy.
    const csp = `default-src 'none'; style-src 'unsafe-inline'; img-src data: ${showImages ? 'https:' : ''}; font-src data:`;
    const doc = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><base target="_blank"><style>body{font-family:Segoe UI,Arial,sans-serif;font-size:14px;color:#111;margin:12px;word-wrap:break-word}img{max-width:100%;height:auto}</style></head><body>${html}</body></html>`;
    const full: FullMessage = {
      ...item(m), cc: (m.ccRecipients || []).map(person).join(', '), html: doc, remoteImages,
      attachments: atts.filter((a) => !a.isInline).map((a) => ({ id: a.id, name: a.name, size: a.size })),
    };
    return full;
  });
}

async function graph_patch(token: string, path: string, body: unknown) {
  await g(token, path, { method: 'PATCH', body: JSON.stringify(body) });
}

export async function setRead(mailbox: string, id: string, isRead: boolean) {
  return run(async () => {
    const { token } = await mailContext();
    await graph_patch(token, `${await base(mailbox)}/messages/${enc(id)}`, { isRead });
    return true;
  });
}

export async function moveMessage(mailbox: string, id: string, to: 'archive' | 'deleteditems') {
  return run(async () => {
    const { token } = await mailContext();
    if (to !== 'archive' && to !== 'deleteditems') throw new MailError('Unknown folder.');
    await g(token, `${await base(mailbox)}/messages/${enc(id)}/move`, { method: 'POST', body: JSON.stringify({ destinationId: to }) });
    return true;
  });
}

export async function sendNew(mailbox: string, form: { to: string; cc: string; subject: string; body: string }) {
  return run(async () => {
    const { admin, token } = await mailContext();
    const b = await base(mailbox);
    const to = recipients(form.to);
    if (!to.length) throw new MailError('Add at least one recipient.');
    const cc = form.cc.trim() ? recipients(form.cc) : [];
    const subject = form.subject.trim().slice(0, 250);
    if (!subject) throw new MailError('Add a subject.');
    await g(token, `${b}/sendMail`, {
      method: 'POST',
      body: JSON.stringify({ message: { subject, body: { contentType: 'HTML', content: textToHtml(form.body.slice(0, 50_000)) }, toRecipients: to, ccRecipients: cc }, saveToSentItems: true }),
    });
    await audit(admin, 'mail.send', mailbox === 'me' ? admin.email : mailbox, { to: form.to.slice(0, 300), subject });
    return true;
  });
}

export async function respond(mailbox: string, id: string, kind: 'reply' | 'replyAll' | 'forward', form: { to: string; body: string }) {
  return run(async () => {
    const { admin, token } = await mailContext();
    if (!['reply', 'replyAll', 'forward'].includes(kind)) throw new MailError('Unknown action.');
    const b = await base(mailbox);
    const payload: Record<string, unknown> = { comment: textToHtml(form.body.slice(0, 50_000)) };
    if (kind === 'forward') {
      const to = recipients(form.to);
      if (!to.length) throw new MailError('Add at least one recipient.');
      payload.toRecipients = to;
    }
    await g(token, `${b}/messages/${enc(id)}/${kind}`, { method: 'POST', body: JSON.stringify(payload) });
    await audit(admin, `mail.${kind}`, mailbox === 'me' ? admin.email : mailbox, kind === 'forward' ? { to: form.to.slice(0, 300) } : {});
    return true;
  });
}
