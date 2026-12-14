'use client';
import { getFriezeTexture } from './mongol-patterns';
import { getVerdeTexture } from './stone-textures';
import { useRepeatedTexture } from './use-repeated-texture';

export const ROOM_HEIGHT = 4.4;
const WALL_GREEN = '#4a4631';
const GILT = '#b8914a';
const CORNICE = '#dcd0b6';
const FRIEZE_HEIGHT = 0.38;

interface ClassicalWallProps {
  length: number;
  height?: number;
  position: [number, number, number];
  rotationY?: number;
}

/**
 * Olive salon wall dressed in the Roman manner: verde marble dado and skirting, gilt rails,
 * a lapis frieze of алхан хээ, and a stepped cream cornice.
 */
export function ClassicalWall({ length, height: wallHeight = ROOM_HEIGHT, position, rotationY = 0 }: ClassicalWallProps) {
  const friezeBottom = wallHeight - 0.78;
  const verde = useRepeatedTexture(getVerdeTexture, length / 1.6, 0.3);
  const frieze = useRepeatedTexture(getFriezeTexture, Math.round(length / (FRIEZE_HEIGHT * (512 / 192))), 1);

  const rail = (y: number, height: number, depth: number) => (
    <mesh position={[0, y, depth / 2]}>
      <boxGeometry args={[length, height, depth]} />
      <meshStandardMaterial color={GILT} metalness={0.85} roughness={0.3} />
    </mesh>
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, wallHeight / 2, 0]}>
        <planeGeometry args={[length, wallHeight]} />
        <meshStandardMaterial color={WALL_GREEN} roughness={0.95} />
      </mesh>

      <mesh position={[0, 0.3, 0.015]}>
        <boxGeometry args={[length, 0.6, 0.03]} />
        <meshStandardMaterial map={verde} roughness={0.25} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.08, 0.035]}>
        <boxGeometry args={[length, 0.16, 0.07]} />
        <meshStandardMaterial color="#121713" roughness={0.3} />
      </mesh>
      {rail(0.62, 0.05, 0.06)}
      {rail(friezeBottom - 0.05, 0.04, 0.05)}

      <mesh position={[0, friezeBottom + FRIEZE_HEIGHT / 2, 0.01]}>
        <planeGeometry args={[length, FRIEZE_HEIGHT]} />
        <meshStandardMaterial map={frieze} roughness={0.5} metalness={0.2} />
      </mesh>

      {[
        [0.37, 0.06, 0.1],
        [0.28, 0.12, 0.2],
        [0.11, 0.22, 0.32],
      ].map(([drop, height, depth]) => (
        <mesh key={drop} position={[0, wallHeight - drop, depth / 2]}>
          <boxGeometry args={[length, height, depth]} />
          <meshStandardMaterial color={CORNICE} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}
