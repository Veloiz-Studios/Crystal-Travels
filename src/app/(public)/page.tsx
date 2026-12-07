import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  Compass,
  MapPin,
  PhoneCall,
  Plane,
  Repeat,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { getPublishedServices } from '@/modules/services/service';
import { getPublicVehicles } from '@/modules/vehicles/service';
import { getPublishedPackages } from '@/modules/packages/service';
import { getPublishedTestimonials } from '@/modules/testimonials/service';
import { SectionHeading } from '@/components/ui/SectionHeading';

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

export default async function HomePage() {
  const [settings, services, vehicles, packages, testimonials] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedServices(),
    getPublicVehicles(),
    getPublishedPackages(),
    getPublishedTestimonials(),
  ]);

  const { publicProfile, homepageHero, tripTypes } = settings;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: publicProfile.businessName,
    address: {
      '@type': 'PostalAddress',
      streetAddress: publicProfile.address,
      addressLocality: 'Pune',
      addressRegion: 'Maharashtra',
      addressCountry: 'IN',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section
        className="relative overflow-hidden text-white"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Pune &amp; Outstation Cab Requests
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {homepageHero.headline}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {homepageHero.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:opacity-95"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                {homepageHero.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/fleet"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore Fleet Categories
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur lg:col-span-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-300">
              How Booking Works
            </h2>
            <ol className="mt-4 space-y-4 text-sm text-slate-100">
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-slate-950">
                  1
                </span>
                <span>Choose your trip type, pickup, destination, and travel schedule.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-slate-950">
                  2
                </span>
                <span>Receive your unique booking reference immediately.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-slate-950">
                  3
                </span>
                <span>
                  Our team contacts you directly to verify availability, agree the INR fare, and
                  confirm your trip.
                </span>
              </li>
            </ol>

            <div className="mt-6 border-t border-white/15 pt-4">
              <p className="mb-2.5 text-xs font-medium text-slate-300">Quick Trip Requests:</p>
              <div className="flex flex-wrap gap-2">
                {tripTypes.map((trip) => (
                  <Link
                    key={trip.code}
                    href={`/book?tripType=${encodeURIComponent(trip.code)}`}
                    className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                  >
                    {trip.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Services"
            title="Travel Options Tailored to Your Schedule"
            description="Only owner-confirmed service categories are published here. Select a trip type to start your request."
          />
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline"
          >
            All Services <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.slice(0, 4).map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="space-y-3">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  <ServiceIcon name={service.iconName} />
                </span>
                <h3 className="text-lg font-bold text-slate-900">{service.name}</h3>
                {service.shortDescription && (
                  <p className="text-sm leading-relaxed text-slate-600">
                    {service.shortDescription}
                  </p>
                )}
              </div>
              <Link
                href={`/book?service=${encodeURIComponent(service.slug)}`}
                className="mt-5 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-900 hover:underline"
              >
                Request Trip <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Fleet Section */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Fleet Categories"
              title="Vehicles for Solo, Family & Group Travel"
              description="Preview vehicle categories and seating options. Actual vehicle allocation is confirmed directly by our operations desk."
            />
            <Link
              href="/fleet"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline"
            >
              View Full Fleet <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {vehicles.slice(0, 3).map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-700 shadow-sm">
                      {vehicle.category.replace(/_/g, ' ')}
                    </span>
                    <Car className="h-5 w-5 text-slate-400" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{vehicle.name}</h3>
                  {vehicle.description && (
                    <p className="text-sm text-slate-600">{vehicle.description}</p>
                  )}
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Up to {vehicle.seats} passengers
                  </p>
                </div>

                <Link
                  href={`/book?vehicleCategory=${encodeURIComponent(vehicle.category)}`}
                  className="mt-5 inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Select Category
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Approach"
          title={`Why Book With ${publicProfile.businessName}`}
          description="Built around personal accountability, clear communication, and reliable local coordination."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: PhoneCall,
              title: 'Direct Human Confirmation',
              body: 'Every request is verified personally by our operations desk before your ride is locked in.',
            },
            {
              icon: CalendarCheck,
              title: 'Upfront INR Fare Clarity',
              body: 'No confusing automated algorithms—fares and trip details are discussed clearly before dispatch.',
            },
            {
              icon: ShieldCheck,
              title: 'Conflict-Free Dispatch',
              body: 'Vehicle and driver schedules are managed in one system to prevent double-booking.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <item.icon
                className="h-6 w-6"
                style={{ color: 'var(--brand-accent)' }}
                aria-hidden="true"
              />
              <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Packages Preview (when published) */}
      {packages.length > 0 && (
        <section className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <SectionHeading
                eyebrow="Popular Routes & Packages"
                title="Tour Packages & Outstation Getaways"
                description="Enquire or request a custom itinerary based on your group size and travel dates."
              />
              <Link
                href="/packages"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:underline"
              >
                Explore Packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {packages.slice(0, 2).map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6"
                >
                  <div className="space-y-2">
                    {pkg.destinationName && (
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                        {pkg.destinationName}
                      </span>
                    )}
                    <h3 className="text-xl font-bold text-slate-900">{pkg.name}</h3>
                    {pkg.description && (
                      <p className="text-sm leading-relaxed text-slate-600">{pkg.description}</p>
                    )}
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm">
                    <span className="font-semibold text-slate-800">
                      {pkg.startingPriceInr !== null
                        ? `Starting INR ${pkg.startingPriceInr.toLocaleString('en-IN')}`
                        : 'Enquiry Only'}
                    </span>
                    <Link
                      href="/book"
                      className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline"
                    >
                      Request Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Genuine Owner-Approved Testimonials Only */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Customer Feedback"
            title="Verified Customer Reviews"
            align="center"
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm leading-relaxed text-slate-700">&ldquo;{t.body}&rdquo;</p>
                <footer className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{t.authorName}</span>
                  {t.source && <span className="text-slate-400">· {t.source}</span>}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA Band */}
      <section className="border-t border-slate-200 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold sm:text-3xl">Ready to Plan Your Trip?</h2>
            <p className="text-sm text-slate-300 sm:text-base">
              Submit a booking request in minutes or contact our Pune desk directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/book"
              className="rounded-xl px-6 py-3 text-sm font-bold text-slate-950 transition hover:opacity-95"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              Book a Ride
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
