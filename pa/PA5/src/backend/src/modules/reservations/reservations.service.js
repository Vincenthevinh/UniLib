import * as reservations from '../../../services/reservations.js';
import { loansService } from '../loans/loans.service.js';
import { prisma } from '../../../db.js';
import { HttpError, requireUuid } from '../../../lib/errors.js';

const legacyStatus = { Pending: 'PENDING', Ready: 'READY_FOR_PICKUP', Fulfilled: 'FULFILLED', Cancelled: 'CANCELLED', Expired: 'EXPIRED' };
function legacy(hold, queuePosition = hold.queuePosition ?? 0) {
  return { ...hold, reservationId: hold.id, bookId: hold.titleId,
    bookTitle: hold.title?.title, status: legacyStatus[hold.status],
    pickupDeadline: hold.expiresAt, queuePosition };
}

export const reservationsService = {
  async placeReservation(actorId, data) {
    const result = await reservations.placeReservation(actorId, data.titleId ?? data.bookId);
    return legacy(result.reservation, result.queuePosition);
  },
  async listReservations(actor, query = {}) {
    const holds = actor.role === 'Reader'
      ? await reservations.listMine(actor.id)
      : await reservations.listQueue(query.titleId ?? query.bookId);
    const items = holds.filter(h => (!query.readerId || actor.role === 'Reader' || h.readerId === query.readerId))
      .map(h => legacy(h));
    return { items, total: items.length };
  },
  async cancelReservation(actorId, id) {
    return legacy(await reservations.cancelReservation(actorId, id));
  },
  async pickupReservation(id) {
    requireUuid(id);
    const hold = await prisma.reservation.findUnique({ where: { id } });
    if (!hold) throw new HttpError(404, 'RESERVATION_NOT_FOUND', 'Reservation not found');
    if (hold.status !== 'Ready' || !hold.heldCopyId || !hold.expiresAt || hold.expiresAt <= new Date()) {
      throw new HttpError(409, 'HOLD_NOT_ELIGIBLE', 'Reservation is not ready for pickup');
    }
    const loan = await loansService.checkout({ readerId: hold.readerId, copyId: hold.heldCopyId }, new Date(), id);
    return { ...legacy(loan.fulfilledReservation), loan };
  },
};
export default reservationsService;
