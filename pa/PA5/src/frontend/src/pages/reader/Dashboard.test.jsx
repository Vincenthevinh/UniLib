import React, { StrictMode } from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import ReaderDashboard from './ReaderDashboard.jsx';
import api from '../../api/endpoints.js';
import { businessErrorMessage } from '../../api/businessErrors.js';

vi.mock('../../api/endpoints.js', () => ({
  default: {
    dashboard: { reader: vi.fn() },
    reservations: { mine: vi.fn(), cancel: vi.fn() },
    circulation: { renew: vi.fn() },
  },
}));

const loan = { id: 'loan-1', bookTitle: 'Clean Code', dueAt: '2099-01-15T12:00:00Z', canRenew: true };
const hold = { id: 'hold-1', bookTitle: 'Software Engineering', queuePosition: 2, status: 'Pending' };
const snapshot = { loans: [loan], reservations: [hold], overdueCount: 0 };
const renderDashboard = () => render(<ReaderDashboard />);
const renewal = () => screen.findByRole('button', { name: 'Renew loan Clean Code' });
const holdsView = () => fireEvent.click(screen.getByRole('button', { name: /My Reservations/ }));
const cancel = () => screen.getByRole('button', { name: 'Cancel reservation Software Engineering' });
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

beforeEach(() => {
  vi.resetAllMocks();
  api.dashboard.reader.mockResolvedValue(snapshot);
});

