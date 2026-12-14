'use client';
import type { ReactNode } from 'react';
import { BackSide, DoubleSide } from 'three';
import { getFriezeTexture } from '@/components/three/mongol-patterns';
import { getVerdeTexture } from '@/components/three/stone-textures';
import { useRepeatedTexture } from '@/components/three/use-repeated-texture';
import { HALL_RADIUS, WALL_HEIGHT } from '@/lib/exhibition/types';
import { getWallSilkTexture } from './ger-textures';

const GILT = '#b8914a';
const CORNICE = '#dcd0b6';
const FRIEZE_HEIGHT = 0.38;
const FRIEZE_BOTTOM = WALL_HEIGHT - 0.78;
const CIRCUMFERENCE = 2 * Math.PI * HALL_RADIUS;
const SEGMENTS = 160;

/** An inward-facing band of the round wall, `inset` metres in from the хана. */
function Band({ bottom, height, inset = 0, children }: { bottom: number; height: number; inset?: number; children: ReactNode }) {
  return (
    <mesh position={[0, bottom + height / 2, 0]}>
      <cylinderGeometry args={[HALL_RADIUS - inset, HALL_RADIUS - inset, height, SEGMENTS, 1, true]} />
      {children}
    </mesh>
  );
}

/** Flat ledge closing the underside of a cornice step. */
function Ledge({ y, inset }: { y: number; inset: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[HALL_RADIUS - inset, HALL_RADIUS, SEGMENTS, 1]} />
      <meshStandardMaterial color={CORNICE} roughness={0.55} side={DoubleSide} />
    </mesh>
  );
}

function Rail({ y, thickness }: { y: number; thickness: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[HALL_RADIUS - thickness, thickness, 8, SEGMENTS]} />
      <meshStandardMaterial color={GILT} metalness={0.85} roughness={0.3} />
    </mesh>
  );
}

/**
 * The хана dressed in the salon manner, but round: olive wall, verde dado and skirting,
 * gilt rails, a lapis алхан хээ frieze and a stepped cream cornice under the roof.
 */
export function RoundWall() {
  const silk = useRepeatedTexture(getWallSilkTexture, Math.round(CIRCUMFERENCE / 0.9), WALL_HEIGHT / 0.9);
  const verde = useRepeatedTexture(getVerdeTexture, CIRCUMFERENCE / 1.6, 0.3);
  const frieze = useRepeatedTexture(getFriezeTexture, Math.round(CIRCUMFERENCE / (FRIEZE_HEIGHT * (512 / 192))), 1);
  const steps = [
    { drop: 0.37, height: 0.06, depth: 0.1 },
    { drop: 0.28, height: 0.12, depth: 0.2 },
    { drop: 0.11, height: 0.22, depth: 0.32 },
  ];

  return (
    <group>
      <Band bottom={0} height={WALL_HEIGHT}>
        <meshStandardMaterial map={silk} roughness={0.9} side={BackSide} />
      </Band>
      <Band bottom={0} height={0.6} inset={0.03}>
        <meshStandardMaterial map={verde} roughness={0.25} metalness={0.05} side={BackSide} />
      </Band>
      <Band bottom={0} height={0.16} inset={0.07}>
        <meshStandardMaterial color="#121713" roughness={0.3} side={BackSide} />
      </Band>
      <Ledge y={0.6} inset={0.03} />
      <Ledge y={0.16} inset={0.07} />
      <Rail y={0.62} thickness={0.03} />
      <Rail y={FRIEZE_BOTTOM - 0.05} thickness={0.025} />
      <Band bottom={FRIEZE_BOTTOM} height={FRIEZE_HEIGHT} inset={0.01}>
        <meshStandardMaterial map={frieze} roughness={0.5} metalness={0.2} side={BackSide} />
      </Band>
      {steps.map(({ drop, height, depth }) => (
        <group key={drop}>
          <Band bottom={WALL_HEIGHT - drop - height / 2} height={height} inset={depth}>
            <meshStandardMaterial color={CORNICE} roughness={0.55} side={BackSide} />
          </Band>
          <Ledge y={WALL_HEIGHT - drop - height / 2} inset={depth} />
        </group>
      ))}
    </group>
  );
}
