import {
  describe,
  beforeAll,
  beforeEach,
  afterAll,
  it,
  expect,
  request,
  prisma,
  app,
  resetDatabase,
  loginAs,
} from '../../src/server/tests/helpers/integration-env.js';
import { seedPa4TestAccounts } from './fixtures/pa4-test-accounts.js';

describe('NFR-05 Concurrency Integration: Parallel Checkout on Same Copy', () => {
  let fixture;
  let librarianToken;
  let copy;
  let title;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetDatabase();
    fixture = await seedPa4TestAccounts(prisma);

    const libRes = await loginAs('librarian01', fixture.password);
    librarianToken = libRes.body.token;

    title = await prisma.bookTitle.create({
      data: {
        isbn: '9781000088002',
        title: 'PostgreSQL Concurrency Control',
        author: 'Bruce Momjian',
        category: 'Databases',
        publicationYear: 2023,
      },
    });

    copy = await prisma.bookCopy.create({
      data: {
        titleId: title.id,
        barcode: 'PA4-CONC-01',
        shelfLocation: 'B-02',
        status: 'Available',
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('allows exactly 1 of 2 parallel checkouts on the same copy and rejects the second with 409', async () => {
    const [resA, resB] = await Promise.all([
      request(app)
        .post('/api/loans/checkout')
        .set('Authorization', `Bearer ${librarianToken}`)
        .send({
          readerId: fixture.byUsername.reader04.id,
          barcode: copy.barcode,
        }),
      request(app)
        .post('/api/loans/checkout')
        .set('Authorization', `Bearer ${librarianToken}`)
        .send({
          readerId: fixture.byUsername.reader05.id,
          barcode: copy.barcode,
        }),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);

    const winner = resA.status === 201 ? resA : resB;
    const loser = resA.status === 409 ? resA : resB;

    expect(winner.body.status).toBe('ACTIVE');
    expect(winner.body.copy.status).toBe('Borrowed');
    expect(loser.body.error.code).toBe('COPY_NOT_AVAILABLE');

    const [activeLoans, dbCopy] = await Promise.all([
      prisma.loan.findMany({ where: { copyId: copy.id, returnedAt: null } }),
      prisma.bookCopy.findUnique({ where: { id: copy.id } }),
    ]);

    expect(activeLoans).toHaveLength(1);
    expect(activeLoans[0].readerId).toBe(winner.body.readerId);
    expect(dbCopy.status).toBe('Borrowed');
  });

  it('prevents double-checkout when a Ready hold is concurrently requested by the holder and another reader', async () => {
    // Check out and reserve so copy becomes Reserved for reader02
    const initialCheckout = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({
        readerId: fixture.byUsername.reader01.id,
        barcode: copy.barcode,
      });
    expect(initialCheckout.status).toBe(201);

    const r2Login = await loginAs('reader02', fixture.password);
    const res2 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${r2Login.body.token}`)
      .send({ titleId: title.id });
    expect(res2.status).toBe(201);

    const returnRes = await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ barcode: copy.barcode });
    expect(returnRes.status).toBe(200);
    expect(returnRes.body.copyStatus).toBe('Reserved');

    const [holderAttempt, intruderAttempt] = await Promise.all([
      request(app)
        .post('/api/loans/checkout')
        .set('Authorization', `Bearer ${librarianToken}`)
        .send({
          readerId: fixture.byUsername.reader02.id,
          barcode: copy.barcode,
        }),
      request(app)
        .post('/api/loans/checkout')
        .set('Authorization', `Bearer ${librarianToken}`)
        .send({
          readerId: fixture.byUsername.reader03.id,
          barcode: copy.barcode,
        }),
    ]);

    expect(holderAttempt.status).toBe(201);
    expect(intruderAttempt.status).toBe(409);
    expect(['HOLD_NOT_ELIGIBLE', 'COPY_NOT_AVAILABLE']).toContain(intruderAttempt.body.error.code);

    const activeLoans = await prisma.loan.findMany({
      where: { copyId: copy.id, returnedAt: null },
    });
    expect(activeLoans).toHaveLength(1);
    expect(activeLoans[0].readerId).toBe(fixture.byUsername.reader02.id);
  });
});
