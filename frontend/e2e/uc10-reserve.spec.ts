import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { resetTestDatabase } from './test-db.mjs';

const apiBase = 'http://127.0.0.1:44001/api';
const password = () => process.env.A4_SEED_PASSWORD!;

test.beforeEach(() => {
  resetTestDatabase();
});

async function login(page: Page, username = 'reader6') {
  await page.goto('/login');
  await page.getByLabel('Username or Email').fill(username);
  await page.getByLabel(/^Password\s*\*?$/).fill(password());
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL('/reader/catalog');
}

async function reservationItems(request: APIRequestContext, token: string) {
  const response = await request.get(`${apiBase}/reservations/me`, { headers: { Authorization: `Bearer ${token}` } });
  expect(response.status()).toBe(200);
  return (await response.json()).items as Array<{ id: string; titleId: string; status: string }>;
}

async function liveLogin(request: APIRequestContext, username: string) {
  const response = await request.post(`${apiBase}/auth/login`, { data: { username, password: password() } });
  expect(response.status()).toBe(200);
  return (await response.json()).token as string;
}

async function userId(request: APIRequestContext, token: string) {
  const response = await request.get(`${apiBase}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  expect(response.status()).toBe(200);
  return (await response.json()).user.id as string;
}

async function titleByName(request: APIRequestContext, token: string, title: string) {
  const response = await request.get(`${apiBase}/books`, { params: { q: title, pageSize: 100 }, headers: { Authorization: `Bearer ${token}` } });
  expect(response.status()).toBe(200);
  const item = (await response.json()).items.find((book: { title: string }) => book.title === title);
  expect(item).toBeDefined();
  return item as { id: string; title: string };
}

async function checkoutAllAvailable(request: APIRequestContext, librarianToken: string, reader: string, title: string) {
  const bookResponse = await request.get(`${apiBase}/books`, { params: { q: title, pageSize: 100 }, headers: { Authorization: `Bearer ${librarianToken}` } });
  expect(bookResponse.status()).toBe(200);
  const book = (await bookResponse.json()).items.find((item: { title: string }) => item.title === title) as { id: string };
  const detailResponse = await request.get(`${apiBase}/books/${book.id}`, { headers: { Authorization: `Bearer ${librarianToken}` } });
  expect(detailResponse.status()).toBe(200);
  const copies = (await detailResponse.json()).copies as Array<{ status: string; barcode: string }>;
  const readerToken = await liveLogin(request, reader);
  const readerId = await userId(request, readerToken);
  for (const copy of copies.filter(item => item.status === 'Available')) {
    const checkout = await request.post(`${apiBase}/loans/checkout`, {
      data: { readerId, barcode: copy.barcode },
      headers: { Authorization: `Bearer ${librarianToken}` },
    });
    expect(checkout.status()).toBe(201);
  }
}

test('TC-30 / UC-10 main flow: eligible Reader reserves an unavailable title and sees the persisted reservation', async ({ page }) => {
  await login(page);
  const title = 'Database Systems';
  await page.getByLabel(/Search \(Title/).fill(title);
  await page.getByRole('link', { name: title, exact: true }).click();
  const availableStat = page.getByLabel('Copy availability summary').getByText('Available:', { exact: true }).locator('..');
  await expect(availableStat.getByText('0', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reserve', exact: true })).toBeEnabled();

  const created = page.waitForResponse(response => response.url().endsWith('/api/reservations') && response.request().method() === 'POST');
  await page.getByRole('button', { name: 'Reserve', exact: true }).click();
  await expect(page.getByRole('dialog', { name: /Confirm Book Reservation/ })).toContainText('72-Hour Hold Rule');
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm Reservation' }).click();
  const response = await created;
  expect(response.status()).toBe(201);
  expect(response.request().postDataJSON()).toMatchObject({ titleId: expect.any(String) });
  const body = await response.json();
  expect(body.reservation).toMatchObject({ status: 'Pending', titleId: body.reservation.titleId });
  expect(body.queuePosition).toBeGreaterThan(0);
  await expect(page.getByRole('status')).toContainText(`Reservation created for "${title}"`);

  const token = await page.evaluate(() => sessionStorage.getItem('unilib_access_token'));
  const items = await reservationItems(page.request, token!);
  expect(items).toEqual(expect.arrayContaining([expect.objectContaining({ titleId: body.reservation.titleId, status: 'Pending' })]));
});

test('TC-31 / UC-10 exception flow: BR-06 blocks a third reservation in UI and backend', async ({ page }) => {
  const librarianToken = await liveLogin(page.request, 'librarian1');
  const readerToken = await liveLogin(page.request, 'reader6');
  await checkoutAllAvailable(page.request, librarianToken, 'reader2', 'Clean Code');
  await checkoutAllAvailable(page.request, librarianToken, 'reader3', 'Operating Systems');
  const cleanCode = await titleByName(page.request, readerToken, 'Clean Code');
  const operatingSystems = await titleByName(page.request, readerToken, 'Operating Systems');
  const databaseSystems = await titleByName(page.request, readerToken, 'Database Systems');
  for (const title of [cleanCode, operatingSystems]) {
    const response = await page.request.post(`${apiBase}/reservations`, { data: { titleId: title.id }, headers: { Authorization: `Bearer ${readerToken}` } });
    expect(response.status()).toBe(201);
  }
  const before = await reservationItems(page.request, readerToken);
  expect(before.filter(item => item.status === 'Pending')).toHaveLength(2);

  const blocked = await page.request.post(`${apiBase}/reservations`, { data: { titleId: databaseSystems.id }, headers: { Authorization: `Bearer ${readerToken}` } });
  expect(blocked.status()).toBe(422);
  expect(await blocked.json()).toMatchObject({ error: { code: 'RESERVATION_LIMIT' } });
  const after = await reservationItems(page.request, readerToken);
  expect(after).toHaveLength(before.length);

  await login(page);
  await page.getByLabel(/Search \(Title/).fill('Database Systems');
  await page.getByRole('link', { name: 'Database Systems', exact: true }).click();
  const reserve = page.getByRole('button', { name: 'Reserve', exact: true });
  await expect(reserve).toBeDisabled();
  await expect(page.locator('#reserve-status-note')).toContainText('maximum of 2 active reservations (BR-06)');
});
