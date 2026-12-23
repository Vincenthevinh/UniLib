import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ReaderLayout from './ReaderLayout';

const logoutMock = vi.fn();

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({ logout: logoutMock }),
}));

describe('ReaderLayout', () => {
  it('renders the reader header navigation and footer around the active route', () => {
    render(
      <MemoryRouter initialEntries={['/reader/catalog']}>
        <Routes>
          <Route path="/reader" element={<ReaderLayout />}>
            <Route path="catalog" element={<h1>Catalog screen</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /UniLib home/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Reader navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Catalog/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'My Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Catalog screen' })).toBeInTheDocument();
    expect(screen.getByText('UniLib · University Library')).toBeInTheDocument();
  });

  it('logs out and replaces the route with login when sign out is clicked', async () => {
    logoutMock.mockResolvedValueOnce(undefined);

    render(
      <MemoryRouter initialEntries={['/reader/catalog']}>
        <Routes>
          <Route path="/reader" element={<ReaderLayout />}>
            <Route path="catalog" element={<h1>Catalog screen</h1>} />
          </Route>
          <Route path="/login" element={<h1>Login screen</h1>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => expect(logoutMock).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('heading', { name: 'Login screen' })).toBeInTheDocument();
  });

  it('uses the shared outline button styling and does not expose a non-functional account menu', () => {
    render(
      <MemoryRouter initialEntries={['/reader/catalog']}>
        <Routes>
          <Route path="/reader" element={<ReaderLayout />}>
            <Route path="catalog" element={<h1>Catalog screen</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: 'Sign out' })).toHaveClass('ui-btn', 'ui-btn--secondary', 'reader-signout');
    expect(document.querySelector('.reader-account-chevron')).not.toBeInTheDocument();
  });
});
