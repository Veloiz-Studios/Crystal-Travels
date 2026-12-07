import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { getPublishedDestinations, getPublishedPackages } from '@/modules/packages/service';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata: Metadata = {
  title: 'Tour Packages & Destinations | Crystal Tours & Travels',
  description: 'Explore regional destinations and configurable tour package enquiries.',
};

export default async function PackagesPage() {
  const [destinations, packages] = await Promise.all([
    getPublishedDestinations(),
    getPublishedPackages(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
      <section className="space-y-8">
        <SectionHeading
          eyebrow="Tour Packages"
          title="Destinations & Package Enquiries"
          description="Sample and owner-published tour itineraries. Unless a verified starting price is listed, packages are enquiry-only and quoted directly in INR."
        />

        {packages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            No tour packages are currently published. You can still submit a custom outstation or
            round-trip booking request anytime.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <article
                key={pkg.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="p-6">
                  {pkg.destinationName && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-700">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {pkg.destinationName}
                    </span>
                  )}
                  <h2 className="mt-2 text-lg font-bold text-slate-900">{pkg.name}</h2>
                  {pkg.durationLabel && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {pkg.durationLabel}
                    </p>
                  )}
                  {pkg.description && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {pkg.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4 text-sm">
                  <span className="font-semibold text-slate-900">
                    {pkg.startingPriceInr !== null
                      ? `From INR ${pkg.startingPriceInr.toLocaleString('en-IN')}`
                      : 'Enquiry Only'}
                  </span>
                  <Link
                    href={`/book?package=${encodeURIComponent(pkg.slug)}`}
                    className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline"
                  >
                    Enquire <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {destinations.length > 0 && (
        <section className="space-y-6 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold text-slate-900">Popular Destinations</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <div
                key={dest.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-bold text-slate-900">{dest.name}</h3>
                {dest.description && (
                  <p className="mt-2 text-sm text-slate-600">{dest.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
