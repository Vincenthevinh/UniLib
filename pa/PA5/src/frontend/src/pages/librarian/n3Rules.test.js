import { describe, expect, it } from 'vitest';
import { validReaderId, validBarcode, readerCard, deskError, formatDeskDate, unwrap } from './n3Rules.js';
const id = '11111111-1111-4111-8111-111111111111';
const other = '22222222-2222-4222-8222-222222222222';
describe('N3 circulation data validation', () => {
  it.each([id, ` ${id} `])('accepts UUID %s', (v) => expect(validReaderId(v)).toBe(true));
  it.each(['', 'reader1', '11111111-1111-1111-1111-111111111111'])('rejects UUID %s', (v) => expect(validReaderId(v)).toBe(false));
  it.each([['', false], ['   ', false], [' B1 ', true], ['a'.repeat(80), true], ['a'.repeat(81), false]])('checks barcode boundary', (v, ok) => expect(validBarcode(v)).toBe(ok));
  it('filters overdue by reader and does not invent active loan totals', () => {
    expect(readerCard({ data: { items: [{ readerId: id, readerName: 'Reader A', loanId: 'l1' }, { readerId: other }] } }, id)).toMatchObject({ id, name: 'Reader A', overdue: 1, activeLoans: null });
  });
  it('empty overdue results do not prove that a reader exists', () => expect(readerCard({ items: [] }, id)).toMatchObject({ name: null, overdue: 0, activeLoans: null }));
  it('rejects an invalid overdue response instead of showing a false zero', () => expect(() => readerCard({}, id)).toThrow());
  it.each([['LOAN_LIMIT_EXCEEDED','BR-01'], ['READER_OVERDUE','BR-04'], ['HOLD_NOT_ELIGIBLE','BR-08'], ['COPY_NOT_AVAILABLE','Available']])('maps %s', (code, text) => expect(deskError({ code })).toContain(text));
  it('unwraps the controller envelope', () => expect(unwrap({ data: { loanId: 'l1' } })).toEqual({ loanId: 'l1' }));
  it('does not invent a due date', () => expect(formatDeskDate(null)).toBe('Chưa có dữ liệu'));
});
