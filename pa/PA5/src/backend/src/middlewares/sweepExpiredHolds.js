import { sweepExpiredHolds } from '../../services/reservations.js';
import env from '../../config/env.js';

const DEFAULT_COOLDOWN_MS = 15000;
let lastSweepAt = 0;
let inFlightSweep = null;

function getCooldownMs() {
  const raw = Number(process.env.RESERVATION_LAZY_SWEEP_MS ?? DEFAULT_COOLDOWN_MS);
  return Number.isFinite(raw) && raw >= 0 ? raw : DEFAULT_COOLDOWN_MS;
}

/**
 * Runs sweepExpiredHolds() at most once per cooldown window per warm instance,
 * deduplicating concurrent calls and relying on DB row locks across instances.
 */
export async function maybeSweepExpiredHolds({
  now = Date.now(),
  sweepFn = sweepExpiredHolds,
  force = false,
} = {}) {
  if (inFlightSweep) {
    return inFlightSweep;
  }

  const cooldownMs = getCooldownMs();
  if (!force && now - lastSweepAt < cooldownMs) {
    return { skipped: true, inspected: 0, expired: 0 };
  }

  inFlightSweep = (async () => {
    try {
      const result = await sweepFn(new Date(now));
      lastSweepAt = now;
      return { skipped: false, ...result };
    } catch (error) {
      console.error('[UniLib Backend] Lazy reservation sweep failed:', error?.message || error);
      return { skipped: false, error: true, inspected: 0, expired: 0 };
    } finally {
      inFlightSweep = null;
    }
  })();

  return inFlightSweep;
}

export function resetLazySweepState() {
  lastSweepAt = 0;
  inFlightSweep = null;
}

/**
 * Express middleware that triggers lazy expired-hold cleanup before
 * circulation, catalog, reservation, or dashboard handlers.
 */
export async function sweepExpiredHoldsMiddleware(_req, _res, next) {
  if (env.isTest && process.env.ENABLE_LAZY_SWEEP_IN_TEST !== 'true') {
    return next();
  }
  await maybeSweepExpiredHolds();
  return next();
}

export default sweepExpiredHoldsMiddleware;
