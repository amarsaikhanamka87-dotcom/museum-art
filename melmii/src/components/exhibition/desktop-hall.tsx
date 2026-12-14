'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useProgress } from '@react-three/drei';
import { artworks } from '@/content/artworks';
import { HallScene } from '@/components/three/hall-scene';
import type { CameraGoal } from '@/components/three/camera-rig';
import { hallPlacements } from '@/components/three/placements';
import { setSceneDriving } from '@/components/viewer/origin-registry';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { HallHud } from './hall-hud';
import { useWalk } from './use-walk';

const indexOf = (id: string | null) => Math.max(0, artworks.findIndex((artwork) => artwork.id === id));

export function DesktopHall() {
  const placements = useMemo(() => hallPlacements(artworks), []);
  const { openLotId, openLot } = useViewerNav();
  const reduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement>(null);
  const [focusIndex, setFocusIndex] = useState(() => indexOf(openLotId));
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { active: isLoading, progress } = useProgress();

  // Follow lot changes made inside the viewer, so closing returns to that artwork.
  const [previousLot, setPreviousLot] = useState(openLotId);
  if (openLotId !== previousLot) {
    setPreviousLot(openLotId);
    if (openLotId) setFocusIndex(indexOf(openLotId));
  }

  useEffect(() => {
    setSceneDriving(true);
    return () => setSceneDriving(false);
  }, []);

  const goal = useMemo<CameraGoal>(() => {
    const opened = placements.find((placement) => placement.artwork.id === openLotId);
    return opened ? { kind: 'focus', placement: opened } : { kind: 'walk', x: placements[focusIndex].position[0] };
  }, [openLotId, focusIndex, placements]);

  const step = useCallback((direction: 1 | -1) => {
    setFocusIndex((index) => Math.min(artworks.length - 1, Math.max(0, index + direction)));
  }, []);
  const openFocused = useCallback(() => openLot(artworks[focusIndex].id), [focusIndex, openLot]);
  const wasDrag = useWalk({ containerRef, enabled: !openLotId, onStep: step, onEnter: openFocused });

  const select = useCallback(
    (id: string) => {
      if (wasDrag() || openLotId) return;
      setFocusIndex(indexOf(id));
      openLot(id);
    },
    [openLot, openLotId, wasDrag],
  );

  return (
    <div ref={containerRef} className="relative h-full w-full" style={{ cursor: hoveredId && !openLotId ? 'pointer' : 'default' }}>
      <HallScene placements={placements} goal={goal} reduceMotion={reduceMotion} onSelect={select} onHover={setHoveredId} />
      <AnimatePresence>
        {!openLotId && <HallHud key="hud" artwork={artworks[focusIndex]} index={focusIndex} total={artworks.length} onStep={step} onOpen={openFocused} />}
      </AnimatePresence>
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink">
          <div className="text-center">
            <p className="font-display text-3xl tracking-[0.3em] text-ivory">МЭЛМИЙ</p>
            <p className="eyebrow mt-4">Үзэсгэлэнг бэлтгэж байна · {Math.round(progress)}%</p>
          </div>
        </div>
      )}
    </div>
  );
}
