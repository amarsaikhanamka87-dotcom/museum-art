'use client';
import { useMemo } from 'react';
import { DoubleSide } from 'three';
import { useRepeatedTexture } from '@/components/three/use-repeated-texture';
import { TOONO_RADIUS, TOONO_Y } from './ger-geometry';
import { getToonoSideTexture, getToonoTexture, TOONO_INNER_RATIO } from './ger-textures';

const INNER = TOONO_RADIUS * TOONO_INNER_RATIO;
const RISE = 0.85;
const RIM_DEPTH = 0.45;
const GOLD = '#e3b65a';
const BROWN = '#6b2410';
export const TOONO_TOP = TOONO_Y + RISE;

/** One curved bow (хавирга) of the тооно, spanning the opening at `offset` from its centre. */
function Bow({ offset, turned }: { offset: number; turned: boolean }) {
  const painted = useRepeatedTexture(getToonoSideTexture, 2, 1);
  const { radius, arc } = useMemo(() => {
    const half = Math.sqrt(INNER * INNER - offset * offset);
    const bowRadius = (half * half + RISE * RISE) / (2 * RISE);
    return { radius: bowRadius, arc: 2 * Math.asin(half / bowRadius) };
  }, [offset]);

  return (
    <group rotation={[0, turned ? Math.PI / 2 : 0, 0]}>
      <mesh position={[0, TOONO_Y + RISE - radius, offset]} rotation={[0, 0, Math.PI / 2 - arc / 2]}>
        <torusGeometry args={[radius, offset === 0 ? 0.11 : 0.08, 12, 64, arc]} />
        <meshStandardMaterial map={painted} roughness={0.5} emissiveMap={painted} emissive="#ffffff" emissiveIntensity={0.04} />
      </mesh>
    </group>
  );
}

/** A painted rim band (outer or inner wall of the wheel). */
function Rim({ radius, repeats }: { radius: number; repeats: number }) {
  const painted = useRepeatedTexture(getToonoSideTexture, repeats, 1);
  return (
    <group>
      <mesh position={[0, TOONO_Y + RIM_DEPTH / 2, 0]}>
        <cylinderGeometry args={[radius, radius, RIM_DEPTH, 96, 1, true]} />
        <meshStandardMaterial map={painted} side={DoubleSide} roughness={0.5} emissiveMap={painted} emissive="#ffffff" emissiveIntensity={0.04} />
      </mesh>
      {[-0.005, RIM_DEPTH].map((y) => (
        <mesh key={y} position={[0, TOONO_Y + y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.06, 10, 128]} />
          <meshStandardMaterial color={y < 0 ? GOLD : BROWN} metalness={y < 0 ? 1 : 0} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Тооно — the crown wheel of the ger, open to the sky: painted underside and rims with
 * a running угалз, and crossed bows meeting at a carved boss.
 */
export function Toono() {
  const face = useRepeatedTexture(getToonoTexture, 1, 1);
  const boss = useRepeatedTexture(getToonoSideTexture, 1, 1);
  const offsets = [-0.62, 0, 0.62];

  return (
    <group>
      <mesh position={[0, TOONO_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[INNER, TOONO_RADIUS, 96, 1]} />
        <meshStandardMaterial map={face} side={DoubleSide} roughness={0.45} emissiveMap={face} emissive="#ffffff" emissiveIntensity={0.05} />
      </mesh>
      <Rim radius={TOONO_RADIUS} repeats={7} />
      <Rim radius={INNER} repeats={5} />
      {offsets.map((offset) => (
        <group key={offset}>
          <Bow offset={offset} turned={false} />
          <Bow offset={offset} turned />
        </group>
      ))}
      <mesh position={[0, TOONO_TOP - 0.02, 0]}>
        <cylinderGeometry args={[0.26, 0.3, 0.2, 32]} />
        <meshStandardMaterial map={boss} roughness={0.5} />
      </mesh>
      <mesh position={[0, TOONO_TOP - 0.1, 0]}>
        <sphereGeometry args={[0.1, 20, 12]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
      </mesh>
      <pointLight position={[0, TOONO_Y - 0.8, 0]} color="#f3f6ff" intensity={16} distance={12} decay={1.5} />
    </group>
  );
}
