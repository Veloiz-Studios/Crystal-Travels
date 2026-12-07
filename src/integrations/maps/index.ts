import 'server-only';
import { getServerEnv } from '@/lib/config/env';
import { MapboxMapProvider } from './mapbox';
import { MockMapProvider } from './mock';
import type { MapProvider } from './types';

export function getMapProvider(): MapProvider {
  const env = getServerEnv();
  const mapboxToken = env.MAPBOX_SERVER_ACCESS_TOKEN ?? env.NEXT_PUBLIC_MAPBOX_PUBLIC_TOKEN;
  if (env.MAPS_PROVIDER === 'mapbox' && mapboxToken) {
    return new MapboxMapProvider(mapboxToken);
  }
  return new MockMapProvider();
}
