'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import type { TripTypeConfig } from '@/modules/settings/types';
import { dispatchRouteTransitionStart } from '@/components/motion/RouteTransitionLoader';

interface QuickTripLauncherProps {
  tripTypes: TripTypeConfig[];
}

const POPULAR_ROUTES = [
  { label: 'Pune Airport (PNQ)', dest: 'Pune International Airport, Lohegaon', tripType: 'AIRPORT' },
  { label: 'Mumbai / BOM', dest: 'Mumbai Airport / South Mumbai', tripType: 'OUTSTATION' },
  { label: 'Lonavala', dest: 'Lonavala & Khandala', tripType: 'OUTSTATION' },
  { label: 'Mahabaleshwar', dest: 'Mahabaleshwar & Panchgani', tripType: 'OUTSTATION' },
  { label: 'Shirdi', dest: 'Shirdi Sai Baba Temple', tripType: 'OUTSTATION' },
] as const;

export function QuickTripLauncher({ tripTypes }: QuickTripLauncherProps) {
  const router = useRouter();
  const [tripType, setTripType] = useState(tripTypes[0]?.code ?? 'LOCAL');
  const [pickupAddress, setPickupAddress] = useState('');
  const [destAddress, setDestAddress] = useState('');

  function handleLaunch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (tripType) params.set('tripType', tripType);
    if (pickupAddress.trim()) params.set('pickupAddress', pickupAddress.trim());
    if (destAddress.trim()) params.set('destAddress', destAddress.trim());
    const targetHref = `/book?${params.toString()}`;
    dispatchRouteTransitionStart(targetHref);
    router.push(targetHref);
  }

  function applyPopularRoute(route: (typeof POPULAR_ROUTES)[number]) {
    setDestAddress(route.dest);
    if (tripTypes.some((t) => t.code === route.tripType)) {
      setTripType(route.tripType);
    }
  }

  return (
    <form
      onSubmit={handleLaunch}
      className="min-w-0 border border-[#E5DFD0] bg-white p-4 sm:p-5"
      aria-label="Quick trip request launcher"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#E5DFD0] pb-2.5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-accent-text)]">
            Concierge Dispatch
          </p>
          <h2 className="font-display mt-0.5 text-lg text-[#111827] sm:text-xl">
            Quick Trip Launcher
          </h2>
        </div>
        <span className="tabular-nums shrink-0 rounded-sm border border-[#E5DFD0] bg-[#FAF8F3] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#525866]">
          24/7 Desk
        </span>
      </div>

      {/* Trip Type Selector */}
      <div className="mt-3">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
          Trip Category
        </span>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {tripTypes.map((item) => {
            const active = item.code === tripType;
            return (
              <motion.button
                key={item.code}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setTripType(item.code)}
                aria-pressed={active}
                title={item.label}
                className={`min-w-0 truncate rounded-sm px-2.5 py-1.5 text-center text-xs font-medium transition-colors ${
                  active
                    ? 'text-white'
                    : 'border border-[#E5DFD0] bg-[#FAF8F3] text-[#525866] hover:border-[#C87A19]/50 hover:text-[#111827]'
                }`}
                style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
              >
                {item.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Optional Pickup / Destination */}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        <div className="min-w-0">
          <label
            htmlFor="quick-pickup"
            className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
          >
            Pickup Area (Optional)
          </label>
          <input
            id="quick-pickup"
            type="text"
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            placeholder="Bhawani Peth, Kothrud..."
            className="mt-1 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/60 px-3 py-1.5 text-xs text-[#111827] placeholder:text-[#525866]/70 focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="quick-dest"
            className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
          >
            Destination (Optional)
          </label>
          <input
            id="quick-dest"
            type="text"
            value={destAddress}
            onChange={(e) => setDestAddress(e.target.value)}
            placeholder="Pune Airport, Lonavala..."
            className="mt-1 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/60 px-3 py-1.5 text-xs text-[#111827] placeholder:text-[#525866]/70 focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Popular Routes */}
      <div className="mt-3">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525866]">
          Popular Pune Corridors
        </span>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {POPULAR_ROUTES.map((route) => {
            const selected = destAddress === route.dest;
            return (
              <motion.button
                key={route.label}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => applyPopularRoute(route)}
                className={`rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  selected
                    ? 'border-[#C87A19] bg-[#F2EDE2] text-[#111827]'
                    : 'border-[#E5DFD0] bg-white text-[#525866] hover:bg-[#FAF8F3] hover:text-[#111827]'
                }`}
              >
                {route.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="mt-3.5 flex flex-col gap-2.5 border-t border-[#E5DFD0] pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-snug text-[#525866]">
          Instant reference · Direct INR fare agreed before dispatch
        </p>
        <motion.button
          type="submit"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          className="inline-flex shrink-0 items-center justify-center rounded-sm px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:opacity-92"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          Continue to Booking
        </motion.button>
      </div>
    </form>
  );
}
