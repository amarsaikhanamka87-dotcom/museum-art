'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, type Group } from 'three';
import { getColumnMarbleTexture, getVerdeTexture } from '@/components/three/stone-textures';
import { sculptureSpot, type SculptureExhibit as Sculpture } from '@/lib/exhibition/types';
import { LOW_PLINTH_HEIGHT, PLINTH_HEIGHT } from './gallery-geometry';
import type { ExhibitHandlers } from './painting-exhibit';
import { Stupa, Urn } from './turned-forms';
import { CutoutSculpture, ModelSculpture } from './uploaded-sculpture';

const GOLD = '#d2aa58';

/** Marble pedestal: verde base, cream die with a gilt band, moulded top. */
function Plinth({ height }: { height: number }) {
  const isTall = height > 0.5;
  return (
    <group>
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[0.92, 0.14, 0.92]} />
        <meshStandardMaterial map={getVerdeTexture()} roughness={0.2} />
      </mesh>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[isTall ? 0.7 : 0.86, height - 0.2, isTall ? 0.7 : 0.86]} />
        <meshStandardMaterial map={getColumnMarbleTexture()} roughness={0.18} />
      </mesh>
      {isTall && (
        <mesh position={[0, height * 0.55, 0]}>
          <boxGeometry args={[0.72, 0.05, 0.72]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
        </mesh>
      )}
      <mesh position={[0, height - 0.05, 0]}>
        <boxGeometry args={[0.9, 0.1, 0.9]} />
        <meshStandardMaterial map={getVerdeTexture()} roughness={0.2} />
      </mesh>
    </group>
  );
}

function SculptureBody({ exhibit }: { exhibit: Sculpture }) {
  if (exhibit.form === 'stupa') return <Stupa />;
  if (exhibit.form === 'urn') return <Urn />;
  if (!exhibit.asset) return null;
  if (exhibit.form === 'model') return <ModelSculpture src={exhibit.asset.src} />;
  return <CutoutSculpture asset={exhibit.asset} />;
}

/** A sculpture on its plinth; it rises and turns gently towards the visitor on hover. */
export function SculptureExhibit({ exhibit, isHovered, onHover, onSelect }: { exhibit: Sculpture } & ExhibitHandlers) {
  const body = useRef<Group>(null);
  const isBuiltInForm = exhibit.form === 'stupa' || exhibit.form === 'urn';
  const plinth = isBuiltInForm ? PLINTH_HEIGHT : LOW_PLINTH_HEIGHT;
  const spot = sculptureSpot(exhibit);

  useFrame((_, delta) => {
    const group = body.current;
    if (!group) return;
    const blend = 1 - Math.exp(-delta * 8);
    const scale = MathUtils.lerp(group.scale.x, exhibit.scale * (isHovered ? 1.1 : 1), blend);
    group.scale.setScalar(scale);
    group.rotation.y = MathUtils.lerp(group.rotation.y, isHovered ? 0.35 : 0, blend * 0.5);
  });

  return (
    <group position={[spot.x, 0, spot.z]} rotation={[0, MathUtils.degToRad(exhibit.rotation), 0]}>
      <group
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
        <group scale={[Math.max(1, exhibit.scale * 0.85), 1, Math.max(1, exhibit.scale * 0.85)]}>
          <Plinth height={plinth} />
        </group>
        <group ref={body} position={[0, plinth, 0]} scale={exhibit.scale}>
          <SculptureBody exhibit={exhibit} />
        </group>
      </group>
    </group>
  );
}
