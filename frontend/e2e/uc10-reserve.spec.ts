import { expect, test, type Page } from '@playwright/test';
import { dashboard, endpoint, resetSeed, login } from './staff-fixtures';

const title = 'Database Systems';

test.beforeEach(() => {
  resetSeed();
});

async function openUnavailableTitle(page: Page) {
  await page.getByLabel(/Search \(Title/).fill(title);
  await expect(page).toHaveURL(/Database(?:\+|%20)Systems/i);
  await page.getByRole('link', { name: title, exact: true }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await expect(page.getByLabel('Copy availability summary')).toContainText('Available:0');
}

test('UC-10 main flow creates a reservation and persists it for the Reader', async ({ page }) => {
  await login(page, 'reader6', '/reader/catalog');
  await openUnavailableTitle(page);
  await expect(page.getByRole('button', { name: 'Reserve', exact: true })).toBeEnabled();

  await page.getByRole('button', { name: 'Reserve', exact: true }).click();
  await expect(page.getByRole('dialog', { name: /Confirm Book Reservation/ })).toBeVisible();
  const created = page.waitForResponse(endpoint('POST', 'reservations'));
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm Reservation' }).click();
  const response = await created;
  expect(response.status()).toBe(201);
  const body = await response.json();
  const reservation = body.reservation ?? body.data?.reservation ?? body.data ?? body;
  expect(reservation.titleId).toBeTruthy();
  expect(reservation.status).toBe('Pending');
  expect(body.queuePosition ?? body.data?.queuePosition).toBeGreaterThan(0);
  await expect(page.getByRole('status')).toContainText('Reservation created for "Database Systems"');

  const data = await dashboard(page);
  const ownReservation = data.reservations.find((item: { bookTitle?: string; title?: string; status?: string }) =>
    (item.bookTitle ?? item.title) === title);
  expect(ownReservation).toMatchObject({ status: 'Pending' });
  expect(ownReservation.queuePosition).toBeGreaterThan(0);
});

test('UC-10 exception flow blocks an overdue Reader without creating a reservation', async ({ page }) => {
  await login(page, 'reader1', '/reader/catalog');
  await openUnavailableTitle(page);
  const requests: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST' && request.url().endsWith('/api/reservations')) requests.push(request.url());
  });

  const reserve = page.getByRole('button', { name: 'Reserve', exact: true });
  await expect(reserve).toBeDisabled();
  await expect(page.getByText(/overdue books \(BR-04\)/i)).toBeVisible();
  expect(requests).toHaveLength(0);

  const data = await dashboard(page);
  expect(data.hasOverdue).toBe(true);
  expect(data.reservations).toHaveLength(0);
  expect(requests).toHaveLength(0);
});
