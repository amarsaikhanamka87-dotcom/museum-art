'use client';
import { useEffect, useRef, type RefObject } from 'react';
import type { WalkState } from './gallery-camera';
import { settle, type Obstacle } from './gallery-geometry';

interface ControlOptions {
  containerRef: RefObject<HTMLElement | null>;
  walk: RefObject<WalkState>;
  obstacles: Obstacle[];
  isSeated: boolean;
  enabled: boolean;
  onExit: () => void;
  onStep: (direction: 1 | -1) => void;
}

const MIN_PITCH = -0.35;
const MAX_PITCH = 1.25;
const STEP = 1.2;
const TURN = 0.35;

/**
 * Standing: wheel / ↑↓ / W S walk where you look, drag / ←→ / A D turn all the way round,
 * drag down to look up at the тооно. Seated: Esc stands up, ←→ move to the neighbouring exhibit.
 */
export function useGalleryControls({ containerRef, walk, obstacles, isSeated, enabled, onExit, onStep }: ControlOptions) {
  const dragDistance = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled) return;
    const state = walk.current;
    const moveBy = (metres: number) => {
      const next = settle(state.x + Math.sin(state.yaw) * metres, state.z - Math.cos(state.yaw) * metres, obstacles);
      state.x = next.x;
      state.z = next.z;
    };
    let dragStart: { x: number; y: number; yaw: number; pitch: number } | null = null;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (isSeated) return;
      moveBy(event.deltaY * 0.01);
      state.yaw += event.deltaX * 0.002;
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest('input, textarea, select')) return;
      const key = event.key.toLowerCase();
      if (isSeated) {
        if (key === 'escape' || key === 'arrowdown' || key === 's') onExit();
        if (key === 'arrowright' || key === 'd') onStep(1);
        if (key === 'arrowleft' || key === 'a') onStep(-1);
        return;
      }
      if (key === 'arrowup' || key === 'w') moveBy(STEP);
      if (key === 'arrowdown' || key === 's') moveBy(-STEP);
      if (key === 'arrowleft' || key === 'a') state.yaw -= TURN;
      if (key === 'arrowright' || key === 'd') state.yaw += TURN;
    };
    const onDown = (event: PointerEvent) => {
      dragStart = { x: event.clientX, y: event.clientY, yaw: state.yaw, pitch: state.pitch };
      dragDistance.current = 0;
    };
    const onMove = (event: PointerEvent) => {
      if (!dragStart) return;
      const dx = event.clientX - dragStart.x;
      const dy = event.clientY - dragStart.y;
      dragDistance.current = Math.hypot(dx, dy);
      if (isSeated) return;
      state.yaw = dragStart.yaw - dx * 0.004;
      // Drag down to look up at the тооно, like tilting your head back.
      state.pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, dragStart.pitch + dy * 0.004));
    };
    const onUp = () => {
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
  }, [containerRef, walk, obstacles, isSeated, enabled, onExit, onStep]);

  /** True when the last pointer gesture was a drag, so it must not count as a click. */
  return () => Math.abs(dragDistance.current) > 6;
}
