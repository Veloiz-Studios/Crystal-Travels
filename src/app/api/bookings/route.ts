import { NextResponse } from 'next/server';
import { toSafeErrorPayload } from '@/lib/errors';
import { getClientIp } from '@/integrations/rate-limit';
import { submitBookingRequest } from '@/modules/bookings/service';

export async function POST(request: Request) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid JSON request body.',
          },
        },
        { status: 400 },
      );
    }

    const idempotencyKey = request.headers.get('idempotency-key');
    const clientIp = getClientIp(request.headers);

    const result = await submitBookingRequest({
      rawBody,
      idempotencyKey,
      clientIp,
    });

    const status = result.replayed ? 200 : 201;
    return NextResponse.json(result, { status });
  } catch (error) {
    const safe = toSafeErrorPayload(error);
    return NextResponse.json(safe.body, { status: safe.statusCode });
  }
}
