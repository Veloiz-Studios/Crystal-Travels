'use client';

import { useState } from 'react';
import { Camera } from 'lucide-react';
import type { PublicGalleryItem } from '@/modules/gallery/types';

interface GalleryGridProps {
  items: PublicGalleryItem[];
}

const CATEGORIES = ['ALL', 'VEHICLE', 'TOUR', 'DESTINATION', 'BUSINESS'] as const;

export function GalleryGrid({ items }: GalleryGridProps) {
  const [selected, setSelected] = useState<(typeof CATEGORIES)[number]>('ALL');

  const filtered =
    selected === 'ALL' ? items : items.filter((item) => item.category === selected);

  return (
    <div className="space-y-8">
      <div
        className="flex flex-wrap gap-2 border-b border-[#E5DFD0] pb-5"
        role="group"
        aria-label="Filter gallery by category"
      >
        {CATEGORIES.map((cat) => {
          const active = cat === selected;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              aria-pressed={active}
              className={`rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                active
                  ? 'text-white'
                  : 'border border-[#E5DFD0] bg-white text-[#525866] hover:border-[#C87A19]/50 hover:text-[#111827]'
              }`}
              style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
            >
              {cat === 'ALL' ? 'All Photos' : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 border border-dashed border-[#D7CFC0] bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-[#E5DFD0] bg-[#F2EDE2] text-[var(--brand-accent)]">
            <Camera className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="max-w-md space-y-1.5">
            <p className="font-display text-xl text-[#111827]">
              Verified Business Photos Coming Soon
            </p>
            <p className="text-sm leading-relaxed text-[#525866]">
              Only authentic vehicle, tour, and business photographs supplied and approved by
              Crystal Tours &amp; Travels will be published here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <figure
              key={item.id}
              className="overflow-hidden border border-[#E5DFD0] bg-white"
            >
              <div className="aspect-[4/3] bg-[#F2EDE2]">
                {item.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt={item.caption ?? 'Crystal Tours & Travels photo'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#525866]">
                    <Camera className="h-8 w-8" aria-hidden="true" />
                  </div>
                )}
              </div>
              {item.caption && (
                <figcaption className="border-t border-[#E5DFD0] p-4 text-sm text-[#111827]">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
