import type { BookingStatus } from './state-machine';

export const BOOKING_CONFIRMATION_NOTICE =
  'Your booking request has been received. Our team will contact you to verify the trip details, vehicle availability and fare. Your ride is not confirmed until our team confirms it.';

export interface CreatedBookingResult {
  bookingId: string;
  reference: string;
  status: BookingStatus;
  createdAt: string;
  replayed: boolean;
  persisted: boolean;
  notice: string;
}
