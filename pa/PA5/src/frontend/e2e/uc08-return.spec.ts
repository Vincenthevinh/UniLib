import { expect } from '@playwright/test';
import { test, readerId, resetSeed, checkin, dashboard } from './staff-fixtures';

test.beforeAll(async () => { test.setTimeout(120_000); resetSeed(); });

test('UC-08 TC-26: return Good copy without queue releases it to Available', async ({ staff, reader }) => {
  const receipt = await checkin(staff, 'UNI-002-01');
  expect(receipt.copyStatus).toBe('Available');
  expect(receipt.hold).toBeNull();
  expect(Date.parse(receipt.returnedAt)).not.toBeNaN();
  await expect(staff.getByRole('status').filter({ hasText: 'Return successful' })).toContainText('Available');
  const account = await reader(4);
  const data = await dashboard(account);
  expect(data.loans.some((loan: { barcode: string }) => loan.barcode === 'UNI-002-01')).toBe(false);
  await expect(account.getByText('No loans found')).toBeVisible();
});

test('UC-08 TC-27: return allocates Reserved copy to first FIFO Reader', async ({ staff, reader }) => {
  await staff.getByRole('link', { name: 'Hold Shelf & Queue' }).click();
  const queue = staff.getByRole('table').filter({ has: staff.getByRole('columnheader', { name: 'Position' }) });
  const pending = queue.getByRole('row').filter({ hasText: 'Database Systems' });
  await expect(pending).toHaveCount(2);
  await expect(pending.nth(0)).toContainText('Demo Reader 4');
  await expect(pending.nth(1)).toContainText('Demo Reader 5');
  const receipt = await checkin(staff, 'UNI-001-01');
  expect(receipt.copyStatus).toBe('Reserved');
  expect(receipt.hold).toMatchObject({ readerId: readerId(4), status: 'Ready' });
  expect(Date.parse(receipt.hold.expiresAt) - Date.parse(receipt.hold.readyAt)).toBe(72 * 3_600_000);
  await expect(staff.getByRole('status').filter({ hasText: 'Return successful' })).toContainText('Reserved');
  await staff.getByRole('link', { name: 'Hold Shelf & Queue' }).click();
  const ready = staff.getByRole('table').filter({ has: staff.getByRole('columnheader', { name: 'Barcode / shelf' }) });
  const allocated = ready.getByRole('row').filter({ hasText: 'UNI-001-01' });
  await expect(allocated).toContainText('Demo Reader 4');
  await expect(allocated).toContainText('Database Systems');
  await expect(pending).toHaveCount(1);
  await expect(pending).toContainText('Demo Reader 5');
  await expect(pending.getByRole('cell', { name: '1', exact: true })).toBeVisible();
  const first = await reader(4);
  const firstData = await dashboard(first);
  expect(firstData.reservations).toEqual(expect.arrayContaining([
    expect.objectContaining({ status: 'Ready', bookTitle: 'Database Systems' }),
  ]));
  await first.getByRole('button', { name: /My Reservations/ }).click();
  await expect(first.getByRole('row').filter({ hasText: 'Database Systems' })).toContainText('Ready');
  const second = await reader(5);
  const secondData = await dashboard(second);
  expect(secondData.reservations).toEqual(expect.arrayContaining([
    expect.objectContaining({ status: 'Pending', queuePosition: 1, bookTitle: 'Database Systems' }),
  ]));
});
