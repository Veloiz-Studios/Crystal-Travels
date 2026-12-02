export interface PublicVehicleItem {
  id: string;
  name: string;
  category: string;
  seats: number;
  luggageCapacity: string | null;
  hasAc: boolean | null;
  photoUrl: string | null;
  description: string | null;
  sortOrder: number;
}
