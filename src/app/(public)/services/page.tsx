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
    <div>
      <section className="border-b border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            eyebrow="Services"
            title="Cab & Travel Services"
            description="Services listed below are configurable from the admin CMS so only owner-approved offerings appear publicly."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {services.length === 0 ? (
          <div className="border border-dashed border-[#D7CFC0] bg-white p-12 text-center text-sm text-[#525866]">
            Services will be listed here once confirmed by the business owner.
          </div>
        ) : (
          <div className="divide-y divide-[#E5DFD0] border border-[#E5DFD0] bg-white">
            {services.map((service, index) => (
              <article
                key={service.id}
                className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
              >
                <div className="flex items-center gap-4 lg:col-span-4">
                  <span className="tabular-nums font-display text-3xl text-[var(--brand-accent-text)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-white"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    <ServiceIcon name={service.iconName} />
                  </span>
                  <h2 className="font-display text-2xl text-[#111827]">{service.name}</h2>
                </div>

                <div className="space-y-1.5 lg:col-span-5">
                  {service.shortDescription && (
                    <p className="text-sm font-semibold text-[#111827]">
                      {service.shortDescription}
                    </p>
                  )}
                  {service.description && (
                    <p className="text-sm leading-relaxed text-[#525866]">{service.description}</p>
                  )}
                </div>

                <div className="lg:col-span-3 lg:text-right">
                  <Link
                    href={`/book?service=${encodeURIComponent(service.slug)}`}
                    className="inline-flex items-center gap-2 rounded-sm px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-92"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    <span>Request Service</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#F4B860]" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
