'use client';
import { useEffect, useRef } from 'react';
import { useArtTexture } from './use-art-texture';
import { AdditiveBlending, type Group, type SpotLight } from 'three';
import type { Placement } from './placements';
import { getWashTexture } from './textures';

interface ArtFrameProps {
  placement: Placement;
  isHidden?: boolean;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
}

const FRAME = 0.075;
const DEPTH = 0.07;

/** Gilded frame for paintings; slim black frame with mat for photographs of sculpture. */
export function ArtFrame({ placement, isHidden = false, onSelect, onHover }: ArtFrameProps) {
  const { artwork, position, rotationY, displayHeight } = placement;
  const texture = useArtTexture(artwork.image.src);

  const isPhoto = artwork.kind !== 'painting';
  const mat = isPhoto ? 0.16 : 0;
  const height = displayHeight;
  const width = height * (artwork.image.width / artwork.image.height);
  const outerWidth = width + mat * 2 + FRAME * 2;
  const outerHeight = height + mat * 2 + FRAME * 2;
  const frameColor = isPhoto ? '#141210' : '#a8854c';

  const spotRef = useRef<SpotLight>(null);
  const targetRef = useRef<Group>(null);
  useEffect(() => {
    if (spotRef.current && targetRef.current) spotRef.current.target = targetRef.current;
  }, []);

  const bars: [number, number, number, number][] = [
    [0, outerHeight / 2 - FRAME / 2, outerWidth, FRAME],
    [0, -outerHeight / 2 + FRAME / 2, outerWidth, FRAME],
    [-outerWidth / 2 + FRAME / 2, 0, FRAME, outerHeight],
    [outerWidth / 2 - FRAME / 2, 0, FRAME, outerHeight],
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.35, -0.05]} renderOrder={1}>
        <planeGeometry args={[outerWidth * 2.1, outerHeight * 2.4]} />
        <meshBasicMaterial map={getWashTexture()} transparent opacity={0.32} blending={AdditiveBlending} depthWrite={false} />
      </mesh>

      <group
        onClick={(event) => {
          event.stopPropagation();
          onSelect?.(artwork.id);
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHover?.(artwork.id);
        }}
        onPointerOut={() => onHover?.(null)}
      >
        {bars.map(([x, y, w, h], index) => (
          <mesh key={index} position={[x, y, 0]} castShadow>
            <boxGeometry args={[w, h, DEPTH]} />
            <meshStandardMaterial color={frameColor} metalness={isPhoto ? 0.2 : 0.75} roughness={isPhoto ? 0.5 : 0.32} />
          </mesh>
        ))}
        {isPhoto && (
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[width + mat * 2, height + mat * 2]} />
            <meshStandardMaterial color="#efe9dc" roughness={0.95} />
          </mesh>
        )}
        <mesh position={[0, 0, 0]} visible={!isHidden}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial map={texture} roughness={0.72} metalness={0} />
        </mesh>
        <mesh position={[0, 0, -DEPTH / 2]}>
          <planeGeometry args={[outerWidth, outerHeight]} />
          <meshStandardMaterial color="#14110d" />
        </mesh>
      </group>

      <mesh position={[outerWidth / 2 + 0.28, -outerHeight / 2 + 0.12, -0.02]}>
        <planeGeometry args={[0.2, 0.13]} />
        <meshStandardMaterial color="#e8e1d2" roughness={0.9} />
      </mesh>

      <group ref={targetRef} position={[0, 0, 0]} />
      <mesh position={[0, 2.55, 2.3]} rotation={[0.95, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.065, 0.22, 18]} />
        <meshStandardMaterial color="#121110" metalness={0.6} roughness={0.4} />
      </mesh>
      <spotLight ref={spotRef} position={[0, 2.4, 2.3]} angle={0.42} penumbra={0.75} intensity={34} distance={7} decay={1.6} color="#ffdcae" />
    </group>
  );
}
