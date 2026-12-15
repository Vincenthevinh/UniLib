import {
  describe,
  beforeAll,
  beforeEach,
  afterEach,
  afterAll,
  it,
  expect,
  jest,
  request,
  prisma,
  app,
  resetDatabase,
  loginAs,
  sweepExpiredHolds,
} from '../../helpers/integration-env.js';
import { seedPa4TestAccounts } from './fixtures/pa4-test-accounts.js';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const HOLD_72H_MS = 72 * HOUR_MS;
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

// @TC-25 @TC-27 @TC-32 @TC-34
describe('Supertest E2E Flow: Checkout -> Return -> Hold Allocated -> Reader Checkout -> 72h Expiry -> FIFO Advance', () => {
  let fixture;
  let tokens;
  let title;
  let copy;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    jest.useFakeTimers({ doNotFake: DO_NOT_FAKE_TIMERS });
    jest.setSystemTime(BASE_TIME);

    await resetDatabase();
    fixture = await seedPa4TestAccounts(prisma);

    const [libRes, r1Res, r2Res, r3Res] = await Promise.all([
      loginAs('librarian01', fixture.password),
      loginAs('reader01', fixture.password),
      loginAs('reader02', fixture.password),
      loginAs('reader03', fixture.password),
    ]);

    tokens = {
      librarian01: libRes.body.token,
      reader01: r1Res.body.token,
      reader02: r2Res.body.token,
      reader03: r3Res.body.token,
    };

    title = await prisma.bookTitle.create({
      data: {
        isbn: '9781000088001',
        title: 'Designing Data-Intensive Applications',
        author: 'Martin Kleppmann',
        category: 'Distributed Systems',
        publicationYear: 2017,
      },
    });

    copy = await prisma.bookCopy.create({
      data: {
        titleId: title.id,
        barcode: 'PA4-FLOW-01',
        shelfLocation: 'A-01',
        status: 'Available',
      },
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('completes checkout -> return -> hold allocated -> eligible reader checkout within 72h using deterministic clock', async () => {
    // 1. Checkout by librarian01 to reader01 at T0
    const checkoutRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({
        readerId: fixture.byUsername.reader01.id,
        barcode: copy.barcode,
      });

    expect(checkoutRes.status).toBe(201);
    expect(checkoutRes.body.status).toBe('ACTIVE');
    expect(new Date(checkoutRes.body.checkedOutAt).toISOString()).toBe(BASE_TIME.toISOString());
    expect(new Date(checkoutRes.body.dueAt).toISOString()).toBe(
      new Date(BASE_TIME.getTime() + 14 * DAY_MS).toISOString()
    );
    expect(checkoutRes.body.copy.status).toBe('Borrowed');

    // 2. reader02 and reader03 place FIFO reservations
    jest.setSystemTime(new Date(BASE_TIME.getTime() + 10_000));
    const res2 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${tokens.reader02}`)
      .send({ titleId: title.id });
    expect(res2.status).toBe(201);
    expect(res2.body.queuePosition).toBe(1);

    jest.setSystemTime(new Date(BASE_TIME.getTime() + 20_000));
    const res3 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${tokens.reader03}`)
      .send({ titleId: title.id });
    expect(res3.status).toBe(201);
    expect(res3.body.queuePosition).toBe(2);

    // 3. Return by librarian01 at T0 + 1h -> allocates hold to reader02 for 72h
    const returnTime = new Date(BASE_TIME.getTime() + HOUR_MS);
    jest.setSystemTime(returnTime);

    const returnRes = await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({ barcode: copy.barcode, condition: 'Good' });

    expect(returnRes.status).toBe(200);
    expect(returnRes.body.loanStatus).toBe('RETURNED');
    expect(returnRes.body.copyStatus).toBe('Reserved');
    expect(returnRes.body.hold).toBeTruthy();
    expect(returnRes.body.hold.readerId).toBe(fixture.byUsername.reader02.id);
    expect(returnRes.body.hold.status).toBe('Ready');
    expect(new Date(returnRes.body.hold.expiresAt).toISOString()).toBe(
      new Date(returnTime.getTime() + HOLD_72H_MS).toISOString()
    );

    // 4. Non-holder (reader01 or reader03) cannot check out the held copy
    const wrongReaderCheckout = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({
        readerId: fixture.byUsername.reader03.id,
        barcode: copy.barcode,
      });
    expect(wrongReaderCheckout.status).toBe(409);
    expect(wrongReaderCheckout.body.error.code).toBe('HOLD_NOT_ELIGIBLE');

    // 5. Eligible holder (reader02) checks out within 72h (T0 + 10h)
    const pickupTime = new Date(BASE_TIME.getTime() + 10 * HOUR_MS);
    jest.setSystemTime(pickupTime);

    const holderCheckout = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({
        readerId: fixture.byUsername.reader02.id,
        barcode: copy.barcode,
      });

    expect(holderCheckout.status).toBe(201);
    expect(holderCheckout.body.copy.status).toBe('Borrowed');
    expect(holderCheckout.body.fulfilledReservation).toBeTruthy();
    expect(holderCheckout.body.fulfilledReservation.id).toBe(res2.body.reservation.id);
    expect(holderCheckout.body.fulfilledReservation.status).toBe('Fulfilled');
    expect(new Date(holderCheckout.body.dueAt).toISOString()).toBe(
      new Date(pickupTime.getTime() + 14 * DAY_MS).toISOString()
    );

    // Verify DB state: reader03 remains Pending at queuePosition 1
    const r3Queue = await request(app)
      .get('/api/reservations/me')
      .set('Authorization', `Bearer ${tokens.reader03}`);
    expect(r3Queue.status).toBe(200);
    expect(r3Queue.body.items[0]).toMatchObject({
      id: res3.body.reservation.id,
      status: 'Pending',
      queuePosition: 1,
    });
  });

  it('expires uncollected hold at exact 72h boundary and advances FIFO queue to next reader', async () => {
    // 1. Checkout to reader01 at T0
    const checkoutRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({
        readerId: fixture.byUsername.reader01.id,
        barcode: copy.barcode,
      });
    expect(checkoutRes.status).toBe(201);

    // 2. reader02 and reader03 join FIFO queue
    jest.setSystemTime(new Date(BASE_TIME.getTime() + 10_000));
    const res2 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${tokens.reader02}`)
      .send({ titleId: title.id });
    expect(res2.status).toBe(201);

    jest.setSystemTime(new Date(BASE_TIME.getTime() + 20_000));
    const res3 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${tokens.reader03}`)
      .send({ titleId: title.id });
    expect(res3.status).toBe(201);

    // 3. Return at T0 + 1h -> hold allocated to reader02 until T0 + 73h
    const returnTime = new Date(BASE_TIME.getTime() + HOUR_MS);
    jest.setSystemTime(returnTime);

    const returnRes = await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({ barcode: copy.barcode });
    expect(returnRes.status).toBe(200);
    expect(returnRes.body.hold.readerId).toBe(fixture.byUsername.reader02.id);

    const expiryTime = new Date(returnTime.getTime() + HOLD_72H_MS);

    // 4. 1ms before 72h expiry: sweep does NOT expire the hold
    jest.setSystemTime(new Date(expiryTime.getTime() - 1));
    const beforeExpirySweep = await sweepExpiredHolds(new Date());
    expect(beforeExpirySweep.expired).toBe(0);

    // 5. At exact 72h expiry: sweep expires reader02 and advances FIFO to reader03
    jest.setSystemTime(expiryTime);
    const atExpirySweep = await sweepExpiredHolds(new Date());
    expect(atExpirySweep.expired).toBe(1);

    const [dbRes2, dbRes3, dbCopy] = await Promise.all([
      prisma.reservation.findUnique({ where: { id: res2.body.reservation.id } }),
      prisma.reservation.findUnique({ where: { id: res3.body.reservation.id } }),
      prisma.bookCopy.findUnique({ where: { id: copy.id } }),
    ]);

    expect(dbRes2.status).toBe('Expired');
    expect(dbRes3.status).toBe('Ready');
    expect(dbRes3.heldCopyId).toBe(copy.id);
    expect(dbRes3.expiresAt.toISOString()).toBe(
      new Date(expiryTime.getTime() + HOLD_72H_MS).toISOString()
    );
    expect(dbCopy.status).toBe('Reserved');

    // 6. Expired holder reader02 is rejected; new holder reader03 succeeds
    const expiredCheckout = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({
        readerId: fixture.byUsername.reader02.id,
        barcode: copy.barcode,
      });
    expect(expiredCheckout.status).toBe(409);
    expect(expiredCheckout.body.error.code).toBe('HOLD_NOT_ELIGIBLE');

    const advancedCheckout = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${tokens.librarian01}`)
      .send({
        readerId: fixture.byUsername.reader03.id,
        barcode: copy.barcode,
      });
    expect(advancedCheckout.status).toBe(201);
    expect(advancedCheckout.body.fulfilledReservation.id).toBe(res3.body.reservation.id);
    expect(advancedCheckout.body.fulfilledReservation.status).toBe('Fulfilled');
    expect(advancedCheckout.body.copy.status).toBe('Borrowed');
  });
});
