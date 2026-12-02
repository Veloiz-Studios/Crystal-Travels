export interface PublicDestinationItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
}

export interface PublicPackageItem {
  id: string;
  destinationId: string | null;
  destinationName: string | null;
  name: string;
  slug: string;
  description: string | null;
  durationLabel: string | null;
  startingPriceInr: number | null;
  imageUrl: string | null;
  sortOrder: number;
}
