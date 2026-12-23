import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import Catalog from './Catalog.jsx';

const search = vi.hoisted(() => vi.fn());

vi.mock('../../api/endpoints', () => ({
  default: { books: { search } },
}));

const result = (title = 'Clean Code') => ({
  items: [{ id: 'book-1', title, author: 'Robert C. Martin', category: 'Software Engineering', isbn: '9780132350884', availableCopies: 1 }],
  pagination: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
});

describe('Catalog', () => {
  beforeEach(() => {
    vi.useRealTimers();
    search.mockReset();
    search.mockResolvedValue(result());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('restores URL filters and page and sends contract query parameters', async () => {
    search.mockResolvedValueOnce({
      ...result(),
      pagination: { page: 2, pageSize: 10, total: 30, totalPages: 3 },
    });
    render(
      <MemoryRouter initialEntries={['/reader/catalog?q=clean&category=Software%20Engineering&available=true&sort=year&page=2']}>
        <Catalog />
      </MemoryRouter>,
    );

    await waitFor(() => expect(search).toHaveBeenCalledWith({
      q: 'clean',
      category: 'Software Engineering',
      available: 'true',
      sort: 'year',
      page: 2,
      pageSize: 10,
    }, expect.objectContaining({ signal: expect.any(AbortSignal) })));
    expect(screen.getByLabelText(/^Search \(Title/)).toHaveValue('clean');
    expect(screen.getByLabelText('Category')).toHaveValue('Software Engineering');
    expect(screen.getByLabelText(/Available now/)).toBeChecked();
    expect(screen.getByLabelText(/Sort by/)).toHaveValue('year');
  });

  it('debounces keyword requests by 300ms and uses only the final value', async () => {
    vi.useFakeTimers();
    render(<MemoryRouter><Catalog /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    search.mockClear();

    fireEvent.change(screen.getByLabelText(/^Search \(Title/), { target: { value: 'c' } });
    fireEvent.change(screen.getByLabelText(/^Search \(Title/), { target: { value: 'cl' } });
    await act(async () => { vi.advanceTimersByTime(299); });
    expect(search.mock.calls.some(([params]) => params.q)).toBe(false);
    await act(async () => {
      vi.advanceTimersByTime(1);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(search.mock.calls.some(([params]) => params.q === 'cl')).toBe(true);
    expect(search.mock.calls.find(([params]) => params.q === 'cl')[0]).toMatchObject({ q: 'cl', page: 1, pageSize: 10 });
  });

  it('aborts the previous request when the debounced query changes', async () => {
    vi.useFakeTimers();
    const pending = new Promise(() => {});
    search.mockReturnValueOnce(pending).mockResolvedValueOnce(result('Clean Code 2'));
    render(<MemoryRouter><Catalog /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    const firstSignal = search.mock.calls[0][1].signal;

    fireEvent.change(screen.getByLabelText(/^Search \(Title/), { target: { value: 'new' } });
    await act(async () => {
      vi.advanceTimersByTime(300);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(search.mock.calls.some(([params]) => params.q === 'new')).toBe(true);
    expect(firstSignal.aborted).toBe(true);
    expect(search.mock.calls[1][1].signal).toBeInstanceOf(AbortSignal);
  });

  it('sends category, availability, sort and page changes through the URL contract', async () => {
    search.mockResolvedValue({
      ...result(),
      pagination: { page: 1, pageSize: 10, total: 20, totalPages: 2 },
    });
    render(<MemoryRouter><Catalog /></MemoryRouter>);
    await waitFor(() => expect(search).toHaveBeenCalled());
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Software Engineering' } });
    fireEvent.click(screen.getByLabelText('Available now'));
    fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'year' } });
    await waitFor(() => expect(search).toHaveBeenLastCalledWith(expect.objectContaining({
      category: 'Software Engineering', available: 'true', sort: 'year', page: 1, pageSize: 10,
    }), expect.anything()));
  });

  it('renders EmptyState for zero results and retries an API error with the current query', async () => {
    search.mockRejectedValueOnce(new Error('backend unavailable')).mockResolvedValueOnce({ items: [], pagination: { page: 1, pageSize: 10, total: 0, totalPages: 0 } });
    render(<MemoryRouter initialEntries={['/reader/catalog?q=missing']}><Catalog /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toHaveTextContent('backend unavailable');
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(await screen.findByText('No matching titles found')).toBeInTheDocument();
    expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'missing', page: 1, pageSize: 10 }), expect.anything());
  });

  it('labels a title with no available copies as out of stock, not inactive', async () => {
    search.mockResolvedValueOnce({
      items: [{
        id: 'book-1',
        title: 'Database Systems',
        availableCopies: 0,
        totalCopies: 3,
      }],
      pagination: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
    });
    render(<MemoryRouter><Catalog /></MemoryRouter>);

    expect(await screen.findByText('Out of stock (0 of 3)')).toBeInTheDocument();
    expect(screen.queryByText('Inactive')).not.toBeInTheDocument();
  });

  it('shows the delayed SkeletonCard grid while the API request is pending', async () => {
    vi.useFakeTimers();
    search.mockReturnValue(new Promise(() => {}));
    const view = render(<MemoryRouter><Catalog /></MemoryRouter>);
    expect(screen.getByLabelText('Loading catalog results')).toHaveAttribute('aria-busy', 'true');
    await act(async () => {
      vi.advanceTimersByTime(500);
      await Promise.resolve();
    });
    expect(screen.getAllByRole('status')).toHaveLength(6);
    view.unmount();
  });
});
