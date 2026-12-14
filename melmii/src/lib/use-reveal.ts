'use client';
import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Fades `[data-reveal]` children up as they scroll into view. Skipped for reduced motion. */
export function useReveal(containerRef: RefObject<HTMLElement | null>, dependency: unknown) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      container.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 48 },
          { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: element, start: 'top 88%', once: true } },
        );
      });
    }, container);
    return () => context.revert();
  }, [containerRef, dependency]);
}
