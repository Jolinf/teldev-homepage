'use server';

import { isAdmin } from '@/lib/admin/session';
import { assessApi, assessConfigured } from '@/lib/admin/assess';

const ACTIONS = new Set([
  'attempts', 'delete-attempt', 'companies', 'create-company', 'update-company', 'delete-company',
  'roster', 'roster-add', 'roster-remove', 'queue-invites', 'send-invites', 'leads', 'lead-status', 'delete-lead',
]);

export type AssessResult = { ok: true; data: any } | { ok: false; error: string; loggedOut?: boolean };

export async function assessAdmin(action: string, extra: Record<string, unknown> = {}): Promise<AssessResult> {
  if (!(await isAdmin())) return { ok: false, error: 'Your session has ended. Log in again.', loggedOut: true };
  if (!ACTIONS.has(action)) return { ok: false, error: 'Unknown action.' };
  if (!assessConfigured()) return { ok: false, error: 'The assessment site is not connected yet: ASSESS_URL and ASSESS_ADMIN_KEY are missing.' };
  try {
    return { ok: true, data: await assessApi(action, extra) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Could not reach the assessment site.' };
  }
}
