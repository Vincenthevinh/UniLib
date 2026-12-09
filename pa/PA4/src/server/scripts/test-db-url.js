export function validateTestDatabaseUrl(value) {
  const url = new URL(value);
  if (!['postgresql:', 'postgres:'].includes(url.protocol) ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
      url.pathname !== '/unilib_test' ||
      [...url.searchParams].some(([key, val]) => key !== 'schema' || val !== 'public') ||
      url.hash) {
    throw new Error('Destructive tests require a local unilib_test database with public schema.');
  }
  return value;
}