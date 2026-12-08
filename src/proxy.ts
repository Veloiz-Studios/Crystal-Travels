import { NextResponse, type NextRequest } from 'next/server';

const MAX_API_JSON_BYTES = 65_536;
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function isSameOriginAllowed(request: NextRequest, originHeader: string): boolean {
  let originUrl: URL;
  try {
    originUrl = new URL(originHeader);
  } catch {
    return false;
  }

  if (originUrl.origin === request.nextUrl.origin) {
    return true;
  }

  const hostHeader = request.headers.get('host');
  if (hostHeader && originUrl.host === hostHeader) {
    return true;
  }

  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (configuredUrl) {
    try {
      if (originUrl.origin === new URL(configuredUrl).origin) {
        return true;
      }
    } catch {
      // Ignore malformed env fallback
    }
  }

  return false;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/') && MUTATING_METHODS.has(request.method)) {
    const originHeader = request.headers.get('origin');
    if (originHeader && !isSameOriginAllowed(request, originHeader)) {
      return NextResponse.json(
        {
          error: {
            code: 'FORBIDDEN',
            message: 'Cross-origin request rejected.',
          },
        },
        { status: 403 },
      );
    }

    const contentLengthRaw = request.headers.get('content-length');
    if (contentLengthRaw) {
      const parsedLength = Number(contentLengthRaw);
      if (Number.isFinite(parsedLength) && parsedLength > MAX_API_JSON_BYTES) {
        return NextResponse.json(
          {
            error: {
              code: 'PAYLOAD_TOO_LARGE',
              message: 'Request payload exceeds maximum allowed size.',
            },
          },
          { status: 413 },
        );
      }
    }

    const contentType = request.headers.get('content-type') ?? '';
    if (contentType && !contentType.toLowerCase().includes('application/json')) {
      return NextResponse.json(
        {
          error: {
            code: 'UNSUPPORTED_MEDIA_TYPE',
            message: 'Content-Type must be application/json.',
          },
        },
        { status: 415 },
      );
    }
  }

  const response = NextResponse.next();

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('X-Content-Type-Options', 'nosniff');
  }

  if (
    pathname.startsWith('/admin') ||
    (pathname.startsWith('/api/') &&
      !pathname.startsWith('/api/public/') &&
      pathname !== '/api/maps/office-static')
  ) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  return response;
}

export const config = {
  matcher: ['/api/:path*', '/admin/:path*'],
};
