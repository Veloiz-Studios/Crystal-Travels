import { NextResponse } from 'next/server';
import { toSafeErrorPayload } from '@/lib/errors';
import { assertRateLimit, getClientIp } from '@/integrations/rate-limit';
import { getMapProvider } from '@/integrations/maps';

export async function GET(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    await assertRateLimit(`maps:geo:${ip}`, 30, 60_000);

    const { searchParams } = new URL(request.url);
    const placeId = searchParams.get('placeId') ?? undefined;
    const address = searchParams.get('address') ?? undefined;

    if (!placeId && (!address || address.trim().length < 2)) {
      return NextResponse.json({ location: null }, { status: 200 });
    }

    const provider = getMapProvider();
    const location = await provider.geocode({ placeId, address });
    return NextResponse.json({ location, provider: provider.name }, { status: 200 });
  } catch (error) {
    const safe = toSafeErrorPayload(error);
    return NextResponse.json(safe.body, { status: safe.statusCode });
  }
}
