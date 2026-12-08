'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
    <div className="min-w-0 space-y-8">
      <div
        className="flex flex-wrap gap-2 border-b border-[#E5DFD0] pb-5"
        role="group"
        aria-label="Filter gallery by category"
      >
        {CATEGORIES.map((cat) => {
          const active = cat === selected;
          return (
            <motion.button
              key={cat}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelected(cat)}
              aria-pressed={active}
              className={`rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                active
                  ? 'text-white'
                  : 'border border-[#E5DFD0] bg-white text-[#525866] hover:border-[#C87A19]/50 hover:text-[#111827]'
              }`}
              style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
            >
              {cat === 'ALL' ? 'All Photos' : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            key="empty-gallery"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            className="flex flex-col items-center justify-center gap-3 border border-dashed border-[#D7CFC0] bg-white px-6 py-16 text-center"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--brand-accent-text)]">
              Curated Visual Archive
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
          </motion.div>
        ) : (
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((item) => (
              <motion.figure
                key={item.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="min-w-0 overflow-hidden border border-[#E5DFD0] bg-white"
              >
                <div className="aspect-[4/3] bg-[#F2EDE2]">
                  {item.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.imageUrl}
                      alt={item.caption ?? 'Crystal Tours & Travels photo'}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs font-semibold uppercase tracking-[0.16em] text-[#525866]">
                      No Preview Available
                    </div>
                  )}
                </div>
                {item.caption && (
                  <figcaption className="border-t border-[#E5DFD0] p-4 text-sm text-[#111827]">
                    {item.caption}
                  </figcaption>
                )}
              </motion.figure>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
