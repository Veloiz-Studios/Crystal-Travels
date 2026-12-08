'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  staggerSelector?: string;
  y?: number;
  duration?: number;
  stagger?: number;
  delay?: number;
}

/**
 * GSAP + ScrollTrigger section reveal with automatic reduced-motion and StrictMode cleanup.
 * Only animates vertical offset (y) and opacity inside overflow-clipped layouts to guarantee zero horizontal overflow.
 */
export function ScrollReveal({
  children,
  className,
  staggerSelector,
  y = 22,
  duration = 0.68,
  stagger = 0.08,
  delay = 0,
}: ScrollRevealProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = rootRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const targets = staggerSelector ? Array.from(el.querySelectorAll(staggerSelector)) : [el];
        if (targets.length === 0) return;

        gsap.from(targets, {
          y,
          opacity: 0,
          duration,
          delay,
          stagger: staggerSelector ? stagger : 0,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      }, rootRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [staggerSelector, y, duration, stagger, delay]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}

/**
 * Subtle scrubbed parallax container for editorial feature imagery.
 */
export function ParallaxImageFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const frame = frameRef.current;
    if (!frame) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const target = frame.querySelector('[data-parallax-target]');
      if (!target) return;

      const ctx = gsap.context(() => {
        gsap.fromTo(
          target,
          { yPercent: -3, scale: 1.04 },
          {
            yPercent: 4,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.4,
            },
          },
        );
      }, frameRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={frameRef} className={className}>
      {children}
    </div>
  );
}

/**
 * Razor-thin scroll progress hairline anchored directly under the sticky header.
 * Recalculates accurately across route changes, dynamic filtering, and window resizes.
 */
export function ScrollProgressRule() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const setProgress = gsap.quickTo(bar, 'scaleX', {
      duration: prefersReduced ? 0 : 0.14,
      ease: 'power2.out',
    });

    function updateProgress(immediate = false) {
      if (!bar) return;
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
      const ratio = maxScroll > 2 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

      if (immediate || prefersReduced) {
        gsap.set(bar, { scaleX: ratio });
      } else {
        setProgress(ratio);
      }
    }

    updateProgress(true);

    const onScroll = () => updateProgress(false);
    const onResize = () => updateProgress(true);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateProgress(false))
        : null;
    resizeObserver?.observe(document.documentElement);
    if (document.body) {
      resizeObserver?.observe(document.body);
    }

    const t1 = setTimeout(() => updateProgress(false), 150);
    const t2 = setTimeout(() => updateProgress(false), 450);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
      gsap.killTweensOf(bar);
    };
  }, [pathname]);

  return (
    <div
      className="pointer-events-none h-[2.5px] w-full overflow-hidden bg-[#E5DFD0]/45"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full"
        style={{
          backgroundColor: 'var(--brand-accent, #C87A19)',
          transformOrigin: 'left center',
          transform: 'scaleX(0)',
        }}
      />
    </div>
  );
}
