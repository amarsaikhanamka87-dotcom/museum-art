'use client';
import { getColumnMarbleTexture, getVerdeTexture } from './stone-textures';

const GILT = '#c9a35c';
const LACQUER = '#7c1f1b';
const SHAFT_BOTTOM = 0.36;
const SHAFT_TOP = 3.28;

/**
 * Engaged marble column: Roman base and shaft, with a lacquer-red and gilt necking
 * borrowed from the pillars of Mongolian temples.
 */
export function Column({ x, z = 0.3 }: { x: number; z?: number }) {
  const shaftHeight = SHAFT_TOP - SHAFT_BOTTOM;

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.62, 0.24, 0.62]} />
        <meshStandardMaterial map={getVerdeTexture()} roughness={0.2} />
      </mesh>
      {[
        [0.27, 0.26, 0.055],
        [0.33, 0.23, 0.04],
      ].map(([y, radius, tube]) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, tube, 12, 40]} />
          <meshStandardMaterial color="#e2d7c2" roughness={0.3} />
        </mesh>
      ))}

      <mesh position={[0, SHAFT_BOTTOM + shaftHeight / 2, 0]}>
        <cylinderGeometry args={[0.18, 0.21, shaftHeight, 40]} />
        <meshStandardMaterial map={getColumnMarbleTexture()} roughness={0.18} metalness={0.02} />
      </mesh>

      <mesh position={[0, SHAFT_TOP + 0.09, 0]}>
        <cylinderGeometry args={[0.19, 0.185, 0.18, 40]} />
        <meshStandardMaterial color={LACQUER} roughness={0.35} />
      </mesh>
      {[SHAFT_TOP, SHAFT_TOP + 0.18].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.192, 0.022, 10, 40]} />
          <meshStandardMaterial color={GILT} metalness={1} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, SHAFT_TOP + 0.26, 0]}>
        <cylinderGeometry args={[0.29, 0.2, 0.14, 40]} />
        <meshStandardMaterial color={GILT} metalness={0.95} roughness={0.28} />
      </mesh>
      <mesh position={[0, SHAFT_TOP + 0.37, 0]}>
        <boxGeometry args={[0.66, 0.08, 0.66]} />
        <meshStandardMaterial color="#e2d7c2" roughness={0.4} />
      </mesh>
    </group>
  );
}
