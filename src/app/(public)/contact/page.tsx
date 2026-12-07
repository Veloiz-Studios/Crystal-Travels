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

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Contact & Location"
        title={`Get in Touch With ${publicProfile.businessName}`}
        description="Reach our operations desk directly by phone or WhatsApp, view our office location, or send an enquiry below."
      />

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Business Contact Details</h2>

            <div className="space-y-3 text-sm text-slate-600">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <span>{publicProfile.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <a
                  href={`tel:${publicProfile.phone.replace(/[^\d+]/g, '')}`}
                  className="font-medium text-slate-900 hover:underline"
                >
                  {publicProfile.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <a
                  href={`https://wa.me/${publicProfile.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-slate-900 hover:underline"
                >
                  WhatsApp: {publicProfile.whatsapp}
                </a>
              </p>
              {publicProfile.email && (
                <p className="flex items-center gap-3">
                  <Mail className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>{publicProfile.email}</span>
                </p>
              )}
              <p className="flex items-center gap-3">
                <Clock className="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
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
  );
}
