import 'server-only';
import { getServerEnv } from '@/lib/config/env';
import { MapboxMapProvider } from './mapbox';
import { MockMapProvider } from './mock';
import type { MapProvider } from './types';

export function getMapProvider(): MapProvider {
  const env = getServerEnv();
  if (env.MAPS_PROVIDER === 'mapbox' && env.MAPBOX_SERVER_ACCESS_TOKEN) {
    return new MapboxMapProvider(env.MAPBOX_SERVER_ACCESS_TOKEN);
  }
  return new MockMapProvider();
}
