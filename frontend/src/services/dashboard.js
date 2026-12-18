import { client, isMockMode, ApiError } from '../api/transport.js';
export const dashboard = Object.freeze({
  reader: (options) => client.get(isMockMode() ? 'dashboard/reader' : 'me/dashboard', undefined, options),
  overdue: (options) => client.get(isMockMode() && !options?.liveOnly ? 'dashboard/overdue' : 'librarian/overdue', undefined, options),
  // The W1 mock has no librarian aggregate route; this service is for live integration.
  async librarian(options) {
    if (isMockMode()) throw new ApiError('MOCK_ROUTE_NOT_FOUND', 404);
    return client.get('dashboard/librarian', undefined, options);
  },
});
export default dashboard;
