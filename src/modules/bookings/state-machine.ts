import { AppError } from '@/lib/errors';

export const BOOKING_STATUSES = [
  'PENDING',
  'CONTACTED',
  'CONFIRMED',
  'ASSIGNED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

const ALLOWED_TRANSITIONS: Record<BookingStatus, readonly BookingStatus[]> = {
  PENDING: ['CONTACTED', 'REJECTED', 'CANCELLED'],
  CONTACTED: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
  CONFIRMED: ['ASSIGNED', 'CANCELLED'],
  ASSIGNED: ['COMPLETED', 'CANCELLED', 'CONFIRMED'],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

export function canTransitionBookingStatus(from: BookingStatus, to: BookingStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function requiresTransitionReason(from: BookingStatus, to: BookingStatus): boolean {
  return to === 'REJECTED' || to === 'CANCELLED' || (from === 'ASSIGNED' && to === 'CONFIRMED');
}

export function assertValidBookingTransition(
  from: BookingStatus,
  to: BookingStatus,
  reason?: string | null,
): void {
  if (!canTransitionBookingStatus(from, to)) {
    throw new AppError({
      code: 'INVALID_TRANSITION',
      statusCode: 409,
      safeMessage: `Cannot change booking status from ${from} to ${to}.`,
    });
  }

  if (requiresTransitionReason(from, to) && (!reason || reason.trim().length < 3)) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'A brief reason (at least 3 characters) is required for this status change.',
      fieldErrors: { reason: ['Reason is required for rejection, cancellation, or withdrawal.'] },
    });
  }
}
