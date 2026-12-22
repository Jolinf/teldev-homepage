'use server';

import { allowed } from '@/lib/admin/session';
import { audit } from '@/lib/admin/audit';
import { assessApi, assessConfigured } from '@/lib/admin/assess';

const READ = new Set(['attempts', 'companies', 'roster', 'leads']);
const WRITE = new Set([
  'delete-attempt', 'create-company', 'update-company', 'delete-company',
  'roster-add', 'roster-remove', 'queue-invites', 'send-invites', 'lead-status', 'delete-lead',
]);

export type AssessResult = { ok: true; data: any } | { ok: false; error: string; loggedOut?: boolean };

export async function assessAdmin(action: string, extra: Record<string, unknown> = {}): Promise<AssessResult> {
  if (!READ.has(action) && !WRITE.has(action)) return { ok: false, error: 'Unknown action.' };
  const check = await allowed(WRITE.has(action) ? 'training.write' : 'training.read');
  if ('error' in check) return { ok: false, ...check };
  if (!assessConfigured()) return { ok: false, error: 'The assessment site is not connected yet: ASSESS_URL and ASSESS_ADMIN_KEY are missing.' };
  try {
    const data = await assessApi(action, extra);
    if (WRITE.has(action)) {
      // Log what changed, without the uploaded staff list itself.
      const { people, ...rest } = extra as { people?: unknown[] } & Record<string, unknown>;
      await audit(check.admin, `training.${action}`, String(extra.id ?? extra.name ?? ''), { ...rest, ...(people ? { people: people.length } : {}) });
    }
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Could not reach the assessment site.' };
  }
}
