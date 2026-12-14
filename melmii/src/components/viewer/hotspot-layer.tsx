'use client';
import { AnimatePresence, motion, useTransform, type MotionValue } from 'motion/react';
import type { Hotspot } from '@/content/types';

interface HotspotLayerProps {
  hotspots: Hotspot[];
  activeId: string | null;
  scale: MotionValue<number>;
  onSelect: (hotspot: Hotspot) => void;
}

/** Markers stay the same on-screen size while the artwork zooms underneath them. */
export function HotspotLayer({ hotspots, activeId, scale, onSelect }: HotspotLayerProps) {
  const inverse = useTransform(scale, (value) => 1 / value);

  return (
    <div className="absolute inset-0">
      {hotspots.map((hotspot, index) => {
        const isActive = hotspot.id === activeId;
        return (
          <motion.div
            key={hotspot.id}
            className="absolute"
            style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%`, scale: inverse }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 + index * 0.08 }}
          >
            <button
              type="button"
              onClick={() => onSelect(hotspot)}
              aria-pressed={isActive}
              aria-label={hotspot.title}
              className="group relative -translate-x-1/2 -translate-y-1/2"
            >
              <span className={`absolute inset-0 rounded-full bg-ivory/40 ${isActive ? '' : 'animate-ping'}`} aria-hidden />
              <span className={`relative grid h-7 w-7 place-items-center rounded-full text-[0.7rem] font-medium backdrop-blur-md ring-1 transition ${isActive ? 'bg-gold text-charcoal ring-gold' : 'bg-ink/40 text-ivory ring-ivory/60 group-hover:bg-ivory/30'}`}>
                {index + 1}
              </span>
            </button>
            <AnimatePresence>
              {isActive && (
                <motion.div
                  initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: 4 }}
                  className={`glass-strong absolute top-4 w-64 rounded-2xl p-4 ${hotspot.x > 55 ? 'right-6' : 'left-6'}`}
                >
                  <p className="font-display text-lg text-ivory">{hotspot.title}</p>
                  <p className="mt-1 text-[0.8rem] leading-relaxed text-ivory/75">{hotspot.text}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
