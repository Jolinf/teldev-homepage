'use client';

import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@/components/ui/icon';
import {
  getMessage, listMailboxes, listMessages, moveMessage, respond, sendNew, setRead,
  type FullMessage, type ListItem, type Mailbox,
} from '@/app/admin/inbox/actions';

const FOLDERS = [
  { id: 'inbox', label: 'Inbox' }, { id: 'sentitems', label: 'Sent' }, { id: 'drafts', label: 'Drafts' },
  { id: 'archive', label: 'Archive' }, { id: 'deleteditems', label: 'Deleted' },
];
type Compose = { kind: 'new' | 'reply' | 'replyAll' | 'forward'; to: string; cc: string; subject: string; body: string };
const when = (d: string) => {
  const t = new Date(d);
  return t.toDateString() === new Date().toDateString()
    ? t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
const kb = (n: number) => (n > 1_000_000 ? `${(n / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);

export function InboxApp() {
  const [boxes, setBoxes] = useState<Mailbox[]>([]);
  const [box, setBox] = useState('me');
  const [folder, setFolder] = useState('inbox');
  const [items, setItems] = useState<ListItem[]>([]);
  const [next, setNext] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [msg, setMsg] = useState<FullMessage | null>(null);
  const [compose, setCompose] = useState<Compose | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let live = true;
    listMailboxes().then((r) => { if (!live) return; if (r.ok) setBoxes(r.data); else setError(r.error); });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    let live = true;
    listMessages(box, folder, query).then((r) => {
      if (!live) return;
      if (r.ok) { setItems(r.data.items); setNext(r.data.next); setError(''); } else { setItems([]); setError(r.error); }
    });
    return () => { live = false; };
  }, [box, folder, query, version]);

  const open = async (id: string, showImages = false) => {
    setCompose(null); setBusy(true);
    const r = await getMessage(box, id, showImages);
    setBusy(false);
    if (r.ok) { setMsg(r.data); setItems((xs) => xs.map((x) => (x.id === id ? { ...x, isRead: true } : x))); } else setError(r.error);
  };
  const more = async () => {
    const r = await listMessages(box, folder, query, next);
    if (r.ok) { setItems((xs) => [...xs, ...r.data.items]); setNext(r.data.next); } else setError(r.error);
  };
  const move = async (to: 'archive' | 'deleteditems') => {
    if (!msg) return;
    const r = await moveMessage(box, msg.id, to);
    if (r.ok) { setItems((xs) => xs.filter((x) => x.id !== msg.id)); setMsg(null); setNotice(to === 'archive' ? 'Archived.' : 'Moved to Deleted.'); } else setError(r.error);
  };
  const toggleRead = async () => {
    if (!msg) return;
    const r = await setRead(box, msg.id, false);
    if (r.ok) { setItems((xs) => xs.map((x) => (x.id === msg.id ? { ...x, isRead: false } : x))); setMsg(null); } else setError(r.error);
  };
  const startCompose = (kind: Compose['kind']) => {
    setNotice('');
    if (kind === 'new' || !msg) setCompose({ kind: 'new', to: '', cc: '', subject: '', body: '' });
    else setCompose({ kind, to: kind === 'forward' ? '' : msg.fromAddress, cc: '', subject: `${kind === 'forward' ? 'Fw' : 'Re'}: ${msg.subject}`, body: '' });
  };
  const send = async () => {
    if (!compose) return;
    setBusy(true); setError('');
    const r = compose.kind === 'new' || !msg
      ? await sendNew(box, compose)
      : await respond(box, msg.id, compose.kind as 'reply' | 'replyAll' | 'forward', compose);
    setBusy(false);
    if (r.ok) { setCompose(null); setNotice('Sent.'); if (folder === 'sentitems') reload(); } else setError(r.error);
  };
  const current = boxes.find((b) => b.id === box);

  return (
    <div className="ds-stack" style={{ gap: '12px' }}>
      <div className="ds-row ds-wrap" style={{ gap: '8px', alignItems: 'center' }}>
        <select className="ds-control" style={{ maxWidth: 320 }} value={box} aria-label="Mailbox"
          onChange={(e) => { setBox(e.target.value); setFolder('inbox'); setMsg(null); setCompose(null); setQuery(''); setSearch(''); }}>
          {boxes.map((b) => <option key={b.id} value={b.id}>{b.label === 'My mailbox' ? `My mailbox (${b.address})` : `${b.label} (${b.address})`}</option>)}
        </select>
        <form className="ds-row" style={{ gap: '6px' }} onSubmit={(e) => { e.preventDefault(); setQuery(search); setMsg(null); }}>
          <input className="ds-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search this folder" aria-label="Search" style={{ maxWidth: 240 }} />
          <button className="ds-btn ds-btn--ghost ds-btn--sm">Search</button>
          {query && <button type="button" className="ds-btn ds-btn--link ds-btn--sm" onClick={() => { setQuery(''); setSearch(''); }}>Clear</button>}
        </form>
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={reload} aria-label="Refresh"><Icon name="refresh" size={16} /></button>
        <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" onClick={() => startCompose('new')}><Icon name="pen-line" size={16} /> New email</button>
      </div>
      {error && <p className="ds-badge ds-badge--danger" style={{ display: 'block', padding: '10px 14px' }}>{error}</p>}
      {notice && <p className="ds-badge ds-badge--success" style={{ display: 'block', padding: '10px 14px' }}>{notice}</p>}

      <div className="ds-mail">
        <div className="ds-mail__col ds-mail__folders">
          {FOLDERS.map((f) => (
            <button key={f.id} type="button" aria-current={f.id === folder} onClick={() => { setFolder(f.id); setMsg(null); setQuery(''); setSearch(''); }}>{f.label}</button>
          ))}
        </div>

        <div className="ds-mail__col ds-mail__list">
          {items.map((m) => (
            <button key={m.id} type="button" className={`ds-mail__msg${m.isRead ? '' : ' unread'}`} aria-current={msg?.id === m.id} onClick={() => open(m.id)}>
              <span className="ds-row" style={{ justifyContent: 'space-between', gap: 8, width: '100%' }}>
                <b className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{folder === 'sentitems' || folder === 'drafts' ? `To: ${m.to}` : m.from}</b>
                <span className="caption text-text-muted" style={{ flex: 'none' }}>{m.hasAttachments ? '📎 ' : ''}{when(m.received)}</span>
              </span>
              <span className="small" style={{ fontWeight: m.isRead ? 400 : 700 }}>{m.subject}</span>
              <span className="caption text-text-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>{m.preview}</span>
            </button>
          ))}
          {items.length === 0 && !error && <p className="caption text-text-muted" style={{ padding: 12 }}>No messages.</p>}
          {next && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" style={{ margin: 10 }} onClick={more}>Load more</button>}
        </div>

        <div className="ds-mail__col ds-mail__read">
          {compose ? (
            <div className="ds-stack" style={{ gap: '10px' }}>
              <h2 className="h6" style={{ margin: 0 }}>
                {compose.kind === 'new' ? 'New email' : compose.kind === 'forward' ? 'Forward' : compose.kind === 'replyAll' ? 'Reply all' : 'Reply'} from {current?.address}
              </h2>
              {(compose.kind === 'new' || compose.kind === 'forward') && (
                <input className="ds-control" placeholder="To (separate addresses with commas)" value={compose.to} onChange={(e) => setCompose({ ...compose, to: e.target.value })} aria-label="To" />
              )}
              {compose.kind === 'new' && (
                <>
                  <input className="ds-control" placeholder="Cc" value={compose.cc} onChange={(e) => setCompose({ ...compose, cc: e.target.value })} aria-label="Cc" />
                  <input className="ds-control" placeholder="Subject" value={compose.subject} onChange={(e) => setCompose({ ...compose, subject: e.target.value })} aria-label="Subject" />
                </>
              )}
              {compose.kind !== 'new' && <p className="caption text-text-muted" style={{ margin: 0 }}>{compose.subject}. The original message is included below your text.</p>}
              <textarea value={compose.body} onChange={(e) => setCompose({ ...compose, body: e.target.value })} aria-label="Message" placeholder="Write your message" />
              <div className="ds-row" style={{ gap: '8px' }}>
                <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" disabled={busy} onClick={send}>{busy ? 'Sending...' : 'Send'}</button>
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => setCompose(null)}>Discard</button>
              </div>
            </div>
          ) : msg ? (
            <>
              <div className="ds-mail__toolbar">
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => startCompose('reply')}><Icon name="reply" size={16} /> Reply</button>
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => startCompose('replyAll')}><Icon name="reply-all" size={16} /> Reply all</button>
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => startCompose('forward')}><Icon name="forward" size={16} /> Forward</button>
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => move('archive')}><Icon name="archive" size={16} /> Archive</button>
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" onClick={() => move('deleteditems')}><Icon name="trash" size={16} /> Delete</button>
                <button type="button" className="ds-btn ds-btn--link ds-btn--sm" onClick={toggleRead}>Mark unread</button>
              </div>
              <h2 className="h5" style={{ margin: 0 }}>{msg.subject}</h2>
              <p className="small" style={{ margin: 0 }}><b>{msg.from}</b> &lt;{msg.fromAddress}&gt;<br />
                <span className="caption text-text-muted">To: {msg.to}{msg.cc ? ` · Cc: ${msg.cc}` : ''} · {new Date(msg.received).toLocaleString('en-GB')}</span></p>
              {msg.attachments.length > 0 && (
                <div className="ds-row ds-wrap" style={{ gap: '6px' }}>
                  {msg.attachments.map((a) => (
                    <a key={a.id} className="ds-btn ds-btn--ghost ds-btn--sm"
                      href={`/api/admin/inbox/attachment?mb=${encodeURIComponent(box)}&msg=${encodeURIComponent(msg.id)}&att=${encodeURIComponent(a.id)}`}>
                      <Icon name="paperclip" size={14} /> {a.name} ({kb(a.size)})
                    </a>
                  ))}
                </div>
              )}
              {msg.remoteImages && !msg.html.includes("img-src data: https:") && (
                <p className="caption" style={{ margin: 0 }}>Remote images are blocked to protect your privacy. <button type="button" className="ds-btn ds-btn--link ds-btn--sm" onClick={() => open(msg.id, true)}>Show images</button></p>
              )}
              {/* No scripts, no same-origin access, no forms: links open in a new tab. */}
              <iframe title="Message" className="ds-mail__frame" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={msg.html} referrerPolicy="no-referrer" />
            </>
          ) : (
            <p className="caption text-text-muted">{busy ? 'Loading...' : 'Select a message.'}</p>
          )}
        </div>
      </div>
    </div>
  );
}
