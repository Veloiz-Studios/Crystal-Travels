import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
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
import { QuickTripLauncher } from '@/components/forms/QuickTripLauncher';
import { VehicleMedia } from '@/components/fleet/VehicleMedia';
import { PackageHeaderVisual } from '@/components/packages/PackageHeaderVisual';

function ServiceIcon({ name }: { name: string | null }) {
  switch (name) {
    case 'Plane':
      return <Plane className="h-4 w-4" aria-hidden="true" />;
    case 'Compass':
      return <Compass className="h-4 w-4" aria-hidden="true" />;
    case 'Repeat':
      return <Repeat className="h-4 w-4" aria-hidden="true" />;
    default:
      return <MapPin className="h-4 w-4" aria-hidden="true" />;
  }
}

const COMPLEMENTARY_CORRIDORS = [
  {
    name: 'Pune International Airport (PNQ)',
    distance: '~12 km',
    note: '24/7 Lohegaon terminal pickups & early-morning flight drops',
    dest: 'Pune International Airport, Lohegaon',
    tripType: 'AIRPORT',
  },
  {
    name: 'Mumbai & BOM Airport',
    distance: '~150 km',
    note: 'Expressway terminal drops & South Mumbai corporate runs',
    dest: 'Mumbai International Airport (BOM)',
    tripType: 'OUTSTATION',
  },
  {
    name: 'Nashik & Trimbakeshwar',
    distance: '~210 km',
    note: 'Vineyard & temple corridor · One-way or multi-day',
    dest: 'Nashik, Maharashtra',
    tripType: 'OUTSTATION',
  },
  {
    name: 'Goa Coastal Circuit',
    distance: '~450 km',
    note: 'Multi-day Konkan highway touring for families & groups',
    dest: 'Goa',
    tripType: 'OUTSTATION',
  },
  {
    name: 'Alibaug & Konkan Coast',
    distance: '~145 km',
    note: 'Weekend coastal drives for sedans & 7-seater SUVs',
    dest: 'Alibaug, Maharashtra',
    tripType: 'OUTSTATION',
  },
  {
    name: 'Lavasa & Mulshi Valley',
    distance: '~58 km',
    note: 'Same-day Sahyadri lake & valley round trips',
    dest: 'Lavasa & Mulshi, Pune',
    tripType: 'ROUND_TRIP',
  },
] as const;

