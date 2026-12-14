'use client';
import { useEffect, useMemo } from 'react';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';

const RED = '#b3141c';
const TWIST_RADIUS = 0.018;
const TWISTS_PER_METRE = 14;

/** One strand of the rope, wound in a helix between `top` and `bottom`. */
function strandGeometry(top: number, bottom: number, phase: number): TubeGeometry {
  const drop = top - bottom;
  const steps = Math.max(40, Math.round(drop * 40));
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    const angle = phase + t * drop * TWISTS_PER_METRE;
    return new Vector3(Math.cos(angle) * TWIST_RADIUS, top - drop * t, Math.sin(angle) * TWIST_RADIUS);
  });
  return new TubeGeometry(new CatmullRomCurve3(points), steps * 3, 0.017, 6, false);
}

/** A loop and a tail with its tassel, one side of the bow knot. */
function KnotSide({ y, side }: { y: number; side: 1 | -1 }) {
  return (
    <group position={[0, y, 0]}>
      <mesh position={[side * 0.12, 0.04, 0]} rotation={[0, 0, side * 0.5]}>
        <torusGeometry args={[0.11, 0.024, 10, 32]} />
        <meshStandardMaterial color={RED} roughness={0.65} />
      </mesh>
      <group rotation={[0, 0, side * 0.22]}>
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
          <meshStandardMaterial color={RED} roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.7, 0]}>
          <coneGeometry args={[0.05, 0.2, 12]} />
          <meshStandardMaterial color={RED} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/** Red twisted rope hanging from the тооно, tied in a bow just beneath it, as in a real ger. */
export function GerRope({ top, bottom }: { top: number; bottom: number }) {
  const strands = useMemo(() => [0, Math.PI].map((phase) => strandGeometry(top, bottom, phase)), [top, bottom]);
  useEffect(() => () => strands.forEach((strand) => strand.dispose()), [strands]);
  const knotY = top - 0.4;

  return (
    <group>
      {strands.map((strand) => (
        <mesh key={strand.uuid} geometry={strand}>
          <meshStandardMaterial color={RED} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, knotY, 0]}>
        <sphereGeometry args={[0.055, 16, 12]} />
        <meshStandardMaterial color={RED} roughness={0.6} />
      </mesh>
      <KnotSide y={knotY} side={1} />
      <KnotSide y={knotY} side={-1} />
    </group>
  );
}
