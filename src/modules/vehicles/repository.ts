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
    id: 'demo-veh-sedan',
    name: 'Compact / Sedan Category (Synthetic Demo)',
    category: 'SEDAN',
    seats: 4,
    luggageCapacity: 'Capacity to be confirmed',
    hasAc: null,
    photoUrl: null,
    description: 'Placeholder sedan category for city, airport, and short intercity requests.',
    sortOrder: 1,
  },
  {
    id: 'demo-veh-suv',
    name: 'Family SUV / MUV Category (Synthetic Demo)',
    category: 'SUV',
    seats: 6,
    luggageCapacity: 'Capacity to be confirmed',
    hasAc: null,
    photoUrl: null,
    description: 'Placeholder spacious SUV/MUV category for family outstation and group travel.',
    sortOrder: 2,
  },
  {
    id: 'demo-veh-traveller',
    name: 'Group Traveller Category (Synthetic Demo)',
    category: 'TEMPO_TRAVELLER',
    seats: 12,
    luggageCapacity: 'Capacity to be confirmed',
    hasAc: null,
    photoUrl: null,
    description: 'Placeholder multi-passenger traveller option for group tours and events.',
    sortOrder: 3,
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
