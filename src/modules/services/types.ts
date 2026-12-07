export interface PublicServiceItem {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  iconName: string | null;
  sortOrder: number;
}
