'use client';

import { useEffect, useRef } from 'react';
import 'mapbox-gl/dist/mapbox-gl.css';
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
  const mapInstanceRef = useRef<import('mapbox-gl').Map | null>(null);
  const mapLoadedRef = useRef(false);
  const pickupMarkerRef = useRef<import('mapbox-gl').Marker | null>(null);
  const destMarkerRef = useRef<import('mapbox-gl').Marker | null>(null);
  const latestDataRef = useRef({ pickupCoords, destCoords, geometryGeoJson });

  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_PUBLIC_TOKEN;
  const hasAnyCoordinates = Boolean(pickupCoords || destCoords);
  const shouldRenderInteractiveMap = Boolean(mapboxToken && hasAnyCoordinates);

  useEffect(() => {
    latestDataRef.current = { pickupCoords, destCoords, geometryGeoJson };
  }, [pickupCoords, destCoords, geometryGeoJson]);

  // Helper to update markers, route GeoJSON source, and viewport bounds on the existing map instance
  const syncOverlays = useRef(async () => {
    const map = mapInstanceRef.current;
    if (!map || !mapLoadedRef.current) return;

    const mapboxgl = (await import('mapbox-gl')).default;
    const { pickupCoords: p, destCoords: d, geometryGeoJson: geo } = latestDataRef.current;

    if (p) {
      if (!pickupMarkerRef.current) {
        pickupMarkerRef.current = new mapboxgl.Marker({ color: '#059669' })
          .setLngLat([p.lng, p.lat])
          .addTo(map);
      } else {
        pickupMarkerRef.current.setLngLat([p.lng, p.lat]);
      }
    } else if (pickupMarkerRef.current) {
      pickupMarkerRef.current.remove();
      pickupMarkerRef.current = null;
    }

    if (d) {
      if (!destMarkerRef.current) {
        destMarkerRef.current = new mapboxgl.Marker({ color: '#C87A19' })
          .setLngLat([d.lng, d.lat])
          .addTo(map);
      } else {
        destMarkerRef.current.setLngLat([d.lng, d.lat]);
      }
    } else if (destMarkerRef.current) {
      destMarkerRef.current.remove();
      destMarkerRef.current = null;
    }

    if (geo) {
      try {
        const parsed = JSON.parse(geo) as {
          type: 'LineString';
          coordinates: [number, number][];
        };
        const featureData = {
          type: 'Feature' as const,
          properties: {},
          geometry: parsed,
        };
        const existingSource = map.getSource('route-preview') as
          | import('mapbox-gl').GeoJSONSource
          | undefined;
        if (existingSource) {
          existingSource.setData(featureData);
        } else {
          map.addSource('route-preview', { type: 'geojson', data: featureData });
          map.addLayer({
            id: 'route-preview-line',
            type: 'line',
            source: 'route-preview',
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': '#0B1F33', 'line-width': 4, 'line-opacity': 0.85 },
          });
        }
      } catch {
        // Ignore malformed geometry
      }
    } else {
      const existingSource = map.getSource('route-preview') as
        | import('mapbox-gl').GeoJSONSource
        | undefined;
      if (existingSource) {
        existingSource.setData({ type: 'FeatureCollection', features: [] });
      }
    }

    if (p && d) {
      const bounds = new mapboxgl.LngLatBounds([p.lng, p.lat], [p.lng, p.lat]);
      bounds.extend([d.lng, d.lat]);
      map.fitBounds(bounds, { padding: 48, maxZoom: 14 });
    } else if (p) {
      map.easeTo({ center: [p.lng, p.lat], zoom: 12 });
    } else if (d) {
      map.easeTo({ center: [d.lng, d.lat], zoom: 12 });
    }
  });

  // Mount Mapbox WebGL instance at most ONCE when coordinates first become available
  useEffect(() => {
    if (!shouldRenderInteractiveMap || !mapboxToken || !mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    let cancelled = false;

    async function mountMapOnce() {
      const mapboxgl = (await import('mapbox-gl')).default;
      if (cancelled || !mapContainerRef.current || mapInstanceRef.current) return;

      mapboxgl.accessToken = mapboxToken ?? '';
      const initial = latestDataRef.current.pickupCoords ?? latestDataRef.current.destCoords;
      const center: [number, number] = initial
        ? [initial.lng, initial.lat]
        : [73.8567, 18.5204];

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/streets-v12',
        center,
        zoom: 11,
      });

      mapInstanceRef.current = map;

      map.on('load', () => {
        if (cancelled) return;
        mapLoadedRef.current = true;
        void syncOverlays.current();
      });
    }

    void mountMapOnce();

    return () => {
      cancelled = true;
      pickupMarkerRef.current?.remove();
      destMarkerRef.current?.remove();
      pickupMarkerRef.current = null;
      destMarkerRef.current = null;
      mapLoadedRef.current = false;
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
    };
  }, [shouldRenderInteractiveMap, mapboxToken]);

  // Synchronize markers & route geometry in-place without destroying the Map instance
  useEffect(() => {
    if (shouldRenderInteractiveMap && mapLoadedRef.current) {
      void syncOverlays.current();
    }
  }, [shouldRenderInteractiveMap, pickupCoords, destCoords, geometryGeoJson]);

  return (
    <div className="min-w-0 overflow-hidden border border-[#E5DFD0] bg-white">
      {shouldRenderInteractiveMap ? (
        <div
          ref={mapContainerRef}
          className="h-64 w-full max-w-full overflow-hidden bg-[#F2EDE2]"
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
          <div className="flex items-center justify-between gap-2 border-b border-[#E5DFD0] pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111827]">
              Route Ledger
            </span>
            <span className="rounded-sm border border-[#E5DFD0] bg-[#FAF8F3] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
              {mapboxToken ? 'Interactive Map On Select' : 'Mapbox Ready'}
            </span>
          </div>

          <div className="space-y-3 text-xs text-[#111827]">
            <div className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-700"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
                  Origin
                </span>
                <span className="break-words font-medium">
                  {pickupLabel || 'Select or enter pickup location'}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: 'var(--brand-accent)' }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
                  Destination
                </span>
                <span className="break-words font-medium">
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
              <span>Distance: {formatDistance(distanceMeters)}</span>
              <span>Duration: {formatDuration(durationSeconds)}</span>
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
            Select suggestions for both pickup and destination to preview route map, distance &amp;
            travel time.
          </p>
        )}
      </div>
    </div>
  );
}
