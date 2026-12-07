'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Phone } from 'lucide-react';
import { ScrollProgressRule } from '@/components/motion/ScrollPrimitives';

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
  const [drawerPathname, setDrawerPathname] = useState<string | null>(null);
  const mobileOpen = drawerPathname === pathname;
  const telHref = `tel:${phone.replace(/[^\d+]/g, '')}`;

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDrawerPathname(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DFD0] bg-[#FAF8F3]/95 backdrop-blur-sm">
      {/* Subtle Dispatch Strip */}
      <div className="hidden border-b border-[#E5DFD0]/80 bg-[#F2EDE2]/70 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-[11px] font-medium tracking-wide text-[#525866] lg:px-8">
          <div className="flex items-center gap-4">
            <span>Bhawani Peth, Pune 411042</span>
            <span className="h-3 w-px bg-[#D7CFC0]" aria-hidden="true" />
            <span>Open 24 Hours · Pune &amp; Outstation Dispatch</span>
          </div>
          <span className="text-[#111827]/80">
            Direct INR Fare Confirmation · No Automated Surge
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 flex-1 items-center gap-2 text-[#111827] transition hover:opacity-90 sm:flex-initial sm:gap-3"
        >
          <span
            className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#C87A19]/40 text-white sm:h-10 sm:w-10"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <span className="font-display text-sm tracking-tight text-[#FAF8F3] sm:text-lg">
              C
            </span>
            <span
              className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--brand-accent)' }}
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0 leading-tight">
            <span className="font-display block truncate text-[14px] tracking-tight text-[#111827] sm:text-xl">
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
                  <motion.span
                    layoutId="public-nav-active-bar"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-x-0 -bottom-px h-[2px]"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-5 lg:flex">
          <a
            href={telHref}
            className="tabular-nums text-xs font-semibold tracking-wide text-[#111827] transition hover:text-[var(--brand-accent-text)]"
          >
            {phone}
          </a>
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/book"
              className="inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-92"
              style={{ backgroundColor: 'var(--brand-primary)' }}
            >
              Book a Ride
            </Link>
          </motion.div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          <a
            href={telHref}
            aria-label={`Call ${phone}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#E5DFD0] bg-white text-[#111827] transition hover:bg-[#F2EDE2]"
          >
            <Phone className="h-4 w-4 text-[var(--brand-accent-text)]" aria-hidden="true" />
          </a>
          <Link
            href="/book"
            className="rounded-sm px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-white sm:px-3"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            Book
          </Link>
          <button
            type="button"
            onClick={() => setDrawerPathname((prev) => (prev === pathname ? null : pathname))}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="relative inline-flex h-9 w-9 flex-col items-center justify-center gap-[4.5px] rounded-sm border border-[#E5DFD0] bg-white text-[#111827] transition-colors hover:bg-[#F2EDE2]"
          >
            <motion.span
              animate={mobileOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="block h-[1.5px] w-4 origin-center bg-[#111827]"
              aria-hidden="true"
            />
            <motion.span
              animate={mobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="block h-[1.5px] w-4 bg-[#111827]"
              aria-hidden="true"
            />
            <motion.span
              animate={mobileOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="block h-[1.5px] w-4 origin-center bg-[#111827]"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Scroll progress indicator tracking page depth */}
      <ScrollProgressRule />

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile Navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#E5DFD0] bg-[#FAF8F3] lg:hidden"
          >
            <div className="px-4 py-5">
              <div className="flex flex-col divide-y divide-[#E5DFD0]/70">
                {NAV_LINKS.map((item, idx) => {
                  const active =
                    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{
                        duration: 0.24,
                        delay: idx * 0.03,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setDrawerPathname(null)}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center justify-between py-3 text-sm font-medium transition-colors ${
                          active ? 'font-semibold text-[#111827]' : 'text-[#525866]'
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && (
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: 'var(--brand-accent)' }}
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, delay: 0.14 }}
                className="mt-4 space-y-3 border-t border-[#E5DFD0] pt-4"
              >
                <div className="flex items-center justify-between gap-3 text-xs text-[#525866]">
                  <span>24/7 Dispatch Desk</span>
                  <a href={telHref} className="tabular-nums font-semibold text-[#111827]">
                    {phone}
                  </a>
                </div>
                <Link
                  href="/book"
                  onClick={() => setDrawerPathname(null)}
                  className="flex w-full items-center justify-center rounded-sm px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white"
                  style={{ backgroundColor: 'var(--brand-primary)' }}
                >
                  Book a Ride
                </Link>
              </motion.div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
