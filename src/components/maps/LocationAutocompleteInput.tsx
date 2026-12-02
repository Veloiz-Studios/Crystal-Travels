'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, MapPin } from 'lucide-react';
import type { Coordinates, PlaceSuggestion } from '@/integrations/maps/types';

interface LocationAutocompleteInputProps {
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  onChangeAddress: (address: string) => void;
  onSelectCoordinates: (coords: Coordinates | null) => void;
}

export function LocationAutocompleteInput({
  label,
  placeholder,
  value,
  error,
  onChangeAddress,
  onSelectCoordinates,
}: LocationAutocompleteInputProps) {
  const inputId = useId();
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const skipFetchRef = useRef(false);

  useEffect(() => {
    if (skipFetchRef.current) {
      skipFetchRef.current = false;
      return;
    }

    const trimmed = value.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/maps/autocomplete?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { suggestions?: PlaceSuggestion[] };
        setSuggestions(data.suggestions ?? []);
        setOpen((data.suggestions?.length ?? 0) > 0);
      } catch {
        // Non-blocking: user can still submit typed address
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  async function handleSelect(item: PlaceSuggestion) {
    skipFetchRef.current = true;
    onChangeAddress(item.label);
    setOpen(false);
    setSuggestions([]);

    if (typeof item.lat === 'number' && typeof item.lng === 'number') {
      onSelectCoordinates({ lat: item.lat, lng: item.lng });
      return;
    }

    try {
      const res = await fetch(
        `/api/maps/geocode?placeId=${encodeURIComponent(item.placeId)}&address=${encodeURIComponent(item.label)}`,
      );
      if (!res.ok) return;
      const data = (await res.json()) as { location?: { lat: number; lng: number } | null };
      if (data.location) {
        onSelectCoordinates({ lat: data.location.lat, lng: data.location.lng });
      }
    } catch {
      onSelectCoordinates(null);
    }
  }

  return (
    <div className="relative">
      <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">
        {label} *
      </label>
      <div className="relative mt-1.5">
        <input
          id={inputId}
          type="text"
          required
          maxLength={300}
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            const nextVal = e.target.value;
            onChangeAddress(nextVal);
            onSelectCoordinates(null);
            if (nextVal.trim().length < 2) {
              setSuggestions([]);
              setOpen(false);
            }
          }}
          onFocus={() => {
            if (suggestions.length > 0) setOpen(true);
          }}
          onBlur={() => {
            setTimeout(() => setOpen(false), 180);
          }}
          autoComplete="off"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-9 text-sm text-slate-900 placeholder:text-slate-400"
        />
        <span className="pointer-events-none absolute right-3 top-2.5 text-slate-400">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <MapPin className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </div>

      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {suggestions.map((item) => (
            <li key={item.placeId}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  void handleSelect(item);
                }}
                className="flex w-full flex-col px-3.5 py-2 text-left text-sm hover:bg-slate-50"
              >
                <span className="font-medium text-slate-900">{item.label}</span>
                {item.secondaryText && (
                  <span className="text-xs text-slate-500">{item.secondaryText}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
