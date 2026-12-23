import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Table, Badge, Button, Alert, EmptyState, ErrorBanner, SkeletonDetail } from '../../components';
import ReserveModal from '../../components/ReserveModal';
import api from '../../api/endpoints';
import { useDelayedLoading } from '../../hooks';

function numberOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function getCopyCounts(book) {
  return {
    total: numberOrNull(book?.totalCopies ?? book?.total),
    available: numberOrNull(book?.availableCopies ?? book?.available),
    borrowed: numberOrNull(book?.borrowedCopies ?? book?.borrowed),
    reserved: numberOrNull(book?.reservedCopies ?? book?.reserved),
  };
}

function reservationItems(response) {
  return Array.isArray(response) ? response : response?.items || response?.reservations || [];
}

export default function BookDetail() {
  const { bookId } = useParams();
  const [book, setBook] = useState(null);
  const [myReservations, setMyReservations] = useState([]);
  const [overdueStatus, setOverdueStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const requestId = useRef(0);
  const mounted = useRef(true);
  const controllerRef = useRef(null);
  const showSkeleton = useDelayedLoading(loading);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  const loadBookDetail = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const currentRequest = ++requestId.current;
    setLoading(true);
    setErrorMsg('');
    setNotFound(false);
    try {
      const [detailRes, reservationsRes, overdueRes] = await Promise.all([
        api.books.get(bookId, { signal: controller.signal }),
        api.reservations.mine({ signal: controller.signal }),
        api.dashboard.reader({ signal: controller.signal }),
      ]);
      if (!mounted.current || controller.signal.aborted || currentRequest !== requestId.current) return;
      const titleData = detailRes?.title && typeof detailRes.title === 'object' ? detailRes.title : detailRes;
      setBook(titleData);
      setMyReservations(reservationItems(reservationsRes));
      setOverdueStatus(overdueRes);
    } catch (err) {
      if (!mounted.current || controller.signal.aborted || currentRequest !== requestId.current) return;
      if (err?.status === 404 || err?.code === 'TITLE_NOT_FOUND' || err?.code === 'BOOK_NOT_FOUND') setNotFound(true);
      else setErrorMsg(err?.error?.message || err?.message || 'Failed to load book details.');
    } finally {
      if (mounted.current && !controller.signal.aborted && currentRequest === requestId.current) setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    loadBookDetail();
    return () => controllerRef.current?.abort();
  }, [loadBookDetail]);

  useEffect(() => {
    const refreshOnFocus = () => {
      if (document.visibilityState !== 'hidden') loadBookDetail();
    };
    window.addEventListener('focus', refreshOnFocus);
    return () => window.removeEventListener('focus', refreshOnFocus);
  }, [loadBookDetail]);

  if (loading || showSkeleton) return <section aria-live="polite" aria-busy="true" className="reader-loading-reserve">{showSkeleton && <SkeletonDetail />}</section>;
  if (errorMsg) return <section><ErrorBanner message={errorMsg} onRetry={loadBookDetail} /></section>;
  if (notFound) return <EmptyState title="Book title not found" description="The requested book title does not exist. Return to the catalog to choose another title." actionLabel="Back to Catalog" onAction={() => { window.location.href = '/reader/catalog'; }} />;
  if (!book) return <EmptyState title="Book title not found" description="The requested book title does not exist." />;

  const counts = getCopyCounts(book);
  const activeReservations = myReservations.filter((r) => ['Pending', 'Ready'].includes(r.status));
  const hasReservationForTitle = activeReservations.some((r) => String(r.titleId ?? r.title?.id) === String(book.id ?? bookId));
  const hasOverdue = Boolean(overdueStatus?.hasOverdue || overdueStatus?.overdueFlags?.hasOverdue || overdueStatus?.overdueCount > 0 || overdueStatus?.restrictions?.overdue);
  let reserveDisabledReason = '';
  if (counts.available === null) reserveDisabledReason = 'Availability is not confirmed yet. Refresh before reserving.';
  else if (counts.available > 0) reserveDisabledReason = 'Reservation is only available when Available = 0 (BR-05).';
  else if (hasOverdue) reserveDisabledReason = 'Borrowing and reservations are restricted while you have overdue books (BR-04).';
  else if (hasReservationForTitle) reserveDisabledReason = 'You already have an active reservation for this title.';
  else if (activeReservations.length >= 2) reserveDisabledReason = 'You have reached the maximum of 2 active reservations (BR-06).';
  const canReserve = counts.available === 0 && !reserveDisabledReason;
  const shelfLocations = Array.isArray(book.shelfLocations) ? book.shelfLocations : [];
  const copyColumns = [
    { key: 'barcode', header: 'Barcode', render: (row) => row.barcode ?? row.id ?? '—' },
    { key: 'shelfLocation', header: 'Shelf Location', render: (row) => row.shelfLocation ?? '—' },
    { key: 'status', header: 'Status', render: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return <section aria-labelledby="scr06-title" className="book-detail-page">
    <Link className="book-breadcrumb" to="/reader/catalog">← &nbsp;Catalog&nbsp; / &nbsp;Book Details</Link>
    <div className="book-detail-header">
      <div className="book-cover-large" aria-label={`${book.title} cover`} role="img">BOOK</div>
      <div>
    <p className="book-category-chip">{book.category || 'General collection'}</p>
    <h1 id="scr06-title">{book.title}</h1>
    <p><strong>Author:</strong> {book.author || '—'}</p>
    <div className="book-metadata"><span><small>ISBN</small><strong>{book.isbn || '—'}</strong></span><span><small>Publisher</small><strong>{book.publisher || '—'}</strong></span><span><small>Publication Year</small><strong>{book.publicationYear ?? '—'}</strong></span></div>
    {counts.available > 0 && <div className="availability-banner"><strong>✓ &nbsp; Available now — Visit the library to borrow</strong><span>{counts.available} of {counts.total ?? '—'} physical copies are currently available. Readers cannot check out directly from this page.</span></div>}
      </div>
    </div>
    <div className="copy-stats-grid" aria-label="Copy availability summary">
      {[['Total:', counts.total], ['Available:', counts.available], ['Borrowed:', counts.borrowed], ['Reserved:', counts.reserved]].map(([label, value]) => <div className="copy-stat-card" key={label}><small>{label}</small><strong>{value ?? '—'}</strong></div>)}
    </div>
    {successMsg && <Alert variant="success" role="status" message={successMsg} dismissible onDismiss={() => setSuccessMsg('')} />}
    <div className="reserve-action">
      <span title={reserveDisabledReason || 'Reserve this book title'}><Button type="button" variant="primary" disabled={!canReserve} aria-describedby="reserve-status-note" onClick={() => setIsReserveModalOpen(true)}>Reserve</Button></span>
      <p id="reserve-status-note" className="reserve-note">{canReserve ? 'No copies are currently available (Available = 0). You can place a reservation.' : reserveDisabledReason}</p>
    </div>
    <p><strong>Shelf locations:</strong> {shelfLocations.length ? shelfLocations.join(', ') : '—'}</p>
    <h2>Copy Availability</h2><p className="book-section-subtitle">Current status and shelf location of every physical copy.</p>
    <Table columns={copyColumns} rows={Array.isArray(book.copies) ? book.copies : []} getRowKey={(row, idx) => row.id ?? row.barcode ?? idx} />
    <ReserveModal isOpen={isReserveModalOpen} onClose={() => setIsReserveModalOpen(false)} book={book} isBorrowRestricted={hasOverdue}
      restrictionReason={hasOverdue ? 'Your account has overdue loans (BR-04). Please return overdue books before reserving.' : ''}
      onReserved={(created) => {
        setIsReserveModalOpen(false);
        const pos = created?.queuePosition;
        const reservationId = created?.id ?? created?.reservationId ?? created?.reservation?.id;
        setSuccessMsg(`Reservation created for "${book.title}"${reservationId ? ` (Reservation ID: ${reservationId})` : ''}${pos != null ? ` (Queue position #${pos})` : ' (Queue position pending refresh)'}.`);
        loadBookDetail();
      }} />
  </section>;
}
