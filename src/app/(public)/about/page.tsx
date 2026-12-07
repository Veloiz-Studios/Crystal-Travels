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
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="About Us"
        title={publicProfile.businessName}
        description={aboutContent.summary}
      />

      {publicProfile.isPlaceholder && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">Business Profile Verification Pending</p>
            <p className="text-amber-900">{aboutContent.experienceNote}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Building2 className="h-5 w-5" style={{ color: 'var(--brand-primary)' }} />
            <h2 className="text-lg font-bold">Our Mission</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{aboutContent.mission}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Office &amp; Contact Information</h2>
          <dl className="mt-3 space-y-2 text-sm text-slate-600">
            <div>
              <dt className="font-semibold text-slate-800">Address</dt>
              <dd>{publicProfile.address}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-800">Phone / WhatsApp</dt>
              <dd>
                {publicProfile.phone} · WhatsApp: {publicProfile.whatsapp}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-800">Operating Hours</dt>
              <dd>{publicProfile.hours}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Core Service Values</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {aboutContent.values.map((val) => (
            <div
              key={val.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <CheckCircle2
                className="h-5 w-5"
                style={{ color: 'var(--brand-accent)' }}
                aria-hidden="true"
              />
              <h3 className="mt-3 text-base font-bold text-slate-900">{val.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{val.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-4 pt-2">
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          Submit a Booking Request <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
