'use client';

import { useEffect, useRef } from 'react';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Clock, MapPin, Navigation, Route } from 'lucide-react';
import type { Coordinates } from '@/integrations/maps/types';

interface RoutePreviewMapProps {
  pickupLabel?: string;
  pickupCoords?: Coordinates | null;
  destLabel?: string;
  destCoords?: Coordinates | null;
  distanceMeters?: number | null;
  durationSeconds?: number | null;
  geometryGeoJson?: string | null;
  routeUnavailable?: boolean;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

export function RoutePreviewMap({
  pickupLabel,
  pickupCoords,
  destLabel,
  destCoords,
  distanceMeters,
  durationSeconds,
  geometryGeoJson,
  routeUnavailable,
}: RoutePreviewMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_PUBLIC_TOKEN;

  useEffect(() => {
    if (!mapboxToken || !mapContainerRef.current) return;

    let cancelled = false;
    let mapInstance: import('mapbox-gl').Map | null = null;

    async function mountMap() {
      const mapboxgl = (await import('mapbox-gl')).default;
      if (cancelled || !mapContainerRef.current) return;

      mapboxgl.accessToken = mapboxToken ?? '';
      const center: [number, number] = pickupCoords
        ? [pickupCoords.lng, pickupCoords.lat]
        : [73.8567, 18.5204];

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center,
        zoom: 11,
      });
      mapInstance = map;

      map.on('load', () => {
        if (cancelled) return;

        if (pickupCoords) {
          new mapboxgl.Marker({ color: '#059669' })
            .setLngLat([pickupCoords.lng, pickupCoords.lat])
            .addTo(map);
        }

        if (destCoords) {
          new mapboxgl.Marker({ color: '#d97706' })
            .setLngLat([destCoords.lng, destCoords.lat])
            .addTo(map);
        }

        if (geometryGeoJson) {
          try {
            const parsed = JSON.parse(geometryGeoJson) as {
              type: 'LineString';
              coordinates: [number, number][];
            };
            map.addSource('route-preview', {
              type: 'geojson',
              data: {
                type: 'Feature',
                properties: {},
                geometry: parsed,
              },
            });
            map.addLayer({
              id: 'route-preview-line',
              type: 'line',
              source: 'route-preview',
              layout: { 'line-join': 'round', 'line-cap': 'round' },
              paint: { 'line-color': '#0c2d48', 'line-width': 4, 'line-opacity': 0.85 },
            });
          } catch {
            // Ignore malformed geometry
          }
        }

        if (pickupCoords && destCoords) {
          const bounds = new mapboxgl.LngLatBounds(
            [pickupCoords.lng, pickupCoords.lat],
            [pickupCoords.lng, pickupCoords.lat],
          );
          bounds.extend([destCoords.lng, destCoords.lat]);
          map.fitBounds(bounds, { padding: 48, maxZoom: 14 });
        }
      });
    }

    void mountMap();

    return () => {
      cancelled = true;
      mapInstance?.remove();
    };
  }, [mapboxToken, pickupCoords, destCoords, geometryGeoJson]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {mapboxToken ? (
        <div
          ref={mapContainerRef}
          className="h-64 w-full bg-slate-100"
          aria-label="Interactive route preview map"
        />
      ) : (
        <div className="flex flex-col justify-between gap-4 bg-gradient-to-br from-slate-50 via-sky-50/70 to-amber-50/50 p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Route className="h-4 w-4 text-amber-600" aria-hidden="true" />
              Route Preview
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-sm">
              Mapbox GL ready
            </span>
          </div>

          <div className="space-y-2.5 text-xs text-slate-700">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>
                <strong>Pickup:</strong> {pickupLabel || 'Select or enter pickup location'}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                <strong>Destination:</strong> {destLabel || 'Select or enter destination'}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 text-xs">
        {distanceMeters != null && durationSeconds != null ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-4 font-semibold text-slate-800">
              <span className="inline-flex items-center gap-1.5">
                <Route className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                Est. Distance: {formatDistance(distanceMeters)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                Est. Duration: {formatDuration(durationSeconds)}
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Estimates only — final fare confirmed manually.
            </span>
          </div>
        ) : routeUnavailable ? (
          <p className="text-slate-600">
            Route estimate temporarily unavailable. You can still submit your request normally.
          </p>
        ) : (
          <p className="text-slate-500">
            Select suggestions for both pickup and destination to preview estimated distance &amp;
            travel time.
          </p>
        )}
      </div>
    </div>
  );
}
