import 'server-only';
import { logger } from '@/lib/logger';
import type {
  Coordinates,
  GeocodedLocation,
  MapProvider,
  PlaceSuggestion,
  RoutePreview,
} from './types';

// Pune city center coordinates to bias local autocomplete suggestions
const PUNE_PROXIMITY = '73.8567,18.5204';

interface MapboxFeature {
  id?: string;
  properties?: {
    full_address?: string;
    name?: string;
    place_formatted?: string;
    coordinates?: {
      latitude?: number;
      longitude?: number;
    };
  };
  geometry?: {
    coordinates?: [number, number];
  };
}

export class MapboxMapProvider implements MapProvider {
  public readonly name = 'mapbox';

  constructor(private readonly accessToken: string) {}

  async autocomplete(query: string): Promise<PlaceSuggestion[]> {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];

    const url = new URL('https://api.mapbox.com/search/geocode/v6/forward');
    url.searchParams.set('q', trimmed);
    url.searchParams.set('autocomplete', 'true');
    url.searchParams.set('country', 'in');
    url.searchParams.set('proximity', PUNE_PROXIMITY);
    url.searchParams.set('limit', '5');
    url.searchParams.set('access_token', this.accessToken);

    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) {
        logger.warn('maps.mapbox.autocomplete_http_error', { status: res.status });
        return [];
      }

      const data = (await res.json()) as { features?: MapboxFeature[] };
      return (data.features ?? []).flatMap((f): PlaceSuggestion[] => {
        const label = f.properties?.full_address ?? f.properties?.name;
        const lng = f.properties?.coordinates?.longitude ?? f.geometry?.coordinates?.[0];
        const lat = f.properties?.coordinates?.latitude ?? f.geometry?.coordinates?.[1];
        if (!label) return [];
        return [
          {
            placeId: String(f.id ?? label),
            label,
            secondaryText: f.properties?.place_formatted,
            ...(typeof lat === 'number' && typeof lng === 'number' ? { lat, lng } : {}),
          },
        ];
      });
    } catch {
      logger.warn('maps.mapbox.autocomplete_failed', { provider: 'mapbox' });
      return [];
    }
  }

  async geocode(params: { placeId?: string; address?: string }): Promise<GeocodedLocation | null> {
    const query = params.address?.trim() ?? params.placeId?.trim();
    if (!query || query.length < 2) return null;

    const url = new URL('https://api.mapbox.com/search/geocode/v6/forward');
    url.searchParams.set('q', query);
    url.searchParams.set('country', 'in');
    url.searchParams.set('proximity', PUNE_PROXIMITY);
    url.searchParams.set('limit', '1');
    url.searchParams.set('access_token', this.accessToken);

    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) return null;

      const data = (await res.json()) as { features?: MapboxFeature[] };
      const first = data.features?.[0];
      if (!first) return null;

      const lng = first.properties?.coordinates?.longitude ?? first.geometry?.coordinates?.[0];
      const lat = first.properties?.coordinates?.latitude ?? first.geometry?.coordinates?.[1];
      const address = first.properties?.full_address ?? first.properties?.name ?? query;

      if (typeof lat !== 'number' || typeof lng !== 'number') return null;
      return { address, lat, lng };
    } catch {
      logger.warn('maps.mapbox.geocode_failed', { provider: 'mapbox' });
      return null;
    }
  }

  async route(origin: Coordinates, destination: Coordinates): Promise<RoutePreview | null> {
    const coords = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
    const url = new URL(`https://api.mapbox.com/directions/v5/mapbox/driving/${coords}`);
    url.searchParams.set('geometries', 'geojson');
    url.searchParams.set('overview', 'simplified');
    url.searchParams.set('access_token', this.accessToken);

    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) {
        logger.warn('maps.mapbox.route_http_error', { status: res.status });
        return null;
      }

      const data = (await res.json()) as {
        routes?: Array<{
          distance?: number;
          duration?: number;
          geometry?: unknown;
        }>;
      };
      const best = data.routes?.[0];
      if (!best || typeof best.distance !== 'number' || typeof best.duration !== 'number') {
        return null;
      }

      return {
        distanceMeters: Math.round(best.distance),
        durationSeconds: Math.round(best.duration),
        geometryGeoJson: best.geometry ? JSON.stringify(best.geometry) : null,
        isEstimate: true,
        provider: this.name,
      };
    } catch {
      logger.warn('maps.mapbox.route_failed', { provider: 'mapbox' });
      return null;
    }
  }
}
