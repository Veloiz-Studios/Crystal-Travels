'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Deccan Overview & Dispatch Desk',
  '/services': 'Cab & Chauffeur Services',
  '/fleet': 'Fleet Categories & Dossiers',
  '/packages': 'Tour Packages & Regional Corridors',
  '/gallery': 'Verified Fleet & Journey Gallery',
  '/about': 'Crystal Tours & Travels Profile',
  '/contact': 'Bhawani Peth Desk & Location Map',
  '/book': 'Concierge Ride Request & Route Preview',
};

function resolveRouteTitle(href: string): string {
  try {
    const url = new URL(href, window.location.origin);
    return ROUTE_TITLES[url.pathname] ?? 'Preparing Route Details';
  } catch {
    return 'Preparing Route Details';
  }
}

export function dispatchRouteTransitionStart(href?: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('crystal:route-start', { detail: { href } }));
}

export function CrystalRouteLoaderCard({
  routeTitle,
  progress,
  statusText,
}: {
  routeTitle: string;
  progress: number;
  statusText: string;
}) {
  const sedanRef = useRef<SVGGElement | null>(null);
  const trackFillRef = useRef<SVGPathElement | null>(null);
  const pulseRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (sedanRef.current) {
        gsap.to(sedanRef.current, {
          y: -1.4,
          duration: 0.75,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
      if (pulseRef.current) {
        gsap.to(pulseRef.current, {
          scale: 1.5,
          opacity: 0.35,
          duration: 0.9,
          repeat: -1,
          yoyo: true,
          ease: 'power1.inOut',
        });
      }
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const clamped = Math.max(0.08, Math.min(1, progress / 100));
    if (sedanRef.current) {
      gsap.to(sedanRef.current, {
        x: clamped * 238,
        duration: 0.45,
        ease: 'power2.out',
      });
    }
    if (trackFillRef.current) {
      gsap.to(trackFillRef.current, {
        strokeDashoffset: 312 * (1 - clamped),
        duration: 0.45,
        ease: 'power2.out',
      });
    }
  }, [progress]);

  return (
    <div
      className="w-[min(92vw,420px)] overflow-hidden border border-[#C87A19]/45 shadow-2xl"
      style={{ backgroundColor: 'var(--brand-primary, #0B1F33)' }}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${routeTitle}`}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span
            ref={pulseRef}
            className="inline-block h-2 w-2 rounded-full bg-[#F4B860]"
            aria-hidden="true"
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F4B860]">
            Crystal Dispatch
          </span>
        </div>
        <span className="tabular-nums text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-300">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="space-y-4 px-5 py-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Transitioning Route
          </p>
          <p className="font-display mt-1 truncate text-xl text-[#FAF8F3]">{routeTitle}</p>
        </div>

        {/* Custom Pune-to-Sahyadri vector highway & executive sedan glide */}
        <div className="rounded-sm border border-white/10 bg-[#081726] px-3 py-3">
          <svg
            viewBox="0 0 340 56"
            className="h-14 w-full overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            {/* Subtle Sahyadri contour horizon */}
            <path
              d="M8 44 Q 95 24, 178 39 T 332 22"
              stroke="rgba(250,248,243,0.12)"
              strokeWidth="1"
            />
            {/* Base highway rail */}
            <path
              d="M14 44 H 326"
              stroke="rgba(250,248,243,0.18)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Golden progress rail */}
            <path
              ref={trackFillRef}
              d="M14 44 H 326"
              stroke="#F4B860"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="312"
              strokeDashoffset="285"
            />
            {/* Route Origin & Destination pins */}
            <circle cx="14" cy="44" r="3.5" fill="#F4B860" />
            <circle cx="326" cy="44" r="3.5" fill="#FAF8F3" opacity="0.45" />

            {/* Moving Executive Sedan Silhouette */}
            <g ref={sedanRef} transform="translate(0, 0)">
              <path
                d="M18 39 H72 M22 39 L24 30 L34 27 L43 20 H61 L69 28 L76 31 L77 39"
                stroke="#FAF8F3"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M44 22.5 H53 V28 H36 Z M55 22.5 H61 L67 28 H55 Z"
                stroke="#F4B860"
                strokeWidth="1"
                strokeLinejoin="round"
              />
              <circle cx="33" cy="39" r="4.5" fill="#0B1F33" stroke="#FAF8F3" strokeWidth="1.5" />
              <circle cx="33" cy="39" r="1.5" fill="#F4B860" />
              <circle cx="64" cy="39" r="4.5" fill="#0B1F33" stroke="#FAF8F3" strokeWidth="1.5" />
              <circle cx="64" cy="39" r="1.5" fill="#F4B860" />
            </g>
          </svg>

          <div className="mt-1 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            <span>Bhawani Peth</span>
            <span>{statusText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SearchParamsObserver({ onChange }: { onChange: () => void }) {
  const searchParams = useSearchParams();
  const serialized = searchParams.toString();

  useEffect(() => {
    onChange();
  }, [serialized, onChange]);

  return null;
}

export function RouteTransitionLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(18);
  const [routeTitle, setRouteTitle] = useState('Preparing Route Details');
  const [statusText, setStatusText] = useState('Loading Route & Assets');

  const navStartRef = useRef<number>(0);
  const navigatingRef = useRef<boolean>(false);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  }, []);

  const beginTransition = useCallback(
    (targetHref?: string) => {
      clearTimers();
      navigatingRef.current = true;
      navStartRef.current = performance.now();
      setRouteTitle(targetHref ? resolveRouteTitle(targetHref) : 'Preparing Route Details');
      setStatusText('Loading Route & Assets');
      setProgress(22);
      setVisible(true);

      // Ease progress cleanly while Next.js streams the route & assets decode
      progressTimerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 86) return prev;
          return prev + Math.max(2, (88 - prev) * 0.16);
        });
      }, 90);

      // Fail-safe so a cancelled or aborted transition can never hang
      safetyTimerRef.current = setTimeout(() => {
        navigatingRef.current = false;
        clearTimers();
        setProgress(100);
        setTimeout(() => setVisible(false), 180);
      }, 4200);
    },
    [clearTimers],
  );

  const finishWhenAssetsReady = useCallback(() => {
    if (!navigatingRef.current) return;

    let cancelled = false;

    async function awaitPageAssets() {
      setStatusText('Syncing Fonts & Media');
      setProgress((prev) => Math.max(prev, 72));

      try {
        if ('fonts' in document) {
          await Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => setTimeout(resolve, 600)),
          ]);
        }

        // Wait one animation frame for the newly committed page DOM images to register
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

        const mainEl = document.querySelector('main');
        const images = Array.from(mainEl ? mainEl.querySelectorAll('img') : document.images);
        const pendingImages = images.filter((img) => !img.complete);

        if (pendingImages.length > 0) {
          setStatusText(`Loading ${pendingImages.length} Visual Asset${pendingImages.length > 1 ? 's' : ''}`);
          await Promise.race([
            Promise.all(
              pendingImages.map(
                (img) =>
                  new Promise<void>((resolve) => {
                    const done = () => resolve();
                    img.addEventListener('load', done, { once: true });
                    img.addEventListener('error', done, { once: true });
                  }),
              ),
            ),
            new Promise<void>((resolve) => setTimeout(resolve, 1600)),
          ]);
        }
      } catch {
        // Non-blocking asset check
      }

      if (cancelled) return;

      // Ensure brief smooth minimum duration (~240ms) so fast cached routes feel cohesive, not jarring
      const elapsed = performance.now() - navStartRef.current;
      const remainingMin = Math.max(0, 240 - elapsed);
      if (remainingMin > 0) {
        await new Promise<void>((resolve) => setTimeout(resolve, remainingMin));
      }

      if (cancelled) return;
      navigatingRef.current = false;
      clearTimers();
      setStatusText('Dispatch Ready');
      setProgress(100);

      setTimeout(() => {
        if (!cancelled) {
          setVisible(false);
        }
      }, 170);
    }

    void awaitPageAssets();

    return () => {
      cancelled = true;
    };
  }, [clearTimers]);

  // Listen for internal link clicks and programmatic route starts
  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }

      beginTransition(nextUrl.href);
    }

    function handleCustomStart(event: Event) {
      const custom = event as CustomEvent<{ href?: string }>;
      beginTransition(custom.detail?.href);
    }

    document.addEventListener('click', handleDocumentClick, true);
    window.addEventListener('crystal:route-start', handleCustomStart);

    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener('crystal:route-start', handleCustomStart);
      clearTimers();
    };
  }, [beginTransition, clearTimers]);

  // Settle whenever pathname commits
  useEffect(() => {
    return finishWhenAssetsReady();
  }, [pathname, finishWhenAssetsReady]);

  return (
    <>
      <Suspense fallback={null}>
        <SearchParamsObserver onChange={finishWhenAssetsReady} />
      </Suspense>

      <AnimatePresence>
        {visible && (
          <motion.div
            key="crystal-route-loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF8F3]/88 px-4 backdrop-blur-md"
          >
            {/* Top razor hairline highway progress bar */}
            <div className="fixed inset-x-0 top-0 h-[3px] bg-[#E5DFD0]">
              <motion.div
                className="h-full"
                style={{ backgroundColor: 'var(--brand-accent, #C87A19)' }}
                initial={{ width: '10%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <CrystalRouteLoaderCard
                routeTitle={routeTitle}
                progress={progress}
                statusText={statusText}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
