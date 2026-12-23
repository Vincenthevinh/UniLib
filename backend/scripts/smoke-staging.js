import assert from 'node:assert/strict';

const baseUrl = process.env.STAGING_BASE_URL;
if (!baseUrl) {
  throw new Error('STAGING_BASE_URL is required (e.g. https://unilib-backend.onrender.com)');
}

const base = new URL(baseUrl);
if (!['http:', 'https:'].includes(base.protocol)) {
  throw new Error('STAGING_BASE_URL must use http or https');
}

const password = process.env.STAGING_PASSWORD || process.env.TEACHING_STAFF_PASSWORD;
if (!password) {
  throw new Error('STAGING_PASSWORD or TEACHING_STAFF_PASSWORD is required');
}

const accounts = [
  {
    username: process.env.STAGING_USER_ADMIN || 'lecturer_admin',
    role: 'Administrator',
  },
  {
    username: process.env.STAGING_USER_LIBRARIAN || 'lecturer_librarian',
    role: 'Librarian',
  },
  {
    username: process.env.STAGING_USER_READER || 'lecturer_reader',
    role: 'Reader',
  },
];

async function request(path, { method = 'GET', token, body, status = 200, headers = {} } = {}) {
  const response = await fetch(new URL(path, base), {
    method,
    redirect: 'error',
    signal: AbortSignal.timeout(30000),
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = response.status === 204 ? null : await response.json();
  assert.equal(
    response.status,
    status,
    `${method} ${path} expected ${status}, got ${response.status} (${data?.error?.code || '-'})`
  );
  if (data) {
    assert.ok(!JSON.stringify(data).includes('"passwordHash"'), 'Sensitive hash exposed');
  }
  return { response, data };
}

async function main() {
  const { data: health } = await request('/api/health');
  assert.equal(health.status, 'ok');
  assert.equal(health.db, 'up');
  console.log('PASS /api/health -> status=ok, db=up');

  const corsOrigin = process.env.CORS_ORIGIN;
  if (corsOrigin) {
    const { response: preflight } = await request('/api/books', {
      method: 'OPTIONS',
      status: 204,
      headers: {
        Origin: corsOrigin,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type,Authorization',
      },
    });
    assert.equal(preflight.headers.get('access-control-allow-origin'), corsOrigin);
    console.log(`PASS CORS preflight -> ${corsOrigin}`);
  }

  for (const account of accounts) {
    const { data: loginData } = await request('/api/auth/login', {
      method: 'POST',
      body: { username: account.username, password },
    });
    assert.equal(loginData.user.role, account.role);
    assert.ok(loginData.token);

    const { data: meData } = await request('/api/auth/me', {
      token: loginData.token,
    });
    assert.equal(meData.user.id, loginData.user.id);
    assert.equal(meData.user.role, account.role);
    console.log(`PASS login + /api/auth/me -> ${account.username} (${account.role})`);
  }

  const { data: catalog } = await request('/api/books?page=1&pageSize=5');
  assert.ok(Array.isArray(catalog.items), 'Catalog items should be an array');
  console.log(`PASS GET /api/books -> ${catalog.items.length} items`);
}

await main();
