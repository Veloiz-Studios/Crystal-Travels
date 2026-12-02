import 'server-only';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AppError } from '@/lib/errors';
import { logAdminAction } from '@/modules/audit/service';
import {
  assertValidBookingTransition,
  BOOKING_STATUSES,
  type BookingStatus,
} from './state-machine';
import {
  fetchAdminBookingDetail,
  fetchAdminBookings,
  type AdminBookingDetail,
  type AdminBookingListFilters,
} from './admin-repository';

const transitionInputSchema = z.object({
  bookingId: z.string().uuid(),
  nextStatus: z.enum(BOOKING_STATUSES),
  reason: z.string().trim().max(500).optional(),
  quotedFareInr: z.coerce.number().int().nonnegative().max(10_000_000).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

const quoteAndNotesSchema = z.object({
  bookingId: z.string().uuid(),
  quotedFareInr: z.coerce.number().int().nonnegative().max(10_000_000).nullable().optional(),
  adminNotes: z.string().trim().max(2000).nullable().optional(),
  classification: z.enum(['VALID', 'SPAM', 'DUPLICATE', 'TEST']).optional(),
});

export async function listAdminBookings(filters: AdminBookingListFilters) {
  await requireAdminSession();
  return fetchAdminBookings(filters);
}

export async function getAdminBookingDetail(id: string): Promise<AdminBookingDetail | null> {
  await requireAdminSession();
  return fetchAdminBookingDetail(id);
}

export async function transitionBookingStatusService(rawInput: unknown) {
  const session = await requireAdminSession();
  const parsed = transitionInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Invalid status update request.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const supabase = await createSupabaseServerClient();
  const { data: current, error: fetchError } = await supabase
    .from('bookings')
    .select('status')
    .eq('id', parsed.data.bookingId)
    .single();

  if (fetchError || !current) {
    throw new AppError({
      code: 'NOT_FOUND',
      statusCode: 404,
      safeMessage: 'Booking not found.',
    });
  }

  const currentStatus = String(current.status) as BookingStatus;
  assertValidBookingTransition(currentStatus, parsed.data.nextStatus, parsed.data.reason);

  const { error: rpcError } = await supabase.rpc('transition_booking_status', {
    p_booking_id: parsed.data.bookingId,
    p_next_status: parsed.data.nextStatus,
    p_reason: parsed.data.reason ?? null,
    p_quoted_fare_inr: parsed.data.quotedFareInr ?? null,
    p_admin_notes: parsed.data.adminNotes ?? null,
  });

  if (rpcError) {
    throw new AppError({
      code: 'INVALID_TRANSITION',
      statusCode: 409,
      safeMessage: rpcError.message || 'Status transition rejected.',
    });
  }

  return {
    actorId: session.userId,
    oldStatus: currentStatus,
    newStatus: parsed.data.nextStatus,
  };
}

export async function updateBookingQuoteAndNotesService(rawInput: unknown) {
  const session = await requireAdminSession();
  const parsed = quoteAndNotesSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please review fare quote and notes fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const supabase = await createSupabaseServerClient();
  const updates: Record<string, unknown> = {};
  if (parsed.data.quotedFareInr !== undefined) {
    updates.quoted_fare_inr = parsed.data.quotedFareInr;
  }
  if (parsed.data.adminNotes !== undefined) {
    updates.admin_notes = parsed.data.adminNotes;
  }
  if (parsed.data.classification !== undefined) {
    updates.classification = parsed.data.classification;
  }

  const { error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', parsed.data.bookingId);

  if (error) {
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Failed to update booking details.',
    });
  }

  await logAdminAction({
    actorId: session.userId,
    action: 'BOOKING_DETAILS_UPDATED',
    entity: 'bookings',
    entityId: parsed.data.bookingId,
    metadata: {
      hasQuote: parsed.data.quotedFareInr !== undefined,
      classification: parsed.data.classification ?? null,
    },
  });
}
