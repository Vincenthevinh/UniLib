import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import jwt from 'jsonwebtoken';

const librarianId = '11111111-1111-4111-8111-111111111111';
const readerId = '22222222-2222-4222-8222-222222222222';
const otherReaderId = '33333333-3333-4333-8333-333333333333';
const titleId = '44444444-4444-4444-8444-444444444444';
const copyId = '55555555-5555-4555-8555-555555555555';
const loanId = '66666666-6666-4666-8666-666666666666';
const holdId = '77777777-7777-4777-8777-777777777777';

const testSecret = 'unit-test-secret-at-least-32-characters';

function tokenFor(sub, role) {
  return jwt.sign({ sub, role }, testSecret, { algorithm: 'HS256' });
}

const tx = {
  $queryRawUnsafe: jest.fn(),
  user: { findUnique: jest.fn() },
  bookCopy: { findUnique: jest.fn(), update: jest.fn() },
  loan: {
    count: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  reservation: {
    count: jest.fn(),
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

const mockPrisma = {
  $transaction: jest.fn(),
  user: { findUnique: jest.fn() },
  bookCopy: { findUnique: jest.fn() },
  loan: { findUnique: jest.fn(), findMany: jest.fn() },
};

jest.unstable_mockModule('../../db.js', () => ({ prisma: mockPrisma }));

const { loansService } = await import('../../src/modules/loans/loans.service.js');
const { app } = await import('../../app.js');
const request = (await import('supertest')).default;

describe('Unit Tests: Loans Module (Circulation Rules BR-01..04, BR-08, FR-F05-01..07)', () => {
  const fixedNow = new Date('2026-11-30T10:00:00.000Z');

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = testSecret;

    mockPrisma.$transaction.mockImplementation(async (fn) => fn(tx));
    tx.$queryRawUnsafe.mockResolvedValue([]);

    // Default User lookup (auth & service)
    mockPrisma.user.findUnique.mockImplementation(async ({ where }) => {
      if (where?.id === librarianId) {
        return { id: librarianId, username: 'librarian1', role: 'Librarian', isActive: true, fullName: 'Librarian 1', email: 'lib@unilib.vn' };
      }
      if (where?.id === readerId) {
        return { id: readerId, username: 'reader1', role: 'Reader', isActive: true, fullName: 'Reader 1', email: 'r1@unilib.vn' };
      }
      if (where?.id === otherReaderId) {
        return { id: otherReaderId, username: 'reader2', role: 'Reader', isActive: true, fullName: 'Reader 2', email: 'r2@unilib.vn' };
      }
      return null;
    });

    tx.user.findUnique.mockResolvedValue({
      id: readerId,
      username: 'reader1',
      fullName: 'Reader 1',
      role: 'Reader',
      isActive: true,
    });

    // Default Copy lookup
    mockPrisma.bookCopy.findUnique.mockResolvedValue({
      id: copyId,
      titleId,
      barcode: 'UNI-001-01',
    });

    tx.bookCopy.findUnique.mockResolvedValue({
      id: copyId,
      titleId,
      barcode: 'UNI-001-01',
      status: 'Available',
      conditionNotes: null,
      title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166', isActive: true },
    });

    tx.loan.count.mockResolvedValue(0);
    tx.loan.findFirst.mockResolvedValue(null);
    tx.loan.create.mockImplementation(async ({ data }) => ({
      id: loanId,
      ...data,
    }));
    tx.bookCopy.update.mockImplementation(async ({ where, data }) => ({
      id: where.id,
      titleId,
      barcode: 'UNI-001-01',
      ...data,
    }));
  });

  // --------------------------------------------------------------------------
  // 1. CHECKOUT & BR-01, BR-02, BR-04, FR-F06-06
  // --------------------------------------------------------------------------
  describe('loansService.checkout', () => {
    // @TC-23
    it('AC-F05-01: Successfully checks out Available copy with +14 days dueAt (BR-02)', async () => {
      const res = await loansService.checkout(
        { readerId, barcode: 'UNI-001-01' },
        fixedNow
      );

      expect(res.id).toBe(loanId);
      expect(res.status).toBe('ACTIVE');
      expect(res.copy.status).toBe('Borrowed');
      expect(res.renewalsCount).toBe(0);

      const expectedDue = new Date(fixedNow.getTime() + 14 * 24 * 60 * 60 * 1000);
      expect(new Date(res.dueAt).getTime()).toBe(expectedDue.getTime());
      expect(tx.bookCopy.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: copyId },
          data: { status: 'Borrowed' },
        })
      );
    });

    it('Checkout supports fallback copyId lookup instead of barcode', async () => {
      mockPrisma.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
      });

      const res = await loansService.checkout(
        { readerId, copyId },
        fixedNow
      );

      expect(res.id).toBe(loanId);
      expect(res.copy.id).toBe(copyId);
    });

    it('FR-F06-06: Fulfills Ready reservation when matching Reader checks out Reserved copy', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Reserved',
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166', isActive: true },
      });

      tx.reservation.findFirst.mockResolvedValueOnce({
        id: holdId,
        titleId,
        readerId,
        heldCopyId: copyId,
        status: 'Ready',
        expiresAt: new Date(fixedNow.getTime() + 24 * 3600 * 1000),
      });

      tx.reservation.findUnique.mockResolvedValueOnce({
        id: holdId,
        titleId,
        readerId,
        heldCopyId: copyId,
        status: 'Ready',
        expiresAt: new Date(fixedNow.getTime() + 24 * 3600 * 1000),
      });

      tx.reservation.update.mockResolvedValueOnce({
        id: holdId,
        status: 'Fulfilled',
        fulfilledAt: fixedNow,
      });

      const res = await loansService.checkout(
        { readerId, barcode: 'UNI-001-01' },
        fixedNow
      );

      expect(res.fulfilledReservation).toMatchObject({
        id: holdId,
        status: 'Fulfilled',
      });
      expect(res.copy.status).toBe('Borrowed');
    });

    it('FR-F06-06 / BR-08 negative: rejects checkout of Reserved copy held for a different Reader (409 HOLD_NOT_ELIGIBLE)', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Reserved',
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166', isActive: true },
      });

      tx.reservation.findFirst.mockResolvedValueOnce({
        id: holdId,
        titleId,
        readerId: otherReaderId,
        heldCopyId: copyId,
        status: 'Ready',
        expiresAt: new Date(fixedNow.getTime() + 24 * 3600 * 1000),
      });

      tx.reservation.findUnique.mockResolvedValueOnce({
        id: holdId,
        titleId,
        readerId: otherReaderId,
        heldCopyId: copyId,
        status: 'Ready',
        expiresAt: new Date(fixedNow.getTime() + 24 * 3600 * 1000),
      });

      await expect(
        loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
      ).rejects.toMatchObject({
        status: 409,
        code: 'HOLD_NOT_ELIGIBLE',
      });
    });

    // @TC-05
    describe('BR-01 BVA: Active loans boundary (0, 1, 2, 3, 4 loans)', () => {
      it('BVA: 0 active loans -> ALLOWED', async () => {
        tx.loan.count.mockResolvedValueOnce(0).mockResolvedValueOnce(0);
        const res = await loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow);
        expect(res.id).toBe(loanId);
      });

      it('BVA: 1 active loan -> ALLOWED', async () => {
        tx.loan.count.mockResolvedValueOnce(1).mockResolvedValueOnce(0);
        const res = await loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow);
        expect(res.id).toBe(loanId);
      });

      it('BVA: 2 active loans -> ALLOWED (border valid)', async () => {
        tx.loan.count.mockResolvedValueOnce(2).mockResolvedValueOnce(0);
        const res = await loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow);
        expect(res.id).toBe(loanId);
      });

      it('BVA: 3 active loans -> BLOCKED with 422 LOAN_LIMIT_EXCEEDED (border invalid)', async () => {
        tx.loan.count.mockResolvedValueOnce(3).mockResolvedValueOnce(0);
        await expect(
          loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'LOAN_LIMIT_EXCEEDED',
        });
        expect(tx.loan.create).not.toHaveBeenCalled();
      });

      it('BVA: 4 active loans -> BLOCKED with 422 LOAN_LIMIT_EXCEEDED (above limit)', async () => {
        tx.loan.count.mockResolvedValueOnce(4).mockResolvedValueOnce(0);
        await expect(
          loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'LOAN_LIMIT_EXCEEDED',
        });
        expect(tx.loan.create).not.toHaveBeenCalled();
      });
    });

    // @TC-05
    describe('BR-04: Overdue borrowing suspension', () => {
      it('0 overdue loans -> ALLOWED', async () => {
        tx.loan.count.mockResolvedValueOnce(1).mockResolvedValueOnce(0);
        const res = await loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow);
        expect(res.id).toBe(loanId);
      });

      it('1 overdue loan -> BLOCKED with 422 READER_OVERDUE', async () => {
        tx.loan.count.mockResolvedValueOnce(1).mockResolvedValueOnce(1);
        await expect(
          loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'READER_OVERDUE',
        });
        expect(tx.loan.create).not.toHaveBeenCalled();
      });

      it('2 overdue loans -> BLOCKED with 422 READER_OVERDUE', async () => {
        tx.loan.count.mockResolvedValueOnce(2).mockResolvedValueOnce(2);
        await expect(
          loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'READER_OVERDUE',
        });
      });
    });

    // @TC-24
    it('Rejects checkout for inactive Reader account (422 READER_INACTIVE)', async () => {
      tx.user.findUnique.mockResolvedValueOnce({
        id: readerId,
        username: 'reader1',
        fullName: 'Reader 1',
        role: 'Reader',
        isActive: false,
      });

      await expect(
        loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
      ).rejects.toMatchObject({
        status: 422,
        code: 'READER_INACTIVE',
      });
    });

    // @TC-24
    it('Rejects checkout if reader not found (404 READER_NOT_FOUND)', async () => {
      tx.user.findUnique.mockResolvedValueOnce(null);

      await expect(
        loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
      ).rejects.toMatchObject({
        status: 404,
        code: 'READER_NOT_FOUND',
      });
    });

    // @TC-24
    it('Rejects checkout if copy not found (404 COPY_NOT_FOUND)', async () => {
      mockPrisma.bookCopy.findUnique.mockResolvedValueOnce(null);

      await expect(
        loansService.checkout({ readerId, barcode: 'NON-EXISTENT' }, fixedNow)
      ).rejects.toMatchObject({
        status: 404,
        code: 'COPY_NOT_FOUND',
      });
    });

    // @TC-24
    it('Rejects checkout if copy is Borrowed or Damaged (409 COPY_NOT_AVAILABLE)', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166', isActive: true },
      });

      await expect(
        loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow)
      ).rejects.toMatchObject({
        status: 409,
        code: 'COPY_NOT_AVAILABLE',
      });
    });

    it('Enforces Pessimistic Locking order: User -> Title -> Copy (NFR-05)', async () => {
      await loansService.checkout({ readerId, barcode: 'UNI-001-01' }, fixedNow);

      expect(tx.$queryRawUnsafe).toHaveBeenNthCalledWith(
        1,
        'SELECT id FROM "users" WHERE id = $1::uuid FOR UPDATE',
        readerId
      );
      expect(tx.$queryRawUnsafe).toHaveBeenNthCalledWith(
        2,
        'SELECT id FROM "book_titles" WHERE id = $1::uuid FOR UPDATE',
        titleId
      );
      expect(tx.$queryRawUnsafe).toHaveBeenNthCalledWith(
        3,
        'SELECT id FROM "book_copies" WHERE id = $1::uuid FOR UPDATE',
        copyId
      );
    });
  });

  // --------------------------------------------------------------------------
  // 2. RETURN & BR-07, BR-08, FR-F05-04, FR-F05-05
  // --------------------------------------------------------------------------
  describe('loansService.returnBook', () => {
    // @TC-26 @TC-27
    // @TC-26
    it('AC-F05-04: Returns book, sets returnedAt, and restores status to Available when no holds exist', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        conditionNotes: null,
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166' },
      });
      tx.loan.findFirst.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: null,
      });
      tx.loan.update.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: fixedNow,
      });
      tx.reservation.findFirst.mockResolvedValueOnce(null);

      const res = await loansService.returnBook(
        { barcode: 'UNI-001-01' },
        fixedNow
      );

      expect(res.loanStatus).toBe('RETURNED');
      expect(res.copyStatus).toBe('Available');
      expect(res.returnedAt).toBe(fixedNow);
      expect(res.returnDate).toBe(fixedNow);
      expect(res.hold).toBeNull();
    });

    // @TC-27
    it('AC-F05-05: Returns book and routes to top FIFO pending reservation (Reserved, 72h window) (BR-07, BR-08)', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        conditionNotes: null,
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166' },
      });
      tx.loan.findFirst.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: null,
      });
      tx.loan.update.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: fixedNow,
      });

      // Top FIFO hold pending
      tx.reservation.findFirst.mockResolvedValueOnce({
        id: holdId,
        titleId,
        readerId: otherReaderId,
        status: 'Pending',
      });
      const holdExpiresAt = new Date(fixedNow.getTime() + 72 * 60 * 60 * 1000);
      tx.reservation.update.mockResolvedValueOnce({
        id: holdId,
        titleId,
        readerId: otherReaderId,
        heldCopyId: copyId,
        status: 'Ready',
        readyAt: fixedNow,
        expiresAt: holdExpiresAt,
      });

      const res = await loansService.returnBook(
        { barcode: 'UNI-001-01' },
        fixedNow
      );

      expect(res.loanStatus).toBe('RETURNED');
      expect(res.copyStatus).toBe('Reserved');
      expect(res.hold).toMatchObject({
        id: holdId,
        status: 'Ready',
        readerId: otherReaderId,
        heldCopyId: copyId,
      });
      expect(new Date(res.hold.expiresAt).getTime()).toBe(holdExpiresAt.getTime());
    });

    it('Updates conditionNotes when provided during return', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        conditionNotes: null,
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166' },
      });
      tx.loan.findFirst.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: null,
      });
      tx.loan.update.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: fixedNow,
      });
      tx.reservation.findFirst.mockResolvedValueOnce(null);

      const res = await loansService.returnBook(
        { barcode: 'UNI-001-01', conditionNotes: 'Trang 25 bị rách nhẹ' },
        fixedNow
      );

      expect(tx.bookCopy.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: copyId },
          data: { conditionNotes: 'Trang 25 bị rách nhẹ' },
        })
      );
      expect(res.copy.conditionNotes).toBe('Trang 25 bị rách nhẹ');
    });

    // @TC-27
    it('Marks copy Damaged when condition is Damaged', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        conditionNotes: null,
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166' },
      });
      tx.loan.findFirst.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: null,
      });
      tx.loan.update.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: fixedNow,
      });

      const res = await loansService.returnBook(
        { barcode: 'UNI-001-01', condition: 'Damaged' },
        fixedNow
      );

      expect(res.copyStatus).toBe('Damaged');
      expect(res.hold).toBeNull();
    });

    it('Rejects return when copy is not Borrowed (409 COPY_NOT_BORROWED)', async () => {
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Available',
        conditionNotes: null,
      });
      tx.loan.findFirst.mockResolvedValueOnce(null);

      await expect(
        loansService.returnBook({ barcode: 'UNI-001-01' }, fixedNow)
      ).rejects.toMatchObject({
        status: 409,
        code: 'COPY_NOT_BORROWED',
      });
    });

    it('Supports return by loanId (URL parameter :id / POST /api/v1/loans/:id/return)', async () => {
      mockPrisma.loan.findUnique.mockResolvedValueOnce({
        id: loanId,
        copyId,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      });
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        conditionNotes: null,
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166' },
      });
      tx.loan.findUnique.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: null,
      });
      tx.loan.update.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: fixedNow,
      });
      tx.reservation.findFirst.mockResolvedValueOnce(null);

      const res = await loansService.returnBook(
        { loanId },
        fixedNow
      );

      expect(res.loanStatus).toBe('RETURNED');
      expect(res.loanId).toBe(loanId);
    });

    it('Rejects return by loanId if loan already returned (409 LOAN_ALREADY_RETURNED)', async () => {
      mockPrisma.loan.findUnique.mockResolvedValueOnce({
        id: loanId,
        copyId,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      });
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        conditionNotes: null,
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166' },
      });
      tx.loan.findUnique.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: new Date('2026-11-20T10:00:00.000Z'),
      });

      await expect(
        loansService.returnBook({ loanId }, fixedNow)
      ).rejects.toMatchObject({
        status: 409,
        code: 'LOAN_ALREADY_RETURNED',
      });
    });
  });

  // --------------------------------------------------------------------------
  // 3. RENEW & BR-03, FR-F05-06
  // --------------------------------------------------------------------------
  describe('loansService.renewLoan', () => {
    // @TC-28
    const baseDue = new Date('2026-12-10T10:00:00.000Z');

    it('AC-F05-06: 1st renewal extends dueAt by +14 days when active, not overdue, not renewed, and no pending holds (BR-03)', async () => {
      const loanRecord = {
        id: loanId,
        readerId,
        copyId,
        dueAt: baseDue,
        returnedAt: null,
        renewedAt: null,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      };
      mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
      tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
      tx.reservation.count.mockResolvedValueOnce(0);

      const expectedNewDue = new Date(baseDue.getTime() + 14 * 24 * 60 * 60 * 1000);
      tx.loan.update.mockResolvedValueOnce({
        ...loanRecord,
        dueAt: expectedNewDue,
        renewedAt: fixedNow,
      });

      const res = await loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow);

      expect(res.renewalsCount).toBe(1);
      expect(res.status).toBe('ACTIVE');
      expect(new Date(res.dueAt).getTime()).toBe(expectedNewDue.getTime());
    });

    describe('BR-03 BVA: Renewal count (0, 1, 2 renewals)', () => {
      // @TC-28 @TC-29
      it('BVA: 0 prior renewals -> ALLOWED (1st renewal)', async () => {
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: baseDue,
          returnedAt: null,
          renewedAt: null,
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.reservation.count.mockResolvedValueOnce(0);
        tx.loan.update.mockResolvedValueOnce({
          ...loanRecord,
          dueAt: new Date(baseDue.getTime() + 14 * 24 * 3600 * 1000),
          renewedAt: fixedNow,
        });

        const res = await loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow);
        expect(res.renewalsCount).toBe(1);
      });

      it('BVA: 1 prior renewal -> BLOCKED with 422 RENEWAL_LIMIT_EXCEEDED (border invalid)', async () => {
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: baseDue,
          returnedAt: null,
          renewedAt: new Date('2026-11-20T10:00:00.000Z'), // already renewed once
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);

        await expect(
          loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'RENEWAL_LIMIT_EXCEEDED',
        });
      });

      it('BVA: 2 renewals -> BLOCKED with 422 RENEWAL_LIMIT_EXCEEDED', async () => {
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: baseDue,
          returnedAt: null,
          renewedAt: new Date('2026-11-20T10:00:00.000Z'),
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);

        await expect(
          loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'RENEWAL_LIMIT_EXCEEDED',
        });
      });
    });

    describe('BR-03 BVA: Days relative to dueAt (-1 day, 0 day, +1 day)', () => {
      // @TC-28 @TC-29
      it('BVA: -1 day before dueAt (dueAt = now + 1 day) -> ALLOWED', async () => {
        const tomorrowDue = new Date(fixedNow.getTime() + 1 * 24 * 60 * 60 * 1000);
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: tomorrowDue,
          returnedAt: null,
          renewedAt: null,
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.reservation.count.mockResolvedValueOnce(0);
        tx.loan.update.mockResolvedValueOnce({
          ...loanRecord,
          dueAt: new Date(tomorrowDue.getTime() + 14 * 24 * 3600 * 1000),
          renewedAt: fixedNow,
        });

        const res = await loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow);
        expect(res.renewalsCount).toBe(1);
      });

      it('BVA: 0 day / exact dueAt (dueAt >= now) -> ALLOWED', async () => {
        const exactDue = new Date(fixedNow.getTime());
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: exactDue,
          returnedAt: null,
          renewedAt: null,
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.reservation.count.mockResolvedValueOnce(0);
        tx.loan.update.mockResolvedValueOnce({
          ...loanRecord,
          dueAt: new Date(exactDue.getTime() + 14 * 24 * 3600 * 1000),
          renewedAt: fixedNow,
        });

        const res = await loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow);
        expect(res.renewalsCount).toBe(1);
      });

      it('BVA: +1 day overdue (dueAt = now - 1 day, dueAt < now) -> BLOCKED with 422 OVERDUE_RENEWAL_DENIED', async () => {
        const overdueDate = new Date(fixedNow.getTime() - 1 * 24 * 60 * 60 * 1000);
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: overdueDate,
          returnedAt: null,
          renewedAt: null,
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);

        await expect(
          loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'OVERDUE_RENEWAL_DENIED',
        });
      });
    });

    describe('BR-03 BVA: Pending reservations on title (0, 1, 2 reservations)', () => {
      // @TC-28 @TC-29
      it('BVA: 0 pending reservations -> ALLOWED', async () => {
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: baseDue,
          returnedAt: null,
          renewedAt: null,
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.reservation.count.mockResolvedValueOnce(0);
        tx.loan.update.mockResolvedValueOnce({
          ...loanRecord,
          dueAt: new Date(baseDue.getTime() + 14 * 24 * 3600 * 1000),
          renewedAt: fixedNow,
        });

        const res = await loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow);
        expect(res.renewalsCount).toBe(1);
      });

      it('BVA: 1 pending reservation -> BLOCKED with 422 PENDING_RESERVATION_EXISTS', async () => {
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: baseDue,
          returnedAt: null,
          renewedAt: null,
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.reservation.count.mockResolvedValueOnce(1);

        await expect(
          loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'PENDING_RESERVATION_EXISTS',
        });
      });

      it('BVA: 2 pending reservations -> BLOCKED with 422 PENDING_RESERVATION_EXISTS', async () => {
        const loanRecord = {
          id: loanId,
          readerId,
          copyId,
          dueAt: baseDue,
          returnedAt: null,
          renewedAt: null,
          copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
        };
        mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
        tx.reservation.count.mockResolvedValueOnce(2);

        await expect(
          loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow)
        ).rejects.toMatchObject({
          status: 422,
          code: 'PENDING_RESERVATION_EXISTS',
        });
      });
    });

    // @TC-29
    it('Rejects Reader from renewing another Reader loan (403 FORBIDDEN)', async () => {
      mockPrisma.loan.findUnique.mockResolvedValueOnce({
        id: loanId,
        readerId: otherReaderId,
        copyId,
        dueAt: baseDue,
        returnedAt: null,
        renewedAt: null,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      });

      await expect(
        loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow)
      ).rejects.toMatchObject({
        status: 403,
        code: 'FORBIDDEN',
      });
    });

    it('Allows Librarian to renew a Reader loan', async () => {
      const loanRecord = {
        id: loanId,
        readerId: otherReaderId,
        copyId,
        dueAt: baseDue,
        returnedAt: null,
        renewedAt: null,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      };
      mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
      tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
      tx.reservation.count.mockResolvedValueOnce(0);
      tx.loan.update.mockResolvedValueOnce({
        ...loanRecord,
        dueAt: new Date(baseDue.getTime() + 14 * 24 * 3600 * 1000),
        renewedAt: fixedNow,
      });

      const res = await loansService.renewLoan(loanId, { id: librarianId, role: 'Librarian' }, fixedNow);
      expect(res.renewalsCount).toBe(1);
    });

    // @TC-29
    it('Rejects renewal if loan already returned (409 LOAN_ALREADY_RETURNED)', async () => {
      const loanRecord = {
        id: loanId,
        readerId,
        copyId,
        dueAt: baseDue,
        returnedAt: new Date('2026-11-20T10:00:00.000Z'),
        renewedAt: null,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      };
      mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
      tx.loan.findUnique.mockResolvedValueOnce(loanRecord);

      await expect(
        loansService.renewLoan(loanId, { id: readerId, role: 'Reader' }, fixedNow)
      ).rejects.toMatchObject({
        status: 409,
        code: 'LOAN_ALREADY_RETURNED',
      });
    });
  });

  // --------------------------------------------------------------------------
  // 4. OVERDUE DERIVED LOGIC & FR-F05-07
  // --------------------------------------------------------------------------
  describe('loansService.listOverdue (derived: dueAt < now && returnedAt null)', () => {
    // @TC-36 @TC-37
    it('FR-F05-07: lists active overdue loans and calculates daysOverdue / lateDays', async () => {
      const pastDue = new Date(fixedNow.getTime() - 5 * 24 * 60 * 60 * 1000);
      mockPrisma.loan.findMany.mockResolvedValueOnce([
        {
          id: loanId,
          readerId,
          copyId,
          checkedOutAt: new Date(pastDue.getTime() - 14 * 24 * 3600 * 1000),
          dueAt: pastDue,
          returnedAt: null,
          reader: {
            id: readerId,
            username: 'reader1',
            fullName: 'Reader One',
            email: 'reader1@unilib.edu.vn',
          },
          copy: {
            id: copyId,
            barcode: 'UNI-001-01',
            shelfLocation: 'Shelf A-01',
            status: 'Borrowed',
            title: {
              id: titleId,
              title: 'Clean Architecture',
              isbn: '9780134494166',
              author: 'Robert C. Martin',
              category: 'Software Engineering',
            },
          },
        },
      ]);

      const res = await loansService.listOverdue(fixedNow);

      expect(res.total).toBe(1);
      expect(res.items[0]).toMatchObject({
        id: loanId,
        barcode: 'UNI-001-01',
        bookTitle: 'Clean Architecture',
        daysOverdue: 5,
        lateDays: 5,
        readerUsername: 'reader1',
      });
      expect(res.items[0].copy.shelfLocation).toBe('Shelf A-01');
      expect(res.items[0].title.author).toBe('Robert C. Martin');
    });
  });

  // --------------------------------------------------------------------------
  // 5. RESTFUL ENDPOINTS INTEGRATION: POST /api/v1/loans, POST /:id/return
  // --------------------------------------------------------------------------
  describe('RESTful API Endpoints (POST /api/v1/loans, POST /:id/return, Error Envelopes)', () => {
    // @TC-23
    it('POST /api/v1/loans routes to checkout with Librarian authorization', async () => {
      const res = await request(app)
        .post('/api/v1/loans')
        .set('Authorization', `Bearer ${tokenFor(librarianId, 'Librarian')}`)
        .send({ readerId, barcode: 'UNI-001-01' });

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        id: loanId,
        readerId,
        copyId,
        status: 'ACTIVE',
      });
    });

    // @TC-26
    it('POST /api/v1/loans/:id/return routes to returnBook', async () => {
      mockPrisma.loan.findUnique.mockResolvedValueOnce({
        id: loanId,
        copyId,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      });
      tx.bookCopy.findUnique.mockResolvedValueOnce({
        id: copyId,
        titleId,
        barcode: 'UNI-001-01',
        status: 'Borrowed',
        conditionNotes: null,
        title: { id: titleId, title: 'Clean Architecture', isbn: '9780134494166' },
      });
      tx.loan.findUnique.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: null,
      });
      tx.loan.update.mockResolvedValueOnce({
        id: loanId,
        readerId,
        copyId,
        returnedAt: fixedNow,
      });
      tx.reservation.findFirst.mockResolvedValueOnce(null);

      const res = await request(app)
        .post(`/api/v1/loans/${loanId}/return`)
        .set('Authorization', `Bearer ${tokenFor(librarianId, 'Librarian')}`)
        .send({ conditionNotes: 'Sách nguyên vẹn' });

      expect(res.status).toBe(200);
      expect(res.body.data.loanStatus).toBe('RETURNED');
      expect(res.body.data.loanId).toBe(loanId);
    });

    it('POST /api/v1/loans/:id/renew routes to renewLoan', async () => {
      const baseDue = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const loanRecord = {
        id: loanId,
        readerId,
        copyId,
        dueAt: baseDue,
        returnedAt: null,
        renewedAt: null,
        copy: { id: copyId, titleId, barcode: 'UNI-001-01' },
      };
      mockPrisma.loan.findUnique.mockResolvedValueOnce(loanRecord);
      tx.loan.findUnique.mockResolvedValueOnce(loanRecord);
      tx.reservation.count.mockResolvedValueOnce(0);
      tx.loan.update.mockResolvedValueOnce({
        ...loanRecord,
        dueAt: new Date(baseDue.getTime() + 14 * 24 * 3600 * 1000),
        renewedAt: fixedNow,
      });

      const res = await request(app)
        .post(`/api/v1/loans/${loanId}/renew`)
        .set('Authorization', `Bearer ${tokenFor(readerId, 'Reader')}`);

      expect(res.status).toBe(200);
      expect(res.body.data.renewalsCount).toBe(1);
    });

    it('Ensures error envelopes always follow { error: { code, message } }', async () => {
      const res = await request(app)
        .post('/api/v1/loans')
        .set('Authorization', `Bearer ${tokenFor(librarianId, 'Librarian')}`)
        .send({}); // missing required fields

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toHaveProperty('code');
      expect(res.body.error).toHaveProperty('message');
      expect(typeof res.body.error.code).toBe('string');
      expect(typeof res.body.error.message).toBe('string');
    });
  });
});
