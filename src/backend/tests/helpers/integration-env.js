import net from 'node:net';
import {
  describe,
  beforeAll,
  beforeEach,
  afterAll,
  afterEach,
  it,
  expect,
  jest,
} from '@jest/globals';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { validateTestDatabaseUrl } from '../../scripts/test-db-url.js';

const DEFAULT_TEST_DB_URL =
  'postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public';
const testDbUrl = validateTestDatabaseUrl(
  process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || DEFAULT_TEST_DB_URL
);
const testSecret =
  process.env.JWT_SECRET || 'pa4-integration-test-secret-at-least-32-chars';

async function canConnectToPostgres(connectionUrl) {
  try {
    const parsed = new URL(connectionUrl);
    const host = parsed.hostname || 'localhost';
    const port = Number(parsed.port || 5432);
    return await new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(1500);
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

const dbAvailable = await canConnectToPostgres(testDbUrl);
if (!dbAvailable) {
  throw new Error(
    `Dedicated test database is unreachable at ${testDbUrl}. Start deployment/docker-compose.test.yml first.`
  );
}

process.env.DATABASE_URL = testDbUrl;
process.env.TEST_DATABASE_URL = testDbUrl;
process.env.JWT_SECRET = testSecret;
process.env.NODE_ENV = 'test';

const { prisma } = await import('../../db.js');
const { app } = await import('../../app.js');
const { sweepExpiredHolds } = await import('../../services/reservations.js');

export async function resetDatabase() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "reservations", "loans", "book_copies", "book_titles", "users" RESTART IDENTITY CASCADE'
  );
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, testSecret, {
    algorithm: 'HS256',
    expiresIn: '24h',
  });
}

export async function loginAs(username, password) {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ username, password });
  return res;
}

export {
  describe,
  beforeAll,
  beforeEach,
  afterAll,
  afterEach,
  it,
  expect,
  jest,
  bcrypt,
  jwt,
  request,
  prisma,
  app,
  sweepExpiredHolds,
};
