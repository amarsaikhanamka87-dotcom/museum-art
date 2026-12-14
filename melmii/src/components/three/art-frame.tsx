'use client';
import { useEffect, useRef } from 'react';
import { useArtTexture } from './use-art-texture';
import { AdditiveBlending, type Group, type SpotLight } from 'three';
import type { Placement } from './placements';
import { getWashTexture } from './textures';
import { GiltFrame, giltOuterMargin } from './gilt-frame';

interface ArtFrameProps {
  placement: Placement;
  isHidden?: boolean;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
}

export const EBONY = 0.06;
const LIGHT_HEIGHT = 4.05;

/** Ebony frame with a gilt fillet and a linen mat, for photographs of sculpture. */
export function EbonyFrame({ width, height }: { width: number; height: number }) {
  const outerWidth = width + EBONY * 2;
  const outerHeight = height + EBONY * 2;
  const bars: [number, number, number, number][] = [
    [0, outerHeight / 2 - EBONY / 2, outerWidth, EBONY],
    [0, -outerHeight / 2 + EBONY / 2, outerWidth, EBONY],
    [-outerWidth / 2 + EBONY / 2, 0, EBONY, outerHeight],
    [outerWidth / 2 - EBONY / 2, 0, EBONY, outerHeight],
  ];
  return (
    <group>
      {bars.map(([x, y, w, h], index) => (
        <mesh key={index} position={[x, y, 0]}>
          <boxGeometry args={[w, h, 0.07]} />
          <meshStandardMaterial color="#141210" metalness={0.3} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.012]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#efe9dc" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, -0.035]}>
        <planeGeometry args={[outerWidth, outerHeight]} />
        <meshStandardMaterial color="#14110d" />
      </mesh>
    </group>
  );
}

/** A lit artwork on the wall: carved gilt frame for paintings, ebony and mat for photographs. */
export function ArtFrame({ placement, isHidden = false, onSelect, onHover }: ArtFrameProps) {
  const { artwork, position, rotationY, displayHeight, hasLabel = true } = placement;
  const texture = useArtTexture(artwork.image.src);

  const isPhoto = artwork.kind !== 'painting';
  const mat = isPhoto ? 0.16 : 0;
  const height = displayHeight;
  const width = height * (artwork.image.width / artwork.image.height);
  const margin = isPhoto ? EBONY : giltOuterMargin(height);
  const outerWidth = width + mat * 2 + margin * 2;
  const outerHeight = height + mat * 2 + margin * 2;
  const lightY = LIGHT_HEIGHT - position[1];

  const spotRef = useRef<SpotLight>(null);
  const targetRef = useRef<Group>(null);
  useEffect(() => {
    if (spotRef.current && targetRef.current) spotRef.current.target = targetRef.current;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.35, -0.05]} renderOrder={1}>
        <planeGeometry args={[outerWidth * 2.1, outerHeight * 2.4]} />
        <meshBasicMaterial map={getWashTexture()} transparent opacity={hasLabel ? 0.3 : 0.2} blending={AdditiveBlending} depthWrite={false} />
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
        {isPhoto ? <EbonyFrame width={width + mat * 2} height={height + mat * 2} /> : <GiltFrame width={width} height={height} />}
        <mesh position={[0, 0, 0.002]} visible={!isHidden}>
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial map={texture} roughness={0.72} metalness={0} />
        </mesh>
      </group>

      {hasLabel && (
        <mesh position={[outerWidth / 2 + 0.28, -outerHeight / 2 + 0.12, -0.02]}>
          <planeGeometry args={[0.2, 0.13]} />
          <meshStandardMaterial color="#e8e1d2" roughness={0.9} />
        </mesh>
      )}

      <group ref={targetRef} position={[0, 0, 0]} />
      <mesh position={[0, lightY + 0.1, 2.3]} rotation={[0.95, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.065, 0.22, 18]} />
        <meshStandardMaterial color="#2a2216" metalness={0.8} roughness={0.35} />
      </mesh>
      <spotLight ref={spotRef} position={[0, lightY, 2.3]} angle={0.42} penumbra={0.75} intensity={34} distance={7} decay={1.6} color="#ffdcae" />
    </group>
  );
}
