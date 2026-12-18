import { client } from '../api/transport.js';
const live = { liveOnly: true };
const idPath = (id) => `users/${encodeURIComponent(id)}`;
export const staffManagement = {
  queue: () => client.get('reservations/queue', undefined, live),
  overdue: () => client.get('dashboard/overdue', undefined, live),
  users: (page, filters = {}) => client.get('users', { ...filters, page, pageSize: 10 }, live),
  create: (data) => client.post('users', data, live),
  role: (id, role) => client.patch(`${idPath(id)}/role`, { role }, live),
  status: (id, isActive) => client.patch(`${idPath(id)}/status`, { isActive }, live),
};
