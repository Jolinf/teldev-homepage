import 'server-only';
import { db, ensureSchema } from './db';
import { requestInfo, ssoConfigured, type AdminUser } from './session';

/** Records who did what. Never throws: a logging failure must not block the action itself. */
export async function audit(admin: Pick<AdminUser, 'id' | 'email'> | null, action: string, target = '', detail: Record<string, unknown> = {}) {
  if (!ssoConfigured()) return;
  try {
    await ensureSchema();
    const { ip } = await requestInfo();
    const id = admin && admin.id !== '00000000-0000-0000-0000-000000000000' ? admin.id : null;
    await db()`INSERT INTO audit_log (admin_id, admin_email, action, target, detail, ip)
      VALUES (${id}, ${admin?.email ?? ''}, ${action}, ${target.slice(0, 200)}, ${db().json(detail as never)}, ${ip})`;
  } catch (e) {
    console.error('audit log failed', e);
  }
}
