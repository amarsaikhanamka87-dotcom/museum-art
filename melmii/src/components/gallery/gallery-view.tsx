'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useProgress } from '@react-three/drei';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { walkingOrder, type ExhibitionLayout } from '@/lib/exhibition/types';
import type { WalkState } from './gallery-camera';
import { obstaclesFor, seatPose, settle } from './gallery-geometry';
import { GalleryScene } from './gallery-scene';
import { SeatPanel } from './seat-panel';
import { useGalleryControls } from './use-gallery-controls';

/** Desktop gallery: walk round the гэр hall, hover to bring a work forward, click to sit in front of it. */
export function GalleryView({ layout }: { layout: ExhibitionLayout }) {
  const exhibits = useMemo(() => walkingOrder(layout.exhibits), [layout]);
  const obstacles = useMemo(() => obstaclesFor(exhibits), [exhibits]);
  const reduceMotion = useReducedMotion() ?? false;
  const { openLotId, openLot } = useViewerNav();
  const { active: isLoading, progress } = useProgress();

  const containerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const walk = useRef<WalkState>({ x: 0, z: 10, yaw: 0, pitch: 0 });
  const [seatedId, setSeatedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const seated = exhibits.find((exhibit) => exhibit.id === seatedId) ?? null;
  const hovered = exhibits.find((exhibit) => exhibit.id === hoveredId) ?? null;

  const stand = useCallback(() => {
    if (seated) {
      // Stand up where you sat, still facing the work.
      const { position, target } = seatPose(seated, 50, 1.6);
      const spot = settle(position[0], position[2], obstacles);
      walk.current.x = spot.x;
      walk.current.z = spot.z;
      walk.current.yaw = Math.atan2(target[0] - spot.x, spot.z - target[2]);
      walk.current.pitch = 0;
    }
    setSeatedId(null);
  }, [seated, obstacles]);

  const step = useCallback(
    (direction: 1 | -1) => {
      const index = exhibits.findIndex((exhibit) => exhibit.id === seatedId);
      const next = exhibits[(index + direction + exhibits.length) % exhibits.length];
      if (next) setSeatedId(next.id);
    },
    [exhibits, seatedId],
  );

  const wasDrag = useGalleryControls({
    containerRef,
    walk,
    obstacles,
    isSeated: Boolean(seated),
    enabled: !openLotId,
    onExit: stand,
    onStep: step,
  });

  const select = useCallback(
    (id: string) => {
      if (wasDrag() || openLotId) return;
      setHoveredId(null);
      setSeatedId(id);
    },
    [wasDrag, openLotId],
  );

  // The hover label follows the cursor without re-rendering the scene.
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const label = labelRef.current;
      if (!label) return;
      // Flip to the cursor's other side near the right or bottom edge.
      const x = event.clientX + 18 + label.offsetWidth > window.innerWidth ? event.clientX - 18 - label.offsetWidth : event.clientX + 18;
      const y = event.clientY + 18 + label.offsetHeight > window.innerHeight ? event.clientY - 18 - label.offsetHeight : event.clientY + 18;
      label.style.transform = `translate(${x}px, ${y}px)`;
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full select-none" style={{ cursor: hovered ? 'pointer' : 'grab' }}>
      <GalleryScene
        exhibits={exhibits}
        walk={walk}
        seated={seated}
        hoveredId={hoveredId}
        reduceMotion={reduceMotion}
        onHover={setHoveredId}
        onSelect={select}
      />

      <div ref={labelRef} className="pointer-events-none fixed left-0 top-0 z-20" aria-hidden>
        {hovered && !seated && (
          <div className="glass rounded-xl px-3.5 py-2">
            <p className="font-display text-lg leading-tight text-ivory">{hovered.title}</p>
            <p className="text-[0.72rem] text-ivory/60">{hovered.artist} · дарж суугаад үзэх</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {seated && !openLotId && <SeatPanel key={seated.id} exhibit={seated} onExit={stand} onStep={step} onOpenLot={openLot} />}
      </AnimatePresence>

      {!seated && (
        <p className="glass pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-center text-[0.72rem] tracking-wide text-ivory/70">
          Гүйлгэх, ↑ ↓ — харсан зүг рүүгээ алхах · Чирэх — эргэх, дээш харах · Бүтээл дээр дарж суугаад үзэх
        </p>
      )}

      {isLoading && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink">
          <div className="text-center">
            <p className="font-display text-3xl tracking-[0.3em] text-ivory">МЭЛМИЙ</p>
            <p className="eyebrow mt-4">Танхимыг бэлтгэж байна · {Math.round(progress)}%</p>
          </div>
        </div>
      )}
    </div>
  );
}
