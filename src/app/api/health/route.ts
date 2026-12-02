import { NextResponse } from 'next/server';
import { getPublicEnv } from '@/lib/config/env';

export async function GET() {
  const env = getPublicEnv();
  return NextResponse.json(
    {
      status: 'ok',
      mode: env.NEXT_PUBLIC_APP_MODE,
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  );
}
