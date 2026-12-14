'use client';
import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, DoubleSide, Vector3 } from 'three';
import { useArtTexture } from '@/components/three/use-art-texture';
import type { ExhibitAsset } from '@/lib/exhibition/types';

const MODEL_HEIGHT = 1.8;

/** An uploaded .glb statue, scaled to life size and stood on the floor of its plinth. */
export function ModelSculpture({ src }: { src: string }) {
  const { scene } = useGLTF(src);
  const { model, scale, offset } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new Box3().setFromObject(clone);
    const size = box.getSize(new Vector3());
    const centre = box.getCenter(new Vector3());
    const fit = size.y > 0 ? MODEL_HEIGHT / size.y : 1;
    return { model: clone, scale: fit, offset: [-centre.x * fit, -box.min.y * fit, -centre.z * fit] as const };
  }, [scene]);

  return (
    <group position={[offset[0], offset[1], offset[2]]} scale={scale}>
      <primitive object={model} />
    </group>
  );
}

/** A transparent PNG of a statue, stood upright like a painted stage figure. */
export function CutoutSculpture({ asset }: { asset: ExhibitAsset }) {
  const texture = useArtTexture(asset.src);
  const width = MODEL_HEIGHT * (asset.width / asset.height);
  return (
    <mesh position={[0, MODEL_HEIGHT / 2, 0]}>
      <planeGeometry args={[width, MODEL_HEIGHT]} />
      <meshStandardMaterial map={texture} alphaTest={0.4} transparent side={DoubleSide} roughness={0.6} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.2} />
    </mesh>
  );
}
