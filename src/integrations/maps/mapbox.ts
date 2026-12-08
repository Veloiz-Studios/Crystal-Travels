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

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class BoundedTtlCache<T> {
  private readonly store = new Map<string, CacheEntry<T>>();

  constructor(private readonly maxEntries = 500) {}

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T, ttlMs: number): void {
    if (this.store.size >= this.maxEntries) {
      const now = Date.now();
      for (const [k, v] of this.store.entries()) {
        if (v.expiresAt <= now) this.store.delete(k);
      }
      if (this.store.size >= this.maxEntries) {
        const firstKey = this.store.keys().next().value;
        if (firstKey) this.store.delete(firstKey);
      }
    }
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }
}

const autocompleteCache = new BoundedTtlCache<PlaceSuggestion[]>(400);
const geocodeCache = new BoundedTtlCache<GeocodedLocation>(400);
const routeCache = new BoundedTtlCache<RoutePreview>(400);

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
    if (trimmed.length < 3) return [];

    const cacheKey = trimmed.toLowerCase();
    const cached = autocompleteCache.get(cacheKey);
    if (cached) return cached;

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
      const results = (data.features ?? []).flatMap((f): PlaceSuggestion[] => {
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

      if (results.length > 0) {
        autocompleteCache.set(cacheKey, results, 15 * 60 * 1000);
      }
      return results;
    } catch {
      logger.warn('maps.mapbox.autocomplete_failed', { provider: 'mapbox' });
      return [];
    }
  }

  async geocode(params: { placeId?: string; address?: string }): Promise<GeocodedLocation | null> {
    const query = params.address?.trim() ?? params.placeId?.trim();
    if (!query || query.length < 2) return null;

    const cacheKey = query.toLowerCase();
    const cached = geocodeCache.get(cacheKey);
    if (cached) return cached;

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
      const result: GeocodedLocation = { address, lat, lng };
      geocodeCache.set(cacheKey, result, 24 * 60 * 60 * 1000);
      return result;
    } catch {
      logger.warn('maps.mapbox.geocode_failed', { provider: 'mapbox' });
      return null;
    }
  }

  async route(origin: Coordinates, destination: Coordinates): Promise<RoutePreview | null> {
    const coords = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
    const cacheKey = `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${destination.lat.toFixed(4)},${destination.lng.toFixed(4)}`;
    const cached = routeCache.get(cacheKey);
    if (cached) return cached;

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

      const preview: RoutePreview = {
        distanceMeters: Math.round(best.distance),
        durationSeconds: Math.round(best.duration),
        geometryGeoJson: best.geometry ? JSON.stringify(best.geometry) : null,
        isEstimate: true,
        provider: this.name,
      };
      routeCache.set(cacheKey, preview, 60 * 60 * 1000);
      return preview;
    } catch {
      logger.warn('maps.mapbox.route_failed', { provider: 'mapbox' });
      return null;
    }
  }
}
