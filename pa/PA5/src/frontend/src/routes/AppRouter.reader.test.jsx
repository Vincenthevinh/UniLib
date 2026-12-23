import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AppRouter from './AppRouter.jsx';
import AuthContext from '../context/AuthContext.jsx';

vi.mock('../pages/reader/Catalog.jsx', async () => {
  const { default: ReactModule } = await import('react');
  return { default: () => ReactModule.createElement('h1', null, 'Reader catalog route') };
});

vi.mock('../pages/reader/BookDetail.jsx', async () => {
  const { default: ReactModule } = await import('react');
  return { default: () => ReactModule.createElement('h1', null, 'Reader book detail route') };
});

vi.mock('../pages/reader/ReaderDashboard.jsx', async () => {
  const { default: ReactModule } = await import('react');
  return { default: () => ReactModule.createElement('h1', null, 'Reader dashboard route') };
});

const authenticatedReader = {
  user: { id: 'reader-1', role: 'Reader' },
  isAuthenticated: true,
  initializing: false,
  logout: vi.fn(),
};

function renderAt(path, auth = authenticatedReader) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <AppRouter />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

afterEach(cleanup);

describe('Reader routes', () => {
  it.each([
    ['/reader', 'Reader catalog route'],
    ['/reader/unknown/deep-link', 'Reader catalog route'],
    ['/reader/catalog', 'Reader catalog route'],
    ['/reader/books/title-1', 'Reader book detail route'],
    ['/reader/dashboard', 'Reader dashboard route'],
  ])('renders the expected Reader destination for %s', async (path, heading) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { name: heading })).toBeInTheDocument();
  });

  it('preserves the authentication guard for direct Reader URLs', async () => {
    renderAt('/reader/catalog', {
      user: null,
      isAuthenticated: false,
      initializing: false,
      logout: vi.fn(),
    });

    expect(await screen.findByRole('heading', { name: /UniLib Sign In/ })).toBeInTheDocument();
  });
});
