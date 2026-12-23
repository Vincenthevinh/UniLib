import { expect, test as base, type Page, type Response } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Matches the synthetic IDs in backend/prisma/seed.js, not production data.
export function readerId(number: number) {
  const h = createHash('sha256').update('UniLib-W1-user-' + (number + 3)).digest('hex');
  return [h.slice(0, 8), h.slice(8, 12), '4' + h.slice(13, 16),
    ((parseInt(h[16], 16) & 3) | 8).toString(16) + h.slice(17, 20), h.slice(20, 32)].join('-');
}

export function resetSeed() {
  execFileSync(process.execPath, ['frontend/e2e/start-api.mjs', '--reset-only'], {
    cwd: fileURLToPath(new URL('../../', import.meta.url)), stdio: 'inherit', timeout: 120_000,
  });
}

export const endpoint = (method: string, path: string) => (r: Response) =>
  r.request().method() === method && new URL(r.url()).pathname === '/api/' + path;

export async function login(page: Page, username: string, expectedPath: string) {
  await page.goto('/login');
  await page.getByLabel('Username or Email').fill(username);
  await page.getByLabel(/^Password\s*\*?$/).fill(process.env.A4_SEED_PASSWORD!);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page).toHaveURL(expectedPath);
}

export const test = base.extend<{ staff: Page; reader: (number: number) => Promise<Page> }>({
  staff: async ({ page }, use) => {
    await login(page, 'librarian1', '/librarian/borrow');
    await use(page);
  },
  reader: async ({ browser, baseURL }, use) => {
    const contexts: Awaited<ReturnType<typeof browser.newContext>>[] = [];
    try {
      await use(async number => {
        const context = await browser.newContext({ baseURL, locale: 'en-US', timezoneId: 'Asia/Ho_Chi_Minh' });
        contexts.push(context);
        const page = await context.newPage();
        await login(page, 'reader' + number, '/reader/catalog');
        return page;
      });
    } finally {
      await Promise.all(contexts.map(context => context.close()));
    }
  },
});

export async function dashboard(page: Page) {
  const response = page.waitForResponse(endpoint('GET', 'me/dashboard'));
  await page.getByRole('link', { name: 'My Dashboard' }).click();
  const result = await response;
  expect(result.status()).toBe(200);
  const body = await result.json();
  return body.data ?? body;
}

export async function lookup(staff: Page, id: string) {
  await staff.getByLabel('Reader ID (UUID)').fill(id);
  await staff.getByRole('button', { name: 'Check reader' }).click();
  await expect(staff.getByRole('region', { name: 'Reader card' })).toBeVisible();
}

export async function checkout(staff: Page, id: string, barcode: string) {
  await lookup(staff, id);
  await staff.getByLabel('Copy barcode').fill(barcode);
  const response = staff.waitForResponse(endpoint('POST', 'loans/checkout'));
  await staff.getByRole('button', { name: 'Confirm checkout' }).click();
  const result = await response;
  expect(result.request().postDataJSON()).toEqual({ readerId: id, barcode });
  return result;
}

export async function checkin(staff: Page, barcode: string) {
  await staff.getByRole('link', { name: 'Return Book' }).click();
  await staff.getByLabel('Copy barcode').fill(barcode);
  await staff.getByRole('radio', { name: 'Good' }).check();
  const response = staff.waitForResponse(endpoint('POST', 'loans/return'));
  await staff.getByRole('button', { name: 'Confirm return' }).click();
  const result = await response;
  expect(result.request().postDataJSON()).toEqual({ barcode, condition: 'Good', conditionNotes: '' });
  expect(result.status()).toBe(200);
  await expect(staff.getByRole('heading', { name: 'Return successful' })).toBeVisible();
  const body = await result.json();
  return body.data ?? body;
}
