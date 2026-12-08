'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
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
  const queryCacheRef = useRef<Map<string, PlaceSuggestion[]>>(new Map());

  useEffect(() => {
    if (skipFetchRef.current) {
      skipFetchRef.current = false;
      return;
    }

    const trimmed = value.trim();
    if (trimmed.length < 3) {
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    const cached = queryCacheRef.current.get(cacheKey);
    if (cached) {
      setSuggestions(cached);
      setOpen(cached.length > 0);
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
        const items = data.suggestions ?? [];
        if (queryCacheRef.current.size > 50) {
          queryCacheRef.current.clear();
        }
        queryCacheRef.current.set(cacheKey, items);
        setSuggestions(items);
        setOpen(items.length > 0);
      } catch {
        // Non-blocking: user can still submit typed address
      } finally {
        setLoading(false);
      }
    }, 380);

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
      <label
        htmlFor={inputId}
        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
      >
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
          className="w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 pr-9 text-sm text-[#111827] placeholder:text-[#525866]/65 focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
        />
        {loading && (
          <span className="pointer-events-none absolute right-3 top-3 text-[#525866]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-accent)]" aria-hidden="true" />
          </span>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1 max-h-60 w-full overflow-auto border border-[#E5DFD0] bg-white py-1 shadow-md"
        >
          {suggestions.map((item) => (
            <li key={item.placeId}>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  void handleSelect(item);
                }}
                className="flex w-full flex-col border-b border-[#E5DFD0]/40 px-3.5 py-2.5 text-left text-sm last:border-b-0 hover:bg-[#F2EDE2]/70"
              >
                <span className="font-medium text-[#111827]">{item.label}</span>
                {item.secondaryText && (
                  <span className="text-xs text-[#525866]">{item.secondaryText}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-1 text-xs text-rose-700">{error}</p>}
    </div>
  );
}
