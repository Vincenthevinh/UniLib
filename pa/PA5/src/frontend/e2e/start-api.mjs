// The only reset target is the loopback tmpfs service in Q1's test Compose file.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { validateTestDatabaseUrl } from '../../backend/scripts/test-db-url.js';
const requireServer = createRequire(new URL('../../backend/package.json', import.meta.url));
const compose = (...args) => execFileSync('docker', ['compose', '-p', 'unilib-a4', '-f', 'deployment/docker-compose.test.yml', ...args], { encoding: 'utf8' }).trim();
// Explicit opt-in supports a locally provisioned disposable database (e.g. a CI service).
// Without it, retain the existing Compose tmpfs verification.
let target;
if (process.env.A4_DISPOSABLE_DATABASE_URL) {
  target = validateTestDatabaseUrl(process.env.A4_DISPOSABLE_DATABASE_URL);
} else {
  const service = JSON.parse(compose('config', '--format', 'json')).services['test-db'];
  if (compose('port', 'test-db', '5432') !== '127.0.0.1:55433' || !service.tmpfs?.includes('/var/lib/postgresql/data')) {
    throw new Error('Start the A4 disposable Compose test-db on 127.0.0.1:55433 first.');
  }
  const { POSTGRES_USER, POSTGRES_PASSWORD } = service.environment;
  target = validateTestDatabaseUrl('postgresql://' + encodeURIComponent(POSTGRES_USER) + ':' + encodeURIComponent(POSTGRES_PASSWORD) + '@127.0.0.1:55433/unilib_test?schema=public');
  if (compose('exec', '-T', 'test-db', 'psql', '-U', POSTGRES_USER, '-d', 'unilib_test', '-Atc', 'SELECT current_database()') !== 'unilib_test') {
    throw new Error('Wrong test database.');
  }
}
const local = existsSync('backend/.env') ? requireServer('dotenv').parse(readFileSync('backend/.env')) : {};
const endpoint = new URL(target);
for (const value of [process.env.DATABASE_URL, local.DATABASE_URL].filter(Boolean)) {
  const db = new URL(value);
  if (['localhost', '127.0.0.1', '[::1]'].includes(db.hostname) &&
      (db.port || '5432') === (endpoint.port || '5432') && db.pathname === endpoint.pathname) {
    throw new Error('Test target overlaps configured development database.');
  }
}
if (!process.env.A4_SEED_PASSWORD) throw new Error('Run through Playwright.');
Object.assign(process.env, { DATABASE_URL: target, DIRECT_URL: target, TEST_DATABASE_URL: target, NODE_ENV: 'test',
  DEMO_PASSWORD: process.env.A4_SEED_PASSWORD, JWT_SECRET: randomBytes(32).toString('hex') });
process.chdir('backend');
execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'reset', '--force', '--skip-generate', '--skip-seed'], { stdio: 'inherit' });
execFileSync(process.execPath, ['prisma/seed.js'], { stdio: 'inherit' });
if (!process.argv.includes('--reset-only')) await import('../../backend/server.js');
