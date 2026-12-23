import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AdminUsers from '../admin/AdminUsers.jsx';
import LibrarianCatalog from './LibrarianCatalog.jsx';
import CopiesInventory from './CopiesInventory.jsx';
import CirculationBorrow from './CirculationBorrow.jsx';
import CirculationReturn from './CirculationReturn.jsx';
import HoldShelf from './HoldShelf.jsx';
import OverdueMonitoring from './OverdueMonitoring.jsx';
import { api } from '../../api/endpoints.js';
import { staffManagement } from '../../services/staffManagement.js';
import { circulationDesk } from '../../services/circulationDesk.js';

// TC-40: exercise actual screens, components and query hooks.
// Only the service boundary is mocked; network failures are never treated as empty results.
vi.mock('../../api/client.js', () => ({ isMockMode: () => false }));
vi.mock('../../api/endpoints.js', () => ({
  api: { books: { search: vi.fn(), get: vi.fn() }, copies: { list: vi.fn() } },
}));
vi.mock('../../services/staffManagement.js', () => ({
  staffManagement: { users: vi.fn(), queue: vi.fn(), overdue: vi.fn() },
}));
vi.mock('../../services/circulationDesk.js', () => ({
  circulationDesk: { overdue: vi.fn(), checkout: vi.fn(), checkin: vi.fn() },
}));

