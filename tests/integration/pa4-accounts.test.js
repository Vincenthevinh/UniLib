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
import {
  FIXTURE_NAME,
  PA4_TEST_ACCOUNTS,
  seedPa4TestAccounts,
} from './fixtures/pa4-test-accounts.js';

describe(`PA4 Fixture (${FIXTURE_NAME}): Authentication & RBAC Integration`, () => {
  let fixture;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetDatabase();
    fixture = await seedPa4TestAccounts(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('seeds all 7 pa4-test-accounts and authenticates each role without leaking passwordHash', async () => {
    expect(fixture.fixtureName).toBe('pa4-test-accounts');
    expect(fixture.accounts).toHaveLength(7);

    const expectedUsernames = [
      'reader01',
      'reader02',
      'reader03',
      'reader04',
      'reader05',
      'librarian01',
      'admin01',
    ];
    expect(fixture.accounts.map((u) => u.username)).toEqual(expectedUsernames);

    for (const account of PA4_TEST_ACCOUNTS) {
      const loginRes = await loginAs(account.username, fixture.password);
      expect(loginRes.status).toBe(200);
      expect(typeof loginRes.body.token).toBe('string');
      expect(loginRes.body.user).toMatchObject({
        username: account.username,
        role: account.role,
        isActive: true,
      });
      expect(loginRes.body.user.passwordHash).toBeUndefined();

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginRes.body.token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.username).toBe(account.username);
      expect(meRes.body.user.passwordHash).toBeUndefined();
    }
  });

  it('rejects wrong password with 401 and enforces RBAC across Reader, Librarian, and Administrator', async () => {
    const badLogin = await loginAs('reader01', 'WrongPassword!999');
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.error).toBeDefined();

    const readerLogin = await loginAs('reader01', fixture.password);
    const librarianLogin = await loginAs('librarian01', fixture.password);
    const adminLogin = await loginAs('admin01', fixture.password);

    const readerUsersRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${readerLogin.body.token}`);
    expect(readerUsersRes.status).toBe(403);

    const librarianUsersRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${librarianLogin.body.token}`);
    expect(librarianUsersRes.status).toBe(403);

    const adminUsersRes = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(adminUsersRes.status).toBe(200);
    expect(adminUsersRes.body.total).toBe(7);
    for (const user of adminUsersRes.body.items) {
      expect(user.passwordHash).toBeUndefined();
    }
  });
});
