import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedDestinations, getPublishedPackages } from '@/modules/packages/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PackageHeaderVisual } from '@/components/packages/PackageHeaderVisual';
import { ScrollReveal } from '@/components/motion/ScrollPrimitives';

export const metadata: Metadata = {
  title: 'Tour Packages & Destinations',
  description: 'Explore regional Maharashtra destinations, Sahyadri circuits, and tour package enquiries from Pune.',
  alternates: { canonical: '/packages' },
};

export default async function PackagesPage() {
  const [destinations, packages] = await Promise.all([
    getPublishedDestinations(),
    getPublishedPackages(),
  ]);

  return (
    <div>
      <section className="border-b border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            eyebrow="Tour Packages"
            title="Destinations & Package Enquiries"
            description="Sample and owner-published tour itineraries. Unless a verified starting price is listed, packages are enquiry-only and quoted directly in INR."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        <section className="space-y-8">
          {packages.length === 0 ? (
            <div className="border border-dashed border-[#D7CFC0] bg-white p-12 text-center text-sm text-[#525866]">
              No tour packages are currently published. You can still submit a custom outstation or
              round-trip booking request anytime.
            </div>
          ) : (
            <ScrollReveal staggerSelector="[data-package-card]" stagger={0.07}>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg, index) => (
                  <article
                    key={pkg.id}
                    data-package-card
                    className="group flex min-w-0 flex-col justify-between overflow-hidden border border-[#E5DFD0] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C87A19]/60"
                  >
                    <PackageHeaderVisual pkg={pkg} index={index} />

                    <div className="flex-1 p-6">
                      <h2 className="font-display text-2xl text-[#111827]">{pkg.name}</h2>
                      {pkg.durationLabel && (
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent-text)]">
                          {pkg.durationLabel}
                        </p>
                      )}
                      {pkg.description && (
                        <p className="mt-3 text-sm leading-relaxed text-[#525866]">
                          {pkg.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#E5DFD0] bg-[#FAF8F3] px-6 py-4 text-xs">
                      <span className="tabular-nums font-semibold text-[#111827]">
                        {pkg.startingPriceInr !== null
                          ? `From INR ${pkg.startingPriceInr.toLocaleString('en-IN')}`
                          : 'Enquiry Only'}
                      </span>
                      <Link
                        href={`/book?package=${encodeURIComponent(pkg.slug)}`}
                        className="font-semibold uppercase tracking-[0.14em] text-[#111827] underline decoration-[#C87A19]/70 underline-offset-4 hover:text-[var(--brand-accent-text)]"
                      >
                        Enquire
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </ScrollReveal>
          )}
        </section>

        {destinations.length > 0 && (
          <ScrollReveal staggerSelector="[data-dest-row]" stagger={0.06}>
            <section className="space-y-6 border-t border-[#E5DFD0] pt-12">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-accent-text)]">
                  Regional Corridors
                </p>
                <h2 className="font-display text-3xl text-[#111827]">Popular Destinations</h2>
              </div>

              <div className="divide-y divide-[#E5DFD0] border border-[#E5DFD0] bg-white">
                {destinations.map((dest, index) => (
                  <div
                    key={dest.id}
                    data-dest-row
                    className="grid gap-4 p-6 transition-colors hover:bg-[#FAF8F3]/60 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="flex min-w-0 items-baseline gap-4 sm:col-span-4">
                      <span className="tabular-nums font-display text-2xl text-[var(--brand-accent-text)]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-xl text-[#111827]">{dest.name}</h3>
                    </div>

                    <div className="min-w-0 sm:col-span-5">
                      {dest.description && (
                        <p className="text-sm leading-relaxed text-[#525866]">{dest.description}</p>
                      )}
                    </div>

                    <div className="sm:col-span-3 sm:text-right">
                      <Link
                        href={`/book?tripType=OUTSTATION&destAddress=${encodeURIComponent(dest.name)}`}
                        className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111827] underline decoration-[#C87A19]/70 underline-offset-4 hover:text-[var(--brand-accent-text)]"
                      >
                        Plan Outstation Trip
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
}
