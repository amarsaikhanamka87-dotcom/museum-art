'use client';
import { Suspense, type RefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import { GalleryLights } from '@/components/three/gallery-lights';
import type { Exhibit } from '@/lib/exhibition/types';
import { ExhibitBoundary } from './exhibit-boundary';
import { GalleryCamera, type WalkState } from './gallery-camera';
import { PaintingExhibit } from './painting-exhibit';
import { GerHall } from './ger-hall';
import { SculptureExhibit } from './sculpture-exhibit';

interface GallerySceneProps {
  exhibits: Exhibit[];
  walk: RefObject<WalkState>;
  seated: Exhibit | null;
  hoveredId: string | null;
  reduceMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

/** The whole 3D gallery: architecture, every visible exhibit, and the camera. */
export function GalleryScene({ exhibits, walk, seated, hoveredId, reduceMotion, onHover, onSelect }: GallerySceneProps) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ fov: 50, near: 0.1, far: 160, position: [0, 1.7, 11] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => onHover(null)}
    >
      <color attach="background" args={['#120e09']} />
      <fog attach="fog" args={['#1a140d', 30, 90]} />
      <GalleryLights />

      <Suspense fallback={null}>
        <GerHall />
      </Suspense>
      {exhibits.map((exhibit) => (
        <ExhibitBoundary key={exhibit.id}>
          <Suspense fallback={null}>
            {exhibit.kind === 'painting' ? (
              <PaintingExhibit exhibit={exhibit} isHovered={hoveredId === exhibit.id} onHover={onHover} onSelect={onSelect} />
            ) : (
              <SculptureExhibit exhibit={exhibit} isHovered={hoveredId === exhibit.id} onHover={onHover} onSelect={onSelect} />
            )}
          </Suspense>
        </ExhibitBoundary>
      ))}

      <GalleryCamera walk={walk} seated={seated} reduceMotion={reduceMotion} />
    </Canvas>
  );
}
