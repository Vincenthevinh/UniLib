import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const testSecret = 'unit-test-secret-at-least-32-characters';
process.env.JWT_SECRET = testSecret;

const readerId = '11111111-1111-4111-8111-111111111111';
const librarianId = '22222222-2222-4222-8222-222222222222';
const adminId = '33333333-3333-4333-8333-333333333333';
const titleId = '44444444-4444-4444-8444-444444444444';
const copyId = '55555555-5555-4555-8555-555555555555';
const loanId = '66666666-6666-4666-8666-666666666666';
const holdId = '77777777-7777-4777-8777-777777777777';

const passwordHash = bcrypt.hashSync('UniLibDemo!2026', 4);

const tx = {
  $queryRawUnsafe: jest.fn().mockResolvedValue([]),
  user: { findUnique: jest.fn() },
  bookTitle: { findUnique: jest.fn(), update: jest.fn() },
  bookCopy: {
    findUnique: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  loan: {
    count: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  reservation: {
    count: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};

const mockPrisma = {
  $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  $queryRawUnsafe: jest.fn().mockResolvedValue([{ total: 1, ids: [titleId] }]),
  $transaction: jest.fn(async (fn) => fn(tx)),
  user: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  bookTitle: {
    count: jest.fn(),
    findMany: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  bookCopy: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  loan: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
  reservation: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
};

jest.unstable_mockModule('../../db.js', () => ({ prisma: mockPrisma }));

const { app } = await import('../../app.js');
const request = (await import('supertest')).default;

function tokenFor(sub, role) {
  return jwt.sign({ sub, role, jti: randomUUID() }, testSecret, { algorithm: 'HS256' });
}

function assertErrorEnvelope(res, expectedStatus, expectedCode) {
  expect(res.status).toBe(expectedStatus);
  expect(Object.keys(res.body)).toEqual(['error']);
  expect(res.body.error).toMatchObject({
    code: expectedCode,
    message: expect.any(String),
  });
  expect(Object.hasOwn(res.body.error, 'details')).toBe(true);
  expect(JSON.stringify(res.body)).not.toMatch(/stack|prisma|postgresql:\/\//i);
}

const usersById = {
  [readerId]: {
    id: readerId,
    username: 'reader1',
    email: 'reader1@unilib.edu.vn',
    fullName: 'Reader One',
    role: 'Reader',
    isActive: true,
    passwordHash,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  },
  [librarianId]: {
    id: librarianId,
    username: 'librarian1',
    email: 'librarian1@unilib.edu.vn',
    fullName: 'Librarian One',
    role: 'Librarian',
    isActive: true,
    passwordHash,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  },
  [adminId]: {
    id: adminId,
    username: 'admin',
    email: 'admin@unilib.edu.vn',
    fullName: 'Admin One',
    role: 'Administrator',
    isActive: true,
    passwordHash,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  },
};

const bookObj = {
  id: titleId,
  isbn: '9781000009991',
  title: 'Design Patterns',
  author: 'GoF',
  category: 'Software',
  publisher: null,
  publicationYear: 1994,
  isActive: true,
  copies: [
    {
      id: copyId,
      titleId,
      barcode: 'UNI-001-01',
      shelfLocation: 'S-01',
      status: 'Available',
      conditionNotes: null,
    },
  ],
};

beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = testSecret;

  mockPrisma.user.findUnique.mockImplementation(async ({ where }) => {
    if (where?.id) return usersById[where.id] || null;
    if (where?.username === 'reader1') return usersById[readerId];
    if (where?.username === 'librarian1') return usersById[librarianId];
    if (where?.username === 'admin') return usersById[adminId];
    return null;
  });
  mockPrisma.user.findFirst.mockImplementation(async ({ where }) => {
    const u = where?.username;
    if (u === 'reader1' || where?.OR?.some((c) => c.username === 'reader1')) return usersById[readerId];
    if (u === 'librarian1' || where?.OR?.some((c) => c.username === 'librarian1')) return usersById[librarianId];
    if (u === 'admin' || where?.OR?.some((c) => c.username === 'admin')) return usersById[adminId];
    return null;
  });
  mockPrisma.user.count.mockResolvedValue(3);
  mockPrisma.user.findMany.mockResolvedValue(Object.values(usersById));
  mockPrisma.user.create.mockImplementation(async ({ data }) => ({
    id: '88888888-8888-4888-8888-888888888888',
    username: data.username,
    email: data.email,
    fullName: data.fullName,
    role: data.role,
    isActive: data.isActive ?? true,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  }));
  mockPrisma.user.update.mockImplementation(async ({ where, data }) => ({
    ...usersById[where.id],
    ...data,
  }));

  mockPrisma.bookTitle.count.mockResolvedValue(1);
  mockPrisma.bookTitle.findMany.mockResolvedValue([bookObj]);
  mockPrisma.bookTitle.findFirst.mockResolvedValue(bookObj);
  mockPrisma.bookTitle.findUnique.mockResolvedValue(bookObj);
  mockPrisma.bookTitle.create.mockResolvedValue({ ...bookObj, copies: [] });
  mockPrisma.bookTitle.update.mockResolvedValue({ ...bookObj, title: 'Updated Title', copies: [] });

  mockPrisma.bookCopy.count.mockResolvedValue(0);
  mockPrisma.bookCopy.findMany.mockResolvedValue(bookObj.copies);
  mockPrisma.bookCopy.findUnique.mockResolvedValue(bookObj.copies[0]);
  mockPrisma.bookCopy.create.mockResolvedValue(bookObj.copies[0]);
  mockPrisma.bookCopy.update.mockResolvedValue({ ...bookObj.copies[0], shelfLocation: 'S-12' });
  mockPrisma.bookCopy.delete.mockResolvedValue({ id: copyId });

  const overdueDueAt = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const futureDueAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  mockPrisma.loan.count.mockResolvedValue(0);
  mockPrisma.loan.findMany.mockResolvedValue([
    {
      id: loanId,
      readerId,
      copyId,
      checkedOutAt: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000),
      dueAt: overdueDueAt,
      returnedAt: null,
      renewedAt: null,
      reader: { id: readerId, username: 'reader1', fullName: 'Reader One', email: 'reader1@unilib.edu.vn' },
      copy: {
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        shelfLocation: 'S-01',
        status: 'Borrowed',
        title: { id: titleId, title: 'Design Patterns', author: 'GoF', isbn: '9781000009991' },
      },
    },
  ]);
  mockPrisma.loan.findUnique.mockResolvedValue({
    id: loanId,
    readerId,
    copyId,
    checkedOutAt: new Date(),
    dueAt: futureDueAt,
    returnedAt: null,
    renewedAt: null,
    copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
  });

  mockPrisma.reservation.count.mockResolvedValue(0);
  mockPrisma.reservation.findMany.mockResolvedValue([]);
  mockPrisma.reservation.findUnique.mockResolvedValue({
    id: holdId,
    readerId,
    titleId,
    heldCopyId: null,
    status: 'Pending',
  });

  tx.user.findUnique.mockResolvedValue(usersById[readerId]);
  tx.bookTitle.findUnique.mockResolvedValue(bookObj);
  tx.bookTitle.update.mockResolvedValue({ ...bookObj, copies: [] });
  tx.bookCopy.findUnique.mockResolvedValue({
    id: copyId,
    titleId,
    barcode: 'UNI-001-01',
    shelfLocation: 'S-01',
    status: 'Available',
    conditionNotes: null,
    title: { id: titleId, title: 'Design Patterns', isbn: '9781000009991', isActive: true },
  });
  tx.bookCopy.count.mockResolvedValue(0);
  tx.bookCopy.update.mockImplementation(async ({ where, data }) => ({
    id: where.id,
    titleId,
    barcode: 'UNI-001-01',
    shelfLocation: 'S-01',
    status: 'Available',
    ...data,
  }));
  tx.loan.count.mockResolvedValue(0);
  tx.loan.findFirst.mockResolvedValue(null);
  tx.loan.findUnique.mockResolvedValue({
    id: loanId,
    readerId,
    copyId,
    dueAt: futureDueAt,
    returnedAt: null,
    renewedAt: null,
    copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
  });
  tx.loan.create.mockImplementation(async ({ data }) => ({ id: loanId, ...data }));
  tx.loan.update.mockImplementation(async ({ where, data }) => ({
    id: where.id,
    readerId,
    copyId,
    dueAt: futureDueAt,
    ...data,
  }));
  tx.reservation.count.mockResolvedValue(0);
  tx.reservation.findFirst.mockResolvedValue(null);
  tx.reservation.findUnique.mockResolvedValue({
    id: holdId,
    readerId,
    titleId,
    heldCopyId: null,
    status: 'Pending',
  });
  tx.reservation.findMany.mockResolvedValue([{ id: holdId }]);
  tx.reservation.create.mockResolvedValue({
    id: holdId,
    readerId,
    titleId,
    status: 'Pending',
    createdAt: new Date(),
  });
  tx.reservation.update.mockImplementation(async ({ where, data }) => ({
    id: where.id,
    readerId,
    titleId,
    ...data,
  }));
});

describe('W3-VC3 Contract Parity (/api vs /api/v1) & Error Envelopes', () => {
  it('Auth endpoints return matching status and contract keys on /api and /api/v1', async () => {
    const readerToken = tokenFor(readerId, 'Reader');

    const [loginApi, loginV1] = await Promise.all([
      request(app).post('/api/auth/login').send({ username: 'reader1', password: 'UniLibDemo!2026' }),
      request(app).post('/api/v1/auth/login').send({ username: 'reader1', password: 'UniLibDemo!2026' }),
    ]);
    expect(loginApi.status).toBe(200);
    expect(loginV1.status).toBe(200);
    expect(Object.keys(loginApi.body).sort()).toEqual(Object.keys(loginV1.body).sort());
    expect(loginV1.body.user).toEqual(loginApi.body.user);

    const [meApi, meV1] = await Promise.all([
      request(app).get('/api/auth/me').set('Authorization', `Bearer ${readerToken}`),
      request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${readerToken}`),
    ]);
    expect(meApi.status).toBe(200);
    expect(meV1.status).toBe(200);
    expect(meV1.body).toEqual(meApi.body);

    const [logoutApi, logoutV1] = await Promise.all([
      request(app).post('/api/auth/logout').set('Authorization', `Bearer ${readerToken}`),
      request(app).post('/api/v1/auth/logout').set('Authorization', `Bearer ${readerToken}`),
    ]);
    expect(logoutApi.status).toBe(200);
    expect(logoutV1.status).toBe(200);
    expect(logoutV1.body).toEqual(logoutApi.body);
  });

  it('Users endpoints return matching status and payload on /api and /api/v1', async () => {
    const adminToken = tokenFor(adminId, 'Administrator');

    const [listApi, listV1] = await Promise.all([
      request(app).get('/api/users').set('Authorization', `Bearer ${adminToken}`),
      request(app).get('/api/v1/users').set('Authorization', `Bearer ${adminToken}`),
    ]);
    expect(listApi.status).toBe(200);
    expect(listV1.status).toBe(200);
    expect(listV1.body).toEqual(listApi.body);

    const newUser = {
      username: 'newreader9',
      email: 'newreader9@unilib.edu.vn',
      fullName: 'New Reader',
      password: 'Password123!',
      role: 'Reader',
    };
    const [createApi, createV1] = await Promise.all([
      request(app).post('/api/users').set('Authorization', `Bearer ${adminToken}`).send(newUser),
      request(app).post('/api/v1/users').set('Authorization', `Bearer ${adminToken}`).send(newUser),
    ]);
    expect(createApi.status).toBe(201);
    expect(createV1.status).toBe(201);
    expect(createV1.body).toEqual(createApi.body);

    const [patchApi, patchV1] = await Promise.all([
      request(app).patch(`/api/users/${readerId}/status`).set('Authorization', `Bearer ${adminToken}`).send({ isActive: false }),
      request(app).patch(`/api/v1/users/${readerId}/status`).set('Authorization', `Bearer ${adminToken}`).send({ isActive: false }),
    ]);
    expect(patchApi.status).toBe(200);
    expect(patchV1.status).toBe(200);
    expect(patchV1.body).toEqual(patchApi.body);
  });

  it('Books and Copies endpoints expose matching contract fields on /api and /api/v1', async () => {
    const librarianToken = tokenFor(librarianId, 'Librarian');

    const [listApi, listV1] = await Promise.all([
      request(app).get('/api/books?q=Design'),
      request(app).get('/api/v1/books?q=Design'),
    ]);
    expect(listApi.status).toBe(200);
    expect(listV1.status).toBe(200);
    expect(listV1.body.items).toEqual(listApi.body.items);
    expect(listV1.body.pagination).toMatchObject(listApi.body.pagination);

    const [getApi, getV1] = await Promise.all([
      request(app).get(`/api/books/${titleId}`),
      request(app).get(`/api/v1/books/${titleId}`),
    ]);
    expect(getApi.status).toBe(200);
    expect(getV1.status).toBe(200);
    expect(getV1.body).toMatchObject(getApi.body);

    const bookPayload = {
      isbn: '9781000009992',
      title: 'Clean Architecture',
      author: 'Robert C. Martin',
      category: 'Software',
      publicationYear: 2017,
    };
    const [createApi, createV1] = await Promise.all([
      request(app).post('/api/books').set('Authorization', `Bearer ${librarianToken}`).send(bookPayload),
      request(app).post('/api/v1/books').set('Authorization', `Bearer ${librarianToken}`).send(bookPayload),
    ]);
    expect(createApi.status).toBe(201);
    expect(createV1.status).toBe(201);
    expect(createV1.body).toMatchObject(createApi.body);

    const [patchBookApi, patchBookV1] = await Promise.all([
      request(app).patch(`/api/books/${titleId}`).set('Authorization', `Bearer ${librarianToken}`).send({ title: 'Updated Title' }),
      request(app).patch(`/api/v1/books/${titleId}`).set('Authorization', `Bearer ${librarianToken}`).send({ title: 'Updated Title' }),
    ]);
    expect(patchBookApi.status).toBe(200);
    expect(patchBookV1.status).toBe(200);
    expect(patchBookV1.body).toMatchObject(patchBookApi.body);

    const [patchCopyApi, patchCopyV1] = await Promise.all([
      request(app).patch(`/api/copies/${copyId}`).set('Authorization', `Bearer ${librarianToken}`).send({ shelfLocation: 'S-12' }),
      request(app).patch(`/api/v1/copies/${copyId}`).set('Authorization', `Bearer ${librarianToken}`).send({ shelfLocation: 'S-12' }),
    ]);
    expect(patchCopyApi.status).toBe(200);
    expect(patchCopyV1.status).toBe(200);
    expect(patchCopyV1.body).toMatchObject({
      id: patchCopyApi.body.id,
      barcode: patchCopyApi.body.barcode,
      shelfLocation: patchCopyApi.body.shelfLocation,
    });
  });

  it('Loans and Reservations endpoints return matching status and contract fields on /api and /api/v1', async () => {
    const librarianToken = tokenFor(librarianId, 'Librarian');
    const readerToken = tokenFor(readerId, 'Reader');

    const [checkoutApi, checkoutV1] = await Promise.all([
      request(app).post('/api/loans/checkout').set('Authorization', `Bearer ${librarianToken}`).send({ readerId, barcode: 'UNI-001-01' }),
      request(app).post('/api/v1/loans/checkout').set('Authorization', `Bearer ${librarianToken}`).send({ readerId, barcode: 'UNI-001-01' }),
    ]);
    expect(checkoutApi.status).toBe(201);
    expect(checkoutV1.status).toBe(201);
    expect(Object.keys(checkoutV1.body).sort()).toEqual(Object.keys(checkoutApi.body).sort());

    const [overdueApi, overdueV1] = await Promise.all([
      request(app).get('/api/loans/overdue').set('Authorization', `Bearer ${librarianToken}`),
      request(app).get('/api/v1/loans/overdue').set('Authorization', `Bearer ${librarianToken}`),
    ]);
    expect(overdueApi.status).toBe(200);
    expect(overdueV1.status).toBe(200);
    expect(overdueV1.body).toEqual(overdueApi.body);

    const [renewApi, renewV1] = await Promise.all([
      request(app).post(`/api/loans/${loanId}/renew`).set('Authorization', `Bearer ${readerToken}`).send({}),
      request(app).post(`/api/v1/loans/${loanId}/renew`).set('Authorization', `Bearer ${readerToken}`).send({}),
    ]);
    expect(renewApi.status).toBe(200);
    expect(renewV1.status).toBe(200);
    expect(Object.keys(renewV1.body).sort()).toEqual(Object.keys(renewApi.body).sort());

    tx.bookCopy.findUnique.mockResolvedValueOnce({
      id: copyId,
      titleId,
      barcode: 'UNI-001-01',
      status: 'Borrowed',
      conditionNotes: null,
      title: { id: titleId, title: 'Design Patterns', isbn: '9781000009991' },
    }).mockResolvedValueOnce({
      id: copyId,
      titleId,
      barcode: 'UNI-001-01',
      status: 'Borrowed',
      conditionNotes: null,
      title: { id: titleId, title: 'Design Patterns', isbn: '9781000009991' },
    });
    tx.loan.findFirst.mockResolvedValue({ id: loanId, readerId, copyId, returnedAt: null });

    const [returnApi, returnV1] = await Promise.all([
      request(app).post('/api/loans/return').set('Authorization', `Bearer ${librarianToken}`).send({ barcode: 'UNI-001-01' }),
      request(app).post('/api/v1/loans/return').set('Authorization', `Bearer ${librarianToken}`).send({ barcode: 'UNI-001-01' }),
    ]);
    expect(returnApi.status).toBe(200);
    expect(returnV1.status).toBe(200);
    expect(Object.keys(returnV1.body).sort()).toEqual(Object.keys(returnApi.body).sort());

    tx.bookCopy.count.mockImplementation(async ({ where }) => (where?.status === 'Available' ? 0 : 1));
    tx.reservation.findFirst.mockResolvedValue(null);
    const [reserveApi, reserveV1] = await Promise.all([
      request(app).post('/api/reservations').set('Authorization', `Bearer ${readerToken}`).send({ titleId }),
      request(app).post('/api/v1/reservations').set('Authorization', `Bearer ${readerToken}`).send({ titleId }),
    ]);
    expect(reserveApi.status).toBe(201);
    expect(reserveV1.status).toBe(201);
    expect(reserveV1.body.queuePosition).toBe(reserveApi.body.queuePosition);
    expect(reserveV1.body.id).toBe(reserveApi.body.reservation.id);
  });

  it('Dashboard aliases (/api/me/dashboard, /api/librarian/overdue) pass RBAC and match /api/dashboard/* & /api/v1/dashboard/*', async () => {
    const readerToken = tokenFor(readerId, 'Reader');
    const librarianToken = tokenFor(librarianId, 'Librarian');
    const adminToken = tokenFor(adminId, 'Administrator');

    // /api/me/dashboard RBAC
    assertErrorEnvelope(await request(app).get('/api/me/dashboard'), 401, 'UNAUTHENTICATED');
    assertErrorEnvelope(await request(app).get('/api/me/dashboard').set('Authorization', `Bearer ${librarianToken}`), 403, 'FORBIDDEN');
    assertErrorEnvelope(await request(app).get('/api/me/dashboard').set('Authorization', `Bearer ${adminToken}`), 403, 'FORBIDDEN');

    const [meDash, dashReader, dashReaderV1] = await Promise.all([
      request(app).get('/api/me/dashboard').set('Authorization', `Bearer ${readerToken}`),
      request(app).get('/api/dashboard/reader').set('Authorization', `Bearer ${readerToken}`),
      request(app).get('/api/v1/dashboard/reader').set('Authorization', `Bearer ${readerToken}`),
    ]);
    expect(meDash.status).toBe(200);
    expect(dashReader.status).toBe(200);
    expect(dashReaderV1.status).toBe(200);
    const expectedDash = {
      ...dashReader.body,
      generatedAt: expect.any(String),
      data: { ...dashReader.body.data, generatedAt: expect.any(String) },
    };
    expect(meDash.body).toEqual(expectedDash);
    expect(dashReaderV1.body).toEqual(expectedDash);

    // /api/librarian/overdue RBAC
    assertErrorEnvelope(await request(app).get('/api/librarian/overdue'), 401, 'UNAUTHENTICATED');
    assertErrorEnvelope(await request(app).get('/api/librarian/overdue').set('Authorization', `Bearer ${readerToken}`), 403, 'FORBIDDEN');
    assertErrorEnvelope(await request(app).get('/api/librarian/overdue').set('Authorization', `Bearer ${adminToken}`), 403, 'FORBIDDEN');

    const [libOverdue, dashOverdue, dashOverdueV1] = await Promise.all([
      request(app).get('/api/librarian/overdue').set('Authorization', `Bearer ${librarianToken}`),
      request(app).get('/api/dashboard/overdue').set('Authorization', `Bearer ${librarianToken}`),
      request(app).get('/api/v1/dashboard/overdue').set('Authorization', `Bearer ${librarianToken}`),
    ]);
    expect(libOverdue.status).toBe(200);
    expect(dashOverdue.status).toBe(200);
    expect(dashOverdueV1.status).toBe(200);
    const expectedOverdue = {
      ...dashOverdue.body,
      generatedAt: expect.any(String),
      data: { ...dashOverdue.body.data, generatedAt: expect.any(String) },
    };
    expect(libOverdue.body).toEqual(expectedOverdue);
    expect(dashOverdueV1.body).toEqual(expectedOverdue);
  });

  it('Enforces standardized { error: { code, message, details } } envelope on both /api and /api/v1', async () => {
    const readerToken = tokenFor(readerId, 'Reader');
    const librarianToken = tokenFor(librarianId, 'Librarian');

    // 400 validation
    for (const path of ['/api/books?page=0', '/api/v1/books?page=0']) {
      assertErrorEnvelope(await request(app).get(path), 400, 'VALIDATION_ERROR');
    }

    // 401 unauthenticated & invalid credentials
    for (const path of ['/api/auth/me', '/api/v1/auth/me']) {
      assertErrorEnvelope(await request(app).get(path), 401, 'UNAUTHENTICATED');
    }
    for (const path of ['/api/auth/login', '/api/v1/auth/login']) {
      assertErrorEnvelope(
        await request(app).post(path).send({ username: 'reader1', password: 'WrongPassword!' }),
        401,
        'UNAUTHENTICATED'
      );
    }

    // 403 forbidden
    for (const path of ['/api/users', '/api/v1/users']) {
      assertErrorEnvelope(
        await request(app).get(path).set('Authorization', `Bearer ${readerToken}`),
        403,
        'FORBIDDEN'
      );
    }

    // 404 not found
    mockPrisma.bookTitle.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
    for (const path of [`/api/books/${titleId}`, `/api/v1/books/${titleId}`]) {
      assertErrorEnvelope(await request(app).get(path), 404, 'BOOK_NOT_FOUND');
    }

    // 422 business rule (READER_OVERDUE)
    tx.loan.count.mockResolvedValue(1);
    for (const path of ['/api/loans/checkout', '/api/v1/loans/checkout']) {
      assertErrorEnvelope(
        await request(app).post(path).set('Authorization', `Bearer ${librarianToken}`).send({ readerId, barcode: 'UNI-001-01' }),
        422,
        'READER_OVERDUE'
      );
    }
  });

  it('Documents and serves all routes in unilib-circulation-postman.json', async () => {
    const postman = JSON.parse(
      readFileSync(new URL('../../../docs/api/unilib-circulation-postman.json', import.meta.url), 'utf8')
    );
    const librarianToken = tokenFor(librarianId, 'Librarian');
    const readerToken = tokenFor(readerId, 'Reader');

    const requests = postman.item.flatMap((folder) => folder.item);
    expect(requests.length).toBeGreaterThanOrEqual(10);

    for (const entry of requests) {
      const method = entry.request.method.toLowerCase();
      const rawPath = '/' + entry.request.url.path.join('/')
        .replace('{{activeLoanId}}', loanId);
      const token = entry.request.header.find((h) => h.key === 'Authorization')?.value.includes('librarianToken')
        ? librarianToken
        : entry.request.header.find((h) => h.key === 'Authorization')?.value.includes('readerToken')
          ? readerToken
          : null;

      let req = request(app)[method](rawPath);
      if (token) req = req.set('Authorization', `Bearer ${token}`);
      if (entry.request.body?.raw) {
        req = req.set('Content-Type', 'application/json').send(entry.request.body.raw);
      }

      if (rawPath.includes('/return')) {
        tx.bookCopy.findUnique.mockResolvedValueOnce({
          id: copyId,
          titleId,
          barcode: 'UNI-001-01',
          status: 'Borrowed',
          conditionNotes: null,
          title: { id: titleId, title: 'Design Patterns', isbn: '9781000009991' },
        });
        tx.loan.findFirst.mockResolvedValueOnce({ id: loanId, readerId, copyId, returnedAt: null });
        tx.loan.findUnique.mockResolvedValueOnce({ id: loanId, readerId, copyId, returnedAt: null });
      }
      if (entry.name.includes('Reject 2nd Renewal')) {
        tx.loan.findUnique.mockResolvedValueOnce({
          id: loanId,
          readerId,
          copyId,
          dueAt: new Date(Date.now() + 7 * 86400000),
          returnedAt: null,
          renewedAt: new Date(),
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        });
      }
      if (entry.name.includes('Reject Checkout when Overdue')) {
        tx.loan.count.mockResolvedValueOnce(1);
      }

      const res = await req;
      expect(res.status).not.toBe(404);
      expect(res.status).not.toBe(500);
      if (res.status >= 400) {
        expect(res.body).toHaveProperty('error.code');
        expect(res.body).toHaveProperty('error.message');
        expect(Object.hasOwn(res.body.error, 'details')).toBe(true);
      }
    }
  });
});
