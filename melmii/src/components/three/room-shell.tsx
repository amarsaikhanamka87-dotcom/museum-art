'use client';
import { MeshReflectorMaterial } from '@react-three/drei';
import { getWoodTexture } from './textures';

interface RoomShellProps {
  /** Wall run along x, from `start` to `end`. */
  start: number;
  end: number;
  depth?: number;
  wallColor?: string;
  /** Mirror-like floor reflections; off on phones for performance. */
  reflective?: boolean;
}

const HEIGHT = 4.4;

/** Wall, reflective oak floor, dark ceiling with track rails — after the reference galleries. */
export function RoomShell({ start, end, depth = 12, wallColor = '#2b2621', reflective = true }: RoomShellProps) {
  const length = end - start;
  const centerX = (start + end) / 2;
  const wood = getWoodTexture();
  wood.repeat.set(length / 3.2, depth / 3.2);

  return (
    <group>
      <mesh position={[centerX, HEIGHT / 2, 0]} receiveShadow>
        <planeGeometry args={[length, HEIGHT]} />
        <meshStandardMaterial color={wallColor} roughness={0.92} />
      </mesh>
      <mesh position={[centerX, 0.06, 0.012]}>
        <planeGeometry args={[length, 0.12]} />
        <meshStandardMaterial color="#17130f" roughness={0.6} />
      </mesh>

      {[start, end].map((x, index) => (
        <mesh key={x} position={[x, HEIGHT / 2, depth / 2]} rotation={[0, index === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[depth, HEIGHT]} />
          <meshStandardMaterial color={wallColor} roughness={0.92} />
        </mesh>
      ))}

      <mesh position={[centerX, 0, depth / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[length, depth]} />
        {reflective ? (
        <MeshReflectorMaterial
          map={wood}
          resolution={512}
          blur={[400, 120]}
          mixBlur={1}
          mixStrength={1.2}
          mixContrast={1}
          mirror={0.35}
          depthScale={0.6}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.2}
          roughness={0.75}
          metalness={0.05}
          color="#c9a37a"
        />
        ) : (
          <meshStandardMaterial map={wood} roughness={0.55} color="#b08a66" />
        )}
      </mesh>

      <mesh position={[centerX, HEIGHT, depth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length, depth]} />
        <meshStandardMaterial color="#0f0d0b" roughness={1} />
      </mesh>
      {[2.3, 5.2].map((z) => (
        <mesh key={z} position={[centerX, HEIGHT - 0.06, z]}>
          <boxGeometry args={[length, 0.04, 0.05]} />
          <meshStandardMaterial color="#1b1916" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}
