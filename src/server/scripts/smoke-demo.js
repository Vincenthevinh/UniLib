import assert from 'node:assert/strict';

const base = new URL(process.env.DEMO_BASE_URL || 'http://127.0.0.1:18082');
const loopback = ['127.0.0.1', 'localhost'].includes(base.hostname) &&
    base.protocol === 'http:' && base.port === '18082';
const publicDemo = process.env.ALLOW_PUBLIC_DEMO_SMOKE === 'true' &&
    base.protocol === 'https:' && base.hostname.endsWith('.trycloudflare.com') &&
    base.origin === process.env.PUBLIC_DEMO_ORIGIN;
if (process.env.ALLOW_DEMO_SMOKE !== 'true' || (!loopback && !publicDemo) ||
    base.username || base.password || base.pathname !== '/' || base.search || base.hash) {
  throw new Error('Mutating smoke requires an explicitly opted-in isolated demo; never use production data.');
}
const password = process.env.DEMO_PASSWORD || 'UniLibDemo!2026';
const day = 86400000;

async function request(path, { method = 'GET', token, body, status = 200, code } = {}) {
  const response = await fetch(new URL('/api/' + path, base), {
    method, redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = response.status === 204 ? null : await response.json();
  assert.equal(response.status, status, method + ' /api/' + path + ' code=' + (data?.error?.code || '-'));
  if (code) assert.equal(data.error?.code, code);
  assert.ok(!JSON.stringify(data).includes('"passwordHash"'), 'Sensitive hash exposed');
  return data;
}
const post = (path, token, body, status = 200, code) => request(path, { method: 'POST', token, body, status, code });
const patch = (path, token, body, status = 200, code) => request(path, { method: 'PATCH', token, body, status, code });

async function login(username, expectedRole) {
  const result = await post('auth/login', null, { username, password });
  assert.equal(result.user.role, expectedRole);
  assert.ok(result.token);
  const me = await request('auth/me', { token: result.token });
  assert.equal(me.user.id, result.user.id);
  return result;
}
function pass(label) { console.log('PASS ' + label); }

async function main() {
  // Verify the built SPA and the same-origin API proxy, not a Vite mock.
  for (const path of publicDemo ? [] : ['/', '/reader/catalog', '/admin/users']) {
    const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200);
    assert.match(await response.text(), /id="root"/);
  }
  const health = await request('health');
  assert.equal(health.status, 'ok');
  assert.equal(health.db, 'up');
  const admin = await login('admin', 'Administrator');
  const librarian = await login('librarian1', 'Librarian');
  const reader = await login('reader6', 'Reader');
  const reader4 = await login('reader4', 'Reader');
  const reader1 = await login('reader1', 'Reader');
  await post('auth/login', null, { username: 'reader6', password: 'incorrect' }, 401, 'UNAUTHENTICATED');
  await post('auth/login', null, { username: 'reader7', password }, 403, 'FORBIDDEN');
  await request('users', { status: 401 });
  await request('users', { token: reader.token, status: 403 });
  const users = await request('users?page=1&pageSize=100', { token: admin.token });
  assert.equal(users.pagination.total, 10, 'Fresh demo user fixture required');
  const all = await request('books?page=1&pageSize=100');
  assert.equal(all.pagination.total, 30, 'Fresh demo catalog required');
  const search = await request('books?q=Database%20Systems');
  const title = search.items.find(row => row.title === 'Database Systems');
  assert.ok(title);
  const detail = await request('books/' + title.id);
  assert.equal(detail.availableCopies, 0);
  assert.equal(detail.borrowedCopies, 3);
  const queue = await request('reservations/queue?titleId=' + title.id, { token: librarian.token });
  assert.equal(queue.items.length, 2, 'Fresh FIFO fixture required');
  assert.equal(queue.items[0].readerId, reader4.user.id);
  assert.equal((await request('reservations/me', { token: reader.token })).items.length, 0);
  pass('F1 real login 3 roles, rejected credentials/inactive and RBAC; fresh fixtures');

  const available = await request('books?available=true&pageSize=100');
  assert.ok(available.items.length > 0);
  assert.ok(!available.items.some(row => row.id === title.id));
  const reservation = await post('reservations', reader.token, { titleId: title.id }, 201);
  assert.equal(reservation.queuePosition, 3);
  assert.equal(reservation.reservation.readerId, reader.user.id);
  const mine = await request('reservations/me', { token: reader.token });
  assert.ok(mine.items.some(row => row.id === reservation.reservation.id && row.queuePosition === 3));
  pass('F2 catalog search, available filter, details and FIFO reservation');

  const loan = await post('loans/checkout', librarian.token, { readerId: reader.user.id, barcode: 'UNI-004-01' }, 201);
  assert.equal(Date.parse(loan.dueAt) - Date.parse(loan.checkedOutAt), 14 * day);
  const returned = await post('loans/return', librarian.token, { barcode: 'UNI-004-01', condition: 'Good' });
  assert.equal(returned.copyStatus, 'Available');
  const hold = await post('loans/return', librarian.token, { barcode: 'UNI-001-02', condition: 'Good' });
  assert.equal(hold.copyStatus, 'Reserved');
  assert.equal(hold.hold.readerId, reader4.user.id);
  assert.equal(Date.parse(hold.hold.expiresAt) - Date.parse(hold.hold.readyAt), 72 * 3600000);
  const ready = await request('reservations/me', { token: reader4.token });
  assert.ok(ready.items.some(row => row.id === hold.hold.id && row.status === 'Ready'));
  await post('loans/checkout', librarian.token, { readerId: reader.user.id, barcode: 'UNI-001-02' }, 409, 'HOLD_NOT_ELIGIBLE');
  const pickup = await post('loans/checkout', librarian.token, { readerId: reader4.user.id, barcode: 'UNI-001-02' }, 201);
  assert.equal(pickup.fulfilledReservation.id, hold.hold.id);
  assert.equal(pickup.fulfilledReservation.status, 'Fulfilled');
  pass('F3 checkout +14 days, return, 72h hold, wrong-reader denial and FIFO pickup');

  const dashboard = await request('me/dashboard', { token: reader4.token });
  const renewable = dashboard.loans.find(row => row.barcode === 'UNI-002-01');
  assert.ok(renewable?.canRenew);
  const renewed = await post('loans/' + renewable.id + '/renew', reader4.token, {});
  assert.equal(Date.parse(renewed.dueAt || renewed.newDueDate) - Date.parse(renewable.dueAt), 14 * day);
  await post('loans/' + renewable.id + '/renew', reader4.token, {}, 422, 'RENEWAL_LIMIT_EXCEEDED');
  const cancelled = await request('reservations/' + reservation.reservation.id, { method: 'DELETE', token: reader.token });
  assert.equal(cancelled.status, 'Cancelled');
  const overdue = await request('me/dashboard', { token: reader1.token });
  assert.equal(overdue.hasOverdue, true);
  assert.equal(overdue.restrictions.canBorrow, false);
  assert.equal(overdue.restrictions.canReserve, false);
  pass('F4 dashboard, renew once, cancellation and overdue restrictions');

  const account = { username: 'q5_reader', email: 'q5_reader@example.test', fullName: 'Q5 Reader',
    password, role: 'Reader', isActive: true };
  const created = await post('users', admin.token, account, 201);
  const id = created.user.id;
  assert.equal(created.user.role, 'Reader');
  assert.equal((await request('users/' + id, { token: admin.token })).user.email, account.email);
  await login(account.username, 'Reader');
  await post('users', admin.token, { ...account, email: 'other@example.test' }, 409, 'DUPLICATE_RESOURCE');
  await post('users', admin.token, { ...account, username: 'otheruser' }, 409, 'DUPLICATE_RESOURCE');
  await post('users', admin.token, { ...account, username: 'ab', email: 'invalid@example.test' }, 400, 'VALIDATION_ERROR');
  assert.equal((await request('users?pageSize=100', { token: admin.token })).pagination.total, 11);
  const role = await patch('users/' + id + '/role', admin.token, { role: 'Librarian' });
  assert.equal(role.user.role, 'Librarian');
  const newSession = await login(account.username, 'Librarian');
  await request('users', { token: newSession.token, status: 403 });
  assert.equal((await patch('users/' + id + '/status', admin.token, { isActive: false })).user.isActive, false);
  await request('auth/me', { token: newSession.token, status: 401 });
  await post('auth/login', null, { username: account.username, password }, 403, 'FORBIDDEN');
  pass('F5 admin create, invalid/duplicate rejection, role change and deactivate (TC-06..08)');

  const payload = { isbn: '9781000009996', title: 'Q5 Test Title', author: 'QA Author',
    category: 'CS', publicationYear: 2024 };
  const book = await post('books', librarian.token, payload, 201);
  assert.equal(book.isbn, payload.isbn);
  const updated = await patch('books/' + book.id, librarian.token, { title: 'Q5 Updated Title', publicationYear: 2025 });
  assert.equal(updated.id, book.id);
  const persisted = await request('books/' + book.id);
  assert.equal(persisted.title, 'Q5 Updated Title');
  assert.equal(persisted.publicationYear, 2025);
  assert.equal(persisted.totalCopies, 0);
  await patch('books/' + book.id, reader.token, { title: 'Forbidden' }, 403);
  assert.equal((await request('books/' + book.id)).title, 'Q5 Updated Title');
  assert.equal((await post('auth/logout', reader.token, undefined)).success, true);
  pass('TC-10 catalog create/edit, persistence and RBAC; TC-09 server logout');
  console.log('PASS all five demo API flows through deployed web proxy. Demo fixtures mutated; reset the isolated demo DB before replay.');
}
try {
  await main();
} catch (error) {
  console.error('FAIL demo smoke:', error.message);
  process.exitCode = 1;
}
