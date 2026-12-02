import 'server-only';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { assertRateLimit, verifyTurnstileToken } from '@/integrations/rate-limit';
import { buildCreateBookingSchema, type CreateBookingInput } from './schemas';
import { createBookingAtomic } from './repository';
import type { CreatedBookingResult } from './types';

const IDEMPOTENCY_KEY_REGEX = /^[A-Za-z0-9_-]{12,128}$/;

export async function computeBookingRequestHash(input: CreateBookingInput): Promise<string> {
  const canonical = JSON.stringify({
    fullName: input.fullName,
    phone: input.phone,
    email: input.email ?? null,
    tripType: input.tripType,
    pickupAddress: input.pickupAddress,
    pickupLat: input.pickupLat ?? null,
    pickupLng: input.pickupLng ?? null,
    destAddress: input.destAddress,
    destLat: input.destLat ?? null,
    destLng: input.destLng ?? null,
    pickupAt: input.pickupAt,
    returnAt: input.returnAt ?? null,
    passengers: input.passengers,
    preferredVehicleCategory: input.preferredVehicleCategory ?? null,
    flightNumber: input.flightNumber ?? null,
    customerNotes: input.customerNotes ?? null,
  });

  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function submitBookingRequest(params: {
  rawBody: unknown;
  idempotencyKey: string | null;
  clientIp: string;
}): Promise<CreatedBookingResult> {
  const key = params.idempotencyKey?.trim() ?? '';
  if (!IDEMPOTENCY_KEY_REGEX.test(key)) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 400,
      safeMessage: 'A valid Idempotency-Key header is required to submit a booking.',
    });
  }

  await assertRateLimit(`booking:ip:${params.clientIp}`, 10, 10 * 60 * 1000);

  const parsed = buildCreateBookingSchema().safeParse(params.rawBody);
  if (!parsed.success) {
    const flattened = parsed.error.flatten();
    throw new AppError({
      code: 'VALIDATION_ERROR',
      statusCode: 422,
      safeMessage: 'Please review the highlighted booking fields.',
      fieldErrors: flattened.fieldErrors,
    });
  }

  await verifyTurnstileToken(parsed.data.turnstileToken, params.clientIp);
  await assertRateLimit(`booking:phone:${parsed.data.phone}`, 5, 15 * 60 * 1000);

  const requestHash = await computeBookingRequestHash(parsed.data);
  const result = await createBookingAtomic({
    idempotencyKey: key,
    requestHash,
    input: parsed.data,
  });

  logger.info('bookings.submitted', {
    reference: result.reference,
    tripType: parsed.data.tripType,
    replayed: result.replayed,
    persisted: result.persisted,
  });

  return result;
}
