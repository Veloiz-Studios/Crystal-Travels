import type { Metadata } from 'next';
import { getPublishedGallery } from '@/modules/gallery/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { GalleryGrid } from '@/components/gallery/GalleryGrid';
import { ScrollReveal } from '@/components/motion/ScrollPrimitives';

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Verified photographs of Crystal Tours & Travels vehicles, destinations, and operations.',
  alternates: { canonical: '/gallery' },
};

export default async function GalleryPage() {
  const items = await getPublishedGallery();

  return (
    <div>
      <section className="border-b border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            eyebrow="Gallery"
            title="Fleet & Journey Gallery"
            description="Authentic vehicle, destination, and travel photos uploaded and approved by the business owner."
          />
        </div>
      </section>

      <ScrollReveal>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <GalleryGrid items={items} />
        </div>
      </ScrollReveal>
    </div>
  );
}
