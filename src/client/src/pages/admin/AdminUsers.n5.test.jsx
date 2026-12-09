import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AdminUsers from './AdminUsers.jsx';
import { staffManagement } from '../../services/staffManagement.js';
vi.mock('../../services/staffManagement.js', () => ({ staffManagement: { users: vi.fn(), create: vi.fn(), role: vi.fn(), status: vi.fn() } }));
const user = { id: 'reader-1', username: 'reader_test', fullName: 'Test Reader', email: 'test@example.com', role: 'Reader', isActive: true };
const response = (active) => ({ items: [{ ...user, isActive: active }], pagination: { totalPages: 1 } });
beforeEach(() => { vi.resetAllMocks(); staffManagement.users.mockResolvedValue(response(true)); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('N5 admin account status', () => {
  it('does not deactivate when confirmation is cancelled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));
    expect(staffManagement.status).not.toHaveBeenCalled();
  });
  it('deactivates once, reloads and displays inactive state', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    staffManagement.users.mockResolvedValueOnce(response(true)).mockResolvedValue(response(false));
    staffManagement.status.mockResolvedValue({});
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));
    expect(await screen.findByRole('button', { name: 'Activate' })).toBeInTheDocument();
    expect(staffManagement.status).toHaveBeenCalledTimes(1);
    expect(staffManagement.status).toHaveBeenCalledWith(user.id, false);
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });
  it('reactivates a disabled account', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    staffManagement.users.mockResolvedValueOnce(response(false)).mockResolvedValue(response(true));
    staffManagement.status.mockResolvedValue({});
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Activate' }));
    expect(await screen.findByRole('button', { name: 'Deactivate' })).toBeInTheDocument();
    expect(staffManagement.status).toHaveBeenCalledWith(user.id, true);
  });
  it('disables repeated account actions while the status request is pending', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    let resolve;
    staffManagement.users.mockResolvedValueOnce(response(true)).mockResolvedValue(response(false));
    staffManagement.status.mockReturnValue(new Promise((done) => { resolve = done; }));
    render(<AdminUsers />);
    const button = await screen.findByRole('button', { name: 'Deactivate' });
    fireEvent.click(button);
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(staffManagement.status).toHaveBeenCalledTimes(1);
    resolve({});
    expect(await screen.findByRole('button', { name: 'Activate' })).toBeInTheDocument();
  });
  it('keeps the previous account status when server rejects mutation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    staffManagement.status.mockRejectedValue({ code: 'NETWORK_ERROR' });
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));
    expect(await screen.findByText('Operation failed')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Deactivate' })).toBeEnabled());
    expect(staffManagement.users).toHaveBeenCalledTimes(1);
  });
});
