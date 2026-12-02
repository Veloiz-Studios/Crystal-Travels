import { describe, expect, it } from 'vitest';
import {
  assertValidBookingTransition,
  canTransitionBookingStatus,
  requiresTransitionReason,
} from '@/modules/bookings/state-machine';
import { AppError } from '@/lib/errors';

describe('booking state machine', () => {
  it('allows valid lifecycle transitions', () => {
    expect(canTransitionBookingStatus('PENDING', 'CONTACTED')).toBe(true);
    expect(canTransitionBookingStatus('CONTACTED', 'CONFIRMED')).toBe(true);
    expect(canTransitionBookingStatus('CONFIRMED', 'ASSIGNED')).toBe(true);
    expect(canTransitionBookingStatus('ASSIGNED', 'COMPLETED')).toBe(true);
    expect(canTransitionBookingStatus('ASSIGNED', 'CONFIRMED')).toBe(true);
  });

  it('blocks illegal jumps and terminal state exits', () => {
    expect(canTransitionBookingStatus('PENDING', 'CONFIRMED')).toBe(false);
    expect(canTransitionBookingStatus('PENDING', 'COMPLETED')).toBe(false);
    expect(canTransitionBookingStatus('COMPLETED', 'CANCELLED')).toBe(false);
    expect(canTransitionBookingStatus('REJECTED', 'PENDING')).toBe(false);
    expect(canTransitionBookingStatus('CANCELLED', 'CONFIRMED')).toBe(false);
  });

  it('enforces mandatory reasons for reject, cancel, and assignment withdrawal', () => {
    expect(requiresTransitionReason('PENDING', 'REJECTED')).toBe(true);
    expect(requiresTransitionReason('CONFIRMED', 'CANCELLED')).toBe(true);
    expect(requiresTransitionReason('ASSIGNED', 'CONFIRMED')).toBe(true);
    expect(requiresTransitionReason('PENDING', 'CONTACTED')).toBe(false);

    expect(() => assertValidBookingTransition('PENDING', 'REJECTED', '')).toThrow(AppError);
    expect(() =>
      assertValidBookingTransition('PENDING', 'REJECTED', 'No vehicles available'),
    ).not.toThrow();
  });
});