const readerId = '11111111-1111-4111-8111-111111111111';
const book = { id: 'book-nc5', title: 'NC5 synthetic title', author: 'Synthetic author', isbn: 'ISBN-NC5', totalCopies: 1, availableCopies: 1 };
const page = items => ({ items, pagination: { totalPages: 1 } });
const offline = { code: 'NETWORK_ERROR', message: 'Network unavailable' };
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
function show(Component, route = '/') {
  return render(<MemoryRouter initialEntries={[route]}><Component /></MemoryRouter>);
}
function enter(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
function expectLoading() {
  expect(screen.getAllByRole('status').some(node => node.getAttribute('aria-busy') === 'true')).toBe(true);
}

beforeEach(() => {
  vi.resetAllMocks();
  api.books.search.mockResolvedValue(page([book]));
  api.books.get.mockResolvedValue(book);
  api.copies.list.mockResolvedValue(page([]));
});
afterEach(cleanup);

describe('NC5 TC-40 staff list states and NFR-08 recovery', () => {
  const screens = [
    { id: 'SCR-02', Component: AdminUsers, request: staffManagement.users,
      empty: 'No user accounts', item: { id: 'user-nc5', username: 'synthetic', fullName: 'NC5 synthetic reader', role: 'Reader', isActive: true }, text: 'NC5 synthetic reader' },
    { id: 'SCR-03', Component: LibrarianCatalog, request: api.books.search,
      empty: 'No titles found. Try another search or create a title.', item: book, text: book.title },
    { id: 'SCR-10', Component: HoldShelf, request: staffManagement.queue,
      empty: 'No Pending reservations', item: { id: 'hold-nc5', status: 'Pending', titleId: book.id, title: { title: book.title }, readerId, queuePosition: 1 }, text: book.title },
    { id: 'SCR-12', Component: OverdueMonitoring, request: staffManagement.overdue,
      empty: 'No overdue loans', item: { id: 'loan-nc5', readerId, readerName: 'NC5 synthetic overdue reader', lateDays: 3 }, text: 'NC5 synthetic overdue reader' },
  ];

  it.each(screens)('$id distinguishes loading, error, empty and recovered data', async ({ Component, request, empty, item, text }) => {
    const first = deferred();
    const retry = deferred();
    const refresh = deferred();
    request.mockReturnValueOnce(first.promise).mockReturnValueOnce(retry.promise).mockReturnValueOnce(refresh.promise);
    show(Component);
    expectLoading();
    expect(screen.queryByText(empty)).not.toBeInTheDocument();
    await act(async () => first.reject(offline));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText(empty)).not.toBeInTheDocument();
    expect(screen.queryByText(text)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expectLoading();
    expect(request).toHaveBeenCalledTimes(2);
    await act(async () => retry.resolve(page([])));
    expect(await screen.findByText(empty)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expectLoading();
    await act(async () => refresh.resolve(page([item])));
    expect(await within(await screen.findByRole("table")).findByText(text)).toBeInTheDocument();
    expect(screen.queryByText(empty)).not.toBeInTheDocument();
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('SCR-04 title search retries without showing a false empty state', async () => {
    const first = deferred();
    api.books.search.mockReturnValueOnce(first.promise).mockResolvedValueOnce(page([]));
    show(CopiesInventory, '/librarian/copies');
    expectLoading();
    await act(async () => first.reject(offline));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('No titles match the search.')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(await screen.findByText('No titles match the search.')).toBeInTheDocument();
    expect(screen.getByText('Choose a title to view its copies.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Register copy' })).toBeDisabled();
    expect(api.books.search).toHaveBeenCalledTimes(2);
    expect(api.copies.list).not.toHaveBeenCalled();
  });

  it('SCR-04 selected inventory retries after outage and only enables registration once data arrives', async () => {
    const first = deferred();
    const retry = deferred();
    api.copies.list.mockReturnValueOnce(first.promise).mockReturnValueOnce(retry.promise);
    show(CopiesInventory, '/librarian/copies?titleId=book-nc5');
    await screen.findByRole('combobox', { name: 'Book title' });
    expectLoading();
    expect(screen.getByRole('button', { name: '+ Register copy' })).toBeDisabled();
    await act(async () => first.reject(offline));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('No copies registered for this title.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Register copy' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expectLoading();
    expect(screen.getByRole('button', { name: '+ Register copy' })).toBeDisabled();
    await act(async () => retry.resolve(page([])));
    expect(await screen.findByText('No copies registered for this title.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Register copy' })).toBeEnabled();
    expect(api.copies.list).toHaveBeenCalledTimes(2);
    expect(api.books.get).toHaveBeenCalledTimes(2);
  });
});

describe('NC5 TC-40 circulation recovery without automatic mutation retry', () => {
  it('SCR-07 reader lookup fails closed, then an explicit read retry restores checkout eligibility', async () => {
    const first = deferred();
    circulationDesk.overdue.mockReturnValueOnce(first.promise).mockResolvedValueOnce({ items: [] });
    show(CirculationBorrow);
    expect(screen.getByText('Enter a reader UUID to check overdue loans.')).toBeInTheDocument();
    enter('Reader ID (UUID)', readerId);
    fireEvent.click(screen.getByRole('button', { name: 'Check reader' }));
    expect(screen.getByLabelText('Đang tải thẻ bạn đọc')).toBeInTheDocument();
    await act(async () => first.reject(offline));
    expect(await screen.findByRole('alert')).toHaveTextContent('NETWORK_ERROR');
    expect(screen.queryByRole('region', { name: 'Reader card' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm checkout' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Check reader' }));
    await screen.findByRole('region', { name: 'Reader card' });
    enter('Copy barcode', 'NC5-COPY');
    expect(screen.getByRole('button', { name: 'Confirm checkout' })).toBeEnabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(circulationDesk.overdue).toHaveBeenCalledTimes(2);
    expect(circulationDesk.checkout).not.toHaveBeenCalled();
  });

  it('SCR-08 unknown return outcome retains barcode, reports connection loss and never auto-replays', async () => {
    const first = deferred();
    circulationDesk.checkin.mockReturnValueOnce(first.promise);
    show(CirculationReturn);
    expect(screen.getByRole('button', { name: 'Confirm return' })).toBeDisabled();
    enter('Copy barcode', 'NC5-COPY');
    fireEvent.click(screen.getByRole('button', { name: 'Confirm return' }));
    expect(screen.getByLabelText('Đang xử lý trả sách')).toBeInTheDocument();
    await act(async () => first.reject(offline));
    expect(await screen.findByRole('alert')).toHaveTextContent('NETWORK_ERROR');
    expect(screen.getByRole('alert')).toHaveTextContent('Kiểm tra trạng thái giao dịch');
    expect(screen.queryByText('Return successful')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Copy barcode')).toHaveValue('NC5-COPY');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm return' })).toBeEnabled());
    expect(circulationDesk.checkin).toHaveBeenCalledTimes(1);
  });
});
