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
          new mapboxgl.Marker({ color: '#C87A19' })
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
              paint: { 'line-color': '#0B1F33', 'line-width': 4, 'line-opacity': 0.85 },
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
    <div className="overflow-hidden border border-[#E5DFD0] bg-white">
      {mapboxToken ? (
        <div
          ref={mapContainerRef}
          className="h-64 w-full bg-[#F2EDE2]"
          aria-label="Interactive route preview map"
        />
      ) : (
        <div
          className="flex flex-col justify-between gap-4 bg-[#F2EDE2] p-5"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(11,31,51,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,31,51,0.04) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <div className="flex items-center justify-between border-b border-[#E5DFD0] pb-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111827]">
              <Route className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
              Route Ledger
            </span>
            <span className="rounded-sm border border-[#E5DFD0] bg-[#FAF8F3] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
              Mapbox Ready
            </span>
          </div>

          <div className="space-y-3 text-xs text-[#111827]">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
                  Origin
                </span>
                <span className="font-medium">
                  {pickupLabel || 'Select or enter pickup location'}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Navigation
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                aria-hidden="true"
              />
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
                  Destination
                </span>
                <span className="font-medium">
                  {destLabel || 'Select or enter destination'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-[#E5DFD0] bg-[#FAF8F3] px-5 py-3.5 text-xs">
        {distanceMeters != null && durationSeconds != null ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="tabular-nums flex flex-wrap items-center gap-4 font-semibold text-[#111827]">
              <span className="inline-flex items-center gap-1.5">
                <Route className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                Est. {formatDistance(distanceMeters)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                Est. {formatDuration(durationSeconds)}
              </span>
            </div>
            <span className="text-[11px] text-[#525866]">
              Estimates only — final INR fare confirmed manually.
            </span>
          </div>
        ) : routeUnavailable ? (
          <p className="text-[#525866]">
            Route estimate temporarily unavailable. You can still submit your request normally.
          </p>
        ) : (
          <p className="text-[#525866]">
            Select suggestions for both pickup and destination to preview estimated distance &amp;
            travel time.
          </p>
        )}
      </div>
    </div>
  );
}
