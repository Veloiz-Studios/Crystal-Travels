import type { Metadata } from 'next';
import { getPublicVehicles } from '@/modules/vehicles/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { FleetCatalog } from '@/components/fleet/FleetCatalog';

export const metadata: Metadata = {
  title: 'Fleet | Crystal Tours & Travels',
  description: 'Browse available vehicle categories, seating capacities, and luggage options.',
};

export default async function FleetPage() {
  const vehicles = await getPublicVehicles();

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Our Fleet"
        title="Vehicle Categories & Capacity"
        description="Select a preferred vehicle category when submitting your request. Specific vehicle and driver assignments are confirmed manually by our operations team."
      />

      <FleetCatalog vehicles={vehicles} />
    </div>
  );
}
