import Link from 'next/link';
import type { PublicProfile } from '@/modules/settings/types';
import { buildWhatsAppUrl } from '@/lib/utils/whatsapp';

interface PublicFooterProps {
  profile: PublicProfile;
}

export function PublicFooter({ profile }: PublicFooterProps) {
  const telHref = `tel:${profile.phone.replace(/[^\d+]/g, '')}`;
  const waHref = buildWhatsAppUrl(profile.whatsapp);

  return (
    <footer
      className="overflow-x-clip border-t border-[#E5DFD0] text-[#E8E2D5]"
      style={{ backgroundColor: 'var(--brand-primary)' }}
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="min-w-0 space-y-4 md:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
            Bhawani Peth · Pune 411042
          </p>
          <h2 className="font-display text-2xl tracking-tight text-white sm:text-3xl">
            {profile.businessName}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">{profile.tagline}</p>
          <div className="inline-flex items-start border-l-2 border-[#C87A19] pl-3.5 text-xs leading-relaxed text-slate-200">
            <span>
              All booking requests receive an immediate reference number and are personally verified
              in INR by our Pune dispatch desk prior to trip confirmation.
            </span>
          </div>
        </div>

        <div className="min-w-0 space-y-3 md:col-span-2">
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

        <div className="min-w-0 space-y-3 md:col-span-2">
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
              <Link href="/admin" className="text-slate-300 transition hover:text-white">
                Staff Portal
              </Link>
            </li>
          </ul>
        </div>

        <div className="min-w-0 space-y-3.5 text-sm md:col-span-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
            24-Hour Desk
          </h3>
          <dl className="space-y-3">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Office
              </dt>
              <dd className="mt-0.5 break-words text-xs leading-relaxed text-slate-300">
                {profile.address}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Dispatch Line
              </dt>
              <dd className="mt-0.5">
                <a
                  href={telHref}
                  className="tabular-nums font-medium text-white transition hover:text-[#F4B860]"
                >
                  {profile.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                WhatsApp Desk
              </dt>
              <dd className="mt-0.5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tabular-nums text-slate-200 transition hover:text-white"
                >
                  {profile.whatsapp}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Hours
              </dt>
              <dd className="mt-0.5 text-xs text-slate-300">{profile.hours}</dd>
            </div>
            {profile.email && (
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Email
                </dt>
                <dd className="mt-0.5 break-all text-xs text-slate-300">{profile.email}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 pb-28 pt-5 text-xs text-slate-400 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <span>
            &copy; {new Date().getFullYear()} {profile.businessName}. All rights reserved.
          </span>
          <span>
            Engineered by{' '}
            <a
              href="https://veloizstudios.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-200 underline decoration-[#C87A19]/75 underline-offset-4 transition hover:text-[#F4B860]"
            >
              Veloiz Studios
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