describe('Reader Dashboard', () => {
  it('renders title, due date and pending position from the dashboard without another request', async () => {
    renderDashboard();
    expect(await renewal()).toBeEnabled();
    expect(screen.getByText(new Date(loan.dueAt).toLocaleDateString())).toBeVisible();
    expect(screen.queryByText(/Overdue Warning/)).toBeNull();
    holdsView();
    expect(screen.getByText(hold.bookTitle)).toBeVisible();
    expect(screen.getByText('#2')).toBeVisible();
    expect(api.reservations.mine).not.toHaveBeenCalled();
  });

  it('renews once while busy, then updates due date and eligibility from the next snapshot', async () => {
    const action = deferred();
    const next = '2099-01-29T12:00:00Z';
    api.circulation.renew.mockReturnValue(action.promise);
    api.dashboard.reader.mockResolvedValueOnce(snapshot).mockResolvedValue({
      ...snapshot, loans: [{ ...loan, dueAt: next, canRenew: false, renewBlockReason: 'RENEWAL_LIMIT_EXCEEDED' }],
    });
    renderDashboard();
    const button = await renewal();
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Renewing');
    expect(api.circulation.renew).toHaveBeenCalledTimes(1);
    expect(api.circulation.renew).toHaveBeenCalledWith(loan.id);
    await act(async () => action.resolve({}));
    expect(screen.getByText(new Date(next).toLocaleDateString())).toBeVisible();
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription(/only once/);
  });

  it('dismisses a success notification without another request and shows the next one', async () => {
    api.circulation.renew.mockResolvedValue({});
    renderDashboard();
    const button = await renewal();

    fireEvent.click(button);
    const firstAlert = await screen.findByRole('status');
    expect(firstAlert).toHaveTextContent('Renewed loan for Clean Code.');
    const dismiss = within(firstAlert).getByRole('button', { name: 'Dismiss notification' });
    expect(dismiss).toHaveAttribute('type', 'button');
    fireEvent.click(dismiss);
    expect(screen.queryByRole('button', { name: 'Dismiss notification' })).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(await screen.findByRole('button', { name: 'Dismiss notification' })).toBeVisible();
    expect(api.circulation.renew).toHaveBeenCalledTimes(2);
  });

  it.each([
    [{ canRenew: undefined }, /not been confirmed/],
    [{ returnedAt: loan.dueAt }, /Returned loans/],
    [{ renewBlockReason: 'PENDING_RESERVATION_EXISTS', canRenew: false }, /waiting/],
    [{ renewedAt: loan.dueAt }, /only once/],
  ])('shows an accessible disabled reason for %o', async (fields, reason) => {
    api.dashboard.reader.mockResolvedValue({ ...snapshot, loans: [{ ...loan, ...fields }] });
    renderDashboard();
    const btn = await renewal();
    expect(btn).toBeDisabled();
    expect(btn).toHaveAccessibleDescription(reason);
    const explanation = screen.getByText(reason);
    explanation.focus();
    expect(explanation).toHaveFocus();
  });

  it.each([1, 2])('warns for %i overdue loan(s) and blocks renewal', async count => {
    api.dashboard.reader.mockResolvedValue({ ...snapshot, overdueCount: count,
      loans: Array.from({length: count}, (_, i) => ({ ...loan, id: String(i), isOverdue: true })) });
    renderDashboard();
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/borrowing and reservations are blocked/i);
    expect(alert).not.toHaveTextContent('BR-04');
    for (const btn of screen.getAllByRole('button', {name: /Renew loan/})) expect(btn).toBeDisabled();
  });

  it.each(['PENDING_RESERVATION_EXISTS', 'RENEWAL_LIMIT_EXCEEDED', 'OVERDUE_RENEWAL_DENIED',
    'LOAN_ALREADY_RETURNED', 'NETWORK_ERROR', 'HTTP_500', 'UNAUTHORIZED', 'FORBIDDEN'])('keeps loan visible after %s', async code => {
    api.circulation.renew.mockRejectedValue({code});
    renderDashboard();
    fireEvent.click(await renewal());
    expect(await screen.findByRole('alert')).toHaveTextContent(businessErrorMessage({code}));
    expect(screen.getByText(loan.bookTitle)).toBeVisible();
    expect(api.dashboard.reader).toHaveBeenCalledTimes(1);
  });

  it.each(['Pending', 'Ready'])('confirms the selected %s hold and updates list and count', async status => {
    const action = deferred();
    api.reservations.cancel.mockReturnValue(action.promise);
    api.dashboard.reader.mockResolvedValueOnce({ ...snapshot, reservations: [
      { ...hold, status, expiresAt: loan.dueAt, heldCopy: { barcode: 'COPY-1', shelfLocation: 'A7' } },
      { ...hold, id: 'closed', status: 'Expired' },
    ] }).mockResolvedValue({ ...snapshot, reservations: [] });
    renderDashboard();
    await renewal();
    holdsView();
    expect(screen.getByRole('cell', {name: status === 'Ready' ? 'Ready for pickup' : 'Pending'})).toBeVisible();
    if (status === 'Ready') expect(screen.getByText('COPY-1 · A7')).toBeVisible();
    cancel().focus();
    fireEvent.click(cancel());
    let dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Cancel reservation?');
    expect(dialog).toHaveTextContent(hold.bookTitle);
    fireEvent.click(within(dialog).getByText('Keep reservation'));
    expect(cancel()).toHaveFocus();
    expect(api.reservations.cancel).not.toHaveBeenCalled();
    fireEvent.click(cancel());
    dialog = screen.getByRole('dialog');
    const confirm = within(dialog).getByText('Confirm cancellation');
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(confirm).toBeDisabled();
    expect(within(dialog).getByRole('status')).toHaveTextContent('Cancelling');
    expect(api.reservations.cancel).toHaveBeenCalledTimes(1);
    expect(api.reservations.cancel).toHaveBeenCalledWith(hold.id);
    await act(async () => action.resolve({}));
    expect(screen.getByText('No reservations found')).toBeVisible();
    expect(screen.getByRole('button', {name: 'My Reservations (0)'})).toHaveFocus();
  });

  it('keeps reservation and announces cancel error inside dialog', async () => {
    api.reservations.cancel.mockRejectedValue({ code: 'RESERVATION_NOT_ACTIVE' });
    renderDashboard();
    await renewal();
    holdsView();
    fireEvent.click(cancel());
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByText('Confirm cancellation'));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/no longer active/);
    fireEvent.click(within(dialog).getByText('Keep reservation'));
    expect(cancel()).toBeEnabled();
  });

  it.each([true, false])('loads missing positions once; fallback success=%s', async success => {
    api.dashboard.reader.mockResolvedValue({ ...snapshot, reservations: [{ ...hold, queuePosition: null }] });
    if (success) api.reservations.mine.mockResolvedValue({ items: [hold] });
    else api.reservations.mine.mockRejectedValue({ code: 'NETWORK_ERROR' });
    renderDashboard();
    await renewal();
    holdsView();
    expect(screen.getByText(success ? '#2' : 'Position unavailable')).toBeVisible();
    expect(api.reservations.mine).toHaveBeenCalledTimes(1);
  });

  it('delays skeletons and recovers from a load failure to both empty sections', async () => {
    const loading = deferred();
    api.dashboard.reader.mockReturnValueOnce(loading.promise).mockResolvedValue({ loans: [], reservations: [] });
    renderDashboard();
    expect(screen.queryByText('No loans found')).toBeNull();
    expect(screen.queryByLabelText('Loading dashboard statistics')).toBeNull();
    expect((await screen.findByLabelText('Loading dashboard statistics')).children).toHaveLength(4);
    expect(document.querySelector('.reader-dashboard-loading [class*="skeleton-table"]')).not.toBeNull();
    await act(async () => loading.resolve(Promise.reject(new Error('Network unavailable'))));
    expect(await screen.findByText('Network unavailable')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /thử lại/i }));
    expect(await screen.findByText('No loans found')).toBeVisible();
    holdsView();
    expect(screen.getByText('No reservations found')).toBeVisible();
  });

  it('ignores obsolete StrictMode loads and clears the previous reader on key change', async () => {
    const obsolete = deferred();
    api.dashboard.reader.mockReturnValueOnce(obsolete.promise);
    const page = render(<StrictMode><ReaderDashboard key="reader-A" /></StrictMode>);
    await renewal();
    expect(api.dashboard.reader.mock.calls[0][0].signal.aborted).toBe(true);
    await act(async () => obsolete.resolve({ loans: [], reservations: [] }));
    expect(screen.getByText(loan.bookTitle)).toBeVisible();
    const next = deferred();
    api.dashboard.reader.mockReturnValue(next.promise);
    page.rerender(<StrictMode><ReaderDashboard key="reader-B" /></StrictMode>);
    expect(screen.queryByText(loan.bookTitle)).toBeNull();
    page.unmount();
    expect(api.dashboard.reader.mock.lastCall[0].signal.aborted).toBe(true);
    await act(async () => next.resolve(snapshot));
  });
});
