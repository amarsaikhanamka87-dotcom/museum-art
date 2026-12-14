'use client';
import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { getArtwork } from '@/content/artworks';
import type { Artwork } from '@/content/types';
import { ArtFrame } from './art-frame';
import { Bench } from './bench';
import { Column } from './column';
import { GalleryLights } from './gallery-lights';
import { displayHeightFor, type Placement } from './placements';
import { FloorMedallion, RoomShell } from './room-shell';

const HALF_WIDTH = 6.4;
const layout: [string, number, number, number][] = [
  // id, x, z, rotationY
  ['one-day', 0, 0.06, 0],
  ['bogd-khan', -3.9, 0.06, 0],
  ['dondogdulam', 3.9, 0.06, 0],
  ['zanabazar-self', -HALF_WIDTH + 0.06, 3.4, Math.PI / 2],
  ['white-tara-thangka', -HALF_WIDTH + 0.06, 7.2, Math.PI / 2],
  ['day-summer', HALF_WIDTH - 0.06, 3.6, -Math.PI / 2],
  ['green-tara', HALF_WIDTH - 0.06, 7.4, -Math.PI / 2],
];

const placements: Placement[] = layout.flatMap(([id, x, z, rotationY]) => {
  const artwork = getArtwork(id);
  if (!artwork) return [];
  const scale = id === 'one-day' ? 1.3 : 1;
  return [{ artwork: artwork as Artwork, position: [x, 1.8, z] as [number, number, number], rotationY, displayHeight: displayHeightFor(artwork) * scale }];
});

function Dolly({ reduceMotion, isPortrait }: { reduceMotion: boolean; isPortrait: boolean }) {
  const camera = useThree((state) => state.camera);
  const pose = useRef({ z: reduceMotion ? 10.5 : 15.5, y: 1.9 });
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const finalZ = isPortrait ? 12.5 : 10.5;
    if (reduceMotion) {
      pose.current.z = finalZ;
      return;
    }
    const tween = gsap.to(pose.current, { z: finalZ, y: 1.62, duration: 7, ease: 'power2.out' });
    const onMove = (event: PointerEvent) => {
      pointer.current = { x: event.clientX / window.innerWidth - 0.5, y: event.clientY / window.innerHeight - 0.5 };
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      tween.kill();
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduceMotion, isPortrait]);

  useFrame(() => {
    camera.position.set(pointer.current.x * 0.8, pose.current.y - pointer.current.y * 0.25, pose.current.z);
    camera.lookAt(pointer.current.x * 0.25, 1.65, 0);
  });
  return null;
}

/** The museum entrance: a marble Roman-style hall with the collection on three walls. */
export default function HomeScene({ reduceMotion, isPortrait }: { reduceMotion: boolean; isPortrait: boolean }) {
  return (
    <Canvas dpr={[1, isPortrait ? 1.4 : 1.75]} camera={{ fov: isPortrait ? 62 : 42, near: 0.1, far: 60, position: [0, 1.9, 15.5] }} gl={{ antialias: true }}>
      <color attach="background" args={['#0d0c0a']} />
      <fog attach="fog" args={['#0d0c0a', 12, 26]} />
      <GalleryLights />
      <Suspense fallback={null}>
        <RoomShell start={-HALF_WIDTH} end={HALF_WIDTH} depth={16} reflective={!isPortrait} />
        {[-6.0, -2.2, 2.2, 6.0].map((x) => (
          <Column key={x} x={x} z={0.4} />
        ))}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * (HALF_WIDTH - 0.3), 0, 5.4]}>
            <Column x={0} z={0} />
          </group>
        ))}
        <FloorMedallion x={0} z={7.2} radius={1.25} />
        {placements.map((placement) => (
          <ArtFrame key={placement.artwork.id} placement={placement} />
        ))}
        <Bench x={0} z={4.6} />
      </Suspense>
      <Dolly reduceMotion={reduceMotion} isPortrait={isPortrait} />
    </Canvas>
  );
}
