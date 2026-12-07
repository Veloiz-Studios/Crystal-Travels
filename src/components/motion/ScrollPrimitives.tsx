'use client';

import { type ReactNode, useEffect, useRef } from 'react';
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
 */
export function ScrollProgressRule() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const bar = barRef.current;
    if (!bar) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.15,
            },
          },
        );
      });

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="pointer-events-none h-[2px] w-full overflow-hidden bg-transparent">
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0"
        style={{ backgroundColor: 'var(--brand-accent, #C87A19)' }}
        aria-hidden="true"
      />
    </div>
  );
}
