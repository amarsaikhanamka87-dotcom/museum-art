'use client';
import { useCallback, useRef, useState } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { Artwork } from '@/content/types';
import { useViewport } from '@/lib/use-viewport';
import { findAnchorRect, isSceneDriving } from './origin-registry';
import { artworkStageRect, isMobileWidth, type Rect } from './stage-geometry';
import { ZoomControls } from './zoom-controls';
import { ZoomStage, type ZoomHandle } from './zoom-stage';

const toBox = (rect: Rect) => ({ left: rect.x, top: rect.y, width: rect.width, height: rect.height });
const ease = [0.22, 1, 0.36, 1] as const;

/** The artwork itself: flies from its thumbnail (or fades in after the 3D camera lands), then zooms. */
export function ViewerArtwork({ artwork, onSwipe }: { artwork: Artwork; onSwipe: (direction: 1 | -1) => void }) {
  const viewport = useViewport();
  const reduceMotion = useReducedMotion();
  const zoomRef = useRef<ZoomHandle>(null);
  const [scale, setScale] = useState(1);
  const [showHotspots, setShowHotspots] = useState(true);
  const onScaleChange = useCallback((value: number) => setScale(value), []);

  const aspect = artwork.image.width / artwork.image.height;
  const target = artworkStageRect(viewport.width, viewport.height, aspect);
  const isMobile = isMobileWidth(viewport.width);

  // Resolved when each animation starts, so they read live positions.
  const variants: Variants = {
    hidden: () => {
      const anchor = isSceneDriving() ? null : findAnchorRect(artwork.id);
      if (anchor && !reduceMotion) return { ...toBox(anchor), opacity: 1 };
      return { ...toBox(target), opacity: 0, scale: isSceneDriving() ? 1 : 0.96 };
    },
    shown: {
      ...toBox(target),
      opacity: 1,
      scale: 1,
      transition: { duration: reduceMotion ? 0.2 : 0.9, ease, delay: isSceneDriving() && !reduceMotion ? 1.05 : 0 },
    },
    gone: () => {
      const anchor = isSceneDriving() ? null : findAnchorRect(artwork.id);
      if (anchor && !reduceMotion) return { ...toBox(anchor), transition: { duration: 0.75, ease } };
      return { opacity: 0, transition: { duration: 0.35 } };
    },
  };

  return (
    <>
      <motion.div
        className="fixed z-[55]"
        variants={variants}
        initial="hidden"
        animate="shown"
        exit="gone"
        style={{ filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.55))' }}
      >
        <ZoomStage
          ref={zoomRef}
          src={artwork.image.src}
          alt={artwork.title}
          width={target.width}
          height={target.height}
          hotspots={artwork.hotspots}
          showHotspots={showHotspots}
          onScaleChange={onScaleChange}
          onSwipe={isMobile ? onSwipe : undefined}
        />
      </motion.div>

      {!isMobile && (
        <motion.div
          className="fixed z-[56] -translate-x-1/2"
          style={{ left: target.x + target.width / 2, bottom: 28 }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { delay: isSceneDriving() ? 1.5 : 0.5 } }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <ZoomControls
            scale={scale}
            showHotspots={showHotspots}
            onZoomIn={() => zoomRef.current?.zoomBy(1.6)}
            onZoomOut={() => zoomRef.current?.zoomBy(1 / 1.6)}
            onReset={() => zoomRef.current?.reset()}
            onToggleHotspots={() => setShowHotspots((visible) => !visible)}
          />
        </motion.div>
      )}
    </>
  );
}
