import 'server-only';
import { createSupabasePublicClient, resolvePublicStorageUrl } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';
import type { PublicVehicleItem } from './types';

/**
 * Strictly synthetic placeholder fleet used only when Supabase is unconfigured.
 * Never invent actual client registration numbers, pricing, or unverified specs.
 */
export const PLACEHOLDER_VEHICLES: PublicVehicleItem[] = [
  {
    id: 'veh-hatchback',
    name: 'Hatchback (4-Seater)',
    category: 'HATCHBACK',
    seats: 4,
    luggageCapacity: '2 small bags',
    hasAc: true,
    photoUrl: null,
    description: 'Compact, economical AC hatchbacks for daily city travel and short Pune trips.',
    sortOrder: 1,
  },
  {
    id: 'veh-sedan',
    name: 'Sedan (4–5 Seater)',
    category: 'SEDAN',
    seats: 4,
    luggageCapacity: '2–3 bags',
    hasAc: true,
    photoUrl: null,
    description: 'Comfortable AC sedans ideal for Pune city travel, airport transfers, and business visits.',
    sortOrder: 2,
  },
  {
    id: 'veh-suv',
    name: 'SUV / MUV (7-Seater Innova / Xylo Class)',
    category: 'SUV',
    seats: 7,
    luggageCapacity: '4–5 bags',
    hasAc: true,
    photoUrl: null,
    description: 'Spacious 7-seater AC MUVs and SUVs suited for family outstation journeys and highway comfort.',
    sortOrder: 3,
  },
  {
    id: 'veh-traveller',
    name: 'Force / Tempo Traveller (12+ Seater)',
    category: 'TEMPO_TRAVELLER',
    seats: 12,
    luggageCapacity: '10+ bags',
    hasAc: true,
    photoUrl: null,
    description: 'Group travel minibus for corporate outings, pilgrimages, weddings, and outstation group tours.',
    sortOrder: 4,
  },
];

export async function fetchPublicVehicles(): Promise<PublicVehicleItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return PLACEHOLDER_VEHICLES;
  }

  // Queries the restricted public_vehicles view ONLY — registration_no is never exposed.
  const { data, error } = await supabase
    .from('public_vehicles')
    .select('id, name, category, seats, luggage_capacity, has_ac, photo_path, description, sort_order')
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('vehicles.fetch_failed', { code: error.code, message: error.message });
    return PLACEHOLDER_VEHICLES;
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    seats: Number(row.seats),
    luggageCapacity: row.luggage_capacity ? String(row.luggage_capacity) : null,
    hasAc: typeof row.has_ac === 'boolean' ? row.has_ac : null,
    photoUrl: resolvePublicStorageUrl(row.photo_path ? String(row.photo_path) : null),
    description: row.description ? String(row.description) : null,
    sortOrder: Number(row.sort_order ?? 0),
  }));
}
