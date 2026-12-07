import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, MapPin, Plane, Repeat } from 'lucide-react';
import { getPublishedServices } from '@/modules/services/service';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata: Metadata = {
  title: 'Services | Crystal Tours & Travels',
  description: 'Explore local, outstation, airport transfer, one-way, and round-trip cab services.',
};

function ServiceIcon({ name }: { name: string | null }) {
  switch (name) {
    case 'Plane':
      return <Plane className="h-5 w-5" aria-hidden="true" />;
    case 'Compass':
      return <Compass className="h-5 w-5" aria-hidden="true" />;
    case 'Repeat':
      return <Repeat className="h-5 w-5" aria-hidden="true" />;
    default:
      return <MapPin className="h-5 w-5" aria-hidden="true" />;
  }
}

export default async function ServicesPage() {
  const services = await getPublishedServices();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Services"
        title="Cab & Travel Services"
        description="Services listed below are configurable from the admin CMS so only owner-approved offerings appear publicly."
      />

      {services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          Services will be listed here once confirmed by the business owner.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {services.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="space-y-3">
                <span
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <ServiceIcon name={service.iconName} />
                </span>
                <h2 className="text-xl font-bold text-slate-900">{service.name}</h2>
                {service.shortDescription && (
                  <p className="text-sm font-medium text-slate-700">{service.shortDescription}</p>
                )}
                {service.description && (
                  <p className="text-sm leading-relaxed text-slate-600">{service.description}</p>
                )}
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <Link
                  href={`/book?service=${encodeURIComponent(service.slug)}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:underline"
                >
                  Request This Service <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
