'use client';
import { useEffect, useRef, type RefObject } from 'react';

interface WalkOptions {
  containerRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  onStep: (direction: 1 | -1) => void;
  onEnter: () => void;
}

/** Wheel, arrow keys and horizontal drag all move one artwork at a time. */
export function useWalk({ containerRef, enabled, onStep, onEnter }: WalkOptions) {
  const dragDistance = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled) return;
    let accumulated = 0;
    let lockedUntil = 0;
    let dragStart: number | null = null;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const now = performance.now();
      if (now < lockedUntil) return;
      accumulated += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(accumulated) < 50) return;
      onStep(accumulated > 0 ? 1 : -1);
      accumulated = 0;
      lockedUntil = now + 650;
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest('input, textarea, button, a')) return;
      if (event.key === 'ArrowRight') onStep(1);
      if (event.key === 'ArrowLeft') onStep(-1);
      if (event.key === 'Enter') onEnter();
    };
    const onDown = (event: PointerEvent) => {
      dragStart = event.clientX;
      dragDistance.current = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (dragStart !== null) dragDistance.current = event.clientX - dragStart;
    };
    const onUp = () => {
      if (dragStart !== null && Math.abs(dragDistance.current) > 60) onStep(dragDistance.current < 0 ? 1 : -1);
      dragStart = null;
    };

    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [containerRef, enabled, onStep, onEnter]);

  /** True when the last pointer gesture was a drag (so it must not count as a click). */
  return () => Math.abs(dragDistance.current) > 8;
}
