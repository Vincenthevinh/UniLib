import { expect, test, type Page } from '@playwright/test';
import { resetSeed } from './staff-fixtures';

const password = () => process.env.A4_SEED_PASSWORD!;

async function submitLogin(page: Page, username: string, secret = password()) {
  await page.goto('/login');
  await page.getByLabel('Username or Email').fill(username);
  await page.getByLabel(/^Password\s*\*?$/).fill(secret);
  const response = page.waitForResponse(response =>
    response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/auth/login');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  return response;
}

test.beforeEach(() => {
  resetSeed();
});

test('UC-01 main flow logs a Reader in and establishes an authenticated session', async ({ page }) => {
  const response = await submitLogin(page, 'reader6');
  expect((await response).status()).toBe(200);
  await expect(page).toHaveURL('/reader/catalog');
  await expect(page.getByRole('heading', { name: 'Discover Your Next Book' })).toBeVisible();
  await expect(page.getByRole('link', { name: /My Dashboard/i })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('unilib_access_token'))).toBeTruthy();

  const me = page.waitForResponse(response =>
    response.request().method() === 'GET' && new URL(response.url()).pathname === '/api/auth/me');
  await page.reload();
  const meResponse = await me;
  expect(meResponse.status()).toBe(200);
  const body = await meResponse.json();
  expect((body.user ?? body).role).toBe('Reader');
  expect((body.user ?? body).username).toBe('reader6');
});

test('UC-01 alternative flow rejects an invalid password without creating a session', async ({ page }) => {
  const response = await submitLogin(page, 'reader6', 'incorrect-password-for-test');
  expect((await response).status()).toBe(401);
  await expect(page).toHaveURL('/login');
  await expect(page.getByRole('alert')).toHaveText('Invalid username/email or password.');
  expect(await page.evaluate(() => sessionStorage.getItem('unilib_access_token'))).toBeNull();
  await expect(page.getByRole('heading', { name: /Welcome to UniLib/ })).toBeVisible();
});
