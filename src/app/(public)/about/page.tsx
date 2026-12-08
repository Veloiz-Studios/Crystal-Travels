import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScrollReveal } from '@/components/motion/ScrollPrimitives';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Crystal Tours & Travels in Bhawani Peth, Pune — established 2012.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const { publicProfile, aboutContent } = await getPublicSiteSettings();

  return (
    <div>
      <section className="border-b border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            eyebrow="About Us"
            title={publicProfile.businessName}
            description={aboutContent.summary}
          />
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {publicProfile.isPlaceholder && (
          <div className="border-l-2 border-[#C87A19] bg-[#F2EDE2] p-5 text-sm text-[#111827]">
            <p className="font-semibold">Business Profile Verification Pending</p>
            <p className="mt-1 text-[#525866]">{aboutContent.experienceNote}</p>
          </div>
        )}

        <ScrollReveal staggerSelector="[data-about-card]" stagger={0.09}>
          <div className="grid gap-6 md:grid-cols-2">
            <div data-about-card className="min-w-0 border border-[#E5DFD0] bg-white p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-accent-text)]">
                Commitment
              </p>
              <h2 className="font-display mt-1 text-2xl text-[#111827]">Our Mission</h2>
              <p className="mt-4 text-sm leading-relaxed text-[#525866]">{aboutContent.mission}</p>
            </div>

            <div data-about-card className="min-w-0 border border-[#E5DFD0] bg-white p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-accent-text)]">
                Pune Dispatch Desk
              </p>
              <h2 className="font-display mt-1 text-2xl text-[#111827]">
                Office &amp; Contact Information
              </h2>
              <dl className="mt-4 divide-y divide-[#E5DFD0]/70 text-sm text-[#525866]">
                <div className="py-2.5 first:pt-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827]">
                    Address
                  </dt>
                  <dd className="mt-1 break-words">{publicProfile.address}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827]">
                    Phone / WhatsApp
                  </dt>
                  <dd className="tabular-nums mt-1 break-words">
                    {publicProfile.phone} · WhatsApp: {publicProfile.whatsapp}
                  </dd>
                </div>
                <div className="py-2.5 last:pb-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827]">
                    Operating Hours
                  </dt>
                  <dd className="mt-1">{publicProfile.hours}</dd>
                </div>
              </dl>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal staggerSelector="[data-value-item]" stagger={0.08}>
          <section className="space-y-6">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-accent-text)]">
                Standards
              </p>
              <h2 className="font-display text-3xl text-[#111827]">Core Service Values</h2>
            </div>

            <div className="grid divide-y divide-[#E5DFD0] border border-[#E5DFD0] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
              {aboutContent.values.map((val, idx) => (
                <div key={val.title} data-value-item className="min-w-0 p-6">
                  <span className="tabular-nums font-display text-2xl text-[var(--brand-accent-text)]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display mt-3 text-xl text-[#111827]">{val.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525866]">{val.description}</p>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>

        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/book"
            className="inline-flex items-center justify-center rounded-sm px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:opacity-92"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Submit a Booking Request
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-sm border border-[#E5DFD0] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#111827] transition hover:bg-[#F2EDE2]/60"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
