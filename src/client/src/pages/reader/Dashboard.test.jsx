import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from './Dashboard.jsx';
import api from '../../api/endpoints.js';

vi.mock('../../api/endpoints.js', () => ({
  default: {
    dashboard: { reader: vi.fn() },
    reservations: { mine: vi.fn(), cancel: vi.fn() },
    circulation: { renew: vi.fn() },
  },
}));

const loanDueAt = '2099-01-15T00:00:00.000Z';
const loans = [{
  id: 'loan-1',
  bookTitle: 'Clean Code',
  dueAt: loanDueAt,
  returnedAt: null,
  renewedAt: null,
}];
const reservations = [{
  id: 'reservation-1',
  bookTitle: 'Software Engineering',
  queuePosition: 2,
  status: 'Pending',
}];

function renderDashboard() {
  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );
}

describe('Reader Dashboard', () => {
  it('renders loan and reservation rows from the API response', async () => {
    api.dashboard.reader.mockResolvedValue({ loans, overdueCount: 0 });
    api.reservations.mine.mockResolvedValue({ items: reservations });

    renderDashboard();

    expect(await screen.findByText('Clean Code')).toBeInTheDocument();
    expect(screen.getByText('Software Engineering')).toBeInTheDocument();
    expect(screen.getByText('#2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /renew loan clean code/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /cancel reservation software engineering/i })).toBeEnabled();
    expect(screen.getByText(/1\/15\/2099/)).toBeInTheDocument();
  });

  it('renews an eligible loan and cancels an active reservation', async () => {
    api.dashboard.reader
      .mockResolvedValueOnce({ loans, overdueCount: 0 })
      .mockResolvedValueOnce({ loans, overdueCount: 0 })
      .mockResolvedValueOnce({ loans: [], overdueCount: 0 });
    api.reservations.mine
      .mockResolvedValueOnce({ items: reservations })
      .mockResolvedValueOnce({ items: reservations })
      .mockResolvedValueOnce({ items: [] });
    api.circulation.renew.mockResolvedValue({});
    api.reservations.cancel.mockResolvedValue({});

    renderDashboard();

    const renew = await screen.findByRole('button', { name: /renew loan clean code/i });
    fireEvent.click(renew);
    await waitFor(() => expect(api.circulation.renew).toHaveBeenCalledWith('loan-1'));

    const cancel = await screen.findByRole('button', { name: /cancel reservation software engineering/i });
    fireEvent.click(cancel);
    await waitFor(() => expect(api.reservations.cancel).toHaveBeenCalledWith('reservation-1'));
  });

  it('shows an overdue warning and disables renewal for overdue loans', async () => {
    const overdueLoan = {
      ...loans[0],
      dueAt: '2000-01-01T00:00:00.000Z',
      overdue: true,
    };
    api.dashboard.reader.mockResolvedValue({ loans: [overdueLoan], overdueCount: 1 });
    api.reservations.mine.mockResolvedValue({ items: [] });

    renderDashboard();

    expect(await screen.findByRole('alert')).toHaveTextContent(/overdue warning/i);
    expect(screen.getByRole('button', { name: /renew disabled: overdue loans cannot be renewed/i })).toBeDisabled();
  });

  it('shows retry after a dashboard load error', async () => {
    api.dashboard.reader.mockRejectedValueOnce(new Error('Network unavailable'));
    api.reservations.mine.mockRejectedValueOnce(new Error('Network unavailable'));

    renderDashboard();

    expect(await screen.findByText('Network unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /thử lại/i })).toBeInTheDocument();
  });
});
