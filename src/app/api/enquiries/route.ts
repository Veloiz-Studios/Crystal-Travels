import { NextResponse } from 'next/server';
import { toSafeErrorPayload } from '@/lib/errors';
import { getClientIp } from '@/integrations/rate-limit';
import { submitContactEnquiry } from '@/modules/enquiries/service';

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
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

    const clientIp = getClientIp(request.headers);
    const result = await submitContactEnquiry(body, clientIp);

    return NextResponse.json(result, { status: result.persisted ? 201 : 200 });
  } catch (error) {
    const safe = toSafeErrorPayload(error);
    return NextResponse.json(safe.body, { status: safe.statusCode });
  }
}
