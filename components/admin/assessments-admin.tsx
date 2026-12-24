'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { assessAdmin } from '@/app/admin/assessments/actions';

/* Admin for the AI assessment site (assess.teldev.org). Data lives on that site; every call goes
   through the assessAdmin server action, which checks the admin session and forwards the request. */

const SECTIONS = [
  { n: 1, short: 'AI fundamentals' },
  { n: 2, short: 'Interacting with AI' },
  { n: 3, short: 'Critical thinking and responsible use' },
  { n: 4, short: 'Business productivity' },
  { n: 5, short: 'Tools, agents and workflows' },
  { n: 6, short: 'AI integration' },
];

type Attempt = {
  id: string; test: string; ref: string; name: string; email: string; position: string; department: string; organisation: string;
  company_id: string | null; status: string; started_at: string | null; submitted_at: string | null; submit_reason: string | null;
  violations: number; violation_log: { kind: string; at: string }[]; correct: number | null; percent: number | null;
  section_scores: { section: number; percent: number }[] | null; email_sent: boolean; updates_agreed_at?: string | null; created_at: string;
};
type Company = {
  id: string; name: string; code: string; pre_open: boolean; post_open: boolean; roster_count: number;
  pre_done: number; post_done: number; invited: number; invite_outstanding: number;
};
type Lead = {
  id: string; company: string; hr_email: string; contact_name: string; note: string; share_name: boolean;
  referrer_name: string; referrer_email: string; referrer_position: string; referrer_percent: number | null;
  status: string; notified: boolean; created_at: string;
};
type Person = { email: string; name: string; invite_status: string; invited_at: string | null };

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '');

async function call(action: string, extra: Record<string, unknown> = {}) {
  const r = await assessAdmin(action, extra);
  if (!r.ok) throw new Error(r.loggedOut ? 'Your session has ended. Reload the page and log in again.' : r.error);
  return r.data;
}

/* ---------- spreadsheet import ---------- */

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',' || c === ';' || c === '\t') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

function toPeople(rows: string[][]) {
  const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  const norm = rows.map((r) => r.map((c) => String(c ?? '').trim()));
  const headerIdx = norm.findIndex((r) => r.some((c) => /^e-?mail/i.test(c)));
  let emailCol = -1, nameCol = -1, firstCol = -1, lastCol = -1, start = 0;
  if (headerIdx >= 0) {
    const h = (norm[headerIdx] ?? []).map((c) => c.toLowerCase());
    emailCol = h.findIndex((c) => /^e-?mail/.test(c));
    nameCol = h.findIndex((c) => /full\s*name|^name$|staff name|employee name/.test(c));
    firstCol = h.findIndex((c) => /first/.test(c));
    lastCol = h.findIndex((c) => /last|surname/.test(c));
    start = headerIdx + 1;
  }
  const people: { name: string; email: string }[] = [];
  let skipped = 0;
  for (const r of norm.slice(start)) {
    const email = (emailCol >= 0 ? r[emailCol] : r.find(isEmail)) ?? '';
    const name = (nameCol >= 0 ? r[nameCol]
      : firstCol >= 0 ? [r[firstCol] ?? '', lastCol >= 0 ? r[lastCol] ?? '' : ''].join(' ')
      : r.filter((c) => c && !isEmail(c)).join(' ')) ?? '';
    if (!isEmail(email)) { skipped++; continue; }
    people.push({ email: email.toLowerCase(), name: name.replace(/\s+/g, ' ').trim() });
  }
  return { people, skipped };
}

async function readFile(f: File) {
  if (/\.(xlsx|xlsm)$/i.test(f.name)) {
    const { readSheet } = await import('read-excel-file/web-worker');
    const data = (await readSheet(f)) as unknown[][];
    return toPeople(data.map((r) => r.map((c) => (c == null ? '' : String(c)))));
  }
  if (/\.xls$/i.test(f.name)) throw new Error('Old .xls files are not supported. In Excel, use Save As and choose .xlsx or CSV.');
  return toPeople(parseCsv(await f.text()));
}

/* ---------- page ---------- */

