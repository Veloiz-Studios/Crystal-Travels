import 'server-only';
import { fetchPublishedServices } from './repository';
import type { PublicServiceItem } from './types';

export async function getPublishedServices(): Promise<PublicServiceItem[]> {
  return fetchPublishedServices();
}
