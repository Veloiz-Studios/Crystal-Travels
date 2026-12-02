import Link from 'next/link';
import { CalendarClock, MapPin } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';

export default function BookPageStub() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <SectionHeading
          eyebrow="Phase 4 Next"
          title="Interactive Booking & Mapbox Route Preview"
          description="The full cab booking request form—with Mapbox pickup/destination search, route preview, estimated distance/duration, Zod validation, and idempotent booking reference generation—is scheduled for Phase 4 right after Supabase & Mapbox environment credentials are configured."
        />

        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <CalendarClock className="h-5 w-5 text-amber-600" aria-hidden="true" />
          <span>
            Remember: All requests are submitted as <strong>PENDING</strong> and manually verified
            by Crystal Tours &amp; Travels.
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Send a Contact Enquiry
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
