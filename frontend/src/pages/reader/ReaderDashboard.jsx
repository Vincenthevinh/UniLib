import React, { useEffect, useState, useCallback, useRef } from 'react';
import { businessErrorMessage } from '../../api/businessErrors';
import './reader-dashboard.css';
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  ErrorBanner,
  Modal,
  SkeletonStat,
  SkeletonTable,
  Table,
} from '../../components';
import api from '../../api/endpoints';
import { useDelayedLoading } from '../../hooks';

function getDaysRemaining(loan) {
  if (Number.isFinite(loan.daysRemaining)) return loan.daysRemaining;
  const rawDue = loan.dueAt || loan.dueDate;
  if (!rawDue) return null;
  const dueMs = new Date(rawDue).getTime();
  if (Number.isNaN(dueMs)) return null;
  const delta = dueMs - Date.now();
  return Math.sign(delta) * Math.ceil(Math.abs(delta) / 86400000);
}

function checkIsOverdue(loan, daysRemaining) {
  if (loan.returnedAt || loan.status === 'Returned') return false;
  if (typeof loan.isOverdue === 'boolean') return loan.isOverdue;
  if (loan.overdue === true || loan.status === 'Overdue') return true;
  if (typeof daysRemaining === 'number' && daysRemaining < 0 && !loan.returnedAt) {
    return true;
  }
  return false;
}

function LoanStatusBadge({ loan, daysRemaining }) {
  if (loan.returnedAt || loan.status === 'Returned') {
    return <Badge status="Inactive" label="Returned" />;
  }
  if (checkIsOverdue(loan, daysRemaining)) {
    return <Badge status="Lost" label="Overdue" />;
  }
  return <Badge status="Available" label="Active" />;
}

function ReservationStatusBadge({ status }) {
  if (status === 'ReadyForPickup' || status === 'Ready') {
    return <Badge status="Available" label="Ready for pickup" />;
  }
  return <Badge status="Reserved" label={status} />;
}

function StatIcon({ kind }) {
  const paths = {
    loans: <path d="M3 4.5h7.5A2.5 2.5 0 0 1 13 7v6.5H5.5A2.5 2.5 0 0 0 3 16V4.5Zm0 0A2.5 2.5 0 0 1 5.5 2H13v11.5" />,
    reservations: <><circle cx="8" cy="8" r="5.5" /><path d="M8 5v3.5l2.25 1.5" /></>,
    overdue: <path d="m3.5 8 3 3 6-6" />,
    soon: <><rect x="3" y="3.5" width="10" height="10" rx="1.5" /><path d="M5.5 2v3M10.5 2v3M3 6.5h10M5.5 9h.01M8 9h.01M10.5 9h.01" /></>,
  };
  return <svg className={`dashboard-stat-svg dashboard-stat-svg--${kind}`} viewBox="0 0 16 16" aria-hidden="true" focusable="false">{paths[kind]}</svg>;
}

const activeStates = ['Pending', 'Queued', 'Ready', 'ReadyForPickup'];
const rowId = row => row.id ?? row.loanId ?? row.reservationId;
const titleOf = row => row.bookTitle || row.title?.title || (typeof row.title === 'string' && row.title) || 'Unknown title';

function dateLabel(raw, withTime = false) {
  if (!raw || !Number.isFinite(Date.parse(raw))) return '—';
  const date = new Date(raw);
  return withTime ? date.toLocaleString() : date.toLocaleDateString();
}

function renewalReason(loan) {
  if (loan.returnedAt || loan.status === 'Returned') return 'Returned loans cannot be renewed.';
  if (checkIsOverdue(loan, getDaysRemaining(loan))) return 'Overdue loans cannot be renewed.';
  if (loan.renewBlockReason) return businessErrorMessage({ code: loan.renewBlockReason });
  if (loan.renewedAt || loan.renewalsCount > 0) return businessErrorMessage({ code: 'RENEWAL_LIMIT_EXCEEDED' });
  if (loan.hasActiveReservationOnTitle) return businessErrorMessage({ code: 'PENDING_RESERVATION_EXISTS' });
  return rowId(loan) && loan.canRenew === true ? '' : 'Renewal eligibility has not been confirmed.';
}

async function loadSnapshot(signal) {
  const options = { signal };
  const data = await api.dashboard.reader(options);
  if (!Array.isArray(data?.loans)) throw new Error('Invalid dashboard response.');
  let rows = data.reservations;
  if (!Array.isArray(rows) || rows.some(r => r.status === 'Pending' && !(r.queuePosition > 0))) {
    try {
      const mine = await api.reservations.mine(options);
      const items = Array.isArray(mine) ? mine : mine.items;
      if (!Array.isArray(rows)) rows = items;
      else {
        const positions = new Map(items.map(r => [rowId(r), r.queuePosition]));
        rows = rows.map(r => ({ ...r, queuePosition: r.queuePosition || positions.get(rowId(r)) }));
      }
    } catch (err) {
      if (!Array.isArray(rows) || signal.aborted) throw err;
      // Render known reservations even if their FIFO positions could not be loaded.
    }
  }
  return { ...data, reservations: rows.filter(r => activeStates.includes(r.status)) };
}

