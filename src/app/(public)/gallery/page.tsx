import type { Metadata } from 'next';
import { getPublishedGallery } from '@/modules/gallery/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';

export const metadata: Metadata = {
  title: 'Gallery | Crystal Tours & Travels',
  description: 'Approved photographs of vehicles, tours, destinations, and business operations.',
};

export default async function GalleryPage() {
  const items = await getPublishedGallery();

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Gallery"
        title="Fleet & Journey Gallery"
        description="Authentic vehicle, destination, and travel photos uploaded and approved by the business owner."
      />

      <GalleryGrid items={items} />
    </div>
  );
}
