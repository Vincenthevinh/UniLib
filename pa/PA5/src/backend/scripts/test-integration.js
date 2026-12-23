import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { validateTestDatabaseUrl } from './test-db-url.js';

const url = validateTestDatabaseUrl(
  process.env.TEST_DATABASE_URL ||
    'postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public'
);

const env = {
  ...process.env,
  DATABASE_URL: url,
  DIRECT_URL: process.env.DIRECT_URL || url,
  TEST_DATABASE_URL: url,
  NODE_ENV: 'test',
  REQUIRE_TEST_DB: 'true',
  JWT_SECRET: 'pa4-integration-test-secret-at-least-32-chars',
  PA4_TEST_PASSWORD: process.env.PA4_TEST_PASSWORD || 'Pa4TestAccount!2026',
};

function run(...args) {
  const result = spawnSync(process.execPath, args, { env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const started = performance.now();
run('node_modules/prisma/build/index.js', 'migrate', 'reset', '--force', '--skip-seed');
run('scripts/check-data-design.js');
const seconds = (performance.now() - started) / 1000;
console.log('Clean DB reset + design checks: ' + seconds.toFixed(2) + 's');

run(
  '--experimental-vm-modules',
  'node_modules/jest/bin/jest.js',
  '--runInBand',
  '--detectOpenHandles',
  '--roots',
  'tests/integration/pa4',
  '--testPathIgnorePatterns',
  '/node_modules/'
);
