import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedServices } from '@/modules/services/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScrollReveal } from '@/components/motion/ScrollPrimitives';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Explore local, outstation, airport transfer, one-way, and round-trip cab services in Pune.',
  alternates: { canonical: '/services' },
};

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
          <ScrollReveal staggerSelector="[data-service-row]" stagger={0.07}>
            <div className="divide-y divide-[#E5DFD0] border border-[#E5DFD0] bg-white">
              {services.map((service, index) => (
                <article
                  key={service.id}
                  data-service-row
                  className="grid gap-6 p-6 transition-colors hover:bg-[#FAF8F3]/60 sm:p-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className="flex min-w-0 items-baseline gap-4 lg:col-span-4">
                    <span className="tabular-nums font-display text-3xl text-[var(--brand-accent-text)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="font-display text-2xl text-[#111827]">{service.name}</h2>
                  </div>

                  <div className="min-w-0 space-y-1.5 lg:col-span-5">
                    {service.shortDescription && (
                      <p className="text-sm font-semibold text-[#111827]">
                        {service.shortDescription}
                      </p>
                    )}
                    {service.description && (
                      <p className="text-sm leading-relaxed text-[#525866]">
                        {service.description}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-3 lg:text-right">
                    <Link
                      href={`/book?service=${encodeURIComponent(service.slug)}`}
                      className="inline-flex items-center justify-center rounded-sm px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-92"
                      style={{ backgroundColor: 'var(--brand-primary)' }}
                    >
                      Request Service
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
}
