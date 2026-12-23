import env from '../../config/env.js';
import { prisma } from '../../db.js';

const HEALTH_TIMEOUT_MS = 2500;

/**
 * Checks PostgreSQL database connectivity using a lightweight query.
 * Resolves to 'up' if reachable, or 'down' if unconfigured / unreachable.
 * Never throws so that /api/health remains resilient (HTTP 200).
 */
export async function checkDatabaseHealth() {
  if (!env.DATABASE_URL) {
    return 'down';
  }

  let timer;
  try {
    const queryPromise = prisma.$queryRawUnsafe('SELECT 1').then(() => 'up');
    const timeoutPromise = new Promise((resolve) => {
      timer = setTimeout(() => resolve('down'), HEALTH_TIMEOUT_MS);
    });
    return await Promise.race([queryPromise, timeoutPromise]);
  } catch {
    return 'down';
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export default checkDatabaseHealth;