export default async function HomePage() {
  const [settings, services, vehicles, packages, testimonials] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedServices(),
    getPublicVehicles(),
    getPublishedPackages(),
    getPublishedTestimonials(),
  ]);

  const { publicProfile, homepageHero, tripTypes } = settings;
  const telHref = `tel:${publicProfile.phone.replace(/[^\d+]/g, '')}`;
  const waHref = `https://wa.me/${publicProfile.whatsapp.replace(/\D/g, '')}`;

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

      {/* Editorial Split Hero + Quick Trip Launcher (fitted comfortably inside 1440x900 fold) */}
      <section className="border-b border-[#E5DFD0] bg-[#FAF8F3]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 md:py-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8">
          <div className="reveal-up space-y-5 lg:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2.5 border border-[#E5DFD0] bg-[#F2EDE2] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#111827]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--brand-accent)' }}
                aria-hidden="true"
              />
              <span>Bhawani Peth, Pune</span>
              <span className="text-[#525866]">·</span>
              <span className="text-[var(--brand-accent-text)]">Open 24 Hours</span>
            </div>

            <h1 className="font-display text-4xl leading-[1.08] tracking-tight text-[#111827] sm:text-5xl lg:text-[3.25rem]">
              {homepageHero.headline}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#525866]">
              {homepageHero.subheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-sm px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:opacity-92"
                style={{ backgroundColor: 'var(--brand-primary)' }}
              >
                <span>{homepageHero.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 text-[#F4B860]" aria-hidden="true" />
              </Link>
              <Link
                href="/fleet"
                className="inline-flex items-center gap-2 rounded-sm border border-[#E5DFD0] bg-white px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#111827] transition hover:border-[#C87A19]/60 hover:bg-[#F2EDE2]/50"
              >
                Explore Fleet Categories
              </Link>
            </div>

            {/* Direct Concierge Contact Ledger */}
            <div className="grid gap-3 border-t border-[#E5DFD0] pt-5 sm:grid-cols-2">
              <a
                href={telHref}
                className="group flex items-center justify-between border border-[#E5DFD0] bg-white px-4 py-3 transition hover:border-[#C87A19]/60"
              >
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#525866]">
                    24/7 Dispatch Line
                  </span>
                  <span className="tabular-nums mt-0.5 block text-sm font-bold text-[#111827]">
                    {publicProfile.phone}
                  </span>
                </div>
                <Phone
                  className="h-4 w-4 text-[var(--brand-accent-text)] transition group-hover:scale-110"
                  aria-hidden="true"
                />
              </a>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between border border-[#E5DFD0] bg-white px-4 py-3 transition hover:border-[#C87A19]/60"
              >
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#525866]">
                    WhatsApp Desk
                  </span>
                  <span className="tabular-nums mt-0.5 block text-sm font-bold text-[#111827]">
                    Message Dispatch
                  </span>
                </div>
                <MessageCircle
                  className="h-4 w-4 text-[var(--brand-accent-text)] transition group-hover:scale-110"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="reveal-up reveal-delay-1 space-y-3.5 lg:col-span-6">
            {/* Editorial Hero Photograph */}
            <div className="relative overflow-hidden border border-[#E5DFD0] bg-[#0B1F33]">
              <div className="h-[190px] w-full sm:h-[220px] lg:h-[210px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-deccan.png"
                  alt="Executive sedan travelling along the golden-hour Sahyadri expressway near Pune"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5DFD0]/20 bg-[#0B1F33]/95 px-4 py-2 text-[11px] text-[#FAF8F3]">
                <span className="font-medium tracking-wide">
                  Sahyadri &amp; Deccan Highway Touring
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#F4B860]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  PNQ · BOM · Outstation
                </span>
              </div>
            </div>

            {/* Interactive Quick Trip Launcher */}
            <QuickTripLauncher tripTypes={tripTypes} />
          </div>
        </div>

        {/* 3-Step Verification Ledger */}
        <div className="border-t border-[#E5DFD0] bg-[#F2EDE2]/70">
          <div className="mx-auto grid max-w-7xl divide-y divide-[#E5DFD0] px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
            {[
              {
                num: '01',
                title: 'Select Route & Schedule',
                copy: 'Choose local, airport, one-way, round trip, or corporate travel with optional map preview.',
              },
              {
                num: '02',
                title: 'Immediate Reference',
                copy: 'Receive a unique booking reference number instantly with zero online prepayment required.',
              },
              {
                num: '03',
                title: 'Direct INR Confirmation',
                copy: 'Our Bhawani Peth team calls or messages to verify availability and agree your INR fare.',
              },
            ].map((step) => (
              <div key={step.num} className="flex gap-4 py-5 md:px-6 md:first:pl-0 md:last:pr-0">
                <span className="tabular-nums font-display text-2xl text-[var(--brand-accent-text)]">
                  {step.num}
                </span>
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#111827]">
                    {step.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#525866]">{step.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Numbered Service Ledger (01 - 04) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-4">
            <SectionHeading
              eyebrow="Services"
              title="Travel Options Tailored to Your Schedule"
              description="Every service category is owner-confirmed and coordinated manually from our Bhawani Peth desk."
            />
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#111827] underline decoration-[#C87A19] decoration-2 underline-offset-4 transition hover:text-[var(--brand-accent-text)]"
            >
              <span>View All Services</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[#E5DFD0] border-y border-[#E5DFD0] lg:col-span-8">
            {services.slice(0, 4).map((service, index) => (
              <div
                key={service.id}
                className="group grid gap-4 py-6 sm:grid-cols-12 sm:items-center sm:gap-6"
              >
                <div className="flex items-center gap-4 sm:col-span-5">
                  <span className="tabular-nums font-display text-2xl text-[var(--brand-accent-text)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-white"
                    style={{ backgroundColor: 'var(--brand-primary)' }}
                  >
                    <ServiceIcon name={service.iconName} />
                  </span>
                  <h3 className="font-display text-xl text-[#111827]">{service.name}</h3>
                </div>

                <div className="sm:col-span-5">
                  {service.shortDescription && (
                    <p className="text-sm leading-relaxed text-[#525866]">
                      {service.shortDescription}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2 sm:text-right">
                  <Link
                    href={`/book?service=${encodeURIComponent(service.slug)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#111827] transition group-hover:text-[var(--brand-accent-text)]"
                  >
                    <span>Request</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Fleet Dossier */}
      <section className="border-y border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Fleet Categories"
              title="Vehicles for Solo, Family & Group Travel"
              description="Preview seating capacities and luggage specs. Specific vehicle and driver allocation is confirmed directly by our operations desk."
            />
            <Link
              href="/fleet"
              className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#111827] underline decoration-[#C87A19] decoration-2 underline-offset-4 transition hover:text-[var(--brand-accent-text)]"
            >
              <span>View Full Fleet</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {vehicles.slice(0, 4).map((vehicle) => (
              <article
                key={vehicle.id}
                className="group flex flex-col justify-between overflow-hidden border border-[#E5DFD0] bg-white transition-colors hover:border-[#C87A19]/60"
              >
                <VehicleMedia vehicle={vehicle} />

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl text-[#111827]">{vehicle.name}</h3>
                      <span className="tabular-nums inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                        <Users
                          className="h-3.5 w-3.5 text-[var(--brand-accent-text)]"
                          aria-hidden="true"
                        />
                        Up to {vehicle.seats} pax
                      </span>
                    </div>
                    {vehicle.description && (
                      <p className="text-sm leading-relaxed text-[#525866]">
                        {vehicle.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#E5DFD0] pt-4 text-xs">
                    <span className="text-[#525866]">
                      {vehicle.luggageCapacity
                        ? `Luggage: ${vehicle.luggageCapacity}`
                        : 'AC & luggage confirmed on call'}
                    </span>
                    <Link
                      href={`/book?vehicleCategory=${encodeURIComponent(vehicle.category)}`}
                      className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-[#111827] hover:text-[var(--brand-accent-text)]"
                    >
                      <span>Select Category</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us — Architectural Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="Our Approach"
          title={`Why Book With ${publicProfile.businessName}`}
          description="Built around personal accountability, clear INR communication, and dependable Pune & outstation coordination."
        />

        <div className="mt-10 grid divide-y divide-[#E5DFD0] border border-[#E5DFD0] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            {
              icon: PhoneCall,
              title: 'Direct Human Confirmation',
              body: 'Every request is verified personally by our Bhawani Peth desk before your ride is locked in.',
            },
            {
              icon: CalendarCheck,
              title: 'Upfront INR Fare Clarity',
              body: 'No confusing surge algorithms—fares, toll expectations, and route details are discussed clearly in INR.',
            },
            {
              icon: ShieldCheck,
              title: 'Conflict-Free Dispatch',
              body: 'Vehicle and chauffeur schedules are tracked in one operations ledger to prevent double-booking.',
            },
          ].map((item) => (
            <div key={item.title} className="space-y-3 p-7">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#E5DFD0] bg-[#FAF8F3] text-[var(--brand-accent-text)]">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl text-[#111827]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[#525866]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Outstation Corridors & Published Packages */}
      <section className="border-t border-[#E5DFD0] bg-[#FAF8F3]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Outstation Corridors"
              title="Pune to Sahyadri, Pilgrimage & Coastal Routes"
              description="Popular intercity packages and direct highway corridors. Unless a verified starting INR fare is listed, trips are quoted directly on enquiry."
            />
            <Link
              href="/packages"
              className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#111827] underline decoration-[#C87A19] decoration-2 underline-offset-4 transition hover:text-[var(--brand-accent-text)]"
            >
              <span>Explore Packages</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {packages.length > 0 && (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {packages.slice(0, 3).map((pkg, index) => (
                <article
                  key={pkg.id}
                  className="flex flex-col justify-between overflow-hidden border border-[#E5DFD0] bg-white"
                >
                  <PackageHeaderVisual pkg={pkg} index={index} />

                  <div className="flex-1 space-y-2.5 p-6">
                    <h3 className="font-display text-xl text-[#111827]">{pkg.name}</h3>
                    {pkg.durationLabel && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-accent-text)]">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {pkg.durationLabel}
                      </p>
                    )}
                    {pkg.description && (
                      <p className="text-sm leading-relaxed text-[#525866]">{pkg.description}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E5DFD0] bg-[#FAF8F3] px-6 py-4 text-xs">
                    <span className="tabular-nums font-semibold text-[#111827]">
                      {pkg.startingPriceInr !== null
                        ? `Starting INR ${pkg.startingPriceInr.toLocaleString('en-IN')}`
                        : 'Enquiry Only'}
                    </span>
                    <Link
                      href={`/book?package=${encodeURIComponent(pkg.slug)}`}
                      className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.12em] text-[#111827] hover:text-[var(--brand-accent-text)]"
                    >
                      <span>Request Quote</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Complementary Highway & Airport Corridor Index Ledger (non-overlapping with top packages) */}
          <div className="mt-12 border border-[#E5DFD0] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5DFD0] bg-[#F2EDE2]/75 px-5 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-accent-text)]">
                Direct Route Directory
              </p>
              <span className="text-xs text-[#525866]">
                Click any corridor to prefill your booking request
              </span>
            </div>
            <div className="grid divide-y divide-[#E5DFD0] md:grid-cols-2 md:divide-x">
              {COMPLEMENTARY_CORRIDORS.map((corridor) => (
                <Link
                  key={corridor.name}
                  href={`/book?tripType=${encodeURIComponent(corridor.tripType)}&destAddress=${encodeURIComponent(corridor.dest)}`}
                  className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#FAF8F3]"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-lg text-[#111827]">{corridor.name}</h3>
                      <span className="tabular-nums rounded-sm border border-[#E5DFD0] bg-[#FAF8F3] px-2 py-0.5 text-[10px] font-semibold text-[#525866]">
                        {corridor.distance}
                      </span>
                    </div>
                    <p className="text-xs text-[#525866]">{corridor.note}</p>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#525866] transition group-hover:text-[var(--brand-accent-text)]"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Genuine Owner-Approved Testimonials Only */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#E5DFD0] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Customer Feedback"
              title="Verified Customer Reviews"
              align="center"
            />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between border border-[#E5DFD0] bg-[#FAF8F3] p-6"
                >
                  <p className="text-sm leading-relaxed text-[#111827]">&ldquo;{t.body}&rdquo;</p>
                  <footer className="mt-4 flex items-center gap-2 border-t border-[#E5DFD0] pt-3 text-xs font-semibold text-[#111827]">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>{t.authorName}</span>
                    {t.source && <span className="text-[#525866]">· {t.source}</span>}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Concierge Closing Band */}
      <section
        className="border-t border-[#E5DFD0] text-white"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-xl space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
              24-Hour Dispatch Concierge
            </p>
            <h2 className="font-display text-3xl tracking-tight text-white sm:text-4xl">
              Ready to Plan Your Trip From Pune?
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Submit a booking request in minutes or speak directly with our Bhawani Peth desk on{' '}
              <a
                href={telHref}
                className="tabular-nums font-semibold text-white underline decoration-[#C87A19] underline-offset-4"
              >
                {publicProfile.phone}
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-sm px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B1F33] transition hover:opacity-95"
              style={{ backgroundColor: '#F4B860' }}
            >
              <span>Book a Ride</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="rounded-sm border border-white/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white/10"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
