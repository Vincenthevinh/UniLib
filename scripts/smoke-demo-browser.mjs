import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = 'http://127.0.0.1:18082';
const password = process.env.DEMO_PASSWORD || 'UniLibDemo!2026';
// Use the installed Chrome, or set DEMO_BROWSER_CHANNEL=msedge on Windows.
const browser = await chromium.launch({ channel: process.env.DEMO_BROWSER_CHANNEL || 'chrome', headless: true });

async function withAccount(username, role, landing, check) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(base + '/login');
    await expect(page.getByTestId('backend-status')).toHaveText('ok');
    await expect(page.getByTestId('db-status')).toHaveText('up');
    await page.getByLabel('Username or Email').fill(username);
    await page.locator('#login-password').fill(password);
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url() === base + '/api/auth/login' && r.request().method() === 'POST'),
      page.getByRole('button', { name: 'Sign In', exact: true }).click(),
    ]);
    assert.equal(response.status(), 200);
    assert.equal((await response.json()).user.role, role);
    await expect(page).toHaveURL(base + landing);
    await check(page);
    assert.deepEqual(errors, []);
    console.log('PASS browser ' + role + ' (' + username + ')');
  } finally {
    await context.close();
  }
}
try {
  await withAccount('reader6', 'Reader', '/reader/catalog', async page => {
    await expect(page.getByRole('heading', { name: /Catalog Search/ })).toBeVisible();
    await page.getByLabel('Search (Title, Author, Category, ISBN)').fill('Database Systems');
    await expect(page.getByRole('link', { name: 'Database Systems', exact: true })).toBeVisible({ timeout: 10000 });
    await page.getByRole('link', { name: 'Database Systems', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Reserve', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(page).toHaveURL(base + '/login');
    assert.equal(await page.evaluate(() => sessionStorage.getItem('unilib_access_token')), null);
  });
  await withAccount('reader1', 'Reader', '/reader/catalog', async page => {
    await page.getByRole('link', { name: /My Dashboard/ }).click();
    await expect(page.getByText(/Overdue Warning:/)).toBeVisible({ timeout: 10000 });
  });
  await withAccount('librarian1', 'Librarian', '/librarian/borrow', async page => {
    await expect(page.getByRole('heading', { name: /Circulation.*Borrow/ })).toBeVisible();
  });
  await withAccount('admin', 'Administrator', '/admin/users', async page => {
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
    await expect(page.getByText('reader6', { exact: true })).toBeVisible({ timeout: 10000 });
  });
  console.log('PASS browser smoke: real login, role landing, catalog/details, logout, overdue and admin list.');
} finally {
  await browser.close();
}
