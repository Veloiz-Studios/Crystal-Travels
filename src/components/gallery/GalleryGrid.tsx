'use client';

import { useState } from 'react';
import { ImageIcon } from 'lucide-react';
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
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery by category">
        {CATEGORIES.map((cat) => {
          const active = cat === selected;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelected(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
            >
              {cat === 'ALL' ? 'All Photos' : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <ImageIcon className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <div className="max-w-md space-y-1">
            <p className="text-base font-semibold text-slate-900">
              Verified Business Photos Coming Soon
            </p>
            <p className="text-sm text-slate-600">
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
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] bg-slate-100">
                {item.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt={item.caption ?? 'Crystal Tours & Travels photo'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-400">
                    <ImageIcon className="h-8 w-8" aria-hidden="true" />
                  </div>
                )}
              </div>
              {item.caption && (
                <figcaption className="p-4 text-sm text-slate-700">{item.caption}</figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
