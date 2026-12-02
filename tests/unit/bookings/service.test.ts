import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { computeBookingRequestHash, submitBookingRequest } from '@/modules/bookings/service';
import { AppError } from '@/lib/errors';

const baseInput = {
  fullName: 'Rohan Joshi',
  phone: '+919822012345',
  tripType: 'LOCAL',
  pickupAddress: 'Bhawani Peth, Pune',
  destAddress: 'Pune Airport',
  pickupAt: '2028-12-03T10:00:00+05:30',
  passengers: 2,
};

describe('booking service', () => {
  it('computes deterministic SHA-256 hashes for identical payloads', async () => {
    const h1 = await computeBookingRequestHash(baseInput);
    const h2 = await computeBookingRequestHash({ ...baseInput });
    const h3 = await computeBookingRequestHash({ ...baseInput, passengers: 4 });
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });

  it('rejects requests missing a valid Idempotency-Key', async () => {
    await expect(
      submitBookingRequest({
        rawBody: baseInput,
        idempotencyKey: null,
        clientIp: '127.0.0.1',
      }),
    ).rejects.toThrow(AppError);

    await expect(
      submitBookingRequest({
        rawBody: baseInput,
        idempotencyKey: 'short',
        clientIp: '127.0.0.1',
      }),
    ).rejects.toThrow(AppError);
  });

  it('rejects mass-assignment fields before reaching persistence', async () => {
    await expect(
      submitBookingRequest({
        rawBody: { ...baseInput, status: 'CONFIRMED', quotedFareInr: 1 },
        idempotencyKey: '11111111-2222-4333-8444-555555555555',
        clientIp: '127.0.0.1',
      }),
    ).rejects.toThrow(AppError);
  });
});
