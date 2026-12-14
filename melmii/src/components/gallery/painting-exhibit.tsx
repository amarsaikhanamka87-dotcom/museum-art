'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group, type MeshStandardMaterial } from 'three';
import { EbonyFrame } from '@/components/three/art-frame';
import { GiltFrame } from '@/components/three/gilt-frame';
import { useArtTexture } from '@/components/three/use-art-texture';
import type { PaintingExhibit as Painting } from '@/lib/exhibition/types';
import { paintingTransform, pictureWidth } from './gallery-geometry';

export interface ExhibitHandlers {
  isHovered: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

const MAT = 0.16;
const HOVER_SCALE = 1.14;
const HOVER_LIFT = 0.28;

/** A framed picture on the wall that grows towards the visitor when the cursor is on it. */
export function PaintingExhibit({ exhibit, isHovered, onHover, onSelect }: { exhibit: Painting } & ExhibitHandlers) {
  const texture = useArtTexture(exhibit.image.src);
  const lift = useRef<Group>(null);
  const picture = useRef<MeshStandardMaterial>(null);
  const { position, rotationY } = paintingTransform(exhibit);
  const height = exhibit.size;
  const width = pictureWidth(exhibit);

  useFrame((_, delta) => {
    const group = lift.current;
    if (!group) return;
    const blend = 1 - Math.exp(-delta * 9);
    const scale = MathUtils.lerp(group.scale.x, isHovered ? HOVER_SCALE : 1, blend);
    group.scale.setScalar(scale);
    group.position.z = MathUtils.lerp(group.position.z, isHovered ? HOVER_LIFT : 0, blend);
    if (picture.current) picture.current.emissiveIntensity = MathUtils.lerp(picture.current.emissiveIntensity, isHovered ? 0.55 : 0.32, blend);
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group
        ref={lift}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHover(exhibit.id);
        }}
        onPointerOut={() => onHover(null)}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(exhibit.id);
        }}
      >
        {exhibit.isPhoto ? <EbonyFrame width={width + MAT * 2} height={height + MAT * 2} /> : <GiltFrame width={width} height={height} />}
        <mesh position={[0, 0, 0.003]}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial ref={picture} map={texture} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.32} roughness={0.7} />
        </mesh>
      </group>
      <mesh position={[0, height / 2 + 0.42, 0.16]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, Math.min(width * 0.6, 1.2), 12]} />
        <meshStandardMaterial color="#d2aa58" metalness={1} roughness={0.3} emissive="#ffcf8a" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}
