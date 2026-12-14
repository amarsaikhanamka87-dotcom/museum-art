'use client';

/** Low walnut gallery bench with a charcoal cushion. */
export function Bench({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[1.6, 0.09, 0.48]} />
        <meshStandardMaterial color="#2f2a26" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <boxGeometry args={[1.62, 0.05, 0.5]} />
        <meshStandardMaterial color="#4a3322" roughness={0.55} />
      </mesh>
      {[-0.68, 0.68].map((legX) => (
        <mesh key={legX} position={[legX, 0.16, 0]}>
          <boxGeometry args={[0.07, 0.32, 0.4]} />
          <meshStandardMaterial color="#3b2a1e" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
