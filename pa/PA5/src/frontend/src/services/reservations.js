import { client } from '../api/transport.js';
const enc = (id) => encodeURIComponent(String(id));
export const reservations = Object.freeze({
  create: (titleId, options) => client.post('reservations', { titleId }, options),
  mine: (options) => client.get('reservations/me', undefined, options),
  queue: (titleId, options) => client.get('reservations/queue', { titleId }, options),
  cancel: (id, options) => client.delete(`reservations/${enc(id)}`, options),
});
export default reservations;
