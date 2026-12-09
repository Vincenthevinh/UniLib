import React, { useEffect, useState } from 'react';
import { SkeletonTable, EmptyState, ErrorBanner } from '../../components';
import { staffManagement } from '../../services/staffManagement.js';
import { useN4Query } from '../../hooks/useN4Query.js';
import { localDate, remaining, pendingQueue, rowsOf } from './n4Rules.js';
import '../../styles/staff.css';
const loadQueue = async () => rowsOf(await staffManagement.queue());
export default function HoldShelf() {
  const { data, loading, error, reload } = useN4Query(loadQueue);
  const [title, setTitle] = useState('');
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const rows = data ?? [];
  const titles = [...new Map(rows.map(r => [r.titleId, r.title?.title ?? r.titleId]))];
  const ready = rows.filter(r => r.status === 'Ready' && (!title || r.titleId === title));
  const pending = pendingQueue(rows, title);
  return <section className="staff-page" aria-labelledby="holds-title">
    <header className="staff-heading"><div><p className="staff-eyebrow">SCR-10 · UC-11 · Librarian</p><h1 id="holds-title">Hold Shelf & Reservation Queue</h1></div><button type="button" className="staff-secondary" disabled={loading} onClick={reload}>Refresh</button></header>
    <label className="staff-field">Book title<select value={title} onChange={e => setTitle(e.target.value)}><option value="">All titles</option>{titles.map(([id,name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    {loading ? <SkeletonTable rows={5} cols={6} /> : error ? <ErrorBanner message={error} onRetry={reload} /> : <>
      <section className="staff-panel"><h2>Ready holds ({ready.length})</h2>{!ready.length ? <EmptyState title="No Ready holds" /> : <div className="staff-scroll"><table className="staff-table"><thead><tr>{['Title','Reader','Barcode / shelf','Ready at','Expires at (local)','Remaining'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{ready.map(r => <tr key={r.id}><td>{r.title?.title ?? r.titleId}</td><td>{r.reader?.fullName ?? r.readerId}</td><td>{r.heldCopy?.barcode ?? r.heldCopyId ?? '—'} / {r.heldCopy?.shelfLocation ?? '—'}</td><td>{localDate(r.readyAt)}</td><td>{localDate(r.expiresAt)}</td><td>{remaining(r.expiresAt, now)}</td></tr>)}</tbody></table></div>}</section>
      <section className="staff-panel"><h2>Pending FIFO queue ({pending.length})</h2>{!pending.length ? <EmptyState title="No Pending reservations" /> : <div className="staff-scroll"><table className="staff-table"><thead><tr>{['Title','Position','Reader','Requested at'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{pending.map(r => <tr key={r.id}><td>{r.title?.title ?? r.titleId}</td><td>{r.queuePosition ?? '—'}</td><td>{r.reader?.fullName ?? r.readerId}</td><td>{localDate(r.createdAt)}</td></tr>)}</tbody></table></div>}</section>
    </>}
    <p className="staff-hint">The deadline comes from the server. Countdown uses the device clock; refresh to see server-side expiry or reallocation. This screen never changes hold state.</p>
  </section>;
}
