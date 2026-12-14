'use client';
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { ArtFrame } from './art-frame';
import { CameraRig, type CameraGoal } from './camera-rig';
import { HALL_SPACING, type Placement } from './placements';
import { RoomShell } from './room-shell';
import { Bench } from './bench';

interface HallSceneProps {
  placements: Placement[];
  goal: CameraGoal;
  reduceMotion: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

/** The long exhibition wall the visitor walks along. */
export function HallScene({ placements, goal, reduceMotion, onSelect, onHover }: HallSceneProps) {
  const lastX = (placements.length - 1) * HALL_SPACING;

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 38, near: 0.1, far: 60, position: [0, 1.62, 6.6] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => onHover(null)}
    >
      <color attach="background" args={['#0d0c0a']} />
      <fog attach="fog" args={['#0d0c0a', 9, 24]} />
      <ambientLight intensity={0.28} color="#ffe9cc" />
      <hemisphereLight args={['#fff1dc', '#2a1d12', 0.35]} />

      <Suspense fallback={null}>
        <RoomShell start={-HALL_SPACING} end={lastX + HALL_SPACING} />
        {placements.map((placement) => (
          <ArtFrame key={placement.artwork.id} placement={placement} onSelect={onSelect} onHover={onHover} />
        ))}
        {placements.slice(0, -1).map((placement, index) =>
          index % 3 === 1 ? <Bench key={placement.artwork.id} x={placement.position[0] + HALL_SPACING / 2} z={3.4} /> : null,
        )}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.2} color="#ffe6c4" position={[0, 5, 4]} scale={[14, 1.2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={0.8} color="#c9d3e0" position={[-6, 2, 6]} scale={[4, 3, 1]} rotation-y={Math.PI / 3} />
          <Lightformer form="ring" intensity={1.2} color="#fff2df" position={[5, 3, 5]} scale={1.5} />
        </Environment>
      </Suspense>

      <CameraRig goal={goal} reduceMotion={reduceMotion} />
    </Canvas>
  );
}
