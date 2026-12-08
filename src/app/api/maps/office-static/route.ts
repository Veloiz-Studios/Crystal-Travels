import { NextResponse } from 'next/server';
import { getPublicEnv, getServerEnv } from '@/lib/config/env';
import { getPublicSiteSettings } from '@/modules/settings/service';

interface CachedStaticImage {
  bytes: ArrayBuffer;
  contentType: string;
  key: string;
  expiresAt: number;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
let cachedImage: CachedStaticImage | null = null;

export async function GET() {
  const serverEnv = getServerEnv();
  const publicEnv = getPublicEnv();
  const token = serverEnv.MAPBOX_SERVER_ACCESS_TOKEN ?? publicEnv.NEXT_PUBLIC_MAPBOX_PUBLIC_TOKEN;

  if (!token) {
    return new NextResponse(null, { status: 404 });
  }

  const { publicProfile } = await getPublicSiteSettings();
  const lat = Number(publicProfile.officeLat.toFixed(6));
  const lng = Number(publicProfile.officeLng.toFixed(6));
  const cacheKey = `${lat},${lng}`;
  const now = Date.now();

  if (cachedImage && cachedImage.key === cacheKey && cachedImage.expiresAt > now) {
    return new NextResponse(cachedImage.bytes, {
      status: 200,
      headers: {
        'Content-Type': cachedImage.contentType,
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
      },
    });
  }

  const staticUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-l-car+C87A19(${lng},${lat})/${lng},${lat},16,0/900x460@2x?access_token=${encodeURIComponent(token)}`;

  try {
    const upstream = await fetch(staticUrl, {
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 604800 },
    });

    if (!upstream.ok) {
      return new NextResponse(null, { status: 502 });
    }

    const bytes = await upstream.arrayBuffer();
    const contentType = upstream.headers.get('content-type') ?? 'image/png';

    cachedImage = {
      bytes,
      contentType,
      key: cacheKey,
      expiresAt: now + ONE_DAY_MS,
    };

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
      },
    });
  } catch {
    return new NextResponse(null, { status: 504 });
  }
}
