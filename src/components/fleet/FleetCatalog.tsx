'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Car, Snowflake, Users } from 'lucide-react';
import type { PublicVehicleItem } from '@/modules/vehicles/types';

interface FleetCatalogProps {
  vehicles: PublicVehicleItem[];
}

export function FleetCatalog({ vehicles }: FleetCatalogProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(vehicles.map((v) => v.category)));
    return ['ALL', ...unique];
  }, [vehicles]);

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filtered =
    selectedCategory === 'ALL'
      ? vehicles
      : vehicles.filter((v) => v.category === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter fleet by category">
        {categories.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? 'text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
            >
              {cat.replace(/_/g, ' ')}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          No published vehicles match this category right now. Please contact us or submit a general
          booking request.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => (
            <article
              key={vehicle.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative flex aspect-[16/10] items-center justify-center bg-slate-100">
                {vehicle.photoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={vehicle.photoUrl}
                    alt={vehicle.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-500">
                    <Car className="h-12 w-12 text-slate-400" aria-hidden="true" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {vehicle.category.replace(/_/g, ' ')} · {vehicle.seats} Seats
                    </span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-800 shadow-sm">
                  {vehicle.category.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-slate-900">{vehicle.name}</h3>
                  {vehicle.description && (
                    <p className="text-sm leading-relaxed text-slate-600">{vehicle.description}</p>
                  )}

                  <dl className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>Up to {vehicle.seats} seats</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Snowflake className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span>
                        {vehicle.hasAc === null
                          ? 'AC confirmed on call'
                          : vehicle.hasAc
                            ? 'AC Equipped'
                            : 'Non-AC'}
                      </span>
                    </div>
                    {vehicle.luggageCapacity && (
                      <div className="col-span-2 flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span>Luggage: {vehicle.luggageCapacity}</span>
                      </div>
                    )}
                  </dl>
                </div>

                <Link
                  href={`/book?vehicleCategory=${encodeURIComponent(vehicle.category)}`}
                  className="mt-5 inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  Request This Category
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
