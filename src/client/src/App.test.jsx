import React from 'react';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import App from './App.jsx';

const health = { status: 200, ok: true, json: async () => ({ status: 'ok', db: 'up' }) };

describe('UniLib N1 application shell', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    sessionStorage.removeItem('unilib_access_token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(health));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('renders login and retrieves the backend health through the shared client', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { name: /UniLib Sign In/i })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('backend-status')).toHaveTextContent('ok'));
    expect(screen.getByTestId('db-status')).toHaveTextContent('up');
    expect(globalThis.fetch.mock.calls.some(([url]) => new URL(url).pathname.endsWith('/health'))).toBe(true);
  });
  it('routes unauthenticated staff to the login screen', async () => {
    window.history.replaceState({}, '', '/librarian/catalog');
    render(<App />);
    expect(await screen.findByRole('heading', { name: /UniLib Sign In/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });
  it('renders the dedicated Forbidden page', async () => {
    window.history.replaceState({}, '', '/forbidden');
    render(<App />);
    expect(await screen.findByRole('heading', { name: /Access Forbidden/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/forbidden');
  });
});
