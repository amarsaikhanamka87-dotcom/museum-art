'use client';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { DoubleSide, type InstancedMesh } from 'three';
import { useRepeatedTexture } from '@/components/three/use-repeated-texture';
import { getCeilingPaintTexture } from './ceiling-paint';
import { Chandelier, HANG_Y } from './chandelier';
import { liningGeometry, uniMatrices, TOONO_Y } from './ger-geometry';
import { GerRope } from './ger-rope';
import { getSkyTexture, getUniTexture } from './ger-textures';
import { Toono, TOONO_TOP } from './toono';

const UNI_COUNT = 84;
const SKY_SIZE = 60;
/** Short gilt chain between the red rope and the chandelier. */
const CHAIN = 0.45;

/** Every унь of the roof, as a single instanced draw. */
function Uni() {
  const meshRef = useRef<InstancedMesh>(null);
  const texture = useRepeatedTexture(getUniTexture, 1, 1);
  const matrices = useMemo(() => uniMatrices(UNI_COUNT), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, UNI_COUNT]} frustumCulled={false}>
      <cylinderGeometry args={[0.045, 0.07, 1, 10, 1]} />
      <meshStandardMaterial map={texture} roughness={0.45} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.06} />
    </instancedMesh>
  );
}

/** The painted roof lining between the унь. */
function Lining() {
  const geometry = useMemo(() => liningGeometry(), []);
  const paint = getCeilingPaintTexture();
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial map={paint} side={DoubleSide} roughness={0.8} emissiveMap={paint} emissive="#ffffff" emissiveIntensity={0.22} />
    </mesh>
  );
}

/** Blue sky with clouds, seen through the тооно. */
function Sky() {
  const repeats = SKY_SIZE / 26;
  const sky = useRepeatedTexture(getSkyTexture, repeats, repeats);
  return (
    <mesh position={[0, TOONO_Y + 6, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[SKY_SIZE, SKY_SIZE]} />
      <meshBasicMaterial map={sky} side={DoubleSide} fog={false} toneMapped={false} />
    </mesh>
  );
}

/**
 * The roof of the round hall, as inside a temple гэр: унь radiating from the хана to one
 * great тооно, a painted lining between them, and a chandelier on a red rope beneath the sky.
 */
export function GerCeiling() {
  return (
    <group>
      <Sky />
      <Lining />
      <Uni />
      <Toono />
      <GerRope top={TOONO_TOP - 0.12} bottom={HANG_Y + CHAIN} />
      <Chandelier along={0} ceilingY={HANG_Y + CHAIN} />
    </group>
  );
}
