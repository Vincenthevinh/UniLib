import { client } from '../api/transport.js';
const enc = (id) => encodeURIComponent(String(id));
export const copies = Object.freeze({
  list: (titleId, options) => client.get(`books/${enc(titleId)}/copies`, undefined, options),
  create: (titleId, data, options) => client.post(`books/${enc(titleId)}/copies`, data, options),
  update: (id, patch, options) => client.patch(`copies/${enc(id)}`, patch, options),
  remove: (id, options) => client.delete(`copies/${enc(id)}`, options),
});
export default copies;
