import { NextResponse } from 'next/server';
import { z } from 'zod';
import { toSafeErrorPayload } from '@/lib/errors';
import { assertRateLimit, getClientIp } from '@/integrations/rate-limit';
import { getMapProvider } from '@/integrations/maps';

const routeRequestSchema = z.object({
  origin: z.object({
    lat: z.number().finite().min(-90).max(90),
    lng: z.number().finite().min(-180).max(180),
  }),
  destination: z.object({
    lat: z.number().finite().min(-90).max(90),
    lng: z.number().finite().min(-180).max(180),
  }),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    await assertRateLimit(`maps:route:${ip}`, 25, 60_000);

    const body = await request.json();
    const parsed = routeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { route: null, unavailable: true, message: 'Invalid coordinates for route preview.' },
        { status: 422 },
      );
    }

    const provider = getMapProvider();
    const route = await provider.route(parsed.data.origin, parsed.data.destination);

    if (!route) {
      return NextResponse.json(
        {
          route: null,
          unavailable: true,
          message: 'Route preview unavailable right now. You can still submit your booking.',
        },
        { status: 200 },
      );
    }

    return NextResponse.json({ route, unavailable: false }, { status: 200 });
  } catch (error) {
    const safe = toSafeErrorPayload(error);
    return NextResponse.json(safe.body, { status: safe.statusCode });
  }
}
