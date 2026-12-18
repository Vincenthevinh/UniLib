import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LibrarianCatalog from './LibrarianCatalog.jsx';
import CopiesInventory from './CopiesInventory.jsx';
import OverdueMonitoring from './OverdueMonitoring.jsx';
import AdminUsers from '../admin/AdminUsers.jsx';
import { api } from '../../api/endpoints.js';
import { staffManagement } from '../../services/staffManagement.js';

vi.mock('../../api/client.js', () => ({ isMockMode: () => false }));
vi.mock('../../api/endpoints.js', () => ({ api: { books: { search: vi.fn(), get: vi.fn() }, copies: { list: vi.fn() } } }));
vi.mock('../../services/staffManagement.js', () => ({ staffManagement: { users: vi.fn(), overdue: vi.fn() } }));
const book = { id: 'b1', title: 'Demo catalog title', isbn: 'ISBN-1', author: 'Demo author', publisher: 'Demo press' };
beforeEach(() => {
  vi.resetAllMocks();
  api.books.search.mockResolvedValue({ items: [book], pagination: { totalPages: 1 } });
  api.books.get.mockResolvedValue(book);
  api.copies.list.mockResolvedValue({ items: [{ id: 'c1', barcode: 'DEMO-1', status: 'Available' }, { id: 'c2', barcode: 'DEMO-2', status: 'Borrowed' }] });
  staffManagement.users.mockResolvedValue({ items: [], total: 25 });
  staffManagement.overdue.mockResolvedValue({ items: [
    { id: 'l1', readerId: 'r1', readerName: 'Demo One', lateDays: 3 },
    { id: 'l2', readerId: 'r2', readerName: 'Demo Two', lateDays: 9 },
  ] });
});
afterEach(cleanup);
describe('NC1 Figma filter controls', () => {
  it('sends exact category and supported year sort to server and resets filters', async () => {
    render(<MemoryRouter><LibrarianCatalog /></MemoryRouter>);
    await screen.findByText('Demo press');
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'IT' } });
    fireEvent.change(screen.getByLabelText('Sort'), { target: { value: 'year' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(api.books.search).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'IT', page: 1, sort: 'year' })));
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    await waitFor(() => expect(api.books.search).toHaveBeenLastCalledWith({ q: '', page: 1, pageSize: 10, sort: 'title' }));
  });
  it('filters the loaded copies without changing inventory totals', async () => {
    render(<MemoryRouter initialEntries={['/librarian/copies?titleId=b1']}><CopiesInventory /></MemoryRouter>);
    await screen.findByText('DEMO-1');
    fireEvent.change(screen.getByLabelText('Search copies'), { target: { value: 'DEMO-2' } });
    expect(screen.queryByText('DEMO-1')).not.toBeInTheDocument();
    expect(screen.getByText('DEMO-2')).toBeInTheDocument();
    expect(screen.getByText('Total copies').parentElement).toHaveTextContent('2');
  });
  it('sends user filters to server and derives pagination from total', async () => {
    render(<AdminUsers />);
    await screen.findByText('Page 1 / 3');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(staffManagement.users).toHaveBeenLastCalledWith(2, {}));
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'inactive' } });
    await waitFor(() => expect(staffManagement.users).toHaveBeenLastCalledWith(1, { isActive: false }));
  });
  it('filters overdue range without changing server-derived summary', async () => {
    render(<OverdueMonitoring />);
    await screen.findByText('Demo One');
    fireEvent.change(screen.getByLabelText('Overdue range'), { target: { value: 'long' } });
    expect(screen.queryByText('Demo One')).not.toBeInTheDocument();
    expect(screen.getByText('Demo Two')).toBeInTheDocument();
    expect(screen.getByText('Affected readers').parentElement).toHaveTextContent('2');
  });
});
