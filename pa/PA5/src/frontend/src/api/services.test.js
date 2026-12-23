import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, post, patch, remove, isMockMode } = vi.hoisted(() => ({
  get: vi.fn(), post: vi.fn(), patch: vi.fn(), remove: vi.fn(), isMockMode: vi.fn(() => false),
}));
vi.mock('./transport.js', () => ({
  client: { get, post, patch, delete: remove }, isMockMode,
  ApiError: class extends Error {}, setToken: vi.fn(), clearToken: vi.fn(),
}));
import api from './endpoints.js';

describe('N1 W2 service contract (live mode)', () => {
  beforeEach(() => { vi.clearAllMocks(); isMockMode.mockReturnValue(false); });
  it('uses the catalog and inventory paths, encoding identifiers', () => {
    api.books.search({ page: 2 }); api.books.get('a/b'); api.books.create({ title: 'Test' });
    api.books.update('a/b', { title: 'New' }); api.books.remove('a/b');
    api.copies.list('a/b'); api.copies.create('a/b', { barcode: 'B1' });
    api.copies.update('c/d', { shelfLocation: 'A' }); api.copies.remove('c/d');
    expect(get).toHaveBeenCalledWith('books', { page: 2 }, undefined);
    expect(get).toHaveBeenCalledWith('books/a%2Fb', undefined, undefined);
    expect(post).toHaveBeenCalledWith('books', { title: 'Test' }, undefined);
    expect(patch).toHaveBeenCalledWith('books/a%2Fb', { title: 'New' }, undefined);
    expect(remove).toHaveBeenCalledWith('books/a%2Fb', undefined);
    expect(get).toHaveBeenCalledWith('books/a%2Fb/copies', undefined, undefined);
    expect(post).toHaveBeenCalledWith('books/a%2Fb/copies', { barcode: 'B1' }, undefined);
    expect(patch).toHaveBeenCalledWith('copies/c%2Fd', { shelfLocation: 'A' }, undefined);
    expect(remove).toHaveBeenCalledWith('copies/c%2Fd', undefined);
  });
  it('uses frozen F05 endpoints and never calls provisional eligibility in live mode', async () => {
    await api.loans.checkout('r1', 'B1'); await api.loans.checkin('B1', 'Good', 'Checked'); api.loans.renew('l/1');
    expect(post).toHaveBeenNthCalledWith(1, 'loans/checkout', { readerId: 'r1', barcode: 'B1' }, undefined);
    expect(post).toHaveBeenNthCalledWith(2, 'loans/return', { barcode: 'B1', condition: 'Good', conditionNotes: 'Checked' }, undefined);
    expect(post).toHaveBeenNthCalledWith(3, 'loans/l%2F1/renew', {}, undefined);
    expect(api.circulation).toBe(api.loans);
    expect(api.circulation.eligibility).toBeUndefined();
    expect(get).not.toHaveBeenCalled();
  });
  it('uses server-owned reservation identity and queue paths', () => {
    api.reservations.create('t1'); api.reservations.mine(); api.reservations.queue('t1'); api.reservations.cancel('r/1');
    expect(post).toHaveBeenCalledWith('reservations', { titleId: 't1' }, undefined);
    expect(get).toHaveBeenCalledWith('reservations/me', undefined, undefined);
    expect(get).toHaveBeenCalledWith('reservations/queue', { titleId: 't1' }, undefined);
    expect(remove).toHaveBeenCalledWith('reservations/r%2F1', undefined);
  });
  it('supports user filters, update and explicit account-status endpoint', () => {
    api.users.list({ page: 2, isActive: false }); api.users.get('u1'); api.users.create({ username: 'u1' });
    api.users.update('u1', { role: 'Reader' }); api.users.setStatus('u1', false);
    expect(get).toHaveBeenCalledWith('users', { page: 2, isActive: false }, undefined);
    expect(get).toHaveBeenCalledWith('users/u1', undefined, undefined);
    expect(post).toHaveBeenCalledWith('users', { username: 'u1' }, undefined);
    expect(patch).toHaveBeenCalledWith('users/u1', { role: 'Reader' }, undefined);
    expect(patch).toHaveBeenCalledWith('users/u1/status', { isActive: false }, undefined);
  });
  it('separates Reader and Librarian dashboard APIs', async () => {
    api.dashboard.reader(); api.dashboard.overdue(); await api.dashboard.librarian();
    expect(get).toHaveBeenCalledWith('me/dashboard', undefined, undefined);
    expect(get).toHaveBeenCalledWith('librarian/overdue', undefined, undefined);
    expect(get).toHaveBeenCalledWith('dashboard/librarian', undefined, undefined);
  });
});
