import { spawnSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { validateTestDatabaseUrl } from './test-db-url.js';

const url = validateTestDatabaseUrl(process.env.TEST_DATABASE_URL ||
  'postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public');
const env = {
  ...process.env, DATABASE_URL: url, DIRECT_URL: process.env.DIRECT_URL || url, TEST_DATABASE_URL: url,
  NODE_ENV: 'test', REQUIRE_TEST_DB: 'true',
  JWT_SECRET: 'local-integration-test-secret-only-2026',
  DEMO_PASSWORD: 'UniLibDemo!2026',
};
function run(...args) {
  const result = spawnSync(process.execPath, args, { env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const started = performance.now();
run('node_modules/prisma/build/index.js', 'migrate', 'reset', '--force');
run('scripts/check-demo-seed.js');
run('scripts/check-data-design.js');
const seconds = (performance.now() - started) / 1000;
console.log('Database reset + seed + design checks: ' + seconds.toFixed(2) + 's');
if (seconds >= 300) throw new Error('Database restore exceeded 5-minute gate');
const flags = process.argv.slice(2);
const jestArgs = flags.filter(arg => arg !== '--service-coverage');
if (flags.includes('--service-coverage')) {
  jestArgs.push('--coverage', '--coverageProvider=v8',
    '--collectCoverageFrom=services/*.js', '--collectCoverageFrom=src/modules/**/*.service.js',
    '--coverageReporters=text', '--coverageReporters=json-summary', '--coverageReporters=html', '--coverageReporters=lcov',
    '--coverageThreshold=' + JSON.stringify({ global: { lines: 80, statements: 80, functions: 80, branches: 80 } }));
}
run('--experimental-vm-modules', 'node_modules/jest/bin/jest.js', '--runInBand', '--detectOpenHandles', ...jestArgs);