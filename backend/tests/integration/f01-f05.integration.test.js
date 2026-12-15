import net from 'node:net';
import { jest, describe, beforeAll, beforeEach, afterAll, it, expect } from '@jest/globals';
import bcrypt from 'bcryptjs';
import { validateTestDatabaseUrl } from '../../scripts/test-db-url.js';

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
const PASSWORD = 'UniLibTest!2026';

async function resetTestDatabase() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "reservations", "loans", "book_copies", "book_titles", "users" RESTART IDENTITY CASCADE'
  );
}

async function loginAs(username, password = PASSWORD) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ username, password });
  return res;
}

describeDb('PostgreSQL 16 Dedicated Test DB (unilib_test): F01 & F05 Test Cases', () => {
  let adminUser;
  let librarianUser;
  let reader1;
  let inactiveReader;
  let title1;
  let availableCopy;
  let damagedCopy;
  let lostCopy;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetTestDatabase();
    const hash = await bcrypt.hash(PASSWORD, 10);

    [adminUser, librarianUser, reader1, inactiveReader] = await Promise.all([
      prisma.user.create({
        data: { username: 'f01_admin', email: 'f01_admin@test.local', fullName: 'F01 Admin', passwordHash: hash, role: 'Administrator', isActive: true },
      }),
      prisma.user.create({
        data: { username: 'f01_librarian', email: 'f01_lib@test.local', fullName: 'F01 Librarian', passwordHash: hash, role: 'Librarian', isActive: true },
      }),
      prisma.user.create({
        data: { username: 'f01_reader1', email: 'f01_r1@test.local', fullName: 'F01 Reader One', passwordHash: hash, role: 'Reader', isActive: true },
      }),
      prisma.user.create({
        data: { username: 'f01_inactive', email: 'f01_inactive@test.local', fullName: 'F01 Inactive', passwordHash: hash, role: 'Reader', isActive: false },
      }),
    ]);

    title1 = await prisma.bookTitle.create({
      data: { isbn: '9781000088001', title: 'Domain-Driven Design', author: 'Eric Evans', category: 'CS', publicationYear: 2003 },
    });

    [availableCopy, damagedCopy, lostCopy] = await Promise.all([
      prisma.bookCopy.create({
        data: { titleId: title1.id, barcode: 'F05-AVAIL-01', shelfLocation: 'A-01', status: 'Available' },
      }),
      prisma.bookCopy.create({
        data: { titleId: title1.id, barcode: 'F05-DMG-01', shelfLocation: 'A-02', status: 'Damaged' },
      }),
      prisma.bookCopy.create({
        data: { titleId: title1.id, barcode: 'F05-LOST-01', shelfLocation: 'A-03', status: 'Lost' },
      }),
    ]);
  });

  afterAll(async () => {
    if (prisma) {
      await resetTestDatabase();
      await prisma.$disconnect();
    }
  });

  // @TC-03
  it('TC-03: rejects login for deactivated account (403), invalidates active token on deactivation (401), and restores login on reactivation', async () => {
    const inactiveLogin = await loginAs(inactiveReader.username);
    expect(inactiveLogin.status).toBe(403);
    expect(inactiveLogin.body.token).toBeUndefined();
    expect(inactiveLogin.body.error.code).toBe('FORBIDDEN');

    const readerLogin = await loginAs(reader1.username);
    expect(readerLogin.status).toBe(200);
    const readerToken = readerLogin.body.token;

    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${readerToken}`)
      .expect(200);

    const adminLogin = await loginAs(adminUser.username);
    const adminToken = adminLogin.body.token;

    await request(app)
      .patch(`/api/users/${reader1.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false })
      .expect(200);

    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${readerToken}`)
      .expect(401);

    await request(app)
      .post('/api/auth/login')
      .send({ username: reader1.username, password: PASSWORD })
      .expect(403);

    await request(app)
      .patch(`/api/users/${reader1.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: true })
      .expect(200);

    const reactivatedLogin = await loginAs(reader1.username);
    expect(reactivatedLogin.status).toBe(200);
    expect(reactivatedLogin.body.token).toBeDefined();
  });

  // @TC-06
  it('TC-06: Administrator creates a valid user, stores bcrypt hash (cost >= 10), hides passwordHash, and new user can log in', async () => {
    const adminToken = (await loginAs(adminUser.username)).body.token;

    const createRes = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        username: 'q5_reader',
        email: 'q5_reader@example.test',
        fullName: 'Q5 Reader',
        password: 'Pa4TestAccount!2026',
        role: 'Reader',
        isActive: true,
      })
      .expect(201);

    const createdId = createRes.body.user.id;
    expect(createRes.body.user).toMatchObject({
      username: 'q5_reader',
      email: 'q5_reader@example.test',
      role: 'Reader',
      isActive: true,
    });
    expect(createRes.body.user.passwordHash).toBeUndefined();
    expect(createRes.body.user.password).toBeUndefined();

    const getRes = await request(app)
      .get(`/api/users/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(getRes.body.user.passwordHash).toBeUndefined();
    expect(JSON.stringify(getRes.body)).not.toContain('Pa4TestAccount!2026');

    const stored = await prisma.user.findUnique({ where: { id: createdId } });
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$1[0-9]\$/);
    expect(stored.passwordHash).not.toBe('Pa4TestAccount!2026');

    const newLogin = await loginAs('q5_reader', 'Pa4TestAccount!2026');
    expect(newLogin.status).toBe(200);
    expect(newLogin.body.user.role).toBe('Reader');
  });

  // @TC-07
  it('TC-07: rejects invalid BVA/EP and duplicate user creation payloads while accepting exact min boundaries', async () => {
    const adminToken = (await loginAs(adminUser.username)).body.token;
    const beforeCount = await prisma.user.count();

    const invalidPayloads = [
      { username: 'ab', email: 'bva1@test.local', fullName: 'Short User', password: 'Password123!', role: 'Reader' },
      { username: 'bva_short_pw', email: 'bva2@test.local', fullName: 'Short Pw', password: '12345', role: 'Reader' },
      { username: 'bva_long_pw', email: 'bva3@test.local', fullName: 'Long Pw', password: 'x'.repeat(73), role: 'Reader' },
      { username: 'bva_bad_email', email: 'invalid-email', fullName: 'Bad Email', password: 'Password123!', role: 'Reader' },
      { username: 'bva_bad_role', email: 'bva4@test.local', fullName: 'Bad Role', password: 'Password123!', role: 'SuperUser' },
    ];

    for (const payload of invalidPayloads) {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }
    expect(await prisma.user.count()).toBe(beforeCount);

    // Duplicate username & duplicate email -> 409 DUPLICATE_RESOURCE
    await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ username: reader1.username, email: 'unique_email@test.local', fullName: 'Dup U', password: 'Password123!', role: 'Reader' })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe('DUPLICATE_RESOURCE'));

    await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ username: 'unique_uname', email: reader1.email, fullName: 'Dup E', password: 'Password123!', role: 'Reader' })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe('DUPLICATE_RESOURCE'));

    expect(await prisma.user.count()).toBe(beforeCount);

    // Exact min valid boundaries: username 3 chars, password 6 chars
    await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ username: 'abc', email: 'abc@test.local', fullName: 'Min Username', password: 'Password123!', role: 'Reader' })
      .expect(201);

    await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ username: 'minpw6', email: 'minpw6@test.local', fullName: 'Min Pw', password: '123456', role: 'Reader' })
      .expect(201);
  });

  // @TC-08
  it('TC-08: Administrator changes role and activation status, enforces RBAC (403 for non-admin), and invalidates old sessions', async () => {
    const adminToken = (await loginAs(adminUser.username)).body.token;
    const oldReaderToken = (await loginAs(reader1.username)).body.token;

    // Step 1: Promote reader1 to Librarian
    const roleRes = await request(app)
      .patch(`/api/users/${reader1.id}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'Librarian' })
      .expect(200);
    expect(roleRes.body.user.role).toBe('Librarian');

    // Old Reader token no longer matches DB role
    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${oldReaderToken}`)
      .expect(401);

    // Step 2: Re-login gets Librarian role and still cannot access Admin endpoints
    const newLibLogin = await loginAs(reader1.username);
    expect(newLibLogin.status).toBe(200);
    expect(newLibLogin.body.user.role).toBe('Librarian');
    const newLibToken = newLibLogin.body.token;

    await request(app)
      .patch(`/api/users/${adminUser.id}/status`)
      .set('Authorization', `Bearer ${newLibToken}`)
      .send({ isActive: false })
      .expect(403);

    // Step 3: Admin deactivates user -> old token fails (401), login fails (403)
    await request(app)
      .patch(`/api/users/${reader1.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false })
      .expect(200);

    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${newLibToken}`)
      .expect(401);

    await request(app)
      .post('/api/auth/login')
      .send({ username: reader1.username, password: PASSWORD })
      .expect(403);
  });

  // @TC-09
  it('TC-09: POST /api/auth/logout revokes the Bearer token on the server so old tokens are rejected (401)', async () => {
    const loginRes = await loginAs(reader1.username);
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.token;

    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(logoutRes.body.success).toBe(true);

    // Old token must be rejected after logout
    const meAfterLogout = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meAfterLogout.status).toBe(401);
    expect(meAfterLogout.body.error.code).toBe('UNAUTHENTICATED');

    // Re-login issues a fresh token that works
    const reloginRes = await loginAs(reader1.username);
    expect(reloginRes.status).toBe(200);
    await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reloginRes.body.token}`)
      .expect(200);
  });

  // @TC-23
  it('TC-23: Librarian checks out Available copy to eligible active Reader with +14 day dueAt and updates copy to Borrowed', async () => {
    const librarianToken = (await loginAs(librarianUser.username)).body.token;
    const before = Date.now();

    const checkoutRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: availableCopy.barcode })
      .expect(201);

    const after = Date.now();
    const loan = checkoutRes.body.loan || checkoutRes.body.data || checkoutRes.body;
    expect(loan.readerId).toBe(reader1.id);
    expect(loan.copyId).toBe(availableCopy.id);

    const checkedOutMs = new Date(loan.checkedOutAt).getTime();
    const dueMs = new Date(loan.dueAt).getTime();
    const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
    expect(dueMs - checkedOutMs).toBe(fourteenDaysMs);
    expect(checkedOutMs).toBeGreaterThanOrEqual(before - 5000);
    expect(checkedOutMs).toBeLessThanOrEqual(after + 5000);

    const refreshedCopy = await prisma.bookCopy.findUnique({ where: { id: availableCopy.id } });
    expect(refreshedCopy.status).toBe('Borrowed');
  });

  // @TC-24
  it('TC-24: rejects checkout when Reader is inactive, copy is Damaged/Lost/Borrowed, or caller is Reader', async () => {
    const librarianToken = (await loginAs(librarianUser.username)).body.token;
    const readerToken = (await loginAs(reader1.username)).body.token;

    // Reader cannot perform staff checkout
    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${readerToken}`)
      .send({ readerId: reader1.id, barcode: availableCopy.barcode })
      .expect(403);

    // Inactive reader rejected
    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: inactiveReader.id, barcode: availableCopy.barcode })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe('READER_INACTIVE'));

    // Damaged & Lost copies rejected
    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: damagedCopy.barcode })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe('COPY_NOT_AVAILABLE'));

    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: lostCopy.barcode })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe('COPY_NOT_AVAILABLE'));

    // Borrowed copy rejected
    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: availableCopy.barcode })
      .expect(201);

    await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: availableCopy.barcode })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe('COPY_NOT_AVAILABLE'));
  });

  // @TC-26
  it('TC-26: Librarian returns Borrowed copy with no Pending hold, setting returnedAt and restoring copy status to Available', async () => {
    const librarianToken = (await loginAs(librarianUser.username)).body.token;

    const checkoutRes = await request(app)
      .post('/api/loans/checkout')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ readerId: reader1.id, barcode: availableCopy.barcode })
      .expect(201);

    const loanId = (checkoutRes.body.loan || checkoutRes.body.data || checkoutRes.body).id;

    const returnRes = await request(app)
      .post('/api/loans/return')
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ barcode: availableCopy.barcode })
      .expect(200);

    expect(returnRes.body.copy.status).toBe('Available');
    expect(returnRes.body.hold).toBeNull();

    const storedLoan = await prisma.loan.findUnique({ where: { id: loanId } });
    expect(storedLoan.returnedAt).not.toBeNull();

    const storedCopy = await prisma.bookCopy.findUnique({ where: { id: availableCopy.id } });
    expect(storedCopy.status).toBe('Available');
  });
});
