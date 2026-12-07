'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Briefcase, Snowflake, Users } from 'lucide-react';
import type { PublicVehicleItem } from '@/modules/vehicles/types';
import { VehicleMedia } from '@/components/fleet/VehicleMedia';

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
      <div
        className="flex flex-wrap items-center gap-2 border-b border-[#E5DFD0] pb-5"
        role="group"
        aria-label="Filter fleet by category"
      >
        {categories.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={active}
              className={`rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                active
                  ? 'text-white'
                  : 'border border-[#E5DFD0] bg-white text-[#525866] hover:border-[#C87A19]/50 hover:text-[#111827]'
              }`}
              style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
            >
              {cat === 'ALL' ? 'All Categories' : cat.replace(/_/g, ' ')}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-[#D7CFC0] bg-white p-12 text-center text-sm text-[#525866]">
          No published vehicles match this category right now. Please contact our Pune desk or submit
          a general booking request.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vehicle) => (
            <article
              key={vehicle.id}
              className="group flex flex-col overflow-hidden border border-[#E5DFD0] bg-white transition-colors hover:border-[#C87A19]/60"
            >
              <VehicleMedia vehicle={vehicle} />

              <div className="flex flex-1 flex-col justify-between p-6">
                <div className="space-y-3">
                  <h3 className="font-display text-xl tracking-tight text-[#111827]">
                    {vehicle.name}
                  </h3>
                  {vehicle.description && (
                    <p className="text-sm leading-relaxed text-[#525866]">{vehicle.description}</p>
                  )}

                  <dl className="divide-y divide-[#E5DFD0]/70 border-y border-[#E5DFD0] text-xs text-[#525866]">
                    <div className="flex items-center justify-between py-2">
                      <dt className="inline-flex items-center gap-1.5 font-medium">
                        <Users className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                        Capacity
                      </dt>
                      <dd className="tabular-nums font-semibold text-[#111827]">
                        Up to {vehicle.seats} passengers
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <dt className="inline-flex items-center gap-1.5 font-medium">
                        <Snowflake
                          className="h-3.5 w-3.5 text-[var(--brand-accent)]"
                          aria-hidden="true"
                        />
                        Climate
                      </dt>
                      <dd className="font-semibold text-[#111827]">
                        {vehicle.hasAc === null
                          ? 'Confirmed on call'
                          : vehicle.hasAc
                            ? 'AC Equipped'
                            : 'Non-AC'}
                      </dd>
                    </div>
                    {vehicle.luggageCapacity && (
                      <div className="flex items-center justify-between py-2">
                        <dt className="inline-flex items-center gap-1.5 font-medium">
                          <Briefcase
                            className="h-3.5 w-3.5 text-[var(--brand-accent)]"
                            aria-hidden="true"
                          />
                          Luggage
                        </dt>
                        <dd className="font-semibold text-[#111827]">{vehicle.luggageCapacity}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <Link
                  href={`/book?vehicleCategory=${encodeURIComponent(vehicle.category)}`}
                  className="mt-5 inline-flex items-center justify-between rounded-sm px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-92"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <span>Request This Category</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#F4B860]" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
