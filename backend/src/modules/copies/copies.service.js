import * as catalog from '../../../services/books.js';

const legacy = (copy) => ({ ...copy, bookId: copy.titleId, status: copy.status.toUpperCase() });
export const copiesService = {
  async listCopies(query = {}) {
    const items = (await catalog.listInventory(query.bookId)).map(legacy);
    return { items, total: items.length };
  },
  async createCopy(data) {
    const titleId = data.bookId ?? data.titleId;
    return legacy({ ...await catalog.createCopy(titleId, data), titleId });
  },
  async getCopyById(id) { return legacy(await catalog.getCopy(id)); },
  async updateCopy(id, data) {
    const status = typeof data.status === 'string' ?
      data.status[0]?.toUpperCase() + data.status.slice(1).toLowerCase() : data.status;
    const copy = await catalog.updateCopy(id, { ...data, status });
    return legacy({ ...copy, titleId: (await catalog.getCopy(id)).titleId });
  },
  async deleteCopy(id) {
    await catalog.deleteCopy(id);
    return { success: true, message: 'Book copy decommissioned' };
  },
};
export default copiesService;
