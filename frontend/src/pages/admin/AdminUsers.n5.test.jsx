import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AdminUsers from './AdminUsers.jsx';
import { staffManagement } from '../../services/staffManagement.js';
vi.mock('../../services/staffManagement.js', () => ({ staffManagement: { users: vi.fn(), create: vi.fn(), role: vi.fn(), status: vi.fn() } }));
const user = { id: 'reader-1', username: 'reader_test', fullName: 'Test Reader', email: 'test@example.com', role: 'Reader', isActive: true };
const response = (active) => ({ items: [{ ...user, isActive: active }], pagination: { totalPages: 1 } });
beforeEach(() => { vi.resetAllMocks(); staffManagement.users.mockResolvedValue(response(true)); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
describe('TC-08 admin account confirmation', () => {
  it('does not deactivate when confirmation is cancelled', async () => {
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Confirm deactivation' })).getByRole('button', { name: 'Cancel' }));
    expect(staffManagement.status).not.toHaveBeenCalled();
  });
  it('deactivates once, reloads and displays inactive state', async () => {
    staffManagement.users.mockResolvedValueOnce(response(true)).mockResolvedValue(response(false));
    staffManagement.status.mockResolvedValue({});
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('button', { name: 'Activate' })).toBeInTheDocument();
    expect(staffManagement.status).toHaveBeenCalledTimes(1);
    expect(staffManagement.status).toHaveBeenCalledWith(user.id, false);
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });
  it('reactivates a disabled account', async () => {
    staffManagement.users.mockResolvedValueOnce(response(false)).mockResolvedValue(response(true));
    staffManagement.status.mockResolvedValue({});
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Activate' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('button', { name: 'Deactivate' })).toBeInTheDocument();
    expect(staffManagement.status).toHaveBeenCalledWith(user.id, true);
  });
  it('disables repeated account actions while the status request is pending', async () => {
    let resolve;
    staffManagement.users.mockResolvedValueOnce(response(true)).mockResolvedValue(response(false));
    staffManagement.status.mockReturnValue(new Promise((done) => { resolve = done; }));
    render(<AdminUsers />);
    const button = await screen.findByRole('button', { name: 'Deactivate' });
    fireEvent.click(button);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirm' }));
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(staffManagement.status).toHaveBeenCalledTimes(1);
    resolve({});
    expect(await screen.findByRole('button', { name: 'Activate' })).toBeInTheDocument();
  });
  it('keeps the previous account status when server rejects mutation', async () => {
    staffManagement.status.mockRejectedValue({ code: 'NETWORK_ERROR' });
    render(<AdminUsers />); fireEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByText('Operation failed')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Deactivate' })).toBeEnabled());
    expect(staffManagement.users).toHaveBeenCalledTimes(1);
  });
  it('changes role only after modal confirmation and reloads the server role', async () => {
    staffManagement.users.mockResolvedValueOnce(response(true)).mockResolvedValue({items: [{...user, role: 'Librarian'}], pagination: {totalPages: 1}});
    staffManagement.role.mockResolvedValue({});
    render(<AdminUsers />);
    const select = await screen.findByLabelText('Role for reader_test');
    fireEvent.change(select, {target: {value: 'Librarian'}});
    expect(staffManagement.role).not.toHaveBeenCalled();
    expect(select).toHaveValue('Reader');
    fireEvent.click(within(screen.getByRole('dialog', {name: 'Confirm role change'})).getByRole('button', {name: 'Cancel'}));
    expect(staffManagement.role).not.toHaveBeenCalled();
    fireEvent.change(select, {target: {value: 'Librarian'}});
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', {name: 'Confirm'}));
    await waitFor(() => expect(screen.getByLabelText('Role for reader_test')).toHaveValue('Librarian'));
    expect(staffManagement.role).toHaveBeenCalledTimes(1);
    expect(staffManagement.role).toHaveBeenCalledWith(user.id, 'Librarian');
  });
});
