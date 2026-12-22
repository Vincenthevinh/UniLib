import { expect, test } from '@playwright/test';
import { resetTestDatabase } from './test-db.mjs';

test.beforeEach(() => {
  resetTestDatabase();
});

test('TC-01 / UC-01 main flow: active Reader logs in and receives an authenticated session', async ({ page }) => {
  const password = process.env.A4_SEED_PASSWORD!;
  await page.goto('/login');
  await page.getByLabel('Username or Email').fill('reader6');
  await page.getByLabel(/^Password\s*\*?$/).fill(password);
  const loginResponse = page.waitForResponse(response => response.url().endsWith('/api/auth/login'));
  await page.getByRole('button', { name: 'Sign In' }).click();
  const response = await loginResponse;
  expect(response.status()).toBe(200);
  expect(response.request().method()).toBe('POST');
  expect(response.request().postDataJSON()).toEqual({ username: 'reader6', password });
  const payload = await response.json();
  expect(payload.token).toEqual(expect.any(String));
  expect(payload.user).toMatchObject({ username: 'reader6', role: 'Reader', isActive: true });

  await expect(page).toHaveURL('/reader/catalog');
  await expect(page.getByRole('heading', { name: 'Discover Your Next Book' })).toBeVisible();
  await expect(page.evaluate(() => Boolean(sessionStorage.getItem('unilib_access_token')))).resolves.toBe(true);

  const meResponse = await page.request.get('http://127.0.0.1:44001/api/auth/me', {
    headers: { Authorization: `Bearer ${payload.token}` },
  });
  expect(meResponse.status()).toBe(200);
  expect((await meResponse.json()).user).toMatchObject({ username: 'reader6', role: 'Reader' });
});

test('TC-02 / UC-01 alternative flow: invalid password shows an error and creates no session', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username or Email').fill('reader6');
  await page.getByLabel(/^Password\s*\*?$/).fill('definitely-wrong-password');
  const loginResponse = page.waitForResponse(response => response.url().endsWith('/api/auth/login'));
  await page.getByRole('button', { name: 'Sign In' }).click();
  const response = await loginResponse;
  expect(response.status()).toBe(401);
  const payload = await response.json();
  expect(payload.error).toMatchObject({ code: 'UNAUTHENTICATED' });
  await expect(page.getByRole('alert')).toContainText('Invalid username/email or password.');
  await expect(page).toHaveURL('/login');
  await expect(page.evaluate(() => sessionStorage.getItem('unilib_access_token'))).resolves.toBeNull();
});
