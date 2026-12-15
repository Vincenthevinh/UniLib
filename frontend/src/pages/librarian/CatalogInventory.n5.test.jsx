import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LibrarianCatalog from './LibrarianCatalog.jsx';
import CopiesInventory from './CopiesInventory.jsx';
import { api } from '../../api/endpoints.js';
vi.mock('../../api/client.js', () => ({ isMockMode: () => false }));
vi.mock('../../api/endpoints.js', () => ({ api: { books: { search: vi.fn(), get: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() }, copies: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() } } }));
const title = { id: 'title-1', isbn: 'ISBN-1', title: 'Clean Code', author: 'Author', category: 'IT', publicationYear: 2008, totalCopies: 0, availableCopies: 0 };
const page = { items: [title], pagination: { total: 1, totalPages: 1 } };
function fill(dialog, label, value) { fireEvent.change(within(dialog).getByLabelText(label), { target: { value } }); }
const modalDescriptors = Object.fromEntries(['showModal', 'close'].map(key => [key, Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, key)]));
beforeEach(() => {
  vi.resetAllMocks();
  api.books.search.mockResolvedValue(page);
  api.books.get.mockResolvedValue(title);
  api.copies.list.mockResolvedValue({ items: [] });
  // jsdom does not implement the browser modal methods in all versions.
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable: true, value() { this.setAttribute('open', ''); } });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable: true, value() { this.removeAttribute('open'); } });
});
afterEach(() => { cleanup(); for (const [key, descriptor] of Object.entries(modalDescriptors)) { if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, key, descriptor); else delete HTMLDialogElement.prototype[key]; } vi.restoreAllMocks(); });
async function openTitle() {
  render(<MemoryRouter><LibrarianCatalog /></MemoryRouter>);
  await screen.findByText('Clean Code');
  fireEvent.click(screen.getByRole('button', { name: /Create title/ }));
  return screen.getByRole('dialog', { name: 'Create book title' });
}
function validTitle(dialog) {
  fill(dialog, /^ISBN/, 'ISBN-NEW'); fill(dialog, /^Title/, 'New title'); fill(dialog, /^Author/, 'New author'); fill(dialog, /^Category/, 'IT'); fill(dialog, /^Publication year/, '2026');
}
async function openCopy() {
  render(<MemoryRouter initialEntries={['/librarian/copies?titleId=title-1']}><CopiesInventory /></MemoryRouter>);
  const button = screen.getByRole('button', { name: /Register copy/ });
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
  return screen.getByRole('dialog', { name: 'Register book copy' });
}
describe('N5 title and copy form integration', () => {
  it('rejects empty title form without an API write', async () => {
    const dialog = await openTitle();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save title' }));
    expect(within(dialog).getByLabelText(/^ISBN/)).toHaveAttribute('aria-invalid', 'true');
    expect(api.books.create).not.toHaveBeenCalled();
  });
  it('creates a valid title and reloads the list', async () => {
    api.books.create.mockResolvedValue({ id: 'new' });
    const dialog = await openTitle(); validTitle(dialog);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save title' }));
    await screen.findByText('Book title created.');
    expect(api.books.create).toHaveBeenCalledTimes(1);
    expect(api.books.create).toHaveBeenCalledWith(expect.objectContaining({ isbn: 'ISBN-NEW', publicationYear: 2026 }));
    await waitFor(() => expect(api.books.search).toHaveBeenCalledTimes(2));
  });
  it('keeps dialog open and marks ISBN when server rejects a duplicate', async () => {
    api.books.create.mockRejectedValue({ code: 'ISBN_DUPLICATE', status: 409 });
    const dialog = await openTitle(); validTitle(dialog);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save title' }));
    await within(dialog).findByRole('alert');
    expect(within(dialog).getByLabelText(/^ISBN/)).toHaveAttribute('aria-invalid', 'true');
  });
  it('edits an existing title without creating a duplicate record', async () => {
    api.books.update.mockResolvedValue({ ...title, title: 'Updated title' });
    render(<MemoryRouter><LibrarianCatalog /></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit book title' });
    fill(dialog, /^Title/, 'Updated title');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save title' }));
    await screen.findByText('Book title updated.');
    expect(api.books.update).toHaveBeenCalledTimes(1);
    expect(api.books.update).toHaveBeenCalledWith(title.id, expect.objectContaining({ title: 'Updated title', isbn: title.isbn }));
    expect(api.books.create).not.toHaveBeenCalled();
  });
  it('rejects empty copy form without an API write', async () => {
    const dialog = await openCopy();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save copy' }));
    expect(within(dialog).getByLabelText(/^Barcode/)).toHaveAttribute('aria-invalid', 'true');
    expect(api.copies.create).not.toHaveBeenCalled();
  });
  it('registers a copy for the selected title and refreshes inventory', async () => {
    api.copies.create.mockResolvedValue({ id: 'copy-1' });
    const dialog = await openCopy(); fill(dialog, /^Barcode/, 'NEW-01'); fill(dialog, /^Shelf location/, 'A-01');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save copy' }));
    await screen.findByText('Book copy registered.');
    expect(api.copies.create).toHaveBeenCalledWith('title-1', expect.objectContaining({ barcode: 'NEW-01', shelfLocation: 'A-01' }));
    await waitFor(() => expect(api.copies.list).toHaveBeenCalledTimes(2));
  });
  it('edits shelf and allowed copy status without changing the barcode', async () => {
    const copy = { id: 'copy-existing', barcode: 'EXISTING-01', shelfLocation: 'A-01', conditionNotes: '', status: 'Available' };
    api.copies.list.mockResolvedValue({ items: [copy] });
    api.copies.update.mockResolvedValue({ ...copy, shelfLocation: 'B-02', status: 'Damaged' });
    render(<MemoryRouter initialEntries={['/librarian/copies?titleId=title-1']}><CopiesInventory /></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit book copy' });
    expect(within(dialog).getByLabelText(/^Barcode/)).toBeDisabled();
    fill(dialog, /^Shelf location/, 'B-02');
    fill(dialog, /^Status/, 'Damaged');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save copy' }));
    await screen.findByText('Book copy updated.');
    expect(api.copies.update).toHaveBeenCalledTimes(1);
    expect(api.copies.update).toHaveBeenCalledWith(copy.id, expect.objectContaining({ shelfLocation: 'B-02', status: 'Damaged' }));
    expect(api.copies.update.mock.calls[0][1]).not.toHaveProperty('barcode');
    expect(api.copies.create).not.toHaveBeenCalled();
  });
  it('marks barcode when server rejects a duplicate', async () => {
    api.copies.create.mockRejectedValue({ code: 'BARCODE_DUPLICATE', status: 409 });
    const dialog = await openCopy(); fill(dialog, /^Barcode/, 'NEW-01'); fill(dialog, /^Shelf location/, 'A-01');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save copy' }));
    await within(dialog).findByRole('alert');
    expect(within(dialog).getByLabelText(/^Barcode/)).toHaveAttribute('aria-invalid', 'true');
  });
});
