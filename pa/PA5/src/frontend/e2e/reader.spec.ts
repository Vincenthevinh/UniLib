import { expect, test, type Page, type Response } from '@playwright/test';

async function login(page: Page, username: string) {
  await page.goto('/login');
  await page.getByLabel('Username or Email').fill(username);
  await page.getByLabel(/^Password\s*\*?$/).fill(process.env.A4_SEED_PASSWORD!);
  await page.getByRole('button', { name: 'Sign In' }).click();
}

for (const [username, path, heading] of [
  ['reader6', '/reader/catalog', 'Catalog Search & Browse'],
  ['librarian1', '/librarian/borrow', 'Circulation — Borrow'],
  ['admin', '/admin/users', 'User Management'],
]) {
  test('login ' + username, async ({ page }) => {
    await login(page, username);
    await expect(page).toHaveURL(path);
    await expect(page.getByRole('heading', { name: new RegExp(heading) })).toBeVisible();
  });
}

function endpoint(method: string, path: string) {
  return (r: Response) => r.request().method() === method && new URL(r.url()).pathname === '/api/' + path;
}

async function dashboard(page: Page) {
  const response = page.waitForResponse(endpoint('GET', 'me/dashboard'));
  await page.getByRole('link', { name: /My Dashboard/i }).click();
  const result = await response;
  expect(result.ok()).toBeTruthy();
  return (await result.json()).data;
}

test('search → reserve → personal FIFO position', async ({ page }) => {
  await login(page, 'reader6');
  const title = 'Database Systems';
  await page.getByLabel(/Search \(Title/).fill(title);
  await expect(page).toHaveURL(/Database(?:\+|%20)Systems/i);
  await page.getByRole('link', { name: title, exact: true }).click();
  await expect(page.getByLabel('Copy availability summary')).toContainText('Available: 0');
  await page.getByRole('button', { name: 'Reserve', exact: true }).click();
  const created = page.waitForResponse(endpoint('POST', 'reservations'));
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm Reservation' }).click();
  const response = await created;
  expect(response.status()).toBe(201);
  const { queuePosition } = await response.json();
  expect(queuePosition).toBeGreaterThan(0);
  await expect(page.getByText(/Reservation created for/)).toContainText('Queue position #' + queuePosition);
  await dashboard(page);
  await page.getByRole('button', { name: /My Reservations/ }).click();
  const row = page.getByRole('row').filter({ hasText: title });
  await expect(row.getByRole('cell', {name: 'Pending', exact: true})).toBeVisible();
  await expect(row).toContainText('#' + queuePosition);
});

test('renew eligible loan in the same document', async ({ page }, testInfo) => {
  await login(page, 'reader4');
  const data = await dashboard(page);
  const loan = data.loans.find((item: {canRenew: boolean}) => item.canRenew);
  expect(loan).toBeDefined();
  const row = page.getByRole('row').filter({ hasText: loan.bookTitle });
  const formatDate = (raw: string) => new Date(raw).toLocaleDateString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' });
  await expect(row.getByRole('cell', { name: 'Active', exact: true })).toBeVisible();
  await expect(row.getByRole('cell', { name: formatDate(loan.dueAt), exact: true })).toBeVisible();
  const document = await page.evaluateHandle(() => window.document);
  await page.screenshot({ path: testInfo.outputPath('dashboard-desktop.png'), fullPage: true });
  for (const width of [1024, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(row.getByRole('button', { name: /Renew/ })).toBeVisible();
    expect(await page.evaluate(() => window.document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  const renewed = page.waitForResponse(endpoint('POST', 'loans/' + loan.id + '/renew'));
  await row.getByRole('button', { name: /Renew/ }).click();
  const response = await renewed;
  expect(response.ok()).toBeTruthy();
  expect(response.request().postDataJSON()).toEqual({});
  const body = await response.json();
  const due = (body.data ?? body).dueAt;
  expect(Date.parse(due)).toBeGreaterThan(Date.parse(loan.dueAt));
  await expect(row).toContainText(formatDate(due));
  await expect(row.getByRole('button')).toBeDisabled();
  expect(await document.evaluate(d => d === window.document)).toBe(true);
});

test('cancel only after confirmation, without navigation', async ({ page }) => {
  await login(page, 'reader5');
  const data = await dashboard(page);
  const hold = data.reservations.find((item: {status: string}) => item.status === 'Pending');
  expect(hold).toBeDefined();
  await page.getByRole('button', { name: /My Reservations/ }).click();
  const action = page.getByRole('button', { name: 'Cancel reservation ' + hold.bookTitle });
  const document = await page.evaluateHandle(() => window.document);
  const deletes: string[] = [];
  page.on('request', r => { if (r.method() === 'DELETE') deletes.push(r.url()); });
  await action.click();
  const dialog = page.getByRole('dialog', { name: 'Cancel reservation?' });
  await expect(dialog).toContainText(hold.bookTitle);
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', {name: 'Confirm cancellation'})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', {name: 'Close modal'})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(action).toBeFocused();
  expect(deletes).toHaveLength(0);
  await action.press('Enter');
  const deleted = page.waitForResponse(endpoint('DELETE', 'reservations/' + hold.id));
  await dialog.getByRole('button', { name: 'Confirm cancellation' }).press('Enter');
  expect((await deleted).ok()).toBeTruthy();
  await expect(page.getByRole('button', { name: 'My Reservations (0)' })).toBeVisible();
  await expect(page.getByText('No reservations found')).toBeVisible();
  expect(deletes).toHaveLength(1);
  expect(await document.evaluate(d => d === window.document)).toBe(true);
});

test('overdue reader sees borrowing and reservation restriction', async ({ page }) => {
  await login(page, 'reader1');
  const data = await dashboard(page);
  expect(data.hasOverdue).toBe(true);
  await expect(page.getByRole('alert')).toContainText('New borrowing and reservations are blocked');
  await expect(page.getByRole('cell', { name: 'Overdue', exact: true })).toBeVisible();
  await expect(page.getByText('Overdue loans cannot be renewed.')).toBeVisible();
});

test('offline dashboard retries against the real server: skeleton then empty loans', async ({ page, context }) => {
  await login(page, 'reader5');
  await expect(page).toHaveURL('/reader/catalog');
  await context.setOffline(true);
  await page.getByRole('link', { name: /My Dashboard/ }).click();
  await expect(page.getByRole('alert')).toContainText('Cannot reach the API');
  await context.setOffline(false);
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  // Delay only the request; the server, not this test, supplies its response.
  await page.route('**/api/me/dashboard', async route => {
    await gate;
    await route.continue();
  });
  await page.getByRole('button', { name: /Thử lại/i }).click();
  try {
    await expect(page.getByLabel('Loading dashboard statistics')).toBeVisible();
    await expect(page.getByRole('status', { name: 'Đang tải bảng dữ liệu' })).toBeVisible();
    await expect(page.getByText('No loans found')).toHaveCount(0);
  } finally {
    release();
  }
  await expect(page.getByText('No loans found')).toBeVisible();
});
