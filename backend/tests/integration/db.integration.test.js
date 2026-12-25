import net from 'node:net';
import { validateTestDatabaseUrl } from '../../scripts/test-db-url.js';
import { jest, describe, beforeAll, beforeEach, afterAll, it, expect } from '@jest/globals';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Real PostgreSQL setup and multi-request cases may exceed the unit-test budget on shared CI runners.
// Keep a bounded integration timeout; do not change assertion or API limits.
jest.setTimeout(30000);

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
const dbAvailable = requireDb && await canConnectToPostgres(testDbUrl);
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

const DAY_MS = 24 * 60 * 60 * 1000;

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, testSecret, { algorithm: 'HS256' });
}

async function resetTestDatabase() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "reservations", "loans", "book_copies", "book_titles", "users" RESTART IDENTITY CASCADE'
  );
}

describeDb('PostgreSQL 16 Dedicated Test DB (unilib_test): F07 & NFR-05 Concurrency', () => {
  let adminUser;
  let librarianUser;
  let reader1;
  let reader2;
  let reader3;
  let title1;
  let title2;
  let copy1;
  let copy2;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetTestDatabase();
    const hash = await bcrypt.hash('UniLibTest!2026', 10);

    [adminUser, librarianUser, reader1, reader2, reader3] = await Promise.all([
      prisma.user.create({
        data: { username: 'test_admin', email: 'admin@test.local', fullName: 'Test Admin', passwordHash: hash, role: 'Administrator', isActive: true },
      }),
      prisma.user.create({
        data: { username: 'test_librarian', email: 'lib@test.local', fullName: 'Test Librarian', passwordHash: hash, role: 'Librarian', isActive: true },
      }),
      prisma.user.create({
        data: { username: 'test_reader1', email: 'r1@test.local', fullName: 'Reader One', passwordHash: hash, role: 'Reader', isActive: true },
      }),
      prisma.user.create({
        data: { username: 'test_reader2', email: 'r2@test.local', fullName: 'Reader Two', passwordHash: hash, role: 'Reader', isActive: true },
      }),
      prisma.user.create({
        data: { username: 'test_reader3', email: 'r3@test.local', fullName: 'Reader Three', passwordHash: hash, role: 'Reader', isActive: true },
      }),
    ]);

    title1 = await prisma.bookTitle.create({
      data: { isbn: '9781000099001', title: 'Concurrency Patterns', author: 'Test Author', category: 'CS', publicationYear: 2024 },
    });
    title2 = await prisma.bookTitle.create({
      data: { isbn: '9781000099002', title: 'Database Internals', author: 'Alex Petrov', category: 'DB', publicationYear: 2019 },
    });
    copy1 = await prisma.bookCopy.create({
      data: { titleId: title1.id, barcode: 'TEST-001-01', shelfLocation: 'T-01', status: 'Available' },
    });
    copy2 = await prisma.bookCopy.create({
      data: { titleId: title2.id, barcode: 'TEST-002-01', shelfLocation: 'T-02', status: 'Available' },
    });
  });

  afterAll(async () => {
    if (prisma) {
      await resetTestDatabase();
      await prisma.$disconnect();
    }
  });

  it('GET /api/me/dashboard & GET /api/librarian/overdue return real PostgreSQL F07 data and enforce RBAC', async () => {
    const now = Date.now();
    await prisma.bookCopy.update({ where: { id: copy1.id }, data: { status: 'Borrowed' } });
    await prisma.bookCopy.update({ where: { id: copy2.id }, data: { status: 'Borrowed' } });

    const overdueLoan = await prisma.loan.create({
      data: {
        readerId: reader1.id,
        copyId: copy1.id,
        checkedOutAt: new Date(now - 20 * DAY_MS),
        dueAt: new Date(now - 5 * DAY_MS),
      },
    });
    const activeLoan = await prisma.loan.create({
      data: {
        readerId: reader1.id,
        copyId: copy2.id,
        checkedOutAt: new Date(now - 2 * DAY_MS),
        dueAt: new Date(now + 12 * DAY_MS),
      },
    });
    await prisma.reservation.create({
      data: { readerId: reader2.id, titleId: title1.id, status: 'Pending', createdAt: new Date(now - 7200000) },
    });
    await prisma.reservation.create({
      data: { readerId: reader1.id, titleId: title1.id, status: 'Pending', createdAt: new Date(now - 3600000) },
    });

    // RBAC checks
    await request(app).get('/api/me/dashboard').expect(401);
    await request(app).get('/api/me/dashboard').set('Authorization', `Bearer ${signToken(librarianUser)}`).expect(403);
    await request(app).get('/api/librarian/overdue').set('Authorization', `Bearer ${signToken(reader1)}`).expect(403);
    await request(app).get('/api/librarian/overdue').set('Authorization', `Bearer ${signToken(adminUser)}`).expect(403);

    // Reader dashboard
    const dashRes = await request(app)
      .get('/api/me/dashboard')
      .set('Authorization', `Bearer ${signToken(reader1)}`)
      .expect(200);

    expect(dashRes.body.loans).toHaveLength(2);
    const l1 = dashRes.body.loans.find((l) => l.id === overdueLoan.id);
    const l2 = dashRes.body.loans.find((l) => l.id === activeLoan.id);
    expect(l1).toMatchObject({ isOverdue: true, canRenew: false });
    expect(l1.lateDays).toBeGreaterThanOrEqual(5);
    expect(l2).toMatchObject({ isOverdue: false, canRenew: true });
    expect(dashRes.body.reservations).toHaveLength(1);
    expect(dashRes.body.reservations[0].queuePosition).toBe(2);
    expect(dashRes.body.overdueFlags).toMatchObject({ hasOverdue: true, overdueCount: 1 });
    expect(dashRes.body.restrictions).toMatchObject({ borrowingBlocked: true, reservingBlocked: true });

    // Librarian overdue desk
    const overdueRes = await request(app)
      .get('/api/librarian/overdue')
      .set('Authorization', `Bearer ${signToken(librarianUser)}`)
      .expect(200);

    expect(overdueRes.body.total).toBe(1);
    expect(overdueRes.body.items[0]).toMatchObject({
      loanId: overdueLoan.id,
      reader: { id: reader1.id, email: 'r1@test.local', fullName: 'Reader One' },
      copy: { id: copy1.id, barcode: 'TEST-001-01' },
      title: { id: title1.id, title: 'Concurrency Patterns' },
    });
    expect(overdueRes.body.items[0].lateDays).toBeGreaterThanOrEqual(5);
  });

  it('PostgreSQL row locks serialize 2 concurrent checkouts on the same copy -> [201, 409]', async () => {
    const librarianJwt = signToken(librarianUser);
    const [r1, r2] = await Promise.all([
      request(app)
        .post('/api/loans/checkout')
        .set('Authorization', `Bearer ${librarianJwt}`)
        .send({ readerId: reader1.id, barcode: 'TEST-001-01' }),
      request(app)
        .post('/api/loans/checkout')
        .set('Authorization', `Bearer ${librarianJwt}`)
        .send({ readerId: reader2.id, barcode: 'TEST-001-01' }),
    ]);

    expect([r1.status, r2.status].sort((a, b) => a - b)).toEqual([201, 409]);
    const activeLoans = await prisma.loan.count({ where: { copyId: copy1.id, returnedAt: null } });
    expect(activeLoans).toBe(1);
  });

  it('PostgreSQL transaction serializes return + allocateNextHold in parallel with competing checkout', async () => {
    await prisma.bookCopy.update({ where: { id: copy1.id }, data: { status: 'Borrowed' } });
    await prisma.loan.create({
      data: {
        readerId: reader1.id,
        copyId: copy1.id,
        checkedOutAt: new Date(Date.now() - 4 * DAY_MS),
        dueAt: new Date(Date.now() + 10 * DAY_MS),
      },
    });
    const hold = await prisma.reservation.create({
      data: {
        readerId: reader2.id,
        titleId: title1.id,
        status: 'Pending',
        createdAt: new Date(Date.now() - 3600000),
      },
    });

    const librarianJwt = signToken(librarianUser);
    const [returnRes, checkoutRes] = await Promise.all([
      request(app)
        .post('/api/loans/return')
        .set('Authorization', `Bearer ${librarianJwt}`)
        .send({ barcode: 'TEST-001-01' }),
      request(app)
        .post('/api/loans/checkout')
        .set('Authorization', `Bearer ${librarianJwt}`)
        .send({ readerId: reader3.id, barcode: 'TEST-001-01' }),
    ]);

    expect(returnRes.status).toBe(200);
    expect(returnRes.body.copy.status).toBe('Reserved');
    expect(returnRes.body.hold).toMatchObject({ id: hold.id, status: 'Ready', readerId: reader2.id });
    expect(checkoutRes.status).toBe(409);

    const refreshedCopy = await prisma.bookCopy.findUnique({ where: { id: copy1.id } });
    const refreshedHold = await prisma.reservation.findUnique({ where: { id: hold.id } });
    expect(refreshedCopy.status).toBe('Reserved');
    expect(refreshedHold.status).toBe('Ready');
    expect(refreshedHold.heldCopyId).toBe(copy1.id);
  });
  it('Q2: canonical CRUD persists, duplicate codes match contract and legacy routes share data', async () => {
    const auth = 'Bearer ' + signToken(librarianUser);
    const body = { isbn: '9781000099003', title: 'Café Architecture', author: 'Test Author', category: 'CS', publicationYear: 2025 };
    const created = (await request(app).post('/api/books').set('Authorization', auth).send(body).expect(201)).body;
    await request(app).post('/api/books').set('Authorization', auth).send(body).expect(409)
      .expect(r => expect(r.body.error.code).toBe('ISBN_DUPLICATE'));
    await request(app).patch('/api/books/' + created.id).set('Authorization', auth)
      .send({ isbn: title1.isbn }).expect(409).expect(r => expect(r.body.error.code).toBe('ISBN_DUPLICATE'));
    await request(app).put('/api/v1/books/' + created.id).set('Authorization', auth)
      .send({ title: 'Café Architecture Updated' }).expect(200);
    expect((await prisma.bookTitle.findUnique({ where: { id: created.id } })).title).toBe('Café Architecture Updated');
    const found = (await request(app).get('/api/books').query({ q: 'CAFE', category: 'cs' }).expect(200)).body;
    expect(found.items.map(b => b.id)).toEqual([created.id]);
    const versioned = (await request(app).get('/api/v1/books').query({ q: 'café' }).expect(200)).body;
    expect(versioned.data.items.map(b => b.id)).toEqual([created.id]);
    const copy = (await request(app).post('/api/books/' + created.id + '/copies').set('Authorization', auth)
      .send({ barcode: 'Q2-001', shelfLocation: 'A-01' }).expect(201)).body;
    await request(app).post('/api/books/' + title2.id + '/copies').set('Authorization', auth)
      .send({ barcode: 'Q2-001', shelfLocation: 'A-01' }).expect(409)
      .expect(r => expect(r.body.error.code).toBe('BARCODE_DUPLICATE'));
    await request(app).patch('/api/v1/copies/' + copy.id).set('Authorization', auth)
      .send({ status: 'DAMAGED', shelfLocation: 'A-02' }).expect(200);
    const detail = (await request(app).get('/api/books/' + created.id).expect(200)).body;
    expect(detail).toMatchObject({ totalCopies: 1, damagedCopies: 1, availableCopies: 0 });
    const list = (await request(app).get('/api/v1/copies').query({ bookId: created.id }).expect(200)).body;
    expect(list.data.items).toHaveLength(1);
    expect(list.data.items[0]).toMatchObject({ id: copy.id, status: 'DAMAGED', shelfLocation: 'A-02' });
    await request(app).delete('/api/books/' + created.id).set('Authorization', auth).expect(409);
    await request(app).delete('/api/copies/' + copy.id).set('Authorization', auth).expect(204);
    await request(app).delete('/api/books/' + created.id).set('Authorization', auth).expect(200);
    await request(app).get('/api/books/' + created.id).expect(404);
    expect((await prisma.bookTitle.findUnique({ where: { id: created.id } })).isActive).toBe(false);
  });

  it('Q2: literal filters, sorting, pagination and invalid input boundaries', async () => {
    await prisma.bookCopy.update({ where: { id: copy1.id }, data: { status: 'Lost' } });
    const filtered = (await request(app).get('/api/books?available=true').expect(200)).body;
    expect(filtered.items.map(b => b.id)).toEqual([title2.id]);
    const page = (await request(app).get('/api/books?available=false&sort=year&page=1&pageSize=1').expect(200)).body;
    expect(page.items[0].id).toBe(title1.id);
    expect(page.pagination).toMatchObject({ total: 2, totalPages: 2 });
    const second = (await request(app).get('/api/books?sort=year&page=2&pageSize=1').expect(200)).body;
    expect(second.items[0].id).toBe(title2.id);
    const beyond = (await request(app).get('/api/books?page=3&pageSize=1').expect(200)).body;
    expect(beyond.items).toEqual([]);
    await request(app).get('/api/books?pageSize=100').expect(200);
    for (const query of ['page=0', 'page=1.5', 'pageSize=0', 'pageSize=101', 'page=1&page=2', 'q=a&q=b', 'sort=bad', 'available=maybe']) {
      await request(app).get('/api/books?' + query).expect(400);
    }
    const literal = (await request(app).get('/api/books').query({ q: '%' }).expect(200)).body;
    expect(literal.items).toEqual([]);
    await request(app).get('/api/books').query({ q: 'x'.repeat(151) }).expect(400);
    await request(app).get('/api/books').query({ q: 'x'.repeat(150) }).expect(200);
  });

  it('DEF-01: keyword pagination preserves total, ordering, filters and live copy counts', async () => {
    const q = '978100009900';
    const search = async (filters) => (await request(app).get('/api/books').query({ q, ...filters }).expect(200)).body;
    const first = await search({ sort: 'year', pageSize: 1 });
    expect(first.items.map(b => b.id)).toEqual([title1.id]);
    expect(first.pagination).toEqual({ page: 1, pageSize: 1, total: 2, totalPages: 2 });
    expect(first.items[0]).toMatchObject({ availableCopies: 1, totalCopies: 1 });
    const second = await search({ sort: 'year', pageSize: 1, page: 2 });
    expect(second.items.map(b => b.id)).toEqual([title2.id]);
    const beyond = await search({ pageSize: 1, page: 3 });
    expect(beyond.items).toEqual([]);
    expect(beyond.pagination.total).toBe(2);
    expect((await search({ category: 'cs' })).items.map(b => b.id)).toEqual([title1.id]);
    await prisma.bookCopy.update({ where: { id: copy1.id }, data: { status: 'Lost' } });
    expect((await search({ available: 'true' })).items.map(b => b.id)).toEqual([title2.id]);
    expect((await search({ available: 'false' })).items.find(b => b.id === title1.id)).toMatchObject({ lostCopies: 1, availableCopies: 0 });
  });

  it('Q2: BR-09 prevents state mutation/deletion of active or historical copies', async () => {
    const auth = 'Bearer ' + signToken(librarianUser);
    await request(app).post('/api/loans/checkout').set('Authorization', auth)
      .send({ readerId: reader1.id, barcode: copy1.barcode }).expect(201);
    await request(app).patch('/api/copies/' + copy1.id).set('Authorization', auth).send({ status: 'Lost' })
      .expect(409).expect(r => expect(r.body.error.code).toBe('COPY_IN_USE'));
    await request(app).delete('/api/v1/copies/' + copy1.id).set('Authorization', auth).expect(409);
    await request(app).post('/api/loans/return').set('Authorization', auth).send({ barcode: copy1.barcode }).expect(200);
    await request(app).delete('/api/copies/' + copy1.id).set('Authorization', auth)
      .expect(409).expect(r => expect(r.body.error.code).toBe('COPY_HAS_HISTORY'));
    await request(app).delete('/api/books/' + title1.id).set('Authorization', auth).expect(409);
    expect(await prisma.bookCopy.count({ where: { id: copy1.id } })).toBe(1);
  });

  it('Q2: concurrent title deletion versus copy creation never leaves active copy under inactive title', async () => {
    const auth = 'Bearer ' + signToken(librarianUser);
    const title = await prisma.bookTitle.create({ data: { isbn: '9781000099010', title: 'Race', author: 'A', category: 'CS', publicationYear: 2024 } });
    const results = await Promise.all([
      request(app).delete('/api/books/' + title.id).set('Authorization', auth),
      request(app).post('/api/books/' + title.id + '/copies').set('Authorization', auth).send({ barcode: 'RACE-Q2', shelfLocation: 'T-01' }),
    ]);
    expect([[200, 404], [409, 201]]).toContainEqual(results.map(r => r.status));
    const stored = await prisma.bookTitle.findUnique({ where: { id: title.id }, include: { copies: true } });
    expect(stored.isActive).toBe(stored.copies.length === 1);
  });

  it('Q3: real FIFO, owner-only cancel, identity from token and legacy pickup', async () => {
    const librarianAuth = 'Bearer ' + signToken(librarianUser);
    const a2 = 'Bearer ' + signToken(reader2);
    const a3 = 'Bearer ' + signToken(reader3);
    await request(app).post('/api/loans/checkout').set('Authorization', librarianAuth)
      .send({ readerId: reader1.id, barcode: copy1.barcode }).expect(201);
    const first = (await request(app).post('/api/v1/reservations').set('Authorization', a2)
      .send({ readerId: reader1.id, bookId: title1.id }).expect(201)).body.data;
    expect(first).toMatchObject({ readerId: reader2.id, queuePosition: 1, status: 'PENDING' });
    const second = (await request(app).post('/api/reservations').set('Authorization', a3)
      .send({ titleId: title1.id, readerId: reader1.id }).expect(201)).body;
    expect(second).toMatchObject({ reservation: { readerId: reader3.id }, queuePosition: 2 });
    const queue = (await request(app).get('/api/reservations/queue').set('Authorization', librarianAuth).expect(200)).body.items;
    expect(queue.map(h => h.queuePosition)).toEqual([1, 2]);
    const mine = (await request(app).get('/api/v1/reservations').query({ readerId: reader3.id }).set('Authorization', a2).expect(200)).body.data.items;
    expect(mine.map(h => h.readerId)).toEqual([reader2.id]);
    await request(app).delete('/api/v1/reservations/' + first.id).set('Authorization', a3).expect(403);
    await request(app).post('/api/loans/return').set('Authorization', librarianAuth).send({ barcode: copy1.barcode }).expect(200);
    const ready = await prisma.reservation.findUnique({ where: { id: first.id } });
    expect(ready.status).toBe('Ready');
    expect(ready.expiresAt - ready.readyAt).toBe(72 * 3600000);
    await request(app).delete('/api/v1/reservations/' + first.id).set('Authorization', a2).expect(200);
    const next = await prisma.reservation.findUnique({ where: { id: second.reservation.id } });
    expect(next).toMatchObject({ status: 'Ready', heldCopyId: copy1.id });
    await request(app).post('/api/loans/checkout').set('Authorization', librarianAuth)
      .send({ readerId: reader2.id, barcode: copy1.barcode }).expect(409);
    await request(app).post('/api/v1/reservations/' + next.id + '/pickup').set('Authorization', librarianAuth).expect(200);
    expect((await prisma.reservation.findUnique({ where: { id: next.id } })).status).toBe('Fulfilled');
    expect((await prisma.bookCopy.findUnique({ where: { id: copy1.id } })).status).toBe('Borrowed');
    expect(await prisma.loan.count({ where: { copyId: copy1.id, readerId: reader3.id, returnedAt: null } })).toBe(1);
    await request(app).post('/api/v1/reservations/' + next.id + '/pickup').set('Authorization', librarianAuth).expect(409);
  });

  it('Q3: concurrent duplicate and active reservation limit are serialized', async () => {
    const auth = 'Bearer ' + signToken(reader2);
    const third = await prisma.bookTitle.create({ data: { isbn: '9781000099012', title: 'Third', author: 'A', category: 'CS', publicationYear: 2024 } });
    await prisma.bookCopy.updateMany({ data: { status: 'Borrowed' } });
    await prisma.bookCopy.create({ data: { titleId: third.id, barcode: 'Q3-THIRD', shelfLocation: 'T-03', status: 'Borrowed' } });
    const place = titleId => request(app).post('/api/reservations').set('Authorization', auth).send({ titleId });
    const duplicate = await Promise.all([place(title1.id), place(title1.id)]);
    expect(duplicate.map(r => r.status).sort()).toEqual([201, 422]);
    expect(duplicate.find(r => r.status === 422).body.error.code).toBe('RESERVATION_DUPLICATE');
    const last = await Promise.all([place(title2.id), place(third.id)]);
    expect(last.map(r => r.status).sort()).toEqual([201, 422]);
    expect(last.find(r => r.status === 422).body.error.code).toBe('RESERVATION_LIMIT');
    expect(await prisma.reservation.count({ where: { readerId: reader2.id, status: 'Pending' } })).toBe(2);
  });

  it('Q3: expiry boundary and idempotent reallocation skip ineligible head', async () => {
    const { sweepExpiredHolds } = await import('../../services/reservations.js');
    const { loansService } = await import('../../src/modules/loans/loans.service.js');
    const deadline = new Date('2026-11-30T12:00:00Z');
    await prisma.bookCopy.update({ where: { id: copy1.id }, data: { status: 'Reserved' } });
    const current = await prisma.reservation.create({ data: { readerId: reader1.id, titleId: title1.id, heldCopyId: copy1.id,
      status: 'Ready', readyAt: new Date(deadline - 72 * 3600000), expiresAt: deadline, createdAt: new Date(deadline - 80 * 3600000) } });
    const head = await prisma.reservation.create({ data: { readerId: reader2.id, titleId: title1.id, status: 'Pending', createdAt: new Date(deadline - 70 * 3600000) } });
    const next = await prisma.reservation.create({ data: { readerId: reader3.id, titleId: title1.id, status: 'Pending', createdAt: new Date(deadline - 69 * 3600000) } });
    await prisma.user.update({ where: { id: reader2.id }, data: { isActive: false } });
    expect((await sweepExpiredHolds(new Date(deadline - 1))).expired).toBe(0);
    await expect(loansService.checkout({ readerId: reader1.id, copyId: copy1.id }, deadline)).rejects.toMatchObject({ code: 'HOLD_NOT_ELIGIBLE' });
    expect((await sweepExpiredHolds(deadline)).expired).toBe(1);
    expect((await prisma.reservation.findUnique({ where: { id: current.id } })).status).toBe('Expired');
    expect((await prisma.reservation.findUnique({ where: { id: head.id } })).status).toBe('Pending');
    const assigned = await prisma.reservation.findUnique({ where: { id: next.id } });
    expect(assigned).toMatchObject({ status: 'Ready', heldCopyId: copy1.id });
    expect(assigned.expiresAt - deadline).toBe(72 * 3600000);
    expect((await sweepExpiredHolds(deadline)).expired).toBe(0);
    await loansService.checkout({ readerId: reader3.id, copyId: copy1.id }, new Date(assigned.expiresAt - 1));
    expect((await prisma.reservation.findUnique({ where: { id: next.id } })).status).toBe('Fulfilled');
  });

  it('Q3: cancellation of the only Ready hold releases the physical copy', async () => {
    const now = new Date();
    await prisma.bookCopy.update({ where: { id: copy1.id }, data: { status: 'Reserved' } });
    const ready = await prisma.reservation.create({ data: { readerId: reader2.id, titleId: title1.id, heldCopyId: copy1.id,
      status: 'Ready', readyAt: now, expiresAt: new Date(now.getTime() + 72 * 3600000) } });
    const auth = 'Bearer ' + signToken(reader2);
    await request(app).delete('/api/reservations/' + ready.id).set('Authorization', auth).expect(200);
    await request(app).delete('/api/reservations/' + ready.id).set('Authorization', auth).expect(409);
    expect((await prisma.bookCopy.findUnique({ where: { id: copy1.id } })).status).toBe('Available');
    expect((await prisma.reservation.findUnique({ where: { id: ready.id } })).status).toBe('Cancelled');
  });

  it('Q4: validates admin DTOs without mutating records and persists a valid email/status update', async () => {
    const auth = 'Bearer ' + signToken(adminUser);
    const endpoint = '/api/users/' + reader1.id;
    for (const data of [{ isActive: 'false' }, { fullName: 'x'.repeat(161) }, { fullName: '' }, { email: 'bad@' }]) {
      await request(app).patch(endpoint).set('Authorization', auth).send(data).expect(400)
        .expect(r => expect(r.body.error.code).toBe('VALIDATION_ERROR'));
    }
    const original = await prisma.user.findUnique({ where: { id: reader1.id } });
    expect(original.isActive).toBe(true);
    expect(original.email).toBe(reader1.email);
    for (const query of ['page=0','pageSize=101','page=1.5','page=1&page=2','role=Unknown','isActive=no','search=a&search=b']) {
      await request(app).get('/api/users?' + query).set('Authorization', auth).expect(400);
    }
    const updated = await request(app).patch(endpoint).set('Authorization', auth)
      .send({ email: 'UPDATED@example.test', isActive: false }).expect(200);
    expect(updated.body.user).toMatchObject({ email: 'updated@example.test', isActive: false });
    expect(JSON.stringify(updated.body)).not.toContain('passwordHash');
    const stored = await prisma.user.findUnique({ where: { id: reader1.id } });
    expect(stored.email).toBe('updated@example.test');
    expect(stored.isActive).toBe(false);
    await request(app).get('/api/auth/me').set('Authorization', 'Bearer ' + signToken(reader1)).expect(401);
    await request(app).patch(endpoint).set('Authorization', auth).send({ email: reader2.email }).expect(409);
    expect((await prisma.user.findUnique({ where: { id: reader1.id } })).email).toBe('updated@example.test');
  });

  it('TC-11: title field boundaries reject invalid writes and persist valid limits', async () => {
    const auth = 'Bearer ' + signToken(librarianUser);
    const endpoint = '/api/books/' + title1.id;
    for (const [field, max] of [['isbn',32],['title',300],['author',300],['category',100],['publisher',160]]) {
      for (const value of ['', 'x'.repeat(max+1)]) {
        await request(app).patch(endpoint).set('Authorization',auth).send({[field]:value}).expect(400);
      }
      for (const value of ['x', 'x'.repeat(max)]) {
        await request(app).patch(endpoint).set('Authorization',auth).send({[field]:value}).expect(200);
        expect((await prisma.bookTitle.findUnique({where:{id:title1.id}}))[field]).toBe(value);
      }
    }
    for (const publicationYear of [0,2101,1.5]) {
      await request(app).patch(endpoint).set('Authorization',auth).send({publicationYear}).expect(400);
    }
    for (const publicationYear of [1,2100]) {
      await request(app).patch(endpoint).set('Authorization',auth).send({publicationYear}).expect(200);
    }
    expect((await prisma.bookTitle.findUnique({where:{id:title1.id}})).publicationYear).toBe(2100);
  });

  it('TC-12/13: active hold alone blocks title deactivation; terminal hold permits it', async () => {
    const auth = 'Bearer ' + signToken(librarianUser);
    await prisma.bookCopy.delete({where:{id:copy1.id}});
    const hold = await prisma.reservation.create({data:{readerId:reader2.id,titleId:title1.id,status:'Pending'}});
    await request(app).delete('/api/books/'+title1.id).set('Authorization',auth).expect(409)
      .expect(r=>expect(r.body.error.code).toBe('TITLE_IN_USE'));
    expect((await prisma.bookTitle.findUnique({where:{id:title1.id}})).isActive).toBe(true);
    await prisma.reservation.update({where:{id:hold.id},data:{status:'Cancelled'}});
    await request(app).delete('/api/books/'+title1.id).set('Authorization',auth).expect(200);
    await request(app).get('/api/books/'+title1.id).expect(404);
  });

  it('TC-14/15/16/17/18: inventory bounds, counters, reserved guard and deletion', async () => {
    const auth = 'Bearer ' + signToken(librarianUser);
    const endpoint = '/api/books/'+title1.id+'/copies';
    for (const [field,max] of [['barcode',80],['shelfLocation',100]]) {
      for (const value of ['', 'x'.repeat(max+1)]) {
        await request(app).post(endpoint).set('Authorization',auth).send({barcode:'NEW',shelfLocation:'S',[field]:value}).expect(400);
      }
    }
    const created=(await request(app).post(endpoint).set('Authorization',auth).send({barcode:'b'.repeat(80),shelfLocation:'s'.repeat(100)}).expect(201)).body;
    expect(created.status).toBe('Available');
    await request(app).patch('/api/copies/'+created.id).set('Authorization',auth).send({status:'Borrowed'}).expect(422);
    await request(app).patch('/api/copies/'+created.id).set('Authorization',auth).send({status:'Damaged',shelfLocation:'Z',conditionNotes:'repair'}).expect(200);
    const detail=(await request(app).get('/api/books/'+title1.id).expect(200)).body;
    expect(detail).toMatchObject({totalCopies:2,availableCopies:1,damagedCopies:1,shelfLocations:['T-01','Z']});
    await prisma.bookCopy.update({where:{id:copy1.id},data:{status:'Reserved'}});
    await request(app).delete('/api/copies/'+copy1.id).set('Authorization',auth).expect(409);
    await request(app).delete('/api/copies/'+created.id).set('Authorization',auth).expect(204);
    expect(await prisma.bookCopy.count({where:{id:created.id}})).toBe(0);
  });

  it('TC-19/20/21/22: search all fields, literal wildcard, filters and page limits', async () => {
    await prisma.bookTitle.update({where:{id:title1.id},data:{title:'Caf\u00e9 100%_literal',author:'UniqueAuthor',category:'UniqueCategory'}});
    for (const q of ['CAFE','uniqueauthor','uniquecategory',title1.isbn,'%_']) {
      const result=(await request(app).get('/api/books').query({q}).expect(200)).body;
      expect(result.items.map(b=>b.id)).toEqual([title1.id]);
    }
    for (const q of ['no-match-xyz','_missing']) {
      expect((await request(app).get('/api/books').query({q}).expect(200)).body.items).toEqual([]);
    }
    expect((await request(app).get('/api/books').query({category:'uniquecategory',available:'true',sort:'title'}).expect(200)).body.items.map(b=>b.id)).toEqual([title1.id]);
    expect((await request(app).get('/api/books?page=1000000&pageSize=100').expect(200)).body.items).toEqual([]);
    await request(app).get('/api/books?page=1000001').expect(400);
  });
  it('QC3 TC-25/30: reservation rejection decision rules preserve database state', async () => {
    const auth = 'Bearer ' + signToken(reader2);
    const place = () => request(app).post('/api/reservations').set('Authorization', auth).send({titleId:title1.id});
    const reject = async (code) => {
      const before = await prisma.reservation.findMany({orderBy:{id:'asc'}});
      const copies = await prisma.bookCopy.findMany({orderBy:{id:'asc'}});
      await place().expect(422).expect(r=>expect(r.body.error.code).toBe(code));
      expect(await prisma.reservation.findMany({orderBy:{id:'asc'}})).toEqual(before);
      expect(await prisma.bookCopy.findMany({orderBy:{id:'asc'}})).toEqual(copies);
    };
    await reject('COPY_AVAILABLE');
    await prisma.bookCopy.update({where:{id:copy1.id},data:{status:'Damaged'}});
    await reject('NO_CIRCULATING_COPY');
    await prisma.bookCopy.update({where:{id:copy1.id},data:{status:'Available'}});
    const staff = 'Bearer ' + signToken(librarianUser);
    await request(app).post('/api/loans/checkout').set('Authorization',staff).send({readerId:reader2.id,barcode:copy1.barcode}).expect(201);
    await reject('TITLE_ALREADY_BORROWED');
    await prisma.loan.updateMany({where:{readerId:reader2.id},data:{dueAt:new Date(Date.now()-DAY_MS)}});
    await reject('READER_OVERDUE');
    await prisma.user.update({where:{id:reader2.id},data:{isActive:false}});
    await place().expect(401);
    expect(await prisma.reservation.count()).toBe(0);
  });

  it('QC3 TC-30/31: Ready duplicate and mixed active limit; terminal holds do not count', async () => {
    const auth = 'Bearer ' + signToken(reader2);
    const third = await prisma.bookTitle.create({data:{isbn:'9781000099033',title:'Third QC3',author:'A',category:'CS',publicationYear:2024}});
    await prisma.bookCopy.updateMany({data:{status:'Borrowed'}});
    await prisma.bookCopy.create({data:{titleId:third.id,barcode:'QC3-THIRD',shelfLocation:'T-03',status:'Borrowed'}});
    await prisma.bookCopy.update({where:{id:copy1.id},data:{status:'Reserved'}});
    const now = new Date();
    const ready = await prisma.reservation.create({data:{readerId:reader2.id,titleId:title1.id,heldCopyId:copy1.id,status:'Ready',readyAt:now,expiresAt:new Date(now.getTime()+72*3600000)}});
    const place = titleId => request(app).post('/api/reservations').set('Authorization',auth).send({titleId});
    await place(title1.id).expect(422).expect(r=>expect(r.body.error.code).toBe('RESERVATION_DUPLICATE'));
    await place(title2.id).expect(201);
    await place(third.id).expect(422).expect(r=>expect(r.body.error.code).toBe('RESERVATION_LIMIT'));
    expect(await prisma.reservation.count()).toBe(2);
    await request(app).delete('/api/reservations/'+ready.id).set('Authorization',auth).expect(200);
    await place(third.id).expect(201);
    expect(await prisma.reservation.count({where:{readerId:reader2.id,status:{in:['Pending','Ready']}}})).toBe(2);
  });
});
