import Link from 'next/link';
import { Clock, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import type { PublicProfile } from '@/modules/settings/types';

interface PublicFooterProps {
  profile: PublicProfile;
}

export function PublicFooter({ profile }: PublicFooterProps) {
  const telHref = `tel:${profile.phone.replace(/[^\d+]/g, '')}`;
  const waHref = `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`;

  return (
    <footer
      className="border-t border-[#E5DFD0] text-[#E8E2D5]"
      style={{ backgroundColor: 'var(--brand-primary)' }}
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="space-y-4 md:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
            Bhawani Peth · Pune 411042
          </p>
          <h2 className="font-display text-2xl tracking-tight text-white sm:text-3xl">
            {profile.businessName}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">{profile.tagline}</p>
          <div className="inline-flex items-start gap-2.5 border-l-2 border-[#C87A19] pl-3.5 text-xs leading-relaxed text-slate-200">
            <span>
              All booking requests receive an immediate reference number and are personally verified
              in INR by our Pune dispatch desk prior to trip confirmation.
            </span>
          </div>
        </div>

        <div className="space-y-3 md:col-span-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
            Explore
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li>
              <Link href="/services" className="transition hover:text-white">
                Services
              </Link>
            </li>
            <li>
              <Link href="/fleet" className="transition hover:text-white">
                Fleet Categories
              </Link>
            </li>
            <li>
              <Link href="/packages" className="transition hover:text-white">
                Tour Packages
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="transition hover:text-white">
                Photo Gallery
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 md:col-span-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
            Concierge
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li>
              <Link href="/about" className="transition hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/book" className="transition hover:text-white">
                Book a Ride
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition hover:text-white">
                Contact &amp; Map
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#F4B860]" aria-hidden="true" />
                Staff Portal
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3.5 text-sm md:col-span-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
            24-Hour Desk
          </h3>
          <p className="flex items-start gap-2.5 text-slate-300">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F4B860]" aria-hidden="true" />
            <span className="text-xs leading-relaxed">{profile.address}</span>
          </p>
          <p className="flex items-center gap-2.5 text-white">
            <Phone className="h-4 w-4 shrink-0 text-[#F4B860]" aria-hidden="true" />
            <a href={telHref} className="tabular-nums font-medium transition hover:text-[#F4B860]">
              {profile.phone}
            </a>
          </p>
          <p className="flex items-center gap-2.5 text-slate-200">
            <MessageCircle className="h-4 w-4 shrink-0 text-[#F4B860]" aria-hidden="true" />
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="tabular-nums transition hover:text-white"
            >
              WhatsApp: {profile.whatsapp}
            </a>
          </p>
          <p className="flex items-center gap-2.5 text-xs text-slate-300">
            <Clock className="h-4 w-4 shrink-0 text-[#F4B860]" aria-hidden="true" />
            <span>{profile.hours}</span>
          </p>
          {profile.email && (
            <p className="flex items-center gap-2.5 text-slate-300">
              <Mail className="h-4 w-4 shrink-0 text-[#F4B860]" aria-hidden="true" />
              <span>{profile.email}</span>
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-5 text-xs text-slate-400 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
          <span>
            &copy; {new Date().getFullYear()} {profile.businessName}. All rights reserved.
          </span>
          <span>Engineered by Veloiz Studios</span>
        </div>
      </div>
    </footer>
  );
}
