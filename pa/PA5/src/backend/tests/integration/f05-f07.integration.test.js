import net from 'node:net';
import { jest, describe, beforeAll, beforeEach, afterEach, afterAll, it, expect } from '@jest/globals';
import bcrypt from 'bcryptjs';
import { validateTestDatabaseUrl } from '../../scripts/test-db-url.js';

jest.setTimeout(30000);

const DAY_MS = 24 * 60 * 60 * 1000;
const BASE_TIME = new Date('2026-12-01T08:00:00.000Z');
const DO_NOT_FAKE_TIMERS = [
  'nextTick',
  'setImmediate',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  'hrtime',
  'performance',
  'queueMicrotask',
];

const DEFAULT_TEST_DB_URL =
  'postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public';
const testDbUrl = process.env.TEST_DATABASE_URL || DEFAULT_TEST_DB_URL;
const requireDb = process.env.REQUIRE_TEST_DB === 'true';

async function canConnectToPostgres(connectionUrl) {
  try {
    const parsed = new URL(connectionUrl);
    const host = parsed.hostname || 'localhost';
    const port = Number(parsed.port || 5432);
    return await new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(1000);
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      socket.once('error', () => {
        socket.destroy();
        resolve(false);
      });
      socket.connect(port, host);
    });
  } catch {
    return false;
  }
}

if (requireDb) validateTestDatabaseUrl(testDbUrl);
const dbAvailable = requireDb && (await canConnectToPostgres(testDbUrl));
if (requireDb && !dbAvailable) {
  throw new Error('Dedicated test database is unreachable. Check TEST_DATABASE_URL.');
}

let app;
let prisma;
let request;
const testSecret = 'integration-test-secret-at-least-32-chars';

if (dbAvailable) {
  process.env.DATABASE_URL = testDbUrl;
  process.env.JWT_SECRET = testSecret;
  ({ prisma } = await import('../../db.js'));
  ({ app } = await import('../../app.js'));
  request = (await import('supertest')).default;
}

const describeDb = dbAvailable ? describe : describe.skip;
const PASSWORD = 'UniLibTest!2026';

async function resetTestDatabase() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "reservations", "loans", "book_copies", "book_titles", "users" RESTART IDENTITY CASCADE'
  );
}

async function loginAs(username, password = PASSWORD) {
  return request(app).post('/api/auth/login').send({ username, password });
}

