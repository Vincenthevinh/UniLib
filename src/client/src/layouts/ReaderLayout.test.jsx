import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ReaderLayout from './ReaderLayout';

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
});
