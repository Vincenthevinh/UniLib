import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import Login from './Login.jsx';

const login = vi.fn();

vi.mock('../context/AuthContext.jsx', () => ({
  useAuth: () => ({ login }),
}));

describe('Login', () => {
  beforeEach(() => login.mockReset());

  function LocationProbe() {
    const location = useLocation();
    return <output data-testid="location">{location.pathname}</output>;
  }

  function renderLogin() {
    return render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  it.each([
    ['Reader', '/reader/catalog'],
    ['Librarian', '/librarian/borrow'],
    ['Administrator', '/admin/users'],
  ])('routes %s to its required landing page', async (role, expectedPath) => {
    login.mockResolvedValueOnce({ user: { role } });
    renderLogin();
    fireEvent.change(screen.getByLabelText(/Username or Email/), { target: { value: 'demo' } });
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(expectedPath));
  });

  it('renders invalid credential feedback through the shared Alert contract', async () => {
    login.mockRejectedValueOnce({ status: 401 });

    renderLogin();

    fireEvent.change(screen.getByLabelText(/Username or Email/), { target: { value: 'reader6' } });
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'incorrect' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    const alert = await screen.findByRole('alert');
    await waitFor(() => expect(alert).toHaveTextContent('Invalid username/email or password.'));
  });

  it('shows the deactivated-account message without treating it as a generic permission error', async () => {
    login.mockRejectedValueOnce({
      status: 403,
      code: 'FORBIDDEN',
      serverMessage: 'Your account has been deactivated. Please contact the library administration.',
    });
    renderLogin();
    fireEvent.change(screen.getByLabelText(/Username or Email/), { target: { value: 'inactive' } });
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/deactivated/i);
    expect(screen.queryByTestId('location')).not.toBeInTheDocument();
  });

  it('toggles password visibility without changing the input value', () => {
    renderLogin();
    const password = screen.getByLabelText(/Password/);
    fireEvent.change(password, { target: { value: 'secret' } });
    expect(password).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText(/Password/)).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText(/Password/)).toHaveValue('secret');
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(screen.getByLabelText(/Password/)).toHaveAttribute('type', 'password');
  });

  it('keeps sign in disabled until both required fields are provided', () => {
    renderLogin();
    const submit = screen.getByRole('button', { name: 'Sign In' });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAccessibleDescription(/enter your username or email and password/i);

    fireEvent.change(screen.getByLabelText(/Username or Email/), { target: { value: 'reader1' } });
    expect(submit).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'secret' } });
    expect(submit).toBeEnabled();
  });

  it('disables the submit button and prevents duplicate submissions while loading', async () => {
    login.mockReturnValueOnce(new Promise(() => {}));
    renderLogin();
    fireEvent.change(screen.getByLabelText(/Username or Email/), { target: { value: 'reader1' } });
    fireEvent.change(screen.getByLabelText(/Password/), { target: { value: 'secret' } });
    const submit = screen.getByRole('button', { name: 'Sign In' });
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(login).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Signing in...' })).toBeDisabled();
  });
});
