import reservations from './reservations.js';
import dashboard from './dashboard.js';
import users from './users.js';

const live = { liveOnly: true };
// Delegate to the same service instances exported by api/endpoints.js.
export const staffManagement = {
  queue: () => reservations.queue(undefined, live),
  overdue: () => dashboard.overdue(live),
  users: (page, filters = {}) => users.list({ ...filters, page, pageSize: 10 }, live),
  create: (data) => users.create(data, live),
  role: (id, role) => users.update(id, { role }, live),
  status: (id, isActive) => users.setStatus(id, isActive, live),
};
