import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import request from 'supertest';
import app from '../../app.js';
import {
  maybeSweepExpiredHolds,
  resetLazySweepState,
} from '../../src/middlewares/sweepExpiredHolds.js';

describe('Serverless reservation hold sweep', () => {
  beforeEach(() => {
    resetLazySweepState();
  });

  it('deduplicates concurrent sweeps and respects cooldown window', async () => {
    const sweepFn = jest.fn(async () => {
      await new Promise((r) => setTimeout(r, 20));
      return { inspected: 1, expired: 1 };
    });

    const [first, second] = await Promise.all([
      maybeSweepExpiredHolds({ now: 100000, sweepFn }),
      maybeSweepExpiredHolds({ now: 100000, sweepFn }),
    ]);

    expect(sweepFn).toHaveBeenCalledTimes(1);
    expect(first).toEqual({ skipped: false, inspected: 1, expired: 1 });
    expect(second).toEqual({ skipped: false, inspected: 1, expired: 1 });

    const withinCooldown = await maybeSweepExpiredHolds({ now: 105000, sweepFn });
    expect(withinCooldown).toEqual({ skipped: true, inspected: 0, expired: 0 });
    expect(sweepFn).toHaveBeenCalledTimes(1);

    const afterCooldown = await maybeSweepExpiredHolds({ now: 120000, sweepFn });
    expect(afterCooldown).toEqual({ skipped: false, inspected: 1, expired: 1 });
    expect(sweepFn).toHaveBeenCalledTimes(2);
  });

  it('swallows sweep errors so primary API requests are not blocked', async () => {
    const failingSweep = jest.fn().mockRejectedValue(new Error('transient db error'));
    const result = await maybeSweepExpiredHolds({ now: 200000, sweepFn: failingSweep });
    expect(result).toEqual({ skipped: false, error: true, inspected: 0, expired: 0 });
  });

  it('rejects /api/cron/sweep-holds without valid CRON_SECRET', async () => {
    const prev = process.env.CRON_SECRET;
    process.env.CRON_SECRET = 'test-cron-secret-value';
    try {
      await request(app).get('/api/cron/sweep-holds').expect(401);
      await request(app)
        .get('/api/cron/sweep-holds')
        .set('Authorization', 'Bearer wrong-secret')
        .expect(401);
    } finally {
      if (prev === undefined) delete process.env.CRON_SECRET;
      else process.env.CRON_SECRET = prev;
    }
  });
});
