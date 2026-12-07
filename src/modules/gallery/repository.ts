import 'server-only';
import { createSupabasePublicClient, resolvePublicStorageUrl } from '@/lib/supabase/public';
import { logger } from '@/lib/logger';
import type { GalleryCategory, PublicGalleryItem } from './types';

export async function fetchPublishedGallery(): Promise<PublicGalleryItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('gallery_items')
    .select('id, storage_path, caption, category, sort_order')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    logger.warn('gallery.fetch_failed', { code: error.code, message: error.message });
    return [];
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    imageUrl: resolvePublicStorageUrl(row.storage_path ? String(row.storage_path) : null),
    caption: row.caption ? String(row.caption) : null,
    category: String(row.category) as GalleryCategory,
    sortOrder: Number(row.sort_order ?? 0),
  }));
}
