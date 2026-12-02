import 'server-only';
import { fetchPublishedTestimonials } from './repository';
import type { PublicTestimonialItem } from './types';

export async function getPublishedTestimonials(): Promise<PublicTestimonialItem[]> {
  return fetchPublishedTestimonials();
}
