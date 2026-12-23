import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AppRouter from './AppRouter.jsx';
import AuthContext from '../context/AuthContext.jsx';
import { api } from '../api/endpoints.js';
import { staffManagement } from '../services/staffManagement.js';
vi.mock('../api/client.js', async importOriginal => ({ ...await importOriginal(), isMockMode: () => false }));
vi.mock('../api/endpoints.js', () => ({ api: { books: { search: vi.fn(), get: vi.fn() }, copies: { list: vi.fn() } }, default: {} }));
vi.mock('../services/staffManagement.js', () => ({ staffManagement: { users: vi.fn(), overdue: vi.fn(), queue: vi.fn() } }));
const routes = [
  ['/admin/users', 'Administrator', 'User Management'],
  ['/librarian/catalog', 'Librarian', 'Book Catalog Management'],
  ['/librarian/copies', 'Librarian', 'Book Copy Inventory'],
  ['/librarian/borrow', 'Librarian', 'Circulation — Borrow'],
  ['/librarian/return', 'Librarian', 'Circulation — Return'],
  ['/librarian/holds', 'Librarian', 'Hold Shelf & Reservation Queue'],
  ['/librarian/overdue', 'Librarian', 'Overdue Monitoring'],
];
beforeEach(() => {
  api.books.search.mockResolvedValue({ items: [], pagination: { totalPages: 1 } });
  staffManagement.users.mockResolvedValue({ items: [], total: 0 });
  staffManagement.overdue.mockResolvedValue({ items: [] });
  staffManagement.queue.mockResolvedValue({ items: [] });
});
afterEach(cleanup);
function open(path, role) {
  render(<AuthContext.Provider value={{ user: { role, fullName: 'Demo Staff' }, isAuthenticated: true, initializing: false, logout: vi.fn() }}><MemoryRouter initialEntries={[path]}><AppRouter /></MemoryRouter></AuthContext.Provider>);
}
describe('NC1 canonical Staff/Admin routes', () => {
  it.each(routes)('renders %s directly after wrapper removal', async (path, role, heading) => {
    open(path, role);
    expect(await screen.findByRole('heading', { name: heading, exact: true })).toBeInTheDocument();
  });
  it('preserves admin role boundary', async () => {
    open('/admin/users', 'Librarian');
    expect(await screen.findByRole('heading', { name: /Access Forbidden/ })).toBeInTheDocument();
  });
});
