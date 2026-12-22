import React from 'react';
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import BookDetail from './BookDetail.jsx';
import api from '../../api/endpoints.js';

vi.mock('../../api/endpoints.js', () => ({
  default: {
    books: { get: vi.fn() },
    reservations: { mine: vi.fn(), create: vi.fn() },
    dashboard: { reader: vi.fn() },
  },
}));

vi.mock('../../hooks', () => ({ useDelayedLoading: (loading) => loading }));

const detail = (availableCopies) => ({
  id: 'title-1', title: 'Database Systems', author: 'A. Author', category: 'Computer Science',
  publicationYear: 2024, isbn: '9780000000001', totalCopies: 3, availableCopies,
  borrowedCopies: 3 - availableCopies, reservedCopies: 0,
  shelfLocations: ['Shelf A-01', 'Shelf A-02'],
  copies: [{ id: 'copy-1', barcode: 'BC-1', status: availableCopies ? 'Available' : 'Borrowed', shelfLocation: 'Shelf A-01' }],
});

function renderPage(book = detail(0), reservations = []) {
  api.books.get.mockResolvedValue(book);
  api.reservations.mine.mockResolvedValue({ items: reservations });
  api.dashboard.reader.mockResolvedValue({ hasOverdue: false });
  return render(
    <MemoryRouter initialEntries={['/reader/books/title-1']}>
      <Routes><Route path="/reader/books/:bookId" element={<BookDetail />} /></Routes>
    </MemoryRouter>,
  );
}

describe('BookDetail A3', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders API counters and shelf locations', async () => {
    renderPage();
    expect(await screen.findByText(/Database Systems/)).toBeInTheDocument();
    expect(screen.getByText('Total:').parentElement).toHaveTextContent('3');
    expect(screen.getByText('Available:').parentElement).toHaveTextContent('0');
    expect(screen.getByText('Shelf locations:').parentElement).toHaveTextContent('Shelf A-01, Shelf A-02');
    expect(screen.getByRole('button', { name: 'Reserve' })).toBeEnabled();
  });

  it('disables Reserve when Available is greater than zero and explains BR-05', async () => {
    renderPage(detail(1));
    const reserve = await screen.findByRole('button', { name: 'Reserve' });
    expect(reserve).toBeDisabled();
    expect(screen.getByText(/Available = 0 \(BR-05\)/)).toBeVisible();
    expect(reserve).toHaveAccessibleDescription(/Available = 0 \(BR-05\)/);
  });

  it('explains BR-06 for a third title when two reservations are active', async () => {
    renderPage(detail(0), [
      { titleId: 'other-1', status: 'Pending' },
      { titleId: 'other-2', status: 'Ready' },
    ]);
    const reserve = await screen.findByRole('button', { name: 'Reserve' });
    const reason = 'You have reached the maximum of 2 active reservations (BR-06).';
    expect(reserve).toBeDisabled();
    expect(reserve).toHaveAccessibleDescription(reason);
    expect(screen.getByText(reason)).toBeVisible();
    expect(screen.getByTitle(reason)).toContainElement(reserve);
  });

  it('refetches on window focus and keeps modal keyboard-addressable', async () => {
    renderPage();
    const reserve = await screen.findByRole('button', { name: 'Reserve' });
    reserve.focus();
    fireEvent.click(reserve);
    expect(screen.getByRole('button', { name: 'Close modal' })).toHaveFocus();
    expect(screen.getByRole('dialog', { name: /confirm book reservation/i })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(reserve).toHaveFocus();
    fireEvent(window, new Event('focus'));
    await waitFor(() => expect(api.books.get).toHaveBeenCalledTimes(2));
  });

  it('dismisses the reservation success notification locally', async () => {
    api.reservations.create.mockResolvedValue({ id: 'reservation-1', queuePosition: 1 });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Reserve' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Reservation' }));

    const alert = await screen.findByText(/Reservation created for/);
    const successAlert = alert.closest('[role="status"]');
    expect(successAlert).toBeInTheDocument();
    fireEvent.click(within(successAlert).getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByText(/Reservation created for/)).not.toBeInTheDocument();
    expect(api.reservations.create).toHaveBeenCalledTimes(1);
  });
});
