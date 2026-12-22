import { expect } from '@playwright/test';
import { test, readerId, resetSeed, checkout, lookup, dashboard } from './staff-fixtures';

test.beforeAll(async () => { test.setTimeout(120_000); resetSeed(); });

test('UC-07 TC-23: eligible Reader checks out Available copy for 14 days', async ({ staff, reader }) => {
  const id = readerId(6);
  const barcode = 'UNI-004-01';
  const result = await checkout(staff, id, barcode);
  expect(result.status()).toBe(201);
  const body = await result.json();
  const loan = body.data ?? body;
  expect(loan.readerId).toBe(id);
  expect(loan.copy).toMatchObject({ barcode, status: 'Borrowed' });
  expect(Date.parse(loan.dueAt) - Date.parse(loan.checkedOutAt)).toBe(14 * 86_400_000);
  await expect(staff.getByRole('heading', { name: 'Checkout successful' })).toBeVisible();
  await expect(staff.getByText(/Due date \(BR-02\):/)).toContainText(
    new Date(loan.dueAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
  );
  const account = await reader(6);
  const data = await dashboard(account);
  expect(data.loans).toEqual(expect.arrayContaining([
    expect.objectContaining({ id: loan.id, barcode, dueAt: loan.dueAt }),
  ]));
  const row = account.getByRole('row').filter({ hasText: 'Software Architecture' });
  await expect(row.getByRole('cell', { name: 'Active', exact: true })).toBeVisible();
  await expect(row).toContainText(new Date(loan.dueAt).toLocaleDateString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
});

test('UC-07 TC-05: BR-01 three active loans and BR-04 overdue deny checkout', async ({ staff, reader }) => {
  const id = readerId(2);
  // Reader 2 has one seeded active loan; acquire two more on distinct titles.
  for (const code of ['UNI-005-01', 'UNI-006-01']) {
    expect((await checkout(staff, id, code)).status()).toBe(201);
  }
  const blocked = await checkout(staff, id, 'UNI-007-01');
  expect(blocked.status()).toBe(422);
  expect((await blocked.json()).error.code).toBe('LOAN_LIMIT_EXCEEDED');
  await expect(staff.getByRole('alert')).toContainText('BR-01');
  await expect(staff.getByRole('button', { name: 'Confirm checkout' })).toBeDisabled();
  const limited = await reader(2);
  const data = await dashboard(limited);
  expect(data.loans).toHaveLength(3);
  expect(data.loans.some((loan: { barcode: string }) => loan.barcode === 'UNI-007-01')).toBe(false);
  await expect(limited.getByRole('button', { name: /My Borrowed Books \(3\)/ })).toBeVisible();

  // Reader 1 has a seeded overdue loan. UI must block before a POST is sent.
  await lookup(staff, readerId(1));
  await expect(staff.getByRole('alert')).toContainText('BR-04');
  await expect(staff.getByLabel('Copy barcode')).toBeDisabled();
  await expect(staff.getByRole('button', { name: 'Confirm checkout' })).toBeDisabled();
  await expect(staff.getByRole('heading', { name: 'Checkout successful' })).toHaveCount(0);
  const overdue = await reader(1);
  const overdueData = await dashboard(overdue);
  expect(overdueData.hasOverdue).toBe(true);
  expect(overdueData.loans).toHaveLength(2);
  await expect(overdue.getByRole('alert')).toContainText('New borrowing and reservations are blocked');
});
