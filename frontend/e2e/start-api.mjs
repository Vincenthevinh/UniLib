// The only reset target is the loopback tmpfs service in Q1's test Compose file.
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { getTestDatabaseUrl, resetTestDatabase } from './test-db.mjs';
const requireServer = createRequire(new URL('../../backend/package.json', import.meta.url));
const target = getTestDatabaseUrl();
const local = existsSync('backend/.env') ? requireServer('dotenv').parse(readFileSync('backend/.env')) : {};
for (const value of [process.env.DATABASE_URL, local.DATABASE_URL].filter(Boolean)) {
  const db = new URL(value);
  if (db.port === '55433' && db.pathname === '/unilib_test') throw new Error('Test target overlaps configured development database.');
}
if (!process.env.A4_SEED_PASSWORD) throw new Error('Run through Playwright.');
Object.assign(process.env, { DATABASE_URL: target, TEST_DATABASE_URL: target, NODE_ENV: 'test',
  DEMO_PASSWORD: process.env.A4_SEED_PASSWORD, JWT_SECRET: randomBytes(32).toString('hex') });
process.chdir('backend');
resetTestDatabase();
await import('../../backend/server.js');