export function AssessmentsAdmin() {
  const [tab, setTab] = useState<'companies' | 'results' | 'leads'>('companies');
  return (
    <div className="ds-stack" style={{ gap: '20px' }}>
      <div className="ds-row" style={{ gap: '8px' }} role="tablist">
        <button role="tab" aria-selected={tab === 'companies'} className={`ds-btn ds-btn--sm ${tab === 'companies' ? 'ds-btn--primary' : 'ds-btn--ghost'}`} onClick={() => setTab('companies')}>Companies and staff</button>
        <button role="tab" aria-selected={tab === 'results'} className={`ds-btn ds-btn--sm ${tab === 'results' ? 'ds-btn--primary' : 'ds-btn--ghost'}`} onClick={() => setTab('results')}>Results</button>
        <button role="tab" aria-selected={tab === 'leads'} className={`ds-btn ds-btn--sm ${tab === 'leads' ? 'ds-btn--primary' : 'ds-btn--ghost'}`} onClick={() => setTab('leads')}>Training leads</button>
      </div>
      {tab === 'companies' ? <Companies /> : tab === 'results' ? <Results /> : <Leads />}
    </div>
  );
}

function Notice({ kind, children }: { kind: 'error' | 'info' | 'success'; children: React.ReactNode }) {
  const cls = kind === 'error' ? 'ds-badge--danger' : kind === 'success' ? 'ds-badge--success' : 'ds-badge--brand';
  return <div className={`ds-badge ${cls}`} style={{ display: 'block', padding: '10px 14px', fontWeight: 500 }}>{children}</div>;
}

function Companies() {
  const [list, setList] = useState<Company[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let live = true;
    call('companies').then((d) => { if (live) setList(d.companies); }).catch((e) => { if (live) setErr((e as Error).message); });
    return () => { live = false; };
  }, [version]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setMsg('');
    try { await call('create-company', { name, code }); setName(''); setCode(''); setMsg('Company added. Open it to upload the staff list.'); load(); }
    catch (x) { setErr((x as Error).message); }
  };
  const update = async (c: Company, patch: Record<string, unknown>) => {
    setErr('');
    try { await call('update-company', { id: c.id, ...patch }); load(); } catch (x) { setErr((x as Error).message); }
  };

  return (
    <div className="ds-stack" style={{ gap: '16px' }}>
      <form className="ds-card ds-stack" style={{ gap: '14px' }} onSubmit={add}>
        <h2 className="h5">Add a company</h2>
        {err && <Notice kind="error">{err}</Notice>}
        {msg && <Notice kind="success">{msg}</Notice>}
        <div className="ds-admin-row">
          <div className="ds-field"><label className="ds-label" htmlFor="cn">Company name</label><input id="cn" className="ds-control" value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="ds-field"><label className="ds-label" htmlFor="cc">Access code (optional)</label><input id="cc" className="ds-control" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Generated if left blank" /></div>
        </div>
        <div><button className="ds-btn ds-btn--primary ds-btn--md">Add company</button></div>
      </form>

      {list.map((c) => (
        <div key={c.id} className="ds-card ds-stack" style={{ gap: '12px' }}>
          <div className="ds-row ds-wrap" style={{ justifyContent: 'space-between', gap: '16px', alignItems: 'flex-start' }}>
            <div className="ds-stack" style={{ gap: '4px' }}>
              <h2 className="h5">{c.name}</h2>
              <div className="small">Access code <span className="ds-code">{c.code}</span>{' · '}
                <button type="button" className="ds-btn ds-btn--link ds-btn--sm" onClick={() => {
                  const v = window.prompt('New access code (letters and numbers, at least 4). Staff who were already emailed have the old code, so re-send their welcome emails afterwards.', c.code);
                  if (v) update(c, { code: v });
                }}>change</button>
              </div>
              <div className="caption text-text-muted">
                {c.roster_count} on staff list · {c.invited} welcome emails sent{c.invite_outstanding ? ` · ${c.invite_outstanding} not yet sent` : ''} · {c.pre_done} pre-assessments done · {c.post_done} post-assessments done
              </div>
            </div>
            <div className="ds-row ds-wrap" style={{ gap: '18px', alignItems: 'center' }}>
              <Toggle label="Pre-assessment" on={c.pre_open} onChange={(v) => update(c, { pre_open: v })} />
              <Toggle label="Post-assessment" on={c.post_open} onChange={(v) => {
                if (v && !window.confirm(`Open the post-assessment for ${c.name}? Staff who have done the pre-assessment, or whose pre-assessment is closed, can sit it straight away.`)) return;
                update(c, { post_open: v });
              }} />
              <button type="button" className="ds-btn ds-btn--secondary ds-btn--sm" onClick={() => setOpen(open === c.id ? null : c.id)}>{open === c.id ? 'Hide staff' : 'Manage staff'}</button>
            </div>
          </div>
          {open === c.id && <Roster company={c} onChange={load} />}
          {open === c.id && (
            <div style={{ textAlign: 'right' }}>
              <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" style={{ color: 'var(--danger)' }} onClick={async () => {
                if (!window.confirm(`Delete ${c.name} and its staff list? Completed results stay in the Results tab.`)) return;
                try { await call('delete-company', { id: c.id }); setOpen(null); load(); } catch (x) { setErr((x as Error).message); }
              }}>Delete company</button>
            </div>
          )}
        </div>
      ))}
      {!list.length && !err && <p className="small text-text-muted">No companies yet.</p>}
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <span className="ds-row small" style={{ gap: '8px', alignItems: 'center' }}>
      <button type="button" className="ds-switch" role="switch" aria-checked={on} aria-label={`${label} ${on ? 'open' : 'closed'}`} onClick={() => onChange(!on)} />
      <span>{label}: <b style={{ color: on ? 'var(--success)' : 'var(--text-muted)' }}>{on ? 'open' : 'closed'}</b></span>
    </span>
  );
}

