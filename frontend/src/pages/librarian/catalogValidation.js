// W2 contract §3.2; current main src/server/services/books.js + lib/errors.js.
export const TITLE_LIMITS = Object.freeze({ isbn: 32, title: 300, author: 300, category: 100, publisher: 160 });
export const COPY_LIMITS = Object.freeze({ barcode: 80, shelfLocation: 100 });
export const DIRECT_STATUSES = Object.freeze(['Available', 'Damaged', 'Lost']);
export const isCirculating = (status) => ['Borrowed', 'Reserved'].includes(status);
export const EMPTY_TITLE = Object.freeze({ isbn: '', title: '', author: '', category: '', publicationYear: '', publisher: '' });
export const EMPTY_COPY = Object.freeze({ barcode: '', shelfLocation: '', conditionNotes: '' });

function requiredText(value, name, max, errors) {
  const result = typeof value === 'string' ? value.trim() : '';
  if (!result || result.length > max) errors[name] = `Required; maximum ${max} characters.`;
  return result;
}

export function validateTitle(form) {
  const errors = {}, payload = {};
  for (const field of ['isbn', 'title', 'author', 'category']) {
    payload[field] = requiredText(form[field], field, TITLE_LIMITS[field], errors);
  }
  const year = (typeof form.publicationYear === 'string' && /^\d+$/.test(form.publicationYear)) || typeof form.publicationYear === 'number'
    ? Number(form.publicationYear) : NaN;
  if (!Number.isInteger(year) || year < 1 || year > 2100) errors.publicationYear = 'Enter an integer from 1 to 2100.';
  payload.publicationYear = year;
  const publisher = typeof form.publisher === 'string' ? form.publisher.trim() : '';
  if (form.publisher != null && typeof form.publisher !== 'string') errors.publisher = 'Publisher must be text.';
  if (publisher.length > TITLE_LIMITS.publisher) errors.publisher = 'Maximum 160 characters.';
  payload.publisher = publisher || null;
  return { errors, payload, valid: Object.keys(errors).length === 0 };
}

export function validateCopy(form, original = null) {
  const errors = {}, payload = {};
  if (!original) payload.barcode = requiredText(form.barcode, 'barcode', COPY_LIMITS.barcode, errors);
  payload.shelfLocation = requiredText(form.shelfLocation, 'shelfLocation', COPY_LIMITS.shelfLocation, errors);
  payload.conditionNotes = form.conditionNotes ?? null;
  if (payload.conditionNotes !== null && typeof payload.conditionNotes !== 'string') errors.conditionNotes = 'Condition notes must be text.';
  if (payload.conditionNotes === '') payload.conditionNotes = null;
  if (original && form.status !== original.status) {
    if (isCirculating(original.status)) errors.status = 'Borrowed/Reserved status is controlled by circulation.';
    else if (!DIRECT_STATUSES.includes(form.status)) errors.status = 'Choose Available, Damaged or Lost.';
    else payload.status = form.status;
  }
  return { errors, payload, valid: Object.keys(errors).length === 0 };
}

// The server decides uniqueness and referential constraints. No client-side inference of active holds.
export function catalogError(error, resource = 'title') {
  const code = error?.code || error?.error?.code;
  if (['ISBN_DUPLICATE', 'DUPLICATE_ISBN'].includes(code) || (code === 'DUPLICATE_RESOURCE' && resource === 'title'))
    return { field: 'isbn', message: 'This ISBN already exists. Use a unique ISBN.' };
  if (['BARCODE_DUPLICATE', 'DUPLICATE_BARCODE'].includes(code) || (code === 'DUPLICATE_RESOURCE' && resource === 'copy'))
    return { field: 'barcode', message: 'This barcode already exists. Use a unique barcode.' };
  if (code === 'TITLE_IN_USE') return { message: 'BR-09: Cannot delete a title with physical copies or active reservations. Resolve those records first.' };
  if (code === 'COPY_IN_USE') return { message: 'BR-09: A Borrowed or Reserved copy cannot be decommissioned or have its circulation status changed.' };
  if (code === 'COPY_HAS_HISTORY' || code === 'REFERENTIAL_CONFLICT') return { message: 'BR-09: The record has circulation history or references and cannot be removed.' };
  if (code === 'COPY_STATUS_INVALID' || code === 'INVALID_COPY_STATUS') return { field: 'status', message: 'Only Available, Damaged or Lost may be set directly.' };
  return null;
}
