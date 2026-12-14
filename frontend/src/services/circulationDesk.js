import { client as legacyClient, isMockMode } from '../api/client.js';
// N1 is not merged at the inspected main revision. Reuse its shared transport when present.
const modules = import.meta.glob('../api/transport.js', { eager: true });
const client = modules['../api/transport.js']?.client ?? legacyClient;
function live() {
  if (isMockMode()) throw Object.assign(new Error('Turn off VITE_USE_MOCK to use the real circulation desk.'), { code: 'LIVE_API_REQUIRED' });
}
export const circulationDesk = {
  async overdue() { live(); return client.get('loans/overdue'); },
  async checkout(readerId, barcode) { live(); return client.post('loans/checkout', { readerId, barcode }); },
  async checkin(barcode, condition, conditionNotes) {
    live(); return client.post('loans/return', { barcode, condition, conditionNotes });
  },
};
