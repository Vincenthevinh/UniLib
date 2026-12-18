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
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('all');
  const all = data ?? [];
  const short = all.filter(r => lateDays(r) !== null && lateDays(r) >= 1 && lateDays(r) <= 7).length;
  const long = all.filter(r => lateDays(r) !== null && lateDays(r) > 7).length;
  const ids = all.map(r => r.reader?.id ?? r.readerId).filter(Boolean);
  const readers = ids.length === all.length ? new Set(ids).size : '—';
  const rows = sortOverdue(all.filter(r => {
    const matches = [r.reader?.fullName, r.readerName, r.reader?.id, r.readerId, r.reader?.username, r.readerUsername].some(v => String(v ?? '').toLowerCase().includes(search.trim().toLowerCase()));
    const days = lateDays(r);
    return matches && (range === 'all' || (days !== null && (range === 'short' ? days >= 1 && days <= 7 : days > 7)));
  }), descending);
  return <section className="staff-page" aria-labelledby="overdue-title">
    <header className="staff-heading"><div><h1 id="overdue-title">Overdue Monitoring</h1></div><button className="staff-secondary" disabled={loading} onClick={reload}>Refresh</button></header>
    {!loading && !error && <div className="staff-stats">{[['Overdue loans', all.length], ['Affected readers', readers], ['1–7 days late', short], ['Over 7 days late', long]].map(([label, value]) => <div className="staff-stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>}
    <section className="staff-panel"><div className="staff-toolbar"><label className="staff-field">Search readers<input placeholder="Reader name or ID" value={search} onChange={e => setSearch(e.target.value)} /></label><label className="staff-field">Overdue range<select value={range} onChange={e => setRange(e.target.value)}><option value="all">All ranges</option><option value="short">1–7 days</option><option value="long">Over 7 days</option></select></label>
    <label className="staff-field">Sort by late days<select value={descending ? 'desc' : 'asc'} onChange={e => setDescending(e.target.value === 'desc')}><option value="desc">Most overdue first</option><option value="asc">Least overdue first</option></select></label></div><h2>Overdue loans ({rows.length})</h2>{loading ? <SkeletonTable rows={5} cols={8} /> : error ? <ErrorBanner message={error} onRetry={reload} /> : !rows.length ? <EmptyState title={all.length ? "No matching overdue loans" : "No overdue loans"} /> : <div className="staff-scroll"><table className="staff-table"><thead><tr>{['Reader ID','Reader','Email','Copy ID','Barcode / shelf','Title','Due date (local)','Days late'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(r => <tr key={r.loanId ?? r.id}><td className="staff-id">{r.reader?.id ?? r.readerId ?? '—'}</td><td>{r.reader?.fullName ?? r.readerName ?? r.readerId}</td><td>{r.reader?.email ?? r.readerEmail ?? '—'}</td><td className="staff-id">{r.copy?.id ?? r.copyId ?? '—'}</td><td>{r.copy?.barcode ?? r.barcode ?? '—'} / {r.copy?.shelfLocation ?? '—'}</td><td>{r.title?.title ?? r.bookTitle ?? '—'}</td><td>{localDate(r.dueAt ?? r.dueDate)}</td><td><span className={`staff-status ${lateDays(r) > 7 ? 'is-lost' : 'is-damaged'}`}>{lateDays(r) ?? '—'}</span></td></tr>)}</tbody></table></div>}</section>
    <p className="staff-hint">Late days are provided by the server. No notifications are sent automatically.</p>
  </section>;
}
