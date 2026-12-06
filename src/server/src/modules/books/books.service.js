import * as catalog from '../../../services/books.js';

// Legacy versioned API retains its envelope/defaults but shares real persistence.
export const booksService = {
  async searchAndBrowse(query = {}) {
    const { limit, ...filters } = query;
    const result = await catalog.listBooks({ ...filters, pageSize: filters.pageSize ?? limit });
    return { ...result, pagination: { ...result.pagination, limit: result.pagination.pageSize } };
  },
  createBook(data) {
    return catalog.createBook({ ...data, category: data.category ?? 'General',
      publicationYear: data.publicationYear ?? new Date().getFullYear() });
  },
  getBookById: catalog.getBook,
  updateBook: catalog.updateBook,
  deleteBook: catalog.deactivateBook,
};
export default booksService;
