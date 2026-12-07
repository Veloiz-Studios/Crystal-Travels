import type {
  Coordinates,
  GeocodedLocation,
  MapProvider,
  PlaceSuggestion,
  RoutePreview,
} from './types';

const SAMPLE_PUNE_LOCATIONS: Array<GeocodedLocation & { placeId: string; secondaryText: string }> = [
  {
    placeId: 'pune-bhawani-peth',
    address: 'Bhawani Peth, Pune, Maharashtra 411002',
    secondaryText: 'Central Pune',
    lat: 18.5089,
    lng: 73.8686,
  },
  {
    placeId: 'pune-airport',
    address: 'Pune International Airport (PNQ), Lohegaon, Pune',
    secondaryText: 'Lohegaon, Pune',
    lat: 18.5822,
    lng: 73.9197,
  },
  {
    placeId: 'pune-station',
    address: 'Pune Junction Railway Station, Agarkar Nagar, Pune',
    secondaryText: 'Station Road, Pune',
    lat: 18.5289,
    lng: 73.8744,
  },
  {
    placeId: 'pune-shivajinagar',
    address: 'Shivajinagar, Pune, Maharashtra 411005',
    secondaryText: 'Pune City',
    lat: 18.5308,
    lng: 73.8475,
  },
  {
    placeId: 'pune-hinjewadi',
    address: 'Hinjewadi Phase 1, Pimpri-Chinchwad, Pune',
    secondaryText: 'IT Park, West Pune',
    lat: 18.5913,
    lng: 73.7389,
  },
  {
    placeId: 'pune-kothrud',
    address: 'Kothrud, Pune, Maharashtra 411038',
    secondaryText: 'West Pune',
    lat: 18.5074,
    lng: 73.8077,
  },
  {
    placeId: 'dest-lonavala',
    address: 'Lonavala, Maharashtra 410401',
    secondaryText: 'Outstation Hill Station',
    lat: 18.7557,
    lng: 73.4091,
  },
  {
    placeId: 'dest-mumbai-airport',
    address: 'Chhatrapati Shivaji Maharaj International Airport (BOM), Mumbai',
    secondaryText: 'Mumbai, Maharashtra',
    lat: 19.0896,
    lng: 72.8656,
  },
];

function haversineMeters(a: Coordinates, b: Coordinates): number {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Deterministic fallback provider used when Mapbox tokens are unconfigured in dev/demo.
 */
export class MockMapProvider implements MapProvider {
  public readonly name = 'demo-fallback';

  async autocomplete(query: string): Promise<PlaceSuggestion[]> {
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/[\s,]+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) return [];
    return SAMPLE_PUNE_LOCATIONS.filter((loc) => {
      const haystack = `${loc.address} ${loc.secondaryText}`.toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    }).map((loc) => ({
      placeId: loc.placeId,
      label: loc.address,
      secondaryText: `${loc.secondaryText} (Demo suggestion)`,
      lat: loc.lat,
      lng: loc.lng,
    }));
  }

  async geocode(params: { placeId?: string; address?: string }): Promise<GeocodedLocation | null> {
    const match = SAMPLE_PUNE_LOCATIONS.find(
      (loc) =>
        (params.placeId && loc.placeId === params.placeId) ||
        (params.address && loc.address.toLowerCase() === params.address.trim().toLowerCase()),
    );
    if (!match) return null;
    return { address: match.address, lat: match.lat, lng: match.lng };
  }

  async route(origin: Coordinates, destination: Coordinates): Promise<RoutePreview | null> {
    const straightMeters = haversineMeters(origin, destination);
    // Approximate road distance factor (1.28x) and average 35 km/h speed for estimate only
    const estRoadMeters = Math.max(500, Math.round(straightMeters * 1.28));
    const estDurationS = Math.max(120, Math.round(estRoadMeters / (35_000 / 3600)));

    const geometryGeoJson = JSON.stringify({
      type: 'LineString',
      coordinates: [
        [origin.lng, origin.lat],
        [destination.lng, destination.lat],
      ],
    });

    return {
      distanceMeters: estRoadMeters,
      durationSeconds: estDurationS,
      geometryGeoJson,
      isEstimate: true,
      provider: this.name,
    };
  }
}
