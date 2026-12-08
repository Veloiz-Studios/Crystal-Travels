'use client';

import { motion } from 'framer-motion';
import { buildWhatsAppUrl, resolveGoogleReviewUrl } from '@/lib/utils/whatsapp';

interface FloatingQuickActionsProps {
  whatsapp: string;
  googleReviewUrl?: string;
}

export function FloatingQuickActions({
  whatsapp,
  googleReviewUrl,
}: FloatingQuickActionsProps) {
  const waHref = buildWhatsAppUrl(whatsapp);
  const reviewHref = resolveGoogleReviewUrl(googleReviewUrl);

  return (
    <motion.aside
      aria-label="Quick concierge actions"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed bottom-4 right-4 z-30 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 sm:bottom-6 sm:right-6"
    >
      <motion.a
        href={reviewHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Leave or read Google Reviews for Crystal Tours & Travels"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto inline-flex items-center gap-2 rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/95 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111827] shadow-lg backdrop-blur-md transition-colors hover:border-[#C87A19]"
      >
        <span
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-[#E5DFD0] bg-[#F2EDE2] font-display text-[11px] leading-none text-[#9A5B0F]"
          aria-hidden="true"
        >
          G
        </span>
        <span>Google Review</span>
      </motion.a>

      <motion.a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Crystal Tours & Travels on WhatsApp with pre-filled booking message"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto inline-flex items-center gap-2.5 rounded-sm border border-[#C87A19]/65 px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F3] shadow-xl ring-1 ring-white/15 transition-colors hover:border-[#F4B860]"
        style={{ backgroundColor: 'var(--brand-primary, #0B1F33)' }}
      >
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#25D366]" aria-hidden="true" />
        <span>WhatsApp</span>
      </motion.a>
    </motion.aside>
  );
}
