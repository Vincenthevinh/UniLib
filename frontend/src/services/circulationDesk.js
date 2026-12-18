import { isMockMode } from '../api/transport.js';
import loans from './loans.js';
import dashboard from './dashboard.js';

const options = { liveOnly: true };
function live() {
  if (isMockMode()) throw Object.assign(new Error('Turn off VITE_USE_MOCK to use the real circulation desk.'), { code: 'LIVE_API_REQUIRED' });
}
// Staff adapter delegates to canonical W2 services; no second endpoint table.
export const circulationDesk = {
  async overdue() { live(); return dashboard.overdue(options); },
  async checkout(readerId, barcode) { live(); return loans.checkout(readerId, barcode, options); },
  async checkin(barcode, condition, conditionNotes) {
    live(); return loans.checkin(barcode, condition, conditionNotes, options);
  },
};
