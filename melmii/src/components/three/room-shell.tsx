'use client';
import { MeshReflectorMaterial } from '@react-three/drei';
import { ClassicalWall, ROOM_HEIGHT } from './classical-wall';
import { getCofferTexture, getFloorBorderTexture, getUlziiMedallionTexture } from './mongol-patterns';
import { getMarbleFloorTexture } from './stone-textures';
import { useRepeatedTexture } from './use-repeated-texture';

interface RoomShellProps {
  /** Wall run along x, from `start` to `end`. */
  start: number;
  end: number;
  depth?: number;
  /** Mirror-like floor reflections; off on phones for performance. */
  reflective?: boolean;
  /** x of each өлзий floor medallion in front of the wall. */
  medallionXs?: number[];
}

const MARBLE_REPEAT = 3; // metres covered by one 2 × 2 slab texture
const BORDER_WIDTH = 0.46;

/** Round өлзий inlay set into the marble floor. */
export function FloorMedallion({ x, z, radius = 0.78 }: { x: number; z: number; radius?: number }) {
  return (
    <mesh position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[radius, 64]} />
      <meshStandardMaterial map={getUlziiMedallionTexture()} roughness={0.14} metalness={0.1} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

/** Roman-style hall: polished marble floor with a meander border, dressed walls and a coffered ceiling. */
export function RoomShell({ start, end, depth = 12, reflective = true, medallionXs = [] }: RoomShellProps) {
  const length = end - start;
  const centerX = (start + end) / 2;
  const marble = useRepeatedTexture(getMarbleFloorTexture, length / MARBLE_REPEAT, depth / MARBLE_REPEAT);
  const border = useRepeatedTexture(getFloorBorderTexture, Math.round(length / (BORDER_WIDTH * (512 / 192))), 1);
  const coffers = useRepeatedTexture(getCofferTexture, length / 2, depth / 2);

  return (
    <group>
      <ClassicalWall length={length} position={[centerX, 0, 0]} />
      <ClassicalWall length={depth} position={[start, 0, depth / 2]} rotationY={Math.PI / 2} />
      <ClassicalWall length={depth} position={[end, 0, depth / 2]} rotationY={-Math.PI / 2} />

      <mesh position={[centerX, 0, depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length, depth]} />
        {reflective ? (
          <MeshReflectorMaterial
            map={marble}
            resolution={1024}
            blur={[180, 60]}
            mixBlur={0.6}
            mixStrength={2.2}
            mixContrast={1.1}
            mirror={0.6}
            depthScale={0.4}
            minDepthThreshold={0.5}
            maxDepthThreshold={1.4}
            roughness={0.18}
            metalness={0.08}
            color="#d6cbb6"
          />
        ) : (
          <meshStandardMaterial map={marble} roughness={0.16} metalness={0.05} color="#d6cbb6" />
        )}
      </mesh>

      <mesh position={[centerX, 0.003, 0.24 + BORDER_WIDTH / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length, BORDER_WIDTH]} />
        <meshStandardMaterial map={border} roughness={0.16} metalness={0.05} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      {medallionXs.map((x) => (
        <FloorMedallion key={x} x={x} z={2.7} />
      ))}

      <mesh position={[centerX, ROOM_HEIGHT, depth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length, depth]} />
        <meshStandardMaterial map={coffers} roughness={0.9} />
      </mesh>
    </group>
  );
}
