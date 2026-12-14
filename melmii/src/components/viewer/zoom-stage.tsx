'use client';
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import type { Hotspot } from '@/content/types';
import { HotspotLayer } from './hotspot-layer';

export interface ZoomHandle {
  zoomBy: (factor: number) => void;
  reset: () => void;
}

interface ZoomStageProps {
  ref?: Ref<ZoomHandle>;
  src: string;
  alt: string;
  width: number;
  height: number;
  hotspots: Hotspot[];
  showHotspots: boolean;
  onScaleChange: (scale: number) => void;
  onSwipe?: (direction: 1 | -1) => void;
}

const MAX_SCALE = 5;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function ZoomStage({ ref, src, alt, width, height, hotspots, showHotspots, onScaleChange, onSwipe }: ZoomStageProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ startX: 0, startY: 0, startTime: 0, pinchDistance: 0 });
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  useEffect(() => scale.on('change', onScaleChange), [scale, onScaleChange]);

  function setView(nextScale: number, nextX: number, nextY: number, smooth: boolean) {
    const s = clamp(nextScale, 1, MAX_SCALE);
    const tx = clamp(nextX, width - width * s, 0);
    const ty = clamp(nextY, height - height * s, 0);
    if (!smooth || reduceMotion) {
      scale.set(s);
      x.set(tx);
      y.set(ty);
      return;
    }
    const transition = { type: 'spring' as const, stiffness: 160, damping: 26 };
    animate(scale, s, transition);
    animate(x, tx, transition);
    animate(y, ty, transition);
  }

  /** Zoom keeping the point (px, py) — in box coordinates — under the finger/cursor. */
  function zoomAround(factor: number, px: number, py: number, smooth: boolean) {
    const current = scale.get();
    const next = clamp(current * factor, 1, MAX_SCALE);
    const ratio = next / current;
    setView(next, px - (px - x.get()) * ratio, py - (py - y.get()) * ratio, smooth);
  }

  useImperativeHandle(ref, () => ({
    zoomBy: (factor) => zoomAround(factor, width / 2, height / 2, true),
    reset: () => {
      setActiveHotspot(null);
      setView(1, 0, 0, true);
    },
  }));

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const bounds = box.getBoundingClientRect();
      zoomAround(Math.exp(-event.deltaY * 0.0018), event.clientX - bounds.left, event.clientY - bounds.top, false);
    };
    box.addEventListener('wheel', onWheel, { passive: false });
    return () => box.removeEventListener('wheel', onWheel);
  });

  function localPoint(clientX: number, clientY: number) {
    const bounds = boxRef.current?.getBoundingClientRect();
    return { x: clientX - (bounds?.left ?? 0), y: clientY - (bounds?.top ?? 0) };
  }

  function onPointerDown(event: React.PointerEvent) {
    if ((event.target as HTMLElement).closest('button')) return;
    boxRef.current?.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    gesture.current = { ...gesture.current, startX: event.clientX, startY: event.clientY, startTime: performance.now() };
    if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      gesture.current.pinchDistance = Math.hypot(first.x - second.x, first.y - second.y);
    }
  }

  function onPointerMove(event: React.PointerEvent) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2) {
      const [first, second] = [...pointers.current.values()];
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const mid = localPoint((first.x + second.x) / 2, (first.y + second.y) / 2);
      zoomAround(distance / (gesture.current.pinchDistance || distance), mid.x, mid.y, false);
      gesture.current.pinchDistance = distance;
      return;
    }
    if (scale.get() > 1) {
      setView(scale.get(), x.get() + event.clientX - previous.x, y.get() + event.clientY - previous.y, false);
    }
  }

  function onPointerUp(event: React.PointerEvent) {
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(event.pointerId);
    if (!wasSingle || scale.get() > 1.02 || !onSwipe) return;
    const dx = event.clientX - gesture.current.startX;
    const dy = event.clientY - gesture.current.startY;
    const isQuick = performance.now() - gesture.current.startTime < 600;
    if (isQuick && Math.abs(dx) > 60 && Math.abs(dy) < 60) onSwipe(dx < 0 ? 1 : -1);
  }

  function onDoubleClick(event: React.MouseEvent) {
    const point = localPoint(event.clientX, event.clientY);
    if (scale.get() > 1.05) setView(1, 0, 0, true);
    else zoomAround(2.5, point.x, point.y, true);
  }

  function focusHotspot(hotspot: Hotspot) {
    if (activeHotspot === hotspot.id) {
      setActiveHotspot(null);
      setView(1, 0, 0, true);
      return;
    }
    setActiveHotspot(hotspot.id);
    const target = 2.4;
    const px = (hotspot.x / 100) * width;
    const py = (hotspot.y / 100) * height;
    setView(target, width / 2 - px * target, height / 2 - py * target, true);
  }

  return (
    <div
      ref={boxRef}
      className="relative h-full w-full touch-none select-none overflow-hidden"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={onDoubleClick}
      style={{ cursor: 'grab' }}
    >
      <motion.div className="absolute left-0 top-0 origin-top-left" style={{ width, height, x, y, scale }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- zoomable full-resolution image, sized by the stage */}
        <img src={src} alt={alt} draggable={false} className="h-full w-full object-contain" />
        {showHotspots && <HotspotLayer hotspots={hotspots} activeId={activeHotspot} scale={scale} onSelect={focusHotspot} />}
      </motion.div>
    </div>
  );
}
