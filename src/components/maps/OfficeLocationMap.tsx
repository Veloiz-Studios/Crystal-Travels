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
    ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-l-car+C87A19(${lng},${lat})/${lng},${lat},16,0/900x460@2x?access_token=${encodeURIComponent(mapboxToken)}`
    : null;

  return (
    <div className="overflow-hidden border border-[#E5DFD0] bg-white">
      {staticMapUrl ? (
        <div className="relative aspect-[16/9] w-full bg-[#F2EDE2]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={staticMapUrl}
            alt={`Map pin for ${businessName}`}
            className="h-full w-full object-cover"
          />
          <span className="tabular-nums absolute bottom-3 left-3 border border-[#E5DFD0] bg-[#FAF8F3]/95 px-3 py-1 text-[11px] font-semibold text-[#111827]">
            {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
          </span>
        </div>
      ) : (
        <div
          className="flex flex-col items-center justify-center gap-3 bg-[#F2EDE2] px-6 py-12 text-center"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(11,31,51,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,31,51,0.04) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <span
            className="flex h-11 w-11 items-center justify-center rounded-sm border border-[#C87A19]/40 text-white"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <MapPin className="h-5 w-5 text-[#F4B860]" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="font-display text-lg text-[#111827]">Bhawani Peth Dispatch Pin</p>
            <p className="tabular-nums text-xs text-[#525866]">
              Coordinates: {lat.toFixed(4)}° N, {lng.toFixed(4)}° E — Live Mapbox preview activates
              when a public Mapbox token is configured.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-[#E5DFD0] bg-[#FAF8F3] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-display text-base text-[#111827]">{businessName}</p>
          <p className="text-xs leading-relaxed text-[#525866]">{address}</p>
          {isPlaceholder && (
            <p className="text-[11px] font-medium text-[#9A5B0F]">
              Preliminary location pin — exact pin to be verified by the owner before launch.
            </p>
          )}
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:opacity-92"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          <Navigation className="h-3.5 w-3.5 text-[#F4B860]" aria-hidden="true" />
          Open Directions
          <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
