import React, { useState } from 'react';
import { SkeletonTable, EmptyState, ErrorBanner } from '../../components';
import { staffManagement } from '../../services/staffManagement.js';
import { useN4Query } from '../../hooks/useN4Query.js';
import { rowsOf, localDate, lateDays, sortOverdue } from './n4Rules.js';
import '../../styles/staff.css';
const load = async () => rowsOf(await staffManagement.overdue());
export default function OverdueMonitoring() {
  const { data, loading, error, reload } = useN4Query(load);
  const [descending, setDescending] = useState(true);
  const rows = sortOverdue(data ?? [], descending);
  return <section className="staff-page" aria-labelledby="overdue-title">
    <header className="staff-heading"><div><p className="staff-eyebrow">SCR-12 · F07 · Librarian</p><h1 id="overdue-title">Overdue Monitoring</h1></div><button className="staff-secondary" disabled={loading} onClick={reload}>Refresh</button></header>
    <label className="staff-field">Sort by late days<select value={descending ? 'desc' : 'asc'} onChange={e => setDescending(e.target.value === 'desc')}><option value="desc">Most overdue first</option><option value="asc">Least overdue first</option></select></label>
    <section className="staff-panel"><h2>Overdue loans ({rows.length})</h2>{loading ? <SkeletonTable rows={5} cols={6} /> : error ? <ErrorBanner message={error} onRetry={reload} /> : !rows.length ? <EmptyState title="No overdue loans" /> : <div className="staff-scroll"><table className="staff-table"><thead><tr>{['Reader','Email','Barcode / shelf','Title','Due date (local)','Days late'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(r => <tr key={r.loanId ?? r.id}><td>{r.reader?.fullName ?? r.readerName ?? r.readerId}</td><td>{r.reader?.email ?? r.readerEmail ?? '—'}</td><td>{r.copy?.barcode ?? r.barcode ?? '—'} / {r.copy?.shelfLocation ?? '—'}</td><td>{r.title?.title ?? r.bookTitle ?? '—'}</td><td>{localDate(r.dueAt ?? r.dueDate)}</td><td>{lateDays(r) ?? '—'}</td></tr>)}</tbody></table></div>}</section>
    <p className="staff-hint">Late days are provided by the server. No notifications are sent automatically.</p>
  </section>;
}
