import 'server-only';
import { fetchPublicVehicles } from './repository';
import type { PublicVehicleItem } from './types';

export async function getPublicVehicles(): Promise<PublicVehicleItem[]> {
  return fetchPublicVehicles();
}
