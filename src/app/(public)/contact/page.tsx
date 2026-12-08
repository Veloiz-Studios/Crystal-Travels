import type { Metadata } from 'next';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { OfficeLocationMap } from '@/components/maps/OfficeLocationMap';
import { ContactEnquiryForm } from '@/components/forms/ContactEnquiryForm';
import { ScrollReveal } from '@/components/motion/ScrollPrimitives';
import { buildWhatsAppUrl } from '@/lib/utils/whatsapp';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Reach Crystal Tours & Travels at Bhawani Peth, Pune by phone, WhatsApp, map, or enquiry form.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const { publicProfile } = await getPublicSiteSettings();
  const telHref = `tel:${publicProfile.phone.replace(/[^\d+]/g, '')}`;
  const waHref = buildWhatsAppUrl(publicProfile.whatsapp);

  return (
    <div>
      <section className="border-b border-[#E5DFD0] bg-[#F2EDE2]/65">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHeading
            as="h1"
            eyebrow="Contact & Location"
            title={`Get in Touch With ${publicProfile.businessName}`}
            description="Reach our operations desk directly by phone or WhatsApp, view our Bhawani Peth office location, or send an enquiry below."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ScrollReveal staggerSelector="[data-contact-col]" stagger={0.1}>
          <div className="grid gap-8 lg:grid-cols-12">
            <div data-contact-col className="min-w-0 space-y-6 lg:col-span-5">
              <div className="space-y-4 border border-[#E5DFD0] bg-white p-6">
                <div className="border-b border-[#E5DFD0] pb-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-accent-text)]">
                    Pune Operations Desk
                  </p>
                  <h2 className="font-display mt-1 text-2xl text-[#111827]">
                    Business Contact Details
                  </h2>
                </div>

                <dl className="divide-y divide-[#E5DFD0]/70 text-sm text-[#525866]">
                  <div className="py-3 first:pt-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525866]">
                      Office Address
                    </dt>
                    <dd className="mt-1 break-words text-[#111827]">{publicProfile.address}</dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525866]">
                      24/7 Dispatch Line
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={telHref}
                        className="tabular-nums font-semibold text-[#111827] hover:underline"
                      >
                        {publicProfile.phone}
                      </a>
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525866]">
                      WhatsApp Desk
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tabular-nums font-semibold text-[#111827] hover:underline"
                      >
                        {publicProfile.whatsapp}
                      </a>
                    </dd>
                  </div>
                  {publicProfile.email && (
                    <div className="py-3">
                      <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525866]">
                        Email
                      </dt>
                      <dd className="mt-1 break-all text-[#111827]">{publicProfile.email}</dd>
                    </div>
                  )}
                  <div className="py-3 last:pb-0">
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525866]">
                      Operating Hours
                    </dt>
                    <dd className="mt-1 text-[#111827]">{publicProfile.hours}</dd>
                  </div>
                </dl>
              </div>

              <OfficeLocationMap
                businessName={publicProfile.businessName}
                address={publicProfile.address}
                lat={publicProfile.officeLat}
                lng={publicProfile.officeLng}
                isPlaceholder={publicProfile.isPlaceholder}
              />
            </div>

            <div data-contact-col className="min-w-0 lg:col-span-7">
              <ContactEnquiryForm />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
