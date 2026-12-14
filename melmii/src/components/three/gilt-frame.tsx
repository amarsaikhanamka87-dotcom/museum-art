'use client';
import { useEffect, useMemo } from 'react';
import { getCarvingTexture } from './mongol-patterns';

const GOLD = '#d2aa58';
const GOLD_BRIGHT = '#ecc877';
const DEPTH = 0.085;

/** Width of the carved band, growing with the picture so small works keep delicate frames. */
export function giltBand(height: number): number {
  return Math.min(0.2, Math.max(0.11, 0.06 + height * 0.05));
}

interface RingProps {
  outerWidth: number;
  outerHeight: number;
  band: number;
  depth: number;
  z: number;
  color: string;
}

/** Four plain gilt bars forming a rectangle (beads and lips). */
function PlainRing({ outerWidth, outerHeight, band, depth, z, color }: RingProps) {
  const bars: [number, number, number, number][] = [
    [0, outerHeight / 2 - band / 2, outerWidth, band],
    [0, -outerHeight / 2 + band / 2, outerWidth, band],
    [-outerWidth / 2 + band / 2, 0, band, outerHeight - band * 2],
    [outerWidth / 2 - band / 2, 0, band, outerHeight - band * 2],
  ];
  return bars.map(([x, y, w, h], index) => (
    <mesh key={index} position={[x, y, z]}>
      <boxGeometry args={[w, h, depth]} />
      <meshStandardMaterial color={color} metalness={0.95} roughness={0.24} />
    </mesh>
  ));
}

/** Rococo corner boss: a low gilt rosette with acanthus leaves running along both sides. */
function Cartouche({ x, y, size }: { x: number; y: number; size: number }) {
  const leaves: [number, number][] = [
    [-Math.sign(x), 0],
    [0, -Math.sign(y)],
  ];
  return (
    <group position={[x, y, DEPTH * 0.5]}>
      <mesh scale={[1, 1, 0.32]}>
        <sphereGeometry args={[size * 0.42, 20, 14]} />
        <meshStandardMaterial color={GOLD_BRIGHT} metalness={1} roughness={0.22} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[size * 0.5, size * 0.07, 8, 28]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
      </mesh>
      {leaves.map(([dx, dy], index) => (
        <mesh key={index} position={[dx * size * 0.72, dy * size * 0.72, -0.012]} scale={[dx ? 1.6 : 0.7, dy ? 1.6 : 0.7, 0.28]}>
          <sphereGeometry args={[size * 0.24, 14, 10]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/** Carved, gilded salon frame around an opening of `width` × `height`. */
export function GiltFrame({ width, height }: { width: number; height: number }) {
  const band = giltBand(height);
  const outerWidth = width + band * 2;
  const outerHeight = height + band * 2;

  const [horizontal, vertical] = useMemo(
    () =>
      [outerWidth, outerHeight - band * 2].map((length) => {
        const texture = getCarvingTexture().clone();
        texture.repeat.set(Math.max(1, Math.round(length / (band * 2))), 1);
        texture.needsUpdate = true;
        return texture;
      }),
    [outerWidth, outerHeight, band],
  );
  useEffect(
    () => () => {
      horizontal.dispose();
      vertical.dispose();
    },
    [horizontal, vertical],
  );

  // Each side is the same carved bar, turned so its bead row always faces outwards.
  const sides = [
    { x: 0, y: outerHeight / 2 - band / 2, turn: 0, length: outerWidth, texture: horizontal },
    { x: 0, y: -outerHeight / 2 + band / 2, turn: Math.PI, length: outerWidth, texture: horizontal },
    { x: -outerWidth / 2 + band / 2, y: 0, turn: Math.PI / 2, length: outerHeight - band * 2, texture: vertical },
    { x: outerWidth / 2 - band / 2, y: 0, turn: -Math.PI / 2, length: outerHeight - band * 2, texture: vertical },
  ];
  const corner = [outerWidth / 2 - band / 2, outerHeight / 2 - band / 2];

  return (
    <group>
      {sides.map((side, index) => (
        <mesh key={index} position={[side.x, side.y, 0]} rotation={[0, 0, side.turn]}>
          <boxGeometry args={[side.length, band, DEPTH]} />
          <meshStandardMaterial color={GOLD} map={side.texture} bumpMap={side.texture} bumpScale={3} metalness={0.9} roughness={0.34} />
        </mesh>
      ))}
      <PlainRing outerWidth={width + 0.05} outerHeight={height + 0.05} band={0.025} depth={DEPTH * 0.7} z={0} color={GOLD_BRIGHT} />
      <PlainRing outerWidth={outerWidth + 0.04} outerHeight={outerHeight + 0.04} band={0.03} depth={DEPTH * 1.2} z={-0.004} color={GOLD} />
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => (
        <Cartouche key={`${sx}${sy}`} x={sx * corner[0]} y={sy * corner[1]} size={band * 1.15} />
      ))}
      <mesh position={[0, 0, -DEPTH / 2]}>
        <planeGeometry args={[outerWidth, outerHeight]} />
        <meshStandardMaterial color="#14110d" />
      </mesh>
    </group>
  );
}

/** Thickness the gilt frame adds on each side, for layout. */
export function giltOuterMargin(height: number): number {
  return giltBand(height) + 0.035;
}
