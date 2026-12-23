
import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const uuid = (n) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const options = { redirectOnAuthError: false };
const DAY_MS = 86400000;

let client;
let loans;
let dashboard;
let fixtures;

async function login(username) {
  return client.post('auth/login', {
    username,
    password: 'demo1234',
  }, options);
}

describe('Shared mock renewal contract and RBAC', () => {
  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv('VITE_USE_MOCK', 'true');
    vi.stubEnv('VITE_API_BASE_URL', '/api');

    globalThis.sessionStorage?.clear();

    ({ client } = await import('./transport.js'));
    ({ loans } = await import('../services/loans.js'));
    ({ dashboard } = await import('../services/dashboard.js'));
    ({ fixtures } = await import('../mocks/fixtures.js'));
  });

  afterEach(() => {
    globalThis.sessionStorage?.clear();
    vi.unstubAllEnvs();
  });

  it('allows a Reader to renew their own eligible loan', async () => {
    await login('reader.demo');

    const original = fixtures.loans.find(
      (loan) => loan.id === uuid(2004)
    );

    const result = await loans.renew(uuid(2004), options);

    expect(result.loanId).toBe(uuid(2004));
    expect(result.renewalsCount).toBe(1);
    expect(result.status).toBe('ACTIVE');
    expect(result.renewedAt).toBeTruthy();

    expect(new Date(result.dueAt).getTime()).toBe(
      new Date(original.dueAt).getTime() + 14 * DAY_MS
    );

    expect(result.newDueDate).toBe(result.dueAt);
  });

  it('uses the canonical renewal endpoint', async () => {
    await login('reader.demo');

    const result = await client.post(
      `loans/${uuid(2004)}/renew`,
      {},
      options
    );

    expect(result.loanId).toBe(uuid(2004));
    expect(result.renewalsCount).toBe(1);
  });

  it('rejects renewal of another Reader loan', async () => {
    await login('reader.two');

    await expect(
      loans.renew(uuid(2004), options)
    ).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });

    await login('reader.demo');

    const result = await loans.renew(uuid(2004), options);

    expect(result.renewalsCount).toBe(1);
  });

  it('allows Librarian to renew an eligible Reader loan', async () => {
    await login('librarian.demo');

    const result = await loans.renew(uuid(2004), options);

    expect(result.renewalsCount).toBe(1);
  });

  it('denies Administrator renewal', async () => {
    await login('admin.demo');

    await expect(
      loans.renew(uuid(2004), options)
    ).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });

  it('denies unauthenticated renewal', async () => {
    await expect(
      loans.renew(uuid(2004), options)
    ).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
  });

  it('rejects a missing loan', async () => {
    await login('reader.demo');

    await expect(
      loans.renew(uuid(9999), options)
    ).rejects.toMatchObject({
      status: 404,
      code: 'LOAN_NOT_FOUND',
    });
  });

  it('rejects an invalid loan ID', async () => {
    await login('reader.demo');

    await expect(
      loans.renew('invalid-id', options)
    ).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  });

  it('rejects renewal of an overdue loan', async () => {
    await login('reader.demo');

    await expect(
      loans.renew(uuid(2001), options)
    ).rejects.toMatchObject({
      status: 422,
      code: 'OVERDUE_RENEWAL_DENIED',
    });
  });

  it('rejects a second renewal', async () => {
    await login('reader.demo');

    await loans.renew(uuid(2004), options);

    await expect(
      loans.renew(uuid(2004), options)
    ).rejects.toMatchObject({
      status: 422,
      code: 'RENEWAL_LIMIT_EXCEEDED',
    });
  });

  it('rejects renewal when a Pending reservation exists', async () => {
    await login('reader.two');

    await expect(
      loans.renew(uuid(2002), options)
    ).rejects.toMatchObject({
      status: 422,
      code: 'PENDING_RESERVATION_EXISTS',
    });
  });

  it('does not block renewal for a Ready-only reservation', async () => {
    await login('reader.two');

    const result = await loans.renew(uuid(2003), options);

    expect(result.renewalsCount).toBe(1);
  });

  it('rejects renewal of a returned loan', async () => {
    await login('librarian.demo');

    await loans.checkin(
      'UL-RENEW-001',
      'Good',
      undefined,
      options
    );

    await login('reader.demo');

    await expect(
      loans.renew(uuid(2004), options)
    ).rejects.toMatchObject({
      status: 409,
      code: 'LOAN_ALREADY_RETURNED',
    });
  });

  it('does not allow Reader to checkout books', async () => {
    await login('reader.demo');

    await expect(
      loans.checkout(uuid(1), 'UL-004-1', options)
    ).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });
  });

  it('does not allow Reader to return books', async () => {
    await login('reader.demo');

    await expect(
      loans.checkin(
        'UL-RENEW-001',
        'Good',
        undefined,
        options
      )
    ).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });

    const result = await dashboard.reader(options);

    expect(
      result.loans.find(
        (loan) => loan.id === uuid(2004)
      )?.returnedAt
    ).toBeNull();
  });

  it('preserves Dashboard book mapping and renewal state', async () => {
    await login('reader.demo');

    const before = await dashboard.reader(options);
    const loan = before.loans.find(
      (item) => item.id === uuid(2004)
    );

    expect(loan.bookTitle).toBe('Web Development');
    expect(loan.author).toBeTruthy();
    expect(loan.barcode).toBe('UL-RENEW-001');
    expect(loan.canRenew).toBe(true);

    await loans.renew(uuid(2004), options);

    const after = await dashboard.reader(options);
    const updated = after.loans.find(
      (item) => item.id === uuid(2004)
    );

    expect(updated.bookTitle).toBe(loan.bookTitle);
    expect(updated.canRenew).toBe(false);
    expect(updated.renewalsCount).toBe(1);
    expect(updated.renewBlockReason).toBe(
      'RENEWAL_LIMIT_EXCEEDED'
    );
  });
});
