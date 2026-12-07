import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, Info } from 'lucide-react';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata: Metadata = {
  title: 'About Us | Crystal Tours & Travels',
  description: 'Learn about Crystal Tours & Travels, our mission, values, and booking process.',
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
          <div className="flex items-start gap-3 border border-[#C87A19]/40 bg-[#F2EDE2] p-5 text-sm text-[#111827]">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-accent)]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold">Business Profile Verification Pending</p>
              <p className="text-[#525866]">{aboutContent.experienceNote}</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div className="border border-[#E5DFD0] bg-white p-7">
            <div className="flex items-center gap-2.5 text-[#111827]">
              <Building2 className="h-5 w-5 text-[var(--brand-accent)]" aria-hidden="true" />
              <h2 className="font-display text-2xl">Our Mission</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#525866]">{aboutContent.mission}</p>
          </div>

          <div className="border border-[#E5DFD0] bg-white p-7">
            <h2 className="font-display text-2xl text-[#111827]">
              Office &amp; Contact Information
            </h2>
            <dl className="mt-4 divide-y divide-[#E5DFD0]/70 text-sm text-[#525866]">
              <div className="py-2.5 first:pt-0">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827]">
                  Address
                </dt>
                <dd className="mt-1">{publicProfile.address}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827]">
                  Phone / WhatsApp
                </dt>
                <dd className="tabular-nums mt-1">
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

        <section className="space-y-6">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-accent-text)]">
              Standards
            </p>
            <h2 className="font-display text-3xl text-[#111827]">Core Service Values</h2>
          </div>

          <div className="grid divide-y divide-[#E5DFD0] border border-[#E5DFD0] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
            {aboutContent.values.map((val) => (
              <div key={val.title} className="p-6">
                <CheckCircle2
                  className="h-5 w-5 text-[var(--brand-accent)]"
                  aria-hidden="true"
                />
                <h3 className="font-display mt-3 text-xl text-[#111827]">{val.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#525866]">{val.description}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-sm px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:opacity-92"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <span>Submit a Booking Request</span>
            <ArrowRight className="h-4 w-4 text-[#F4B860]" aria-hidden="true" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-sm border border-[#E5DFD0] bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#111827] transition hover:bg-[#F2EDE2]/60"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
