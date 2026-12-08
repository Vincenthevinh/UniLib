import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login.jsx';

const login = vi.fn();

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({ login }),
}));

describe('Login', () => {
  it('renders invalid credential feedback through the shared Alert contract', async () => {
    login.mockRejectedValueOnce({ status: 401 });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/Username or Email/), { target: { value: 'reader6' } });
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'incorrect' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    const alert = await screen.findByRole('alert');
    await waitFor(() => expect(alert).toHaveTextContent('Invalid username/email or password.'));
  });
});
