import type { Metadata } from 'next';
import { getPublicVehicles } from '@/modules/vehicles/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FleetCatalog } from '@/components/fleet/FleetCatalog';
import { ScrollReveal } from '@/components/motion/ScrollPrimitives';

export const metadata: Metadata = {
  title: 'Fleet | Crystal Tours & Travels',
  description: 'Browse available vehicle categories, seating capacities, and luggage options.',
};

export default async function FleetPage() {
  const vehicles = await getPublicVehicles();

  return (
    <div>
      <section className="border-b border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            eyebrow="Our Fleet"
            title="Vehicle Categories & Capacity"
            description="Select a preferred vehicle category when submitting your request. Specific vehicle and driver assignments are confirmed manually by our operations team."
          />
        </div>
      </section>

      <ScrollReveal>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <FleetCatalog vehicles={vehicles} />
        </div>
      </ScrollReveal>
    </div>
  );
}
