import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateTestDatabaseUrl } from '../../backend/scripts/test-db-url.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const backend = fileURLToPath(new URL('../../backend/', import.meta.url));

function compose(...args) {
  return execFileSync(
    'docker',
    ['compose', '-p', 'unilib-a4', '-f', 'deployment/docker-compose.test.yml', ...args],
    { cwd: root, encoding: 'utf8' },
  ).trim();
}

export function getTestDatabaseUrl() {
  const config = JSON.parse(compose('config', '--format', 'json'));
  const service = config.services?.['test-db'];
  if (compose('port', 'test-db', '5432') !== '127.0.0.1:55433' || !service?.tmpfs?.includes('/var/lib/postgresql/data')) {
    throw new Error('Refusing E2E database operation: expected the loopback tmpfs test database on port 55433.');
  }
  const { POSTGRES_USER, POSTGRES_PASSWORD } = service.environment ?? {};
  const target = validateTestDatabaseUrl(
    `postgresql://${encodeURIComponent(POSTGRES_USER)}:${encodeURIComponent(POSTGRES_PASSWORD)}@127.0.0.1:55433/unilib_test?schema=public`,
  );
  const currentDatabase = compose(
    'exec', '-T', 'test-db', 'psql', '-U', POSTGRES_USER, '-d', 'unilib_test', '-Atc', 'SELECT current_database()',
  );
  if (currentDatabase !== 'unilib_test') throw new Error('Refusing E2E database operation: wrong database.');
  return target;
}

export function resetTestDatabase() {
  const password = process.env.A4_SEED_PASSWORD;
  if (!password) throw new Error('A4_SEED_PASSWORD is required for deterministic E2E fixtures.');
  const target = getTestDatabaseUrl();
  const env = {
    ...process.env,
    DATABASE_URL: target,
    TEST_DATABASE_URL: target,
    NODE_ENV: 'test',
    DEMO_PASSWORD: password,
  };
  execFileSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'reset', '--force', '--skip-generate', '--skip-seed'], {
    cwd: backend,
    env,
    stdio: 'inherit',
  });
  execFileSync(process.execPath, ['prisma/seed.js'], { cwd: backend, env, stdio: 'inherit' });
}
