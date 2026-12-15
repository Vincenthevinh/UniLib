import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import AppRouter from '../../routes/AppRouter';

describe('development state gallery route', () => {
  it('renders the shared loading, empty, and retryable error states in development', () => {
    if (!import.meta.env.DEV) return;

    render(
      <MemoryRouter initialEntries={['/dev/states']}>
        <AppRouter />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Loading and UI states' })).toBeInTheDocument();
    expect(screen.getByLabelText('Đang tải bảng dữ liệu')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('heading', { name: 'No books found' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Catalog unavailable');
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
  });
});
