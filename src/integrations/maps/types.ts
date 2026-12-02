export interface Coordinates {
  lat: number;
  lng: number;
}

export interface PlaceSuggestion {
  placeId: string;
  label: string;
  secondaryText?: string;
  lat?: number;
  lng?: number;
}

export interface GeocodedLocation {
  address: string;
  lat: number;
  lng: number;
}

export interface RoutePreview {
  distanceMeters: number;
  durationSeconds: number;
  geometryGeoJson: string | null;
  isEstimate: true;
  provider: string;
}

export interface MapProvider {
  readonly name: string;
  autocomplete(query: string): Promise<PlaceSuggestion[]>;
  geocode(params: { placeId?: string; address?: string }): Promise<GeocodedLocation | null>;
  route(origin: Coordinates, destination: Coordinates): Promise<RoutePreview | null>;
}
