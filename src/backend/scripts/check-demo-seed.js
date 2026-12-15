import 'dotenv/config';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { prisma } from '../db.js';
import { app } from '../app.js';

try {
  const [users, titles, copies, loans, holds] = await Promise.all([
    prisma.user.findMany(), prisma.bookTitle.findMany(), prisma.bookCopy.findMany(),
    prisma.loan.findMany(), prisma.reservation.findMany({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] }),
  ]);
  assert.deepEqual([users.length, titles.length, copies.length, loans.length, holds.length], [10, 30, 80, 5, 2]);
  const user = (name) => users.find((u) => u.username === name);
  const title = (name) => titles.find((t) => t.title === name);
  const password = process.env.DEMO_PASSWORD || 'UniLibDemo!2026';
  assert.equal(users.filter((u) => u.isActive).length, 9);
  for (const u of users) {
    assert.ok(bcrypt.getRounds(u.passwordHash) >= 10);
    assert.ok(await bcrypt.compare(password, u.passwordHash));
  }
  for (const [name, role] of [['admin', 'Administrator'], ['librarian1', 'Librarian'], ['reader6', 'Reader']]) {
    const res = await request(app).post('/api/auth/login').send({ username: name, password }).expect(200);
    assert.equal(res.body.user.role, role);
    assert.ok(res.body.token);
    assert.ok(!JSON.stringify(res.body).includes('passwordHash'));
  }
  assert.equal(user('reader7').isActive, false);
  await request(app).post('/api/auth/login').send({ username: 'reader7', password }).expect(403);
  await request(app).post('/api/auth/login').send({ username: 'reader6', password: 'incorrect' }).expect(401);
  assert.equal(copies.filter((c) => c.status === 'Borrowed').length, 5);
  assert.ok(loans.every((l) => l.returnedAt === null && l.renewedAt === null &&
    l.dueAt - l.checkedOutAt === 14 * 86400000 &&
    copies.find((c) => c.id === l.copyId)?.status === 'Borrowed'));
  const overdue = loans.filter((l) => l.dueAt < new Date());
  assert.equal(overdue.length, 1);
  assert.equal(overdue[0].readerId, user('reader1').id);
  const queuedTitle = title('Database Systems');
  assert.equal(copies.filter((c) => c.titleId === queuedTitle.id && c.status === 'Borrowed').length, 3);
  assert.deepEqual(holds.map((h) => h.readerId), [user('reader4').id, user('reader5').id]);
  assert.ok(holds.every((h) => h.titleId === queuedTitle.id && h.status === 'Pending' && !h.heldCopyId));
  assert.ok(loans.some((l) => l.readerId === user('reader4').id &&
    copies.find((c) => c.id === l.copyId)?.titleId === title('Clean Code').id && l.dueAt > new Date()));
  assert.ok(copies.some((c) => c.barcode === 'UNI-002-02' && c.status === 'Available'));
  console.log('PASS demo fixtures: 10 users (1 inactive), 30 titles, 80 copies, 5 active loans (1 overdue), 2 FIFO holds; login and bcrypt checks.');
} finally {
  await prisma.$disconnect();
}