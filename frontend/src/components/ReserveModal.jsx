import React, { useEffect, useRef, useState } from 'react';
import { Modal, Button, Alert } from './index';
import api from '../api/endpoints';
import { formatBusinessError } from '../api/businessErrors';

export default function ReserveModal({
  isOpen,
  onClose,
  book,
  isBorrowRestricted = false,
  restrictionReason = '',
  onReserved,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  if (!isOpen || !book) return null;

  const titleId = book.id ?? book.titleId;
  const bookTitle = book.title ?? book.bookTitle ?? 'Book Title';
  const estimatedLocation =
    book.shelfLocation ||
    book.copies?.[0]?.shelfLocation ||
    'Reference Shelf / Circulation Desk';
  const hasTitleId = (typeof titleId === 'string' && titleId.trim().length > 0)
    || (typeof titleId === 'number' && Number.isFinite(titleId));
  const confirmationReason = hasTitleId
    ? ''
    : 'Reservation cannot be submitted because the book title identifier is missing.';

  const handleConfirm = async () => {
    setErrorMsg('');

    if (!hasTitleId) {
      setErrorMsg(confirmationReason);
      return;
    }

    if (isBorrowRestricted) {
      setErrorMsg(
        restrictionReason ||
          'Your account is restricted from borrowing or reserving due to overdue books (BR-04).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.reservations.create(titleId);
      let result = created;
      if (result?.queuePosition == null && result?.reservation?.id) {
        // The canonical create response normally includes queuePosition. If it does
        // not, read the existing reservation; never POST again just to get its place.
        try {
          const mine = await api.reservations.mine();
          const item = (Array.isArray(mine) ? mine : mine?.items || []).find(
            (entry) => String(entry.id ?? entry.reservationId) === String(result.reservation.id),
          );
          result = { ...result, queuePosition: item?.queuePosition ?? null };
        } catch {
          result = { ...result, queuePosition: null };
        }
      }
      if (mounted.current) onReserved?.(result);
    } catch (err) {
      if (mounted.current) {
        setErrorMsg(err?.code ? formatBusinessError(err) : err?.message || 'Unable to create reservation.');
      }
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      disableClose={submitting}
      title="SCR-09 · Confirm Book Reservation"
    >
      <p>
        <strong>Book Title:</strong> {bookTitle}
      </p>
      <p>
        <strong>Estimated Location:</strong> {estimatedLocation}
      </p>
      <p>
        <strong>72-Hour Hold Rule:</strong> Once a copy is held for your reservation, the library holds it for <strong>72 hours</strong> from notification. If not picked up within 72 hours, the reservation expires.
      </p>

      {confirmationReason && <p role="status">{confirmationReason}</p>}
      {errorMsg && (
        <Alert variant="error" message={errorMsg} />
      )}

      <div className="modal-actions">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={handleConfirm}
          disabled={submitting || !hasTitleId}
        >
          {submitting ? 'Confirming...' : 'Confirm Reservation'}
        </Button>
      </div>
    </Modal>
  );
}
