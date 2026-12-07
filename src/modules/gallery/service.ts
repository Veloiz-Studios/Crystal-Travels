import 'server-only';
import { fetchPublishedGallery } from './repository';
import type { PublicGalleryItem } from './types';

export async function getPublishedGallery(): Promise<PublicGalleryItem[]> {
  return fetchPublishedGallery();
}
