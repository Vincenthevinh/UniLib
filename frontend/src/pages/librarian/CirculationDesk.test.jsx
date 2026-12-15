import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CirculationBorrow from './CirculationBorrow.jsx';
import CirculationReturn from './CirculationReturn.jsx';
import { circulationDesk } from '../../services/circulationDesk.js';
vi.mock('../../services/circulationDesk.js', () => ({ circulationDesk: { overdue: vi.fn(), checkout: vi.fn(), checkin: vi.fn() } }));
const readerId = '11111111-1111-4111-8111-111111111111';
function deferred() { let resolve; const promise = new Promise((r) => { resolve = r; }); return { promise, resolve }; }
function enter(label, value) { fireEvent.change(screen.getByLabelText(label), { target: { value } }); }
async function loadReader() { enter('Reader ID (UUID)', readerId); fireEvent.click(screen.getByRole('button', { name: 'Check reader' })); await screen.findByRole('region', { name: 'Reader card' }); }
beforeEach(() => { vi.resetAllMocks(); circulationDesk.overdue.mockResolvedValue({ items: [] }); });
afterEach(cleanup);
describe('N3 loading / disabled / BR feedback', () => {
  it('disables checkout until reader lookup, shows reader skeleton and prevents duplicate lookup', async () => {
    const request = deferred(); circulationDesk.overdue.mockReturnValue(request.promise);
    render(<CirculationBorrow />);
    expect(screen.getByRole('button', { name: 'Confirm checkout' })).toBeDisabled();
    enter('Reader ID (UUID)', readerId);
    const form = screen.getByRole('button', { name: 'Check reader' }).closest('form');
    act(() => { fireEvent.submit(form); fireEvent.submit(form); });
    expect(circulationDesk.overdue).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Đang tải thẻ bạn đọc')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Checking…' })).toBeDisabled();
    await act(async () => { request.resolve({ items: [] }); });
    expect(screen.getByRole('region', { name: 'Reader card' })).toBeInTheDocument();
  });
  it('blocks overdue reader before checkout', async () => {
    circulationDesk.overdue.mockResolvedValue({ items: [{ readerId, loanId: 'l1' }] });
    render(<CirculationBorrow />); await loadReader();
    expect(screen.getByRole('button', { name: 'Confirm checkout' })).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('BR-04');
    expect(circulationDesk.checkout).not.toHaveBeenCalled();
  });
  it('sends exactly one checkout while pending and displays dueAt from server', async () => {
    const request = deferred(); circulationDesk.checkout.mockReturnValue(request.promise);
    render(<CirculationBorrow />); await loadReader(); enter('Copy barcode', 'B1');
    const form = screen.getByRole('button', { name: 'Confirm checkout' }).closest('form');
    act(() => { fireEvent.submit(form); fireEvent.submit(form); });
    expect(circulationDesk.checkout).toHaveBeenCalledTimes(1);
    expect(circulationDesk.checkout).toHaveBeenCalledWith(readerId, 'B1');
    expect(screen.getByRole('button', { name: 'Processing…' })).toBeDisabled();
    expect(screen.getByLabelText('Đang xử lý mượn sách')).toBeInTheDocument();
    await act(async () => { request.resolve({ loanId: 'L1', dueAt: '2026-12-19T00:00:00.000Z', copy: { barcode: 'B1' } }); });
    expect(screen.getByRole('heading', { name: 'Checkout successful' })).toBeInTheDocument();
    expect(screen.getByText(/Due date \(BR-02\)/)).not.toHaveTextContent('Chưa có dữ liệu');
    expect(screen.getByLabelText('Copy barcode')).toHaveValue('');
  });
  it('renders BR-01 backend rejection and blocks repeat until reader refresh', async () => {
    circulationDesk.checkout.mockRejectedValue({ code: 'LOAN_LIMIT_EXCEEDED' });
    render(<CirculationBorrow />); await loadReader(); enter('Copy barcode', 'B1');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm checkout' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('BR-01');
    expect(screen.getByRole('button', { name: 'Confirm checkout' })).toBeDisabled();
  });
  it('disables return while pending, blocks duplicate submits and shows server hold', async () => {
    const request = deferred(); circulationDesk.checkin.mockReturnValue(request.promise);
    render(<CirculationReturn />); enter('Copy barcode', 'B1');
    const form = screen.getByRole('button', { name: 'Confirm return' }).closest('form');
    act(() => { fireEvent.submit(form); fireEvent.submit(form); });
    expect(circulationDesk.checkin).toHaveBeenCalledTimes(1);
    expect(circulationDesk.checkin).toHaveBeenCalledWith('B1','Good','');
    expect(screen.getByRole('button', { name: 'Processing…' })).toBeDisabled();
    expect(screen.getByLabelText('Đang xử lý trả sách')).toBeInTheDocument();
    await act(async () => { request.resolve({ loanId:'L1', copyStatus:'Reserved', hold:{ readerId, expiresAt:'2026-12-08T00:00:00Z' } }); });
    expect(screen.getByText(/Đã chuyển vào Hold Shelf cho/)).toHaveTextContent(readerId);
    expect(screen.getByLabelText('Copy barcode')).toHaveValue('');
  });
  it('renders rejection and allows corrected return request', async () => {
    circulationDesk.checkin.mockRejectedValue({ code: 'COPY_NOT_BORROWED' });
    render(<CirculationReturn />); enter('Copy barcode', 'B1');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm return' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('COPY_NOT_BORROWED');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm return' })).toBeEnabled());
  });
});
