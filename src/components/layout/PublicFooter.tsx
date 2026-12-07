import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import type { PublicProfile } from '@/modules/settings/types';

interface PublicFooterProps {
  profile: PublicProfile;
}

export function PublicFooter({ profile }: PublicFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-white">{profile.businessName}</h2>
          <p className="text-sm leading-relaxed text-slate-400">{profile.tagline}</p>
          <p className="text-xs text-amber-300/90">
            All booking requests are manually verified and confirmed by our operations desk.
          </p>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Explore</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/services" className="hover:text-white">
                Services
              </Link>
            </li>
            <li>
              <Link href="/fleet" className="hover:text-white">
                Fleet Categories
              </Link>
            </li>
            <li>
              <Link href="/packages" className="hover:text-white">
                Tour Packages
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-white">
                Photo Gallery
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Company</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/book" className="hover:text-white">
                Book a Ride
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact &amp; Directions
              </Link>
            </li>
            <li>
              <Link href="/admin" className="inline-flex items-center gap-1.5 hover:text-white">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Staff / Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h3>
          <p className="flex items-start gap-2 text-slate-400">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>{profile.address}</span>
          </p>
          <p className="flex items-center gap-2 text-slate-300">
            <Phone className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`} className="hover:text-white">
              {profile.phone}
            </a>
          </p>
          <p className="flex items-center gap-2 text-slate-300">
            <MessageCircle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <a
              href={`https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              WhatsApp: {profile.whatsapp}
            </a>
          </p>
          {profile.email && (
            <p className="flex items-center gap-2 text-slate-300">
              <Mail className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{profile.email}</span>
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-slate-800/80 px-4 py-5 text-center text-xs text-slate-500">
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
