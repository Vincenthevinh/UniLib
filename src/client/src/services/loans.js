import { client, isMockMode, ApiError } from '../api/transport.js';
import books from './books.js';
import copies from './copies.js';
const enc = (id) => encodeURIComponent(String(id));

// Only the legacy W1 fixture adapter requires an ID lookup. Never enumerate titles in live mode.
async function mockCopyId(barcode, options) {
  let page = 1;
  let totalPages = 1;
  do {
    const result = await books.search({ page, pageSize: 100 }, options);
    totalPages = result.pagination?.totalPages || 1;
    for (const title of result.items || []) {
      const list = await copies.list(title.id, options);
      const match = (list.items || []).find((copy) => copy.barcode === barcode);
      if (match) return match.id;
    }
    page += 1;
  } while (page <= totalPages);
  throw new ApiError('COPY_NOT_FOUND', 404);
}

export const loans = Object.freeze({
  async checkout(readerId, barcode, options) {
    if (isMockMode()) {
      const copyId = await mockCopyId(barcode, options);
      return client.post('circulation/checkout', { readerId, copyId }, options);
    }
    return client.post('loans/checkout', { readerId, barcode }, options);
  },
  async checkin(barcode, condition = 'Good', conditionNotes, options) {
    if (isMockMode()) {
      const copyId = await mockCopyId(barcode, options);
      return client.post('circulation/return', { copyId, condition, ...(conditionNotes === undefined ? {} : { conditionNotes }) }, options);
    }
    return client.post('loans/return', { barcode, condition, ...(conditionNotes === undefined ? {} : { conditionNotes }) }, options);
  },
  renew: (loanId, options) => isMockMode()
    ? client.post('circulation/renew', { loanId }, options)
    : client.post(`loans/${enc(loanId)}/renew`, {}, options),
});
export default loans;
