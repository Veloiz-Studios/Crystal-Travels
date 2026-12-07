import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { OfficeLocationMap } from '@/components/maps/OfficeLocationMap';
import { ContactEnquiryForm } from '@/components/forms/ContactEnquiryForm';

export const metadata: Metadata = {
  title: 'Contact Us | Crystal Tours & Travels',
  description: 'Office address, map location, directions, phone, WhatsApp, and enquiry form.',
};

export default async function ContactPage() {
  const { publicProfile } = await getPublicSiteSettings();
  const telHref = `tel:${publicProfile.phone.replace(/[^\d+]/g, '')}`;
  const waHref = `https://wa.me/${publicProfile.whatsapp.replace(/\D/g, '')}`;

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
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 border border-[#E5DFD0] bg-white p-6">
              <div className="border-b border-[#E5DFD0] pb-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-accent-text)]">
                  Pune Operations Desk
                </p>
                <h2 className="font-display mt-1 text-2xl text-[#111827]">
                  Business Contact Details
                </h2>
              </div>

              <div className="divide-y divide-[#E5DFD0]/70 text-sm text-[#525866]">
                <p className="flex items-start gap-3 py-3 first:pt-0">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                  <span>{publicProfile.address}</span>
                </p>
                <p className="flex items-center gap-3 py-3">
                  <Phone
                    className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                  <a
                    href={telHref}
                    className="tabular-nums font-semibold text-[#111827] hover:underline"
                  >
                    {publicProfile.phone}
                  </a>
                </p>
                <p className="flex items-center gap-3 py-3">
                  <MessageCircle
                    className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tabular-nums font-semibold text-[#111827] hover:underline"
                  >
                    WhatsApp: {publicProfile.whatsapp}
                  </a>
                </p>
                {publicProfile.email && (
                  <p className="flex items-center gap-3 py-3">
                    <Mail
                      className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                      aria-hidden="true"
                    />
                    <span>{publicProfile.email}</span>
                  </p>
                )}
                <p className="flex items-center gap-3 py-3 last:pb-0">
                  <Clock
                    className="h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                    aria-hidden="true"
                  />
                  <span>{publicProfile.hours}</span>
                </p>
              </div>
            </div>

            <OfficeLocationMap
              businessName={publicProfile.businessName}
              address={publicProfile.address}
              lat={publicProfile.officeLat}
              lng={publicProfile.officeLng}
              isPlaceholder={publicProfile.isPlaceholder}
            />
          </div>

          <div className="lg:col-span-7">
            <ContactEnquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
}
