'use client';
import { useRepeatedTexture } from '@/components/three/use-repeated-texture';
import { PILLAR_RADIUS } from './gallery-geometry';
import { TOONO_Y } from './ger-geometry';
import { getBaganaTexture, getToonoSideTexture } from './ger-textures';

const GOLD = '#e3b65a';
const BASE = 0.34;
const CAPITAL = 0.9;
const SHAFT = TOONO_Y - BASE - CAPITAL;

/**
 * Багана — one of the red pillars holding up the тооно: a lotus base, a lacquered shaft
 * with a gold угалз, and a painted bracket capital under the wheel.
 */
export function Bagana({ x, z }: { x: number; z: number }) {
  const shaft = useRepeatedTexture(getBaganaTexture, 1, 1);
  const painted = useRepeatedTexture(getToonoSideTexture, 1, 1);
  // Bracket runs across the radius, like the cross-beam of a temple capital.
  const facing = Math.atan2(x, z);

  return (
    <group position={[x, 0, z]} rotation={[0, facing, 0]}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[PILLAR_RADIUS + 0.18, PILLAR_RADIUS + 0.22, 0.16, 32]} />
        <meshStandardMaterial color="#1f3c78" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[PILLAR_RADIUS + 0.04, PILLAR_RADIUS + 0.16, 0.18, 32]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[0, BASE + SHAFT / 2, 0]}>
        <cylinderGeometry args={[PILLAR_RADIUS * 0.92, PILLAR_RADIUS, SHAFT, 24]} />
        <meshStandardMaterial map={shaft} roughness={0.4} emissiveMap={shaft} emissive="#ffffff" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, BASE + SHAFT + 0.12, 0]}>
        <cylinderGeometry args={[PILLAR_RADIUS + 0.06, PILLAR_RADIUS * 0.92, 0.24, 24]} />
        <meshStandardMaterial map={painted} roughness={0.45} />
      </mesh>
      <mesh position={[0, BASE + SHAFT + 0.36, 0]}>
        <boxGeometry args={[0.5, 0.24, 0.5]} />
        <meshStandardMaterial map={painted} roughness={0.45} />
      </mesh>
      <mesh position={[0, BASE + SHAFT + 0.66, 0]}>
        <boxGeometry args={[1.5, 0.36, 0.34]} />
        <meshStandardMaterial map={painted} roughness={0.45} emissiveMap={painted} emissive="#ffffff" emissiveIntensity={0.06} />
      </mesh>
      {[-0.78, 0.78].map((end) => (
        <mesh key={end} position={[end, BASE + SHAFT + 0.66, 0]}>
          <sphereGeometry args={[0.1, 16, 12]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}
