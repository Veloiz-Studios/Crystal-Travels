'use client';

import { ExternalLink, MapPin, Navigation } from 'lucide-react';

interface OfficeLocationMapProps {
  businessName: string;
  address: string;
  lat: number;
  lng: number;
  isPlaceholder: boolean;
}

export function OfficeLocationMap({
  businessName,
  address,
  lat,
  lng,
  isPlaceholder,
}: OfficeLocationMapProps) {
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_PUBLIC_TOKEN;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
  const staticMapUrl = mapboxToken
    ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-l-car+d97706(${lng},${lat})/${lng},${lat},16,0/900x460@2x?access_token=${encodeURIComponent(mapboxToken)}`
    : null;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {staticMapUrl ? (
        <div className="relative aspect-[16/9] w-full bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={staticMapUrl}
            alt={`Map pin for ${businessName}`}
            className="h-full w-full object-cover"
          />
          <span className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow">
            {lat.toFixed(4)}, {lng.toFixed(4)}
          </span>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 via-sky-50 to-amber-50/60 px-6 py-12 text-center">
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <MapPin className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">
              Office Location Map Preview (Mapbox)
            </p>
            <p className="text-xs text-slate-600">
              Coordinates: {lat.toFixed(4)}° N, {lng.toFixed(4)}° E — Interactive Mapbox canvas
              activates once the Mapbox token is configured.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-900">{businessName}</p>
          <p className="text-xs leading-relaxed text-slate-600">{address}</p>
          {isPlaceholder && (
            <p className="text-[11px] font-medium text-amber-700">
              Preliminary location pin — exact pin to be verified by the owner before launch.
            </p>
          )}
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          Open Directions
          <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
