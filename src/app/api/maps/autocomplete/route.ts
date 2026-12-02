import { NextResponse } from 'next/server';
import { toSafeErrorPayload } from '@/lib/errors';
import { assertRateLimit, getClientIp } from '@/integrations/rate-limit';
import { getMapProvider } from '@/integrations/maps';

export async function GET(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    await assertRateLimit(`maps:ac:${ip}`, 40, 60_000);

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') ?? '';
    if (q.trim().length < 2) {
      return NextResponse.json({ suggestions: [], provider: 'none' }, { status: 200 });
    }

    const provider = getMapProvider();
    const suggestions = await provider.autocomplete(q);
    return NextResponse.json({ suggestions, provider: provider.name }, { status: 200 });
  } catch (error) {
    const safe = toSafeErrorPayload(error);
    return NextResponse.json(safe.body, { status: safe.statusCode });
  }
}