function Roster({ company, onChange }: { company: Company; onChange: () => void }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [preview, setPreview] = useState<{ people: { name: string; email: string }[]; skipped: number; file: string } | null>(null);
  const [invite, setInvite] = useState(true);
  const [status, setStatus] = useState('');
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const [single, setSingle] = useState({ name: '', email: '' });

  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let live = true;
    call('roster', { id: company.id }).then((d) => { if (live) setPeople(d.roster); }).catch((e) => { if (live) setErr((e as Error).message); });
    return () => { live = false; };
  }, [company.id, version]);

  const sendLoop = async () => {
    setSending(true); setErr('');
    try {
      let left = 1, sent = 0, failed = 0;
      while (left > 0) {
        setStatus(`Sending welcome emails... ${sent} sent so far. Keep this page open.`);
        const r = await call('send-invites', { id: company.id });
        sent += r.sent; failed += r.failed; left = r.pending;
        if (r.sent === 0 && r.failed === 0) break;
        load();
      }
      setStatus(`Welcome emails sent: ${sent}.${failed ? ` ${failed} failed: check the email settings, then use Re-send on those people.` : ''}`);
    } catch (e) { setErr((e as Error).message); }
    setSending(false); load(); onChange();
  };

  const add = async (list: { name: string; email: string }[]) => {
    const r = await call('roster-add', { id: company.id, people: list, invite });
    load(); onChange();
    return r as { received: number; added: number; pending: number };
  };

  return (
    <div className="ds-stack" style={{ gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
      <h3 className="h6">Upload staff list</h3>
      <p className="small text-text-muted">Excel (.xlsx) or CSV with an email column and a name column (full name, or first and last name). Uploading again adds new people and updates names; nobody is removed.</p>
      {err && <Notice kind="error">{err}</Notice>}
      {status && <Notice kind="info">{status}</Notice>}
      <div className="ds-row ds-wrap" style={{ gap: '16px', alignItems: 'center' }}>
        <input type="file" accept=".csv,.xlsx,.xlsm,.txt" disabled={sending} onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = ''; setErr(''); setStatus('');
          if (!f) return;
          try { setPreview({ ...(await readFile(f)), file: f.name }); } catch (x) { setErr((x as Error).message); }
        }} />
        <label className="ds-row small" style={{ gap: '8px', alignItems: 'center' }}>
          <input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} />
          Email each new person a welcome message with the access code
        </label>
      </div>
      {preview && (
        <div className="ds-card ds-stack" style={{ gap: '8px', background: 'var(--bg-subtle)' }}>
          <div><b>{preview.file}</b>: {preview.people.length} people found{preview.skipped ? `, ${preview.skipped} rows skipped (no valid email)` : ''}.</div>
          <div className="caption text-text-muted">First rows: {preview.people.slice(0, 3).map((p) => `${p.name || '(no name)'} <${p.email}>`).join(' · ')}</div>
          <div className="ds-row" style={{ gap: '8px' }}>
            <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" disabled={!preview.people.length || sending} onClick={async () => {
              setErr('');
              try {
                const r = await add(preview.people);
                setPreview(null);
                setStatus(`${r.added} new ${r.added === 1 ? 'person' : 'people'} added${r.received - r.added ? `, ${r.received - r.added} already on the list (names updated)` : ''}.`);
                if (invite && r.pending > 0) await sendLoop();
              } catch (x) { setErr((x as Error).message); }
            }}>Add {preview.people.length} to {company.name}</button>
            <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => setPreview(null)}>Cancel</button>
          </div>
        </div>
      )}

      <form className="ds-row ds-wrap" style={{ gap: '8px' }} onSubmit={async (e) => {
        e.preventDefault(); setErr('');
        try { const r = await add([single]); setSingle({ name: '', email: '' }); if (invite && r.pending) await sendLoop(); }
        catch (x) { setErr((x as Error).message); }
      }}>
        <input className="ds-control" style={{ maxWidth: 220 }} placeholder="Full name" value={single.name} onChange={(e) => setSingle({ ...single, name: e.target.value })} />
        <input className="ds-control" style={{ maxWidth: 280 }} placeholder="Email address" type="email" required value={single.email} onChange={(e) => setSingle({ ...single, email: e.target.value })} />
        <button className="ds-btn ds-btn--secondary ds-btn--sm" disabled={sending}>Add one person</button>
      </form>

      <div className="ds-row ds-wrap" style={{ justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <b>{people.length} on the staff list</b>
        <span className="ds-row" style={{ gap: '8px' }}>
          {people.some((p) => p.invite_status === 'pending') && (
            <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" disabled={sending} onClick={sendLoop}>Send outstanding welcome emails</button>
          )}
          <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" disabled={sending || !people.length} onClick={async () => {
            if (!window.confirm(`Re-send the welcome email (access code ${company.code}) to all ${people.length} people?`)) return;
            try { await call('queue-invites', { id: company.id }); await sendLoop(); } catch (x) { setErr((x as Error).message); }
          }}>Re-send to everyone</button>
        </span>
      </div>
      <div className="ds-admin-scroll">
        <table className="ds-admin-table">
          <thead><tr><th>Name</th><th>Email</th><th>Welcome email</th><th></th></tr></thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.email}>
                <td>{p.name}</td>
                <td>{p.email}</td>
                <td>{p.invite_status === 'sent' ? `Sent ${fmt(p.invited_at)}` : p.invite_status === 'pending' ? 'Queued' : p.invite_status === 'failed' ? <span style={{ color: 'var(--danger)' }}>Failed</span> : 'Not sent'}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button type="button" className="ds-btn ds-btn--link ds-btn--sm" disabled={sending} onClick={async () => {
                    try { await call('queue-invites', { id: company.id, email: p.email }); await sendLoop(); } catch (x) { setErr((x as Error).message); }
                  }}>Re-send</button>{' · '}
                  <button type="button" className="ds-btn ds-btn--link ds-btn--sm" style={{ color: 'var(--danger)' }} onClick={async () => {
                    if (!window.confirm(`Remove ${p.email} from ${company.name}? They will no longer be able to sit this company's assessments.`)) return;
                    try { await call('roster-remove', { id: company.id, email: p.email }); load(); onChange(); } catch (x) { setErr((x as Error).message); }
                  }}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Results() {
  const [rows, setRows] = useState<Attempt[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [filter, setFilter] = useState('');
  const [co, setCo] = useState('all');
  const [err, setErr] = useState('');

  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let live = true;
    Promise.all([call('attempts'), call('companies')])
      .then(([a, c]) => { if (live) { setRows(a.attempts); setCompanies(c.companies); setErr(''); } })
      .catch((e) => { if (live) setErr((e as Error).message); });
    return () => { live = false; };
  }, [version]);

  const shown = useMemo(() => rows.filter((a) =>
    (co === 'all' || (co === 'guest' ? a.test === 'guest' : a.company_id === co)) &&
    (!filter || JSON.stringify([a.name, a.email, a.organisation, a.department, a.ref]).toLowerCase().includes(filter.toLowerCase()))), [rows, filter, co]);

  const csv = () => {
    const head = ['Reference', 'Assessment', 'Name', 'Email', 'Position', 'Department', 'Company', 'Status', 'Score %', 'Correct', ...SECTIONS.map((s) => `S${s.n} ${s.short} %`), 'Warnings', 'Started', 'Submitted', 'Submission', 'Result email', 'Training emails'];
    const lines = shown.map((a) => [a.ref, a.test, a.name, a.email, a.position, a.department, a.organisation, a.status, a.percent ?? '', a.correct ?? '',
      ...SECTIONS.map((s) => a.section_scores?.find((x) => x.section === s.n)?.percent ?? ''), a.violations, fmt(a.started_at), fmt(a.submitted_at), a.submit_reason ?? '', a.email_sent ? 'sent' : 'not sent', a.test === 'guest' ? (a.updates_agreed_at ? 'yes' : 'no') : '']);
    // Text that candidates typed can start with = + - @, which Excel would run as a formula: prefix it with a quote.
    const cell = (v: unknown) => { const t = String(v); return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
    const text = [head, ...lines].map((l) => l.map(cell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' }));
    const el = document.createElement('a');
    el.href = url; el.download = `teldev-assessment-results-${new Date().toISOString().slice(0, 10)}.csv`; el.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ds-stack" style={{ gap: '14px' }}>
      {err && <Notice kind="error">{err}</Notice>}
      <div className="ds-row ds-wrap" style={{ gap: '10px', alignItems: 'center' }}>
        <select className="ds-control" style={{ maxWidth: 260 }} value={co} onChange={(e) => setCo(e.target.value)}>
          <option value="all">All companies and guests</option>
          {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          <option value="guest">Guests only</option>
        </select>
        <input className="ds-control" style={{ maxWidth: 300 }} placeholder="Search name, email, reference" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <button type="button" className="ds-btn ds-btn--secondary ds-btn--sm" onClick={load}>Refresh</button>
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={csv}>Download CSV</button>
        <span className="caption text-text-muted">{shown.length} attempts</span>
      </div>
      <div className="ds-admin-scroll" style={{ maxHeight: 'none' }}>
        <table className="ds-admin-table">
          <thead><tr>
            <th>Ref</th><th>Assessment</th><th>Name</th><th>Company</th><th>Status</th><th>Score</th>
            {SECTIONS.map((s) => <th key={s.n} title={s.short}>S{s.n}</th>)}
            <th>Warnings</th><th>Submitted</th><th>How</th><th>Email</th><th title="Guests who agreed to emails about the AI training">Training emails</th><th></th>
          </tr></thead>
          <tbody>
            {shown.map((a) => (
              <tr key={a.id}>
                <td>{a.ref}</td>
                <td>{a.test}</td>
                <td>{a.name}<br /><span className="caption text-text-muted">{a.email}</span></td>
                <td>{a.test === 'guest' ? <i>Guest: {a.organisation}</i> : a.organisation}<br /><span className="caption text-text-muted">{a.department} · {a.position}</span></td>
                <td>{a.status.replace('_', ' ')}</td>
                <td><b>{a.percent !== null ? `${a.percent}%` : ''}</b></td>
                {SECTIONS.map((s) => <td key={s.n}>{a.section_scores?.find((x) => x.section === s.n)?.percent ?? ''}</td>)}
                <td title={(a.violation_log || []).map((v) => `${fmt(v.at)}: ${v.kind}`).join('\n')}>{a.violations}</td>
                <td>{fmt(a.submitted_at)}</td>
                <td className="caption">{a.submit_reason}</td>
                <td>{a.status === 'submitted' ? (a.email_sent ? 'sent' : 'not sent') : ''}</td>
                <td>{a.test === 'guest' ? (a.updates_agreed_at ? 'yes' : 'no') : ''}</td>
                <td>
                  <button type="button" className="ds-btn ds-btn--link ds-btn--sm" style={{ color: 'var(--danger)' }} onClick={async () => {
                    if (!window.confirm(`Delete ${a.name}'s ${a.test} attempt? This lets them sit it again and cannot be undone.`)) return;
                    try { await call('delete-attempt', { id: a.id }); load(); } catch (x) { setErr((x as Error).message); }
                  }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- leads: guests who recommended the training to their organisation ---------- */

const LEAD_STATUSES = ['new', 'contacted', 'won', 'closed'];

function Leads() {
  const [rows, setRows] = useState<Lead[]>([]);
  const [err, setErr] = useState('');
  const [version, setVersion] = useState(0);
  const load = useCallback(() => setVersion((v) => v + 1), []);
  useEffect(() => {
    let live = true;
    call('leads')
      .then((d) => { if (live) { setRows(d.leads); setErr(''); } })
      .catch((e) => { if (live) setErr((e as Error).message); });
    return () => { live = false; };
  }, [version]);

  return (
    <div className="ds-stack" style={{ gap: '14px' }}>
      {err && <Notice kind="error">{err}</Notice>}
      <p className="body-sm text-text-muted" style={{ margin: 0 }}>
        People who finished the free AI assessment and asked us to contact their organisation about the training. Where they asked not to be named, do not mention them when you get in touch.
      </p>
      <div className="ds-row ds-wrap" style={{ gap: '10px', alignItems: 'center' }}>
        <button type="button" className="ds-btn ds-btn--secondary ds-btn--sm" onClick={load}>Refresh</button>
        <span className="caption text-text-muted">{rows.length} {rows.length === 1 ? 'lead' : 'leads'}, {rows.filter((l) => l.status === 'new').length} new</span>
      </div>
      <div className="ds-admin-scroll" style={{ maxHeight: 'none' }}>
        <table className="ds-admin-table">
          <thead><tr><th>Received</th><th>Organisation</th><th>Contact</th><th>Note</th><th>Recommended by</th><th>Score</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td>{fmt(l.created_at)}</td>
                <td><b>{l.company}</b></td>
                <td>{l.contact_name}{l.contact_name && <br />}<a href={`mailto:${l.hr_email}`}>{l.hr_email}</a></td>
                <td className="caption">{l.note}</td>
                <td>{l.referrer_name}<br /><span className="caption text-text-muted">{l.referrer_position} · {l.referrer_email}</span>
                  <br /><span className="caption" style={{ color: l.share_name ? 'var(--success, inherit)' : 'var(--danger)' }}>{l.share_name ? 'Happy to be named' : 'Do not name them'}</span></td>
                <td>{l.referrer_percent !== null ? `${l.referrer_percent}%` : ''}</td>
                <td>
                  <select className="ds-control" style={{ minWidth: 120 }} value={l.status} onChange={async (e) => {
                    try { await call('lead-status', { id: l.id, status: e.target.value }); load(); } catch (x) { setErr((x as Error).message); }
                  }}>
                    {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td>
                  <button type="button" className="ds-btn ds-btn--link ds-btn--sm" style={{ color: 'var(--danger)' }} onClick={async () => {
                    if (!window.confirm(`Delete the lead for ${l.company}? This cannot be undone.`)) return;
                    try { await call('delete-lead', { id: l.id }); load(); } catch (x) { setErr((x as Error).message); }
                  }}>Delete</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && !err && <tr><td colSpan={8} className="caption text-text-muted">No leads yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
