import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { validateTitle, validateCopy, catalogError, isCirculating } from './catalogValidation.js';
const title = { isbn: 'ISBN-test-01', title: 'A book', author: 'An author', category: 'CS', publicationYear: '2024', publisher: '' };
const copy = { barcode: 'TEST-01', shelfLocation: 'A-1', conditionNotes: '' };

describe('N2 title validation matches current backend', () => {
  it('trims input, keeps ISBN string, converts year and nullable publisher', () => {
    const result = validateTitle({ ...title, isbn: ' 000123 ', title: ' A book ' });
    assert.equal(result.valid, true); assert.equal(result.payload.isbn, '000123');
    assert.equal(result.payload.title, 'A book'); assert.equal(result.payload.publicationYear, 2024); assert.equal(result.payload.publisher, null);
  });
  for (const field of ['isbn', 'title', 'author', 'category']) it(`rejects whitespace-only ${field}`, () => assert.ok(validateTitle({ ...title, [field]: '   ' }).errors[field]));
  for (const [field, max] of Object.entries({isbn:32,title:300,author:300,category:100,publisher:160})) {
    it(`accepts ${field} at ${max}`, () => assert.equal(validateTitle({ ...title, [field]: 'x'.repeat(max) }).valid, true));
    it(`rejects ${field} at ${max+1}`, () => assert.ok(validateTitle({ ...title, [field]: 'x'.repeat(max+1) }).errors[field]));
  }
  for (const year of [1, 2100, '2026']) it(`accepts year ${year}`, () => assert.equal(validateTitle({ ...title, publicationYear: year }).valid, true));
  for (const year of [0, 2101, 2024.5, '', 'abc', '1e3', '0x10', ' 2024 ', '2024.0', null, true]) it(`rejects year ${JSON.stringify(year)}`, () => assert.ok(validateTitle({ ...title, publicationYear: year }).errors.publicationYear));
});

describe('N2 copy validation and error mapping', () => {
  it('rejects non-string condition notes', () => assert.ok(validateCopy({ ...copy, conditionNotes: 5 }).errors.conditionNotes));
  it('rejects non-string publisher', () => assert.ok(validateTitle({ ...title, publisher: 5 }).errors.publisher));
  it('creates a copy without sending status', () => assert.deepEqual(validateCopy(copy).payload, { ...copy, conditionNotes: null }));
  for (const [field, max] of Object.entries({ barcode:80, shelfLocation:100 })) {
    it(`accepts ${field} at ${max}`, () => assert.equal(validateCopy({ ...copy, [field]: 'a'.repeat(max) }).valid, true));
    it(`rejects ${field} at ${max+1}`, () => assert.ok(validateCopy({ ...copy, [field]: 'a'.repeat(max+1) }).errors[field]));
    it(`rejects missing ${field}`, () => assert.ok(validateCopy({ ...copy, [field]: ' ' }).errors[field]));
  }
  it('edits metadata without sending barcode or unchanged circulation status', () => {
    const result = validateCopy({ ...copy, status:'Borrowed' }, { status:'Borrowed' });
    assert.equal(result.valid, true); assert.equal('barcode' in result.payload, false); assert.equal('status' in result.payload, false);
  });
  for (const status of ['Available','Damaged','Lost']) it(`allows direct status ${status}`, () => {
    const result = validateCopy({ ...copy, status }, { status: status === 'Available' ? 'Lost' : 'Available' });
    assert.equal(result.valid,true); assert.equal(result.payload.status,status);
  });
  for (const status of ['Borrowed','Reserved']) {
    it(`rejects setting ${status} directly`, () => assert.ok(validateCopy({ ...copy, status }, { status:'Available' }).errors.status));
    it(`blocks changing ${status} directly`, () => assert.ok(validateCopy({ ...copy, status:'Available' }, { status }).errors.status));
    it(`identifies ${status} as circulating`, () => assert.equal(isCirculating(status),true));
  }
  it('maps ISBN duplicate codes to the ISBN field', () => {
    for (const code of ['ISBN_DUPLICATE','DUPLICATE_ISBN','DUPLICATE_RESOURCE']) assert.equal(catalogError({code},'title').field,'isbn');
  });
  it('maps barcode duplicate codes to the barcode field', () => {
    for (const code of ['BARCODE_DUPLICATE','DUPLICATE_BARCODE','DUPLICATE_RESOURCE']) assert.equal(catalogError({code},'copy').field,'barcode');
  });
  it('preserves BR-09 and status feedback', () => {
    for (const code of ['TITLE_IN_USE','COPY_IN_USE','COPY_HAS_HISTORY','REFERENTIAL_CONFLICT']) assert.match(catalogError({code}).message,/BR-09/);
    assert.equal(catalogError({code:'COPY_STATUS_INVALID'}).field,'status');
    assert.equal(catalogError({code:'NETWORK_ERROR'}),null);
  });
});
