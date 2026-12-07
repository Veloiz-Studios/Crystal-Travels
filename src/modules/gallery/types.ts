export type GalleryCategory = 'VEHICLE' | 'TOUR' | 'DESTINATION' | 'BUSINESS';

export interface PublicGalleryItem {
  id: string;
  imageUrl: string | null;
  caption: string | null;
  category: GalleryCategory;
  sortOrder: number;
}
