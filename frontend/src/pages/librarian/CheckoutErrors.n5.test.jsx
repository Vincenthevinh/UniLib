import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CirculationBorrow from './CirculationBorrow.jsx';
import { circulationDesk } from '../../services/circulationDesk.js';
vi.mock('../../services/circulationDesk.js', () => ({ circulationDesk: { overdue: vi.fn(), checkout: vi.fn() } }));
const id = '11111111-1111-4111-8111-111111111111';
beforeEach(() => { vi.resetAllMocks(); circulationDesk.overdue.mockResolvedValue({ items: [] }); });
afterEach(cleanup);
async function checkout() {
  render(<CirculationBorrow />);
  fireEvent.change(screen.getByLabelText('Reader ID (UUID)'), { target: { value: id } });
  fireEvent.click(screen.getByRole('button', { name: 'Check reader' }));
  await screen.findByRole('region', { name: 'Reader card' });
  fireEvent.change(screen.getByLabelText('Copy barcode'), { target: { value: 'B1' } });
  fireEvent.click(screen.getByRole('button', { name: 'Confirm checkout' }));
}
describe('N5 authoritative checkout errors', () => {
  it('does not submit a second checkout while the first is pending', async () => {
    let resolve;
    circulationDesk.checkout.mockReturnValue(new Promise((done) => { resolve = done; }));
    await checkout();
    const processing = screen.getByRole('button', { name: 'Processing…' });
    expect(processing).toBeDisabled();
    // Submit the form directly as well as checking the disabled control.
    fireEvent.submit(processing.closest('form'));
    expect(circulationDesk.checkout).toHaveBeenCalledTimes(1);
    resolve({ id: 'loan-1', dueAt: '2099-01-01T00:00:00.000Z' });
    expect(await screen.findByText('Checkout successful')).toBeInTheDocument();
  });
  it.each(['LOAN_LIMIT_EXCEEDED','READER_OVERDUE'])('blocks checkout on %s from backend', async code => {
    circulationDesk.checkout.mockRejectedValue({ code }); await checkout();
    await waitFor(() => expect(screen.getAllByRole('alert').some(el => el.textContent.includes(code === 'LOAN_LIMIT_EXCEEDED' ? 'BR-01' : 'BR-04'))).toBe(true));
    expect(screen.getByRole('button', { name: 'Confirm checkout' })).toBeDisabled();
    expect(circulationDesk.checkout).toHaveBeenCalledTimes(1);
  });
  it.each(['COPY_NOT_AVAILABLE','HOLD_NOT_ELIGIBLE'])('shows %s and allows correction', async code => {
    circulationDesk.checkout.mockRejectedValue({ code }); await checkout();
    expect(await screen.findByRole('alert')).toHaveTextContent(code);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm checkout' })).toBeEnabled());
    expect(screen.queryByText('Checkout successful')).not.toBeInTheDocument();
  });
});
