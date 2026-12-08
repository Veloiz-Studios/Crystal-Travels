import type { Metadata } from 'next';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { getPublicVehicles } from '@/modules/vehicles/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BookingRequestForm } from '@/components/forms/BookingRequestForm';
import { ScrollReveal } from '@/components/motion/ScrollPrimitives';

export const metadata: Metadata = {
  title: 'Book a Ride',
  description:
    'Submit a cab or outstation travel request from Pune with route preview and direct INR confirmation.',
  alternates: { canonical: '/book' },
};

interface BookPageProps {
  searchParams: Promise<{
    tripType?: string;
    vehicleCategory?: string;
    service?: string;
    package?: string;
    pickupAddress?: string;
    destAddress?: string;
  }>;
}

export default async function BookPage({ searchParams }: BookPageProps) {
  const [settings, vehicles, query] = await Promise.all([
    getPublicSiteSettings(),
    getPublicVehicles(),
    searchParams,
  ]);

  const categories = Array.from(new Set(vehicles.map((v) => v.category)));
  const initialNotes = query.package
    ? `Interested in package: ${query.package}`
    : query.service
      ? `Service requested: ${query.service}`
      : undefined;

  return (
    <div>
      <section className="border-b border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            eyebrow="Request a Trip"
            title="Book a Ride"
            description="Enter your trip schedule, pickup, and destination. Our Bhawani Peth desk will verify availability and discuss your INR fare directly."
          />
        </div>
      </section>

      <ScrollReveal>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <BookingRequestForm
            tripTypes={settings.tripTypes}
            vehicleCategories={categories}
            initialTripType={query.tripType}
            initialVehicleCategory={query.vehicleCategory}
            initialPickup={query.pickupAddress}
            initialDest={query.destAddress}
            initialNotes={initialNotes}
          />
        </div>
      </ScrollReveal>
    </div>
  );
}
