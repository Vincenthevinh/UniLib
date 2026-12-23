import React from 'react';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ReserveModal from './ReserveModal.jsx';
import api from '../api/endpoints.js';
import { ApiError } from '../api/client.js';

vi.mock('../api/endpoints.js', () => ({
  default: {
    reservations: { create: vi.fn() },
  },
}));

const book = {
  id: 'title-1',
  title: 'Software Engineering',
  shelfLocation: 'S1-1',
};

function renderModal(props = {}) {
  return render(
    <ReserveModal
      isOpen
      onClose={vi.fn()}
      book={book}
      onReserved={vi.fn()}
      {...props}
    />,
  );
}

describe('ReserveModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders SCR-09 details and closes without creating a reservation', () => {
    const onClose = vi.fn();
    renderModal({ onClose });

    expect(screen.getByRole('dialog', { name: /confirm book reservation/i })).toBeInTheDocument();
    expect(screen.getByText('Software Engineering')).toBeInTheDocument();
    expect(screen.getByText('S1-1')).toBeInTheDocument();
    expect(screen.getByText('72 hours', { exact: true })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(api.reservations.create).not.toHaveBeenCalled();
  });

  it('submits once, shows loading, and reports a successful reservation', async () => {
    let resolveRequest;
    api.reservations.create.mockReturnValue(new Promise((resolve) => { resolveRequest = resolve; }));
    const onReserved = vi.fn();
    renderModal({ onReserved });

    const confirm = screen.getByRole('button', { name: 'Confirm Reservation' });
    fireEvent.click(confirm);
    fireEvent.click(confirm);

    expect(api.reservations.create).toHaveBeenCalledTimes(1);
    expect(api.reservations.create).toHaveBeenCalledWith('title-1');
    expect(screen.getByRole('button', { name: 'Confirming...' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Close modal' })).toBeDisabled();

    resolveRequest({ reservation: { id: 'reservation-1' }, queuePosition: 2 });
    await waitFor(() => expect(onReserved).toHaveBeenCalledWith({
      reservation: { id: 'reservation-1' },
      queuePosition: 2,
    }));
  });

  it.each([
    ['RESERVATION_LIMIT', 'BR-06: Maximum two active Reservations. Cancel an existing reservation first.'],
    ['TITLE_ALREADY_BORROWED', 'This Reader already has an active Loan for the selected title.'],
    ['RESERVATION_DUPLICATE', 'An active Reservation for this title already exists.'],
  ])('shows the specific 422 message for %s and keeps the dialog open', async (code, message) => {
    api.reservations.create.mockRejectedValue(new ApiError(code, 'Reservation rejected', 422));
    const onReserved = vi.fn();
    renderModal({ onReserved });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Reservation' }));
    expect((await screen.findByRole('alert')).textContent).toBe(`${code}: ${message}`);
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(onReserved).not.toHaveBeenCalled();
  });

  it('shows API business-rule errors without closing the modal', async () => {
    api.reservations.create.mockRejectedValue(new Error('Reservation limit reached (BR-06).'));
    const onClose = vi.fn();
    renderModal({ onClose });

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Reservation' }));

    expect(await screen.findByText('Reservation limit reached (BR-06).')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('blocks confirmation for an overdue reader before making an API request', () => {
    renderModal({
      isBorrowRestricted: true,
      restrictionReason: 'Return overdue books before reserving (BR-04).',
    });

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Reservation' }));

    expect(screen.getByText('Return overdue books before reserving (BR-04).')).toBeInTheDocument();
    expect(api.reservations.create).not.toHaveBeenCalled();
  });

  it('disables confirmation and does not create a reservation when the title ID is missing', () => {
    renderModal({ book: { title: 'Book without an identifier' } });

    expect(screen.getByRole('status')).toHaveTextContent(/title identifier is missing/i);
    expect(screen.getByRole('button', { name: 'Confirm Reservation' })).toBeDisabled();
    expect(api.reservations.create).not.toHaveBeenCalled();
  });
});
