import 'server-only';
import { createSupabasePublicClient, resolvePublicStorageUrl } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';
import type { PublicDestinationItem, PublicPackageItem } from './types';

export const PLACEHOLDER_DESTINATIONS: PublicDestinationItem[] = [
  {
    id: 'demo-dest-lonavala',
    name: 'Lonavala & Khandala (Sample Destination)',
    slug: 'lonavala-khandala',
    description: 'Popular hill station weekend route from Pune. Details configurable via CMS.',
    imageUrl: null,
    sortOrder: 1,
  },
  {
    id: 'demo-dest-mahabaleshwar',
    name: 'Mahabaleshwar (Sample Destination)',
    slug: 'mahabaleshwar',
    description: 'Scenic Sahyadri getaway route. Package availability confirmed by owner.',
    imageUrl: null,
    sortOrder: 2,
  },
  {
    id: 'demo-dest-shirdi',
    name: 'Shirdi (Sample Destination)',
    slug: 'shirdi',
    description: 'Frequent pilgrimage & family day-trip route from Pune.',
    imageUrl: null,
    sortOrder: 3,
  },
];

export const PLACEHOLDER_PACKAGES: PublicPackageItem[] = [
  {
    id: 'demo-pkg-lonavala',
    destinationId: 'demo-dest-lonavala',
    destinationName: 'Lonavala & Khandala',
    name: 'Lonavala Day Trip Enquiry (Sample)',
    slug: 'lonavala-day-trip',
    description:
      'Sample tour package placeholder. Actual itinerary and pricing are confirmed by the business.',
    durationLabel: 'Duration confirmed on enquiry',
    startingPriceInr: null,
    imageUrl: null,
    sortOrder: 1,
  },
  {
    id: 'demo-pkg-mahabaleshwar',
    destinationId: 'demo-dest-mahabaleshwar',
    destinationName: 'Mahabaleshwar',
    name: 'Mahabaleshwar Weekend Request (Sample)',
    slug: 'mahabaleshwar-weekend',
    description:
      'Sample multi-day outstation request template. Vehicle selection and fare discussed upfront.',
    durationLabel: 'Duration confirmed on enquiry',
    startingPriceInr: null,
    imageUrl: null,
    sortOrder: 2,
  },
];

export async function fetchPublishedDestinations(): Promise<PublicDestinationItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return PLACEHOLDER_DESTINATIONS;

  const { data, error } = await supabase
    .from('destinations')
    .select('id, name, slug, description, image_path, sort_order')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('destinations.fetch_failed', { code: error.code, message: error.message });
    return PLACEHOLDER_DESTINATIONS;
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: row.description ? String(row.description) : null,
    imageUrl: resolvePublicStorageUrl(row.image_path ? String(row.image_path) : null),
    sortOrder: Number(row.sort_order ?? 0),
  }));
}

export async function fetchPublishedPackages(): Promise<PublicPackageItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return PLACEHOLDER_PACKAGES;

  const { data, error } = await supabase
    .from('tour_packages')
    .select(
      'id, destination_id, name, slug, description, duration_label, starting_price_inr, image_path, sort_order, destinations(name)',
    )
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('packages.fetch_failed', { code: error.code, message: error.message });
    return PLACEHOLDER_PACKAGES;
  }

  return (data ?? []).map((row) => {
    const destObj = row.destinations as { name?: string } | { name?: string }[] | null;
    const destName = Array.isArray(destObj) ? destObj[0]?.name : destObj?.name;

    return {
      id: String(row.id),
      destinationId: row.destination_id ? String(row.destination_id) : null,
      destinationName: destName ? String(destName) : null,
      name: String(row.name),
      slug: String(row.slug),
      description: row.description ? String(row.description) : null,
      durationLabel: row.duration_label ? String(row.duration_label) : null,
      startingPriceInr:
        typeof row.starting_price_inr === 'number' ? row.starting_price_inr : null,
      imageUrl: resolvePublicStorageUrl(row.image_path ? String(row.image_path) : null),
      sortOrder: Number(row.sort_order ?? 0),
    };
  });
}
