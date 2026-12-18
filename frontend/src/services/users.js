import { client, isMockMode } from '../api/transport.js';
const enc = (id) => encodeURIComponent(String(id));
export const users = Object.freeze({
  list: (filters = {}, options) => client.get('users', filters, options),
  get: (id, options) => client.get(`users/${enc(id)}`, undefined, options),
  create: (data, options) => client.post('users', data, options),
  update: (id, patch, options) => client.patch(`users/${enc(id)}`, patch, options),
  setStatus: (id, isActive, options) => client.patch(
    isMockMode() && !options?.liveOnly ? `users/${enc(id)}` : `users/${enc(id)}/status`,
    { isActive }, options,
  ),
});
export default users;
