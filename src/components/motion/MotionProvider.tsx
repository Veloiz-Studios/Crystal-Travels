'use client';

import { type ReactNode, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { RouteTransitionLoader } from '@/components/motion/RouteTransitionLoader';

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <RouteTransitionLoader />
      {children}
    </MotionConfig>
  );
}

export function SmoothPageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    void (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      gsap.registerPlugin(ScrollTrigger);
      timer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    })();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [pathname]);

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0.96, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="min-w-0"
    >
      {children}
    </motion.div>
  );
}
