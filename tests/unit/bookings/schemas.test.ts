import { describe, expect, it } from 'vitest';
import { buildCreateBookingSchema } from '@/modules/bookings/schemas';

const FIXED_NOW = new Date('2026-12-02T04:00:00.000Z');
const schema = buildCreateBookingSchema(FIXED_NOW);

const validPayload = {
  fullName: 'Aarav Kulkarni',
  phone: '9822012345',
  email: 'aarav@example.com',
  tripType: 'ONE_WAY',
  pickupAddress: 'Bhawani Peth, Pune',
  destAddress: 'Pune International Airport',
  pickupAt: '2026-12-03T06:00:00+05:30',
  passengers: 3,
};

describe('createBookingSchema', () => {
  it('accepts valid booking payloads and normalizes phone', () => {
    const parsed = schema.parse(validPayload);
    expect(parsed.phone).toBe('+919822012345');
  });

  it('rejects mass-assignment privileged fields via strict mode', () => {
    const malicious = {
      ...validPayload,
      status: 'CONFIRMED',
      quotedFareInr: 100,
    };
    const result = schema.safeParse(malicious);
    expect(result.success).toBe(false);
  });

  it('rejects past pickup times and missing round-trip return times', () => {
    const past = schema.safeParse({
      ...validPayload,
      pickupAt: '2026-12-01T10:00:00+05:30',
    });
    expect(past.success).toBe(false);

    const roundTripNoReturn = schema.safeParse({
      ...validPayload,
      tripType: 'ROUND_TRIP',
    });
    expect(roundTripNoReturn.success).toBe(false);
  });
});
