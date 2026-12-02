import 'server-only';
import { getServerEnv } from '@/lib/config/env';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { generateBookingReference } from '@/lib/utils/reference';
import type { CreateBookingInput } from './schemas';
import { BOOKING_CONFIRMATION_NOTICE, type CreatedBookingResult } from './types';

interface RpcBookingRow {
  booking_id: string;
  reference: string;
  status: string;
  created_at: string;
  replayed: boolean;
}

export async function createBookingAtomic(params: {
  idempotencyKey: string;
  requestHash: string;
  input: CreateBookingInput;
}): Promise<CreatedBookingResult> {
  const env = getServerEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    if (env.NEXT_PUBLIC_APP_MODE === 'production') {
      throw new AppError({
        code: 'INTERNAL_ERROR',
        statusCode: 500,
        safeMessage: 'Booking service is temporarily unavailable.',
        internalMessage: 'Missing Supabase server credentials in production',
      });
    }

    return {
      bookingId: 'demo-preview',
      reference: generateBookingReference(),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      replayed: false,
      persisted: false,
      notice: BOOKING_CONFIRMATION_NOTICE,
    };
  }

  const supabase = createSupabaseAdminClient();
  const { input, idempotencyKey, requestHash } = params;

  for (let attempt = 0; attempt < 3; attempt++) {
    const candidateRef = generateBookingReference();

    const { data, error } = await supabase.rpc('create_booking_with_idempotency', {
      p_idempotency_key: idempotencyKey,
      p_request_hash: requestHash,
      p_reference: candidateRef,
      p_full_name: input.fullName,
      p_phone: input.phone,
      p_email: input.email ?? null,
      p_trip_type: input.tripType,
      p_pickup_address: input.pickupAddress,
      p_pickup_lat: input.pickupLat ?? null,
      p_pickup_lng: input.pickupLng ?? null,
      p_dest_address: input.destAddress,
      p_dest_lat: input.destLat ?? null,
      p_dest_lng: input.destLng ?? null,
      p_pickup_at: input.pickupAt,
      p_return_at: input.returnAt ?? null,
      p_passengers: input.passengers,
      p_preferred_vehicle_category: input.preferredVehicleCategory ?? null,
      p_flight_number: input.flightNumber ?? null,
      p_est_distance_m: input.estDistanceM ?? null,
      p_est_duration_s: input.estDurationS ?? null,
      p_route_polyline: input.routePolyline ?? null,
      p_customer_notes: input.customerNotes ?? null,
    });

    if (!error && Array.isArray(data) && data[0]) {
      const row = data[0] as RpcBookingRow;
      return {
        bookingId: String(row.booking_id),
        reference: String(row.reference),
        status: 'PENDING',
        createdAt: String(row.created_at),
        replayed: Boolean(row.replayed),
        persisted: true,
        notice: BOOKING_CONFIRMATION_NOTICE,
      };
    }

    if (error?.message?.includes('IDEMPOTENCY_CONFLICT')) {
      throw new AppError({
        code: 'IDEMPOTENCY_CONFLICT',
        statusCode: 409,
        safeMessage:
          'This submission key was already used with different booking details. Please refresh and try again.',
      });
    }

    // Retry only if a rare random reference collision occurred
    if (error?.code === '23505' && error.message?.includes('bookings_reference_key')) {
      continue;
    }

    logger.error('bookings.rpc_failed', {
      code: error?.code,
      message: error?.message,
    });
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Unable to save your booking request right now. Please try again.',
    });
  }

  throw new AppError({
    code: 'INTERNAL_ERROR',
    statusCode: 500,
    safeMessage: 'Unable to generate a unique booking reference. Please retry.',
  });
}
