import { client } from '../api/transport.js';
const enc = (id) => encodeURIComponent(String(id));
export const books = Object.freeze({
  search: (filters = {}, options) => client.get('books', filters, options),
  get: (id, options) => client.get(`books/${enc(id)}`, undefined, options),
  create: (data, options) => client.post('books', data, options),
  update: (id, patch, options) => client.patch(`books/${enc(id)}`, patch, options),
  remove: (id, options) => client.delete(`books/${enc(id)}`, options),
});
export default books;