function errorText(err) {
  return err?.code || err?.status ? businessErrorMessage(err) : err?.message || 'Request failed. Please retry.';
}

export default function ReaderDashboard() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [selected, setSelected] = useState(null);
  const [dialogError, setDialogError] = useState('');
  const [view, setView] = useState('loans');
  const [busy, setBusy] = useState(new Set());
  const pending = useRef(new Set());
  const request = useRef(null);
  const mounted = useRef(false);
  const reservationTab = useRef(null);
  const showSkeleton = useDelayedLoading(!data && !loadError);
  const refresh = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoadError('');
    try {
      const snapshot = await loadSnapshot(controller.signal);
      if (!controller.signal.aborted) setData(snapshot);
    } catch (err) {
      if (!controller.signal.aborted) {
        setLoadError(errorText(err));
        setData(null);
      }
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    refresh();
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, [refresh]);

  async function mutate(kind, row) {
    const id = rowId(row);
    const key = kind + ':' + id;
    if (pending.current.has(key)) return;
    pending.current.add(key);
    setBusy(new Set(pending.current));
    setNotice(null);
    setDialogError('');
    const cancelling = kind === 'cancel';
    try {
      if (cancelling) await api.reservations.cancel(id);
      else await api.circulation.renew(id);
      if (!mounted.current) return;
      setNotice({ variant: 'success', message: (cancelling ? 'Cancelled reservation for ' : 'Renewed loan for ') + titleOf(row) + '.' });
      if (cancelling) setSelected(null);
      await refresh();
      if (cancelling && mounted.current) reservationTab.current?.focus();
    } catch (err) {
      if (!mounted.current) return;
      if (cancelling) setDialogError(errorText(err));
      else setNotice({ variant: 'error', message: errorText(err) });
    } finally {
      pending.current.delete(key);
      if (mounted.current) setBusy(new Set(pending.current));
    }
  }

  const loans = data?.loans ?? [];
  const reservations = data?.reservations ?? [];
  const overdue = data?.overdueCount ?? data?.overdueFlags?.overdueCount ?? loans.filter(l => checkIsOverdue(l, getDaysRemaining(l))).length;
  const dueSoon = loans.filter(l => {
    const days = getDaysRemaining(l);
    return !l.returnedAt && !checkIsOverdue(l, days) && days !== null && days >= 0 && days <= 3;
  }).length;
  const limits = data?.restrictions ?? {};
  const summary = [
    ['Active Loans', limits.activeLoansCount ?? loans.length, limits.maxActiveLoans, 'loans'],
    ['Active Reservations', limits.activeReservationsCount ?? reservations.length, limits.maxActiveReservations, 'reservations'],
    ['Overdue Books', overdue, undefined, 'overdue'],
    ['Due Within 3 Days', dueSoon, undefined, 'soon'],
  ];
  const bookColumn = { key: 'bookTitle', header: 'Book', render: row => <div className="dashboard-book"><span className="dashboard-cover" aria-hidden="true">BOOK</span><span><strong>{titleOf(row)}</strong>{row.author && <small>{row.author}</small>}</span></div> };
  const loanColumns = [
    bookColumn,
    { key: 'checkedOutAt', header: 'Borrowed Date', render: row => dateLabel(row.checkedOutAt) },
    { key: 'dueAt', header: 'Due Date', render: row => dateLabel(row.dueAt ?? row.dueDate) },
    { key: 'daysRemaining', header: 'Remaining Days', render: row => { const days = getDaysRemaining(row); return <div className="days-remaining"><strong>{days ?? '—'}{typeof days === 'number' ? (days === 1 ? ' day left' : ' days left') : ''}</strong><span><i style={{ width: `${Math.max(8, Math.min(100, typeof days === 'number' ? 100 - (days * 5) : 0))}%` }} /></span></div>; } },
    { key: 'status', header: 'Eligibility', render: row => <div><LoanStatusBadge loan={row} daysRemaining={getDaysRemaining(row)} /></div> },
    { key: 'actions', header: 'Action', render: row => {
      const reason = renewalReason(row);
      const working = busy.has('renew:' + rowId(row));
      const descriptionId = 'renew-reason-' + rowId(row);
      return <><Button disabled={Boolean(reason) || working} aria-label={'Renew loan ' + titleOf(row)}
        aria-describedby={reason ? descriptionId : undefined} onClick={() => mutate('renew', row)}>
        <span className="button-icon" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M13 5.5A5.5 5.5 0 1 0 13.5 10" /><path d="M13 2.5v3h-3" /></svg></span>
        {working ? 'Renewing…' : 'Renew'}</Button>
        {reason && <small id={descriptionId} tabIndex={0}>{reason}</small>}</>;
    } },
  ];
  const reservationColumns = [
    bookColumn,
    { key: 'queuePosition', header: 'Queue Position', render: row => ['Pending', 'Queued'].includes(row.status)
      ? (row.queuePosition > 0 ? '#' + row.queuePosition : 'Position unavailable') : '—' },
    { key: 'status', header: 'Status', render: row => <ReservationStatusBadge status={row.status} /> },
    { key: 'pickup', header: 'Pickup', render: row => ['Ready', 'ReadyForPickup'].includes(row.status)
      ? <>{dateLabel(row.expiresAt ?? row.pickupDeadline, true)}<small>{[row.heldCopy?.barcode, row.heldCopy?.shelfLocation].filter(Boolean).join(' · ')}</small></> : '—' },
    { key: 'actions', header: 'Actions', render: row => <Button variant="secondary" disabled={busy.has('cancel:' + rowId(row))} aria-label={'Cancel reservation ' + titleOf(row)}
      onClick={() => { setDialogError(''); setSelected(row); }}>Cancel</Button> },
  ];
  const showLoans = view === 'loans';
  const rows = showLoans ? loans : reservations;
  const cancelling = selected && busy.has('cancel:' + rowId(selected));
  return <section className="reader-dashboard" aria-labelledby="scr11-title">
    <p className="dashboard-eyebrow">My library</p><h1 id="scr11-title">{data?.reader?.fullName ? 'Hello, ' + data.reader.fullName + '!' : 'Reader Dashboard'}</h1><p className="dashboard-subtitle">Here is your library activity overview.</p>
    {(overdue > 0 || data?.hasOverdue || data?.overdueFlags?.hasOverdue) &&
      <Alert variant="error" message="Overdue Warning: New borrowing and reservations are blocked until overdue books are returned." />}
    {notice && <Alert {...notice} dismissible onDismiss={() => setNotice(null)} />}
    {loadError && <ErrorBanner message={loadError} onRetry={refresh} />}
    {!data && !loadError && <div className="reader-dashboard-loading" aria-busy="true">
      {showSkeleton ? <><div className="reader-loading-stats" aria-label="Loading dashboard statistics">
        {summary.map(([label]) => <SkeletonStat key={label} />)}</div><SkeletonTable rows={3} cols={6} /></> : <div className="reader-loading-reserve" />}
    </div>}
    {data && <>
      <dl className="reader-loading-stats dashboard-summary">{summary.map(([label, value, max, kind]) =>
        <div key={label}><span className="dashboard-stat-icon"><StatIcon kind={kind} /></span><span><dt>{label === 'Due Within 3 Days' ? 'Books Due Soon' : label}</dt><dd>{value}{max != null && ' / ' + max}</dd><small>{label === 'Overdue Books' ? (value ? 'Needs attention' : "You're all clear") : max != null ? `${Math.max(0, max - value)} slot${max - value === 1 ? '' : 's'} remaining` : 'Within 3 days'}</small></span></div>)}</dl>
      <div className="dashboard-switch" role="group" aria-label="Library activity">
        <Button className="dashboard-tab" variant="secondary" aria-pressed={showLoans} onClick={() => setView('loans')}>My Borrowed Books <span className="visually-hidden">({loans.length})</span><span aria-hidden="true">{loans.length}</span></Button>
        <Button ref={reservationTab} className="dashboard-tab" variant="secondary" aria-pressed={!showLoans} onClick={() => setView('reservations')}>My Reservations <span className="visually-hidden">({reservations.length})</span><span aria-hidden="true">{reservations.length}</span></Button>
      </div>
      {rows.length ? <Table columns={showLoans ? loanColumns : reservationColumns} rows={rows} getRowKey={rowId} /> : <>
        <h2 className="visually-hidden">{showLoans ? 'Borrowed books' : 'Reservations'}</h2>
        <EmptyState title={showLoans ? 'No loans found' : 'No reservations found'} description={showLoans ? 'You have no active loans.' : 'You have no active reservations.'} />
      </>}
    </>}
    <Modal isOpen={Boolean(selected)} title="Cancel reservation?" onClose={() => setSelected(null)} disableClose={Boolean(cancelling)}>
      {selected && <><p>Cancel your {selected.status} reservation for <strong>{titleOf(selected)}</strong>?</p>
        {dialogError && <Alert variant="error" message={dialogError} />}
        {cancelling && <p role="status">Cancelling reservation…</p>}
        <div className="modal-actions"><Button variant="secondary" disabled={cancelling} onClick={() => setSelected(null)}>Keep reservation</Button>
          <Button disabled={cancelling} onClick={() => mutate('cancel', selected)}>Confirm cancellation</Button></div></>}
    </Modal>
  </section>;
}
