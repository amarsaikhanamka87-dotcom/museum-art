'use client';
import { MeshReflectorMaterial } from '@react-three/drei';
import { Bench } from '@/components/three/bench';
import { HALL_RADIUS } from '@/lib/exhibition/types';
import { Bagana } from './bagana';
import { BENCH_SPOTS, PILLAR_SPOTS } from './gallery-geometry';
import { GerCeiling } from './ger-ceiling';
import { GerDoor } from './ger-door';
import { getGerFloorTexture } from './ger-floor-texture';
import { RoundWall } from './round-wall';

/** Soft lamps round the hall, lighting the хана between the central chandelier and the walls. */
const LAMP_COUNT = 6;
const LAMPS = Array.from({ length: LAMP_COUNT }, (_, index) => {
  const angle = (index / LAMP_COUNT) * Math.PI * 2 + Math.PI / LAMP_COUNT;
  return [Math.sin(angle) * 7, 4.6, Math.cos(angle) * 7] as [number, number, number];
});

/** The round гэр hall: polished marble floor, the dressed хана, door, багана and painted roof. */
export function GerHall({ reflective = true }: { reflective?: boolean }) {
  const floor = getGerFloorTexture();

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[HALL_RADIUS, 160]} />
        {reflective ? (
          <MeshReflectorMaterial
            map={floor}
            resolution={1024}
            blur={[120, 40]}
            mixBlur={0.5}
            mixStrength={2.2}
            mixContrast={1.05}
            mirror={0.6}
            depthScale={0.3}
            minDepthThreshold={0.6}
            maxDepthThreshold={1.6}
            roughness={0.16}
            metalness={0.06}
            color="#dcd2bf"
          />
        ) : (
          <meshStandardMaterial map={floor} roughness={0.16} metalness={0.05} color="#dcd2bf" />
        )}
      </mesh>

      <RoundWall />
      <GerDoor />
      {PILLAR_SPOTS.map((spot) => (
        <Bagana key={`${spot.x}:${spot.z}`} x={spot.x} z={spot.z} />
      ))}
      <GerCeiling />
      {BENCH_SPOTS.map((spot) => (
        <group key={spot.x} position={[spot.x, 0, spot.z]} rotation={[0, Math.PI / 2, 0]}>
          <Bench x={0} z={0} />
        </group>
      ))}
      {LAMPS.map((position) => (
        <pointLight key={position.join()} position={position} color="#ffdcae" intensity={9} distance={11} decay={1.4} />
      ))}
    </group>
  );
}
