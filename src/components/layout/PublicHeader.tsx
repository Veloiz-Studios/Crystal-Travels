'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Clock, MapPin, Menu, Phone, X } from 'lucide-react';

interface PublicHeaderProps {
  businessName: string;
  phone: string;
}

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/fleet', label: 'Fleet' },
  { href: '/packages', label: 'Packages' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

export function PublicHeader({ businessName, phone }: PublicHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const telHref = `tel:${phone.replace(/[^\d+]/g, '')}`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD0] bg-[#FAF8F3]/95 backdrop-blur-sm">
      {/* Subtle Dispatch Strip */}
      <div className="hidden border-b border-[#E5DFD0]/80 bg-[#F2EDE2]/70 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-[11px] font-medium tracking-wide text-[#525866] lg:px-8">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-[var(--brand-accent)]" aria-hidden="true" />
              Bhawani Peth, Pune 411042
            </span>
            <span className="h-3 w-px bg-[#D7CFC0]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-[var(--brand-accent)]" aria-hidden="true" />
              Open 24 Hours · Pune &amp; Outstation Dispatch
            </span>
          </div>
          <span className="text-[#111827]/80">
            Direct INR Fare Confirmation · No Automated Surge
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 text-[#111827] transition hover:opacity-90 sm:gap-3"
        >
          <span
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#C87A19]/40 text-white sm:h-10 sm:w-10"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <span className="font-display text-base tracking-tight text-[#FAF8F3] sm:text-lg">
              C
            </span>
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--brand-accent)' }}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0 leading-tight">
            <span className="font-display block truncate text-[15px] tracking-tight text-[#111827] sm:text-xl">
              {businessName}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[#525866] sm:block">
              Pune Cab &amp; Travel Concierge
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 text-[13px] font-medium tracking-wide transition-colors ${
                  active
                    ? 'font-semibold text-[#111827]'
                    : 'text-[#525866] hover:text-[#111827]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-px h-[2px]"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a
            href={telHref}
            className="tabular-nums inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#111827] transition hover:text-[var(--brand-accent-text)]"
          >
            <Phone className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
            <span>{phone}</span>
          </a>
          <Link
            href="/book"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:opacity-92"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <span>Book a Ride</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#F4B860]" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          <a
            href={telHref}
            aria-label={`Call ${phone}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#E5DFD0] bg-white text-[#111827] hover:bg-[#F2EDE2]"
          >
            <Phone className="h-4 w-4 text-[var(--brand-accent-text)]" aria-hidden="true" />
          </a>
          <Link
            href="/book"
            className="rounded-sm px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-white"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Book
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#E5DFD0] bg-white text-[#111827] hover:bg-[#F2EDE2]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[#E5DFD0] bg-[#FAF8F3] px-4 py-5 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E5DFD0]/70">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between py-3 text-sm font-medium ${
                    active ? 'font-semibold text-[#111827]' : 'text-[#525866]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 space-y-3 border-t border-[#E5DFD0] pt-4">
            <div className="flex items-center justify-between text-xs text-[#525866]">
              <span>24/7 Dispatch Desk</span>
              <a href={telHref} className="tabular-nums font-semibold text-[#111827]">
                {phone}
              </a>
            </div>
            <Link
              href="/book"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-sm px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Book a Ride
              <ArrowUpRight className="h-4 w-4 text-[#F4B860]" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
