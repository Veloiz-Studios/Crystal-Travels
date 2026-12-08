'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { buildWhatsAppUrl, resolveGoogleReviewUrl } from '@/lib/utils/whatsapp';

interface FloatingQuickActionsProps {
  whatsapp: string;
  googleReviewUrl?: string;
}

function GoogleLogoMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.26a7.2 7.2 0 0 1 0-4.52V6.63H1.28a12 12 0 0 0 0 10.74l4-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.78c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l4 3.11C6.23 6.89 8.88 4.78 12 4.78Z"
      />
    </svg>
  );
}

function WhatsAppLogoMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
      <path d="M12.04 2a9.92 9.92 0 0 0-8.52 15l-1.1 4.02 4.13-1.08A9.93 9.93 0 1 0 12.04 2Zm0 18.14a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-2.45.64.65-2.39-.2-.31a8.22 8.22 0 1 1 6.48 3.39Zm4.51-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12s-.64.8-.78.96-.29.18-.54.06a6.73 6.73 0 0 1-1.98-1.22 7.45 7.45 0 0 1-1.38-1.72c-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05s.88 2.38 1 2.54c.13.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.18-.06-.1-.23-.16-.47-.29Z" />
    </svg>
  );
}

function ArrowUpMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 19V5" />
      <path d="M5 12l7-7 7 7" />
    </svg>
  );
}

export function FloatingQuickActions({
  whatsapp,
  googleReviewUrl,
}: FloatingQuickActionsProps) {
  const pathname = usePathname();
  const [footerVisible, setFooterVisible] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const waHref = buildWhatsAppUrl(whatsapp);
  const reviewHref = resolveGoogleReviewUrl(googleReviewUrl);

  useEffect(() => {
    function syncScrollTopState() {
      setShowBackToTop(window.scrollY > 220);
    }

    syncScrollTopState();
    window.addEventListener('scroll', syncScrollTopState, { passive: true });
    window.addEventListener('resize', syncScrollTopState, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScrollTopState);
      window.removeEventListener('resize', syncScrollTopState);
    };
  }, [pathname]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const footer = document.querySelector('footer');
    if (!footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setFooterVisible(entry.isIntersecting);
        }
      },
      {
        threshold: 0,
        rootMargin: '0px 0px 12px 0px',
      },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  function handleScrollTop() {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  if (footerVisible && !showBackToTop) {
    return null;
  }

  return (
    <aside
      aria-label="Quick concierge actions"
      className="pointer-events-none fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6 sm:gap-3"
    >
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            key="back-to-top-btn"
            type="button"
            onClick={handleScrollTop}
            aria-label="Back to top"
            title="Back to top"
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.88 }}
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#C87A19]/65 text-[#FAF8F3] shadow-lg ring-1 ring-white/15 transition-colors hover:border-[#F4B860] sm:h-11 sm:w-11"
            style={{ backgroundColor: 'var(--brand-primary, #0B1F33)' }}
          >
            <ArrowUpMark />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!footerVisible && (
          <motion.div
            key="floating-brand-actions"
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.88 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none flex flex-col items-end gap-2.5 sm:gap-3"
          >
            <motion.a
              href={reviewHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Review for Crystal Tours & Travels"
              title="Google Review"
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#E5DFD0] bg-white shadow-lg transition-shadow hover:shadow-xl sm:h-12 sm:w-12"
            >
              <GoogleLogoMark />
            </motion.a>

            <motion.a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp with Crystal Tours & Travels"
              title="WhatsApp Dispatch"
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.94 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl ring-1 ring-black/5 transition-shadow hover:shadow-2xl"
            >
              <WhatsAppLogoMark />
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