describeDb('PostgreSQL 16 Dedicated Test DB (unilib_test): F05 & F07 Renew, Return, Overdue & Dashboard', () => {
  let librarianToken;
  let reader1;
  let reader2;
  let reader3;
  let reader1Token;
  let reader2Token;
  let reader3Token;
  let title1;
  let title2;
  let copy1;
  let copy2;
  let copy3;

  beforeAll(async () => {
    await prisma.$connect();
  });

  async function refreshTokens() {
    const [libLogin, r1Login, r2Login, r3Login] = await Promise.all([
      loginAs('lib_vc2'),
      loginAs('reader_vc2_1'),
      loginAs('reader_vc2_2'),
      loginAs('reader_vc2_3'),
    ]);

    librarianToken = libLogin.body.token;
    reader1Token = r1Login.body.token;
    reader2Token = r2Login.body.token;
    reader3Token = r3Login.body.token;
  }

  beforeEach(async () => {
    jest.useFakeTimers({ doNotFake: DO_NOT_FAKE_TIMERS });
    jest.setSystemTime(BASE_TIME);

    await resetTestDatabase();
    const passwordHash = await bcrypt.hash(PASSWORD, 4);

    [, reader1, reader2, reader3] = await Promise.all([
      prisma.user.create({
        data: {
          username: 'lib_vc2',
          email: 'lib_vc2@unilib.edu.vn',
          passwordHash,
          fullName: 'Librarian VC2',
          role: 'Librarian',
          isActive: true,
        },
      }),
      prisma.user.create({
        data: {
          username: 'reader_vc2_1',
          email: 'reader_vc2_1@unilib.edu.vn',
          passwordHash,
          fullName: 'Reader VC2 One',
          role: 'Reader',
          isActive: true,
        },
      }),
      prisma.user.create({
        data: {
          username: 'reader_vc2_2',
          email: 'reader_vc2_2@unilib.edu.vn',
          passwordHash,
          fullName: 'Reader VC2 Two',
          role: 'Reader',
          isActive: true,
        },
      }),
      prisma.user.create({
        data: {
          username: 'reader_vc2_3',
          email: 'reader_vc2_3@unilib.edu.vn',
          passwordHash,
          fullName: 'Reader VC2 Three',
          role: 'Reader',
          isActive: true,
        },
      }),
    ]);

    title1 = await prisma.bookTitle.create({
      data: {
        isbn: '9781000099001',
        title: 'Clean Architecture',
        author: 'Robert C. Martin',
        category: 'Software Engineering',
        publicationYear: 2017,
        isActive: true,
      },
    });

    title2 = await prisma.bookTitle.create({
      data: {
        isbn: '9781000099002',
        title: 'Operating Systems',
        author: 'Remzi Arpaci-Dusseau',
        category: 'Systems',
        publicationYear: 2018,
        isActive: true,
      },
    });

    [copy1, copy2, copy3] = await Promise.all([
      prisma.bookCopy.create({
        data: {
          titleId: title1.id,
          barcode: 'VC2-COPY-01',
          shelfLocation: 'A-01',
          status: 'Available',
        },
      }),
      prisma.bookCopy.create({
        data: {
          titleId: title2.id,
          barcode: 'VC2-COPY-02',
          shelfLocation: 'B-01',
          status: 'Available',
        },
      }),
      prisma.bookCopy.create({
        data: {
          titleId: title2.id,
          barcode: 'VC2-COPY-03',
          shelfLocation: 'B-02',
          status: 'Available',
        },
      }),
    ]);

    const [libLogin, r1Login, r2Login, r3Login] = await Promise.all([
      loginAs('lib_vc2'),
      loginAs('reader_vc2_1'),
      loginAs('reader_vc2_2'),
      loginAs('reader_vc2_3'),
    ]);

    librarianToken = libLogin.body.token;
    reader1Token = r1Login.body.token;
    reader2Token = r2Login.body.token;
    reader3Token = r3Login.body.token;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // @TC-27
  it('TC-27: routes returned Good copy to top FIFO Pending hold, and keeps Damaged/Lost copies out of Ready allocation', async () => {
    // 1. Checkout copy1 to reader1, then reader2 & reader3 join FIFO queue
    const checkoutRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy1.barcode });
    expect(checkoutRes.status).toBe(201);

    const hold2 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${reader2Token}`)
      .send({ titleId: title1.id });
    expect(hold2.status).toBe(201);

    jest.setSystemTime(new Date(BASE_TIME.getTime() + 5000));
    const hold3 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${reader3Token}`)
      .send({ titleId: title1.id });
    expect(hold3.status).toBe(201);

    // Return copy1 in Good condition -> Reserved for reader2 (72h window)
    const goodReturn = await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ barcode: copy1.barcode, condition: 'Good' });
    expect(goodReturn.status).toBe(200);
    expect(goodReturn.body.copyStatus).toBe('Reserved');
    expect(goodReturn.body.hold).toMatchObject({
      id: hold2.body.reservation.id,
      readerId: reader2.id,
      status: 'Ready',
    });

    const dbHold3 = await prisma.reservation.findUnique({ where: { id: hold3.body.reservation.id } });
    expect(dbHold3.status).toBe('Pending');

    // 2. Checkout copy2 & copy3 to reader1, place Pending hold on title2 by reader2,
    //    then return copy2 as Damaged and copy3 as Lost -> neither allocates the Pending hold.
    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy2.barcode })
      .expect(201);

    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy3.barcode })
      .expect(201);

    // Mark copy2 & copy3 Borrowed, so reader2 can reserve title2 (0 Available copies)
    const holdTitle2 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${reader2Token}`)
      .send({ titleId: title2.id });
    expect(holdTitle2.status).toBe(201);

    const damagedReturn = await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ barcode: copy2.barcode, condition: 'Damaged', conditionNotes: 'Water damage' });
    expect(damagedReturn.status).toBe(200);
    expect(damagedReturn.body.copyStatus).toBe('Damaged');
    expect(damagedReturn.body.hold).toBeNull();

    const lostReturn = await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ barcode: copy3.barcode, condition: 'Lost', conditionNotes: 'Reported lost' });
    expect(lostReturn.status).toBe(200);
    expect(lostReturn.body.copyStatus).toBe('Lost');
    expect(lostReturn.body.hold).toBeNull();

    const [dbCopy2, dbCopy3, dbHoldTitle2] = await Promise.all([
      prisma.bookCopy.findUnique({ where: { id: copy2.id } }),
      prisma.bookCopy.findUnique({ where: { id: copy3.id } }),
      prisma.reservation.findUnique({ where: { id: holdTitle2.body.reservation.id } }),
    ]);
    expect(dbCopy2.status).toBe('Damaged');
    expect(dbCopy2.conditionNotes).toBe('Water damage');
    expect(dbCopy3.status).toBe('Lost');
    expect(dbHoldTitle2.status).toBe('Pending');
  });

  // @TC-28
  it('TC-28: renews an active eligible loan for +14 days including BVA Day 14 (exact dueAt) and Librarian renewal', async () => {
    const checkoutRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy1.barcode });
    expect(checkoutRes.status).toBe(201);
    const loanId = checkoutRes.body.loanId;
    const originalDueAt = new Date(checkoutRes.body.dueAt);

    // BVA Day 14: now === originalDueAt (dueAt >= now -> ALLOWED)
    jest.setSystemTime(originalDueAt);
    await refreshTokens();

    const renewRes = await request(app)
      .post(`/api/loans/${loanId}/renew`)
      .set('Authorization', `Bearer ${reader1Token}`)
      .send({});

    expect(renewRes.status).toBe(200);
    expect(renewRes.body.renewalsCount).toBe(1);
    expect(new Date(renewRes.body.dueAt).toISOString()).toBe(
      new Date(originalDueAt.getTime() + 14 * DAY_MS).toISOString()
    );
    expect(new Date(renewRes.body.renewedAt).toISOString()).toBe(originalDueAt.toISOString());

    // Librarian can also renew an eligible loan on behalf of a Reader
    const checkout2 = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader2.id, barcode: copy2.barcode });
    expect(checkout2.status).toBe(201);

    const libRenewRes = await request(app)
      .post(`/api/loans/${checkout2.body.loanId}/renew`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({});
    expect(libRenewRes.status).toBe(200);
    expect(libRenewRes.body.renewalsCount).toBe(1);
  });

  // @TC-29
  it('TC-29: denies renewal on Day 15 (overdue), 2nd renewal, pending hold, returned loan, missing loan, or unauthorized actor', async () => {
    // 1. BVA Day 15 (overdue: dueAt + 1 day) -> 422 OVERDUE_RENEWAL_DENIED
    const loanOverdueRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy1.barcode });
    expect(loanOverdueRes.status).toBe(201);
    const loanOverdueId = loanOverdueRes.body.loanId;

    // Unauthorized: another Reader (403) and unauthenticated (401)
    await request(app).post(`/api/loans/${loanOverdueId}/renew`).send({}).expect(401);
    const otherReaderRenew = await request(app)
      .post(`/api/loans/${loanOverdueId}/renew`)
      .set('Authorization', `Bearer ${reader2Token}`)
      .send({});
    expect(otherReaderRenew.status).toBe(403);
    expect(otherReaderRenew.body.error.code).toBe('FORBIDDEN');

    // Advance clock to Day 15 (1 day past dueAt)
    jest.setSystemTime(new Date(BASE_TIME.getTime() + 15 * DAY_MS));
    await refreshTokens();
    const overdueRenew = await request(app)
      .post(`/api/loans/${loanOverdueId}/renew`)
      .set('Authorization', `Bearer ${reader1Token}`)
      .send({});
    expect(overdueRenew.status).toBe(422);
    expect(overdueRenew.body.error.code).toBe('OVERDUE_RENEWAL_DENIED');

    // Return copy1 so reader1 is no longer overdue
    await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ barcode: copy1.barcode })
      .expect(200);

    // Already returned loan -> 409 LOAN_ALREADY_RETURNED
    const returnedRenew = await request(app)
      .post(`/api/loans/${loanOverdueId}/renew`)
      .set('Authorization', `Bearer ${reader1Token}`)
      .send({});
    expect(returnedRenew.status).toBe(409);
    expect(returnedRenew.body.error.code).toBe('LOAN_ALREADY_RETURNED');

    // 2. Already renewed (2nd renewal) -> 422 RENEWAL_LIMIT_EXCEEDED
    const loan2Res = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy2.barcode });
    expect(loan2Res.status).toBe(201);
    const loan2Id = loan2Res.body.loanId;

    await request(app)
      .post(`/api/loans/${loan2Id}/renew`)
      .set('Authorization', `Bearer ${reader1Token}`)
      .send({})
      .expect(200);

    const secondRenew = await request(app)
      .post(`/api/loans/${loan2Id}/renew`)
      .set('Authorization', `Bearer ${reader1Token}`)
      .send({});
    expect(secondRenew.status).toBe(422);
    expect(secondRenew.body.error.code).toBe('RENEWAL_LIMIT_EXCEEDED');

    // 3. Pending reservation on title blocks renewal -> 422 PENDING_RESERVATION_EXISTS
    const loan3Res = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader2.id, barcode: copy3.barcode });
    expect(loan3Res.status).toBe(201);

    // All copies of title2 (copy2 & copy3) are Borrowed -> reader3 places Pending reservation
    await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${reader3Token}`)
      .send({ titleId: title2.id })
      .expect(201);

    const queuedRenew = await request(app)
      .post(`/api/loans/${loan3Res.body.loanId}/renew`)
      .set('Authorization', `Bearer ${reader2Token}`)
      .send({});
    expect(queuedRenew.status).toBe(422);
    expect(queuedRenew.body.error.code).toBe('PENDING_RESERVATION_EXISTS');

    // 4. Missing loan -> 404 LOAN_NOT_FOUND
    const missingRenew = await request(app)
      .post('/api/loans/00000000-0000-4000-8000-000000000999/renew')
      .set('Authorization', `Bearer ${reader1Token}`)
      .send({});
    expect(missingRenew.status).toBe(404);
    expect(missingRenew.body.error.code).toBe('LOAN_NOT_FOUND');
  });

  // @TC-36
  it('TC-36: surfaces overdue restriction alerts on Reader dashboard and blocks checkout/reservations under BR-04 until returned', async () => {
    // 0 overdue initially -> not blocked
    const cleanDash = await request(app)
      .get('/api/me/dashboard')
      .set('Authorization', `Bearer ${reader1Token}`);
    expect(cleanDash.status).toBe(200);
    expect(cleanDash.body.hasOverdue).toBe(false);
    expect(cleanDash.body.restrictions.borrowingBlocked).toBe(false);
    expect(cleanDash.body.restrictions.reservingBlocked).toBe(false);

    // Checkout copy1 to reader1 at T0
    const checkoutRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy1.barcode });
    expect(checkoutRes.status).toBe(201);

    // Advance 15 days -> 1 day overdue
    jest.setSystemTime(new Date(BASE_TIME.getTime() + 15 * DAY_MS));
    await refreshTokens();

    const overdueDash = await request(app)
      .get('/api/me/dashboard')
      .set('Authorization', `Bearer ${reader1Token}`);
    expect(overdueDash.status).toBe(200);
    expect(overdueDash.body.hasOverdue).toBe(true);
    expect(overdueDash.body.overdueCount).toBe(1);
    expect(overdueDash.body.overdueFlags).toMatchObject({
      hasOverdue: true,
      overdueCount: 1,
      maxLateDays: 1,
    });
    expect(overdueDash.body.restrictions.borrowingBlocked).toBe(true);
    expect(overdueDash.body.restrictions.reservingBlocked).toBe(true);
    expect(overdueDash.body.restrictions.canBorrow).toBe(false);
    expect(overdueDash.body.restrictions.canReserve).toBe(false);
    expect(overdueDash.body.restrictions.reasons).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'READER_OVERDUE', rule: 'BR-04' })])
    );
    expect(overdueDash.body.alerts).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: 'OVERDUE_WARNING', severity: 'error' })])
    );

    // Checkout is blocked with 422 READER_OVERDUE (BR-04)
    const blockedCheckout = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: copy2.barcode });
    expect(blockedCheckout.status).toBe(422);
    expect(blockedCheckout.body.error.code).toBe('READER_OVERDUE');

    // Reservation is also blocked with 422 READER_OVERDUE (BR-04)
    // First make title2 have 0 Available copies so availability check passes and BR-04 triggers
    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader2.id, barcode: copy2.barcode })
      .expect(201);
    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader2.id, barcode: copy3.barcode })
      .expect(201);

    const blockedReserve = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${reader1Token}`)
      .send({ titleId: title2.id });
    expect(blockedReserve.status).toBe(422);
    expect(blockedReserve.body.error.code).toBe('READER_OVERDUE');

    // Return overdue book -> restriction cleared
    await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ barcode: copy1.barcode })
      .expect(200);

    const recoveredDash = await request(app)
      .get('/api/me/dashboard')
      .set('Authorization', `Bearer ${reader1Token}`);
    expect(recoveredDash.status).toBe(200);
    expect(recoveredDash.body.hasOverdue).toBe(false);
    expect(recoveredDash.body.restrictions.borrowingBlocked).toBe(false);
  });

  // @TC-37
  it('TC-37: sorts librarian overdue loans numerically descending by lateDays with full reader contact details', async () => {
    // Create 5 overdue loans with deliberately non-sorted & multi-digit lateDays: 2, 11, 1, 10, 3
    const copy4 = await prisma.bookCopy.create({
      data: { titleId: title1.id, barcode: 'VC2-COPY-04', shelfLocation: 'A-04', status: 'Borrowed' },
    });
    const copy5 = await prisma.bookCopy.create({
      data: { titleId: title2.id, barcode: 'VC2-COPY-05', shelfLocation: 'B-05', status: 'Borrowed' },
    });
    await prisma.bookCopy.updateMany({
      where: { id: { in: [copy1.id, copy2.id, copy3.id] } },
      data: { status: 'Borrowed' },
    });

    const lateDayTargets = [
      { copyId: copy1.id, readerId: reader1.id, lateDays: 2 },
      { copyId: copy2.id, readerId: reader2.id, lateDays: 11 },
      { copyId: copy3.id, readerId: reader3.id, lateDays: 1 },
      { copyId: copy4.id, readerId: reader1.id, lateDays: 10 },
      { copyId: copy5.id, readerId: reader2.id, lateDays: 3 },
    ];

    for (const item of lateDayTargets) {
      await prisma.loan.create({
        data: {
          readerId: item.readerId,
          copyId: item.copyId,
          checkedOutAt: new Date(BASE_TIME.getTime() - (14 + item.lateDays) * DAY_MS),
          dueAt: new Date(BASE_TIME.getTime() - item.lateDays * DAY_MS),
          returnedAt: null,
          renewedAt: null,
        },
      });
    }

    const [overdueRes, aliasRes, loansOverdueRes, libDashRes] = await Promise.all([
      request(app).get('/api/librarian/overdue').set('Authorization', `Bearer ${librarianToken}`),
      request(app).get('/api/dashboard/overdue').set('Authorization', `Bearer ${librarianToken}`),
      request(app).get('/api/loans/overdue').set('Authorization', `Bearer ${librarianToken}`),
      request(app).get('/api/dashboard/librarian').set('Authorization', `Bearer ${librarianToken}`),
    ]);

    expect(overdueRes.status).toBe(200);
    expect(aliasRes.status).toBe(200);
    expect(loansOverdueRes.status).toBe(200);
    expect(libDashRes.status).toBe(200);

    // Numeric descending order: [11, 10, 3, 2, 1] (NOT lexicographic [3, 2, 11, 10, 1])
    expect(overdueRes.body.items.map((i) => i.lateDays)).toEqual([11, 10, 3, 2, 1]);
    expect(aliasRes.body.items.map((i) => i.lateDays)).toEqual([11, 10, 3, 2, 1]);
    expect(loansOverdueRes.body.items.map((i) => i.lateDays)).toEqual([11, 10, 3, 2, 1]);
    expect(libDashRes.body.overdueItems.map((i) => i.lateDays)).toEqual([11, 10, 3, 2, 1]);

    // Verify contact details and book/copy fields on top overdue item (11 days -> reader2, copy2)
    expect(overdueRes.body.items[0]).toMatchObject({
      lateDays: 11,
      daysOverdue: 11,
      readerName: 'Reader VC2 Two',
      readerEmail: 'reader_vc2_2@unilib.edu.vn',
      readerUsername: 'reader_vc2_2',
      barcode: 'VC2-COPY-02',
      bookTitle: 'Operating Systems',
      reader: {
        id: reader2.id,
        username: 'reader_vc2_2',
        fullName: 'Reader VC2 Two',
        email: 'reader_vc2_2@unilib.edu.vn',
      },
    });
  });
});
