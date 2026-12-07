import { NextResponse } from 'next/server';
import { getPublicVehicles } from '@/modules/vehicles/service';

export async function GET() {
  const vehicles = await getPublicVehicles();

  return NextResponse.json(
    { vehicles },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    },
  );
}
