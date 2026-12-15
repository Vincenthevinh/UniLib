import { describe, test, expect } from '@jest/globals';
import { validateTestDatabaseUrl } from '../../scripts/test-db-url.js';

describe('Destructive integration database guard', () => {
  test('allows the isolated local test database', () => {
    const url = 'postgresql://unilib:local@127.0.0.1:55433/unilib_test?schema=public';
    expect(validateTestDatabaseUrl(url)).toBe(url);
  });
  test.each([
    'postgresql://unilib:local@127.0.0.1:55432/unilib?schema=public',
    'postgresql://unilib:local@example.com/unilib_test?schema=public',
    'postgresql://unilib:local@127.0.0.1/unilib_test?schema=production',
    'postgresql://unilib:local@127.0.0.1/unilib_test?host=example.com',
  ])('rejects unsafe target %s', (url) => {
    expect(() => validateTestDatabaseUrl(url)).toThrow('Destructive tests require');
  });
});