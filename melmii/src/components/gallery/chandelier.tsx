'use client';
import { useLayoutEffect, useRef } from 'react';
import { Object3D, type InstancedMesh } from 'three';
import { WALL_HEIGHT } from '@/lib/exhibition/types';

const GOLD = '#d2aa58';
/** Height of the chandelier's body above the floor. */
export const HANG_Y = 4.9;
const TIERS = [
  { radius: 0.62, y: 0, count: 12 },
  { radius: 0.38, y: 0.42, count: 8 },
];
const PRISMS_PER_ARM = 3;

/** Gilt crystal chandelier: two tiers of candles hung with prisms, and a warm light. */
export function Chandelier({ along, ceilingY = WALL_HEIGHT + 4.6 }: { along: number; ceilingY?: number }) {
  const chain = ceilingY - HANG_Y;
  const prismsRef = useRef<InstancedMesh>(null);
  const flamesRef = useRef<InstancedMesh>(null);
  const prismCount = TIERS.reduce((sum, tier) => sum + tier.count * PRISMS_PER_ARM, 0);
  const flameCount = TIERS.reduce((sum, tier) => sum + tier.count, 0);

  useLayoutEffect(() => {
    const prisms = prismsRef.current;
    const flames = flamesRef.current;
    if (!prisms || !flames) return;
    const dummy = new Object3D();
    let prism = 0;
    let flame = 0;
    for (const tier of TIERS) {
      for (let arm = 0; arm < tier.count; arm += 1) {
        const angle = (arm / tier.count) * Math.PI * 2;
        const x = Math.cos(angle) * tier.radius;
        const z = Math.sin(angle) * tier.radius;
        for (let drop = 0; drop < PRISMS_PER_ARM; drop += 1) {
          dummy.position.set(x * 0.9, tier.y - 0.08 - drop * 0.07, z * 0.9);
          dummy.scale.setScalar(1 - drop * 0.2);
          dummy.updateMatrix();
          prisms.setMatrixAt(prism, dummy.matrix);
          prism += 1;
        }
        dummy.position.set(x, tier.y + 0.12, z);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        flames.setMatrixAt(flame, dummy.matrix);
        flame += 1;
      }
    }
    prisms.instanceMatrix.needsUpdate = true;
    flames.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[0, HANG_Y, -along]}>
      <mesh position={[0, chain / 2, 0]}>
        <cylinderGeometry args={[0.018, 0.018, chain, 6]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.07, 0.12, 0.9, 16]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.32, 0]}>
        <sphereGeometry args={[0.16, 20, 14]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} />
      </mesh>
      {TIERS.map((tier) => (
        <mesh key={tier.y} position={[0, tier.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[tier.radius, 0.025, 8, 48]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
        </mesh>
      ))}
      <instancedMesh ref={prismsRef} args={[undefined, undefined, prismCount]}>
        <octahedronGeometry args={[0.035, 0]} />
        <meshStandardMaterial color="#ffffff" metalness={0.1} roughness={0.02} emissive="#fff4df" emissiveIntensity={0.35} />
      </instancedMesh>
      <instancedMesh ref={flamesRef} args={[undefined, undefined, flameCount]}>
        <sphereGeometry args={[0.028, 10, 8]} />
        <meshBasicMaterial color="#fff1c9" toneMapped={false} />
      </instancedMesh>
      <pointLight position={[0, -0.2, 0]} color="#ffd8a0" intensity={26} distance={16} decay={1.4} />
    </group>
  );
}
