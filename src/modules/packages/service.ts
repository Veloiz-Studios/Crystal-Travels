import 'server-only';
import { fetchPublishedDestinations, fetchPublishedPackages } from './repository';
import type { PublicDestinationItem, PublicPackageItem } from './types';

export async function getPublishedDestinations(): Promise<PublicDestinationItem[]> {
  return fetchPublishedDestinations();
}

export async function getPublishedPackages(): Promise<PublicPackageItem[]> {
  return fetchPublishedPackages();
}
