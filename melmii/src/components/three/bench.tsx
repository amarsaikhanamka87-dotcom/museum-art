'use client';

/** Walnut gallery bench with a deep red velvet cushion and gilt feet. */
export function Bench({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[1.6, 0.11, 0.5]} />
        <meshStandardMaterial color="#5a1d1a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[1.66, 0.06, 0.54]} />
        <meshStandardMaterial color="#3b2418" roughness={0.45} />
      </mesh>
      {[-0.7, 0.7].map((legX) => (
        <group key={legX}>
          <mesh position={[legX, 0.17, 0]}>
            <boxGeometry args={[0.08, 0.3, 0.42]} />
            <meshStandardMaterial color="#3b2418" roughness={0.45} />
          </mesh>
          <mesh position={[legX, 0.02, 0]}>
            <boxGeometry args={[0.12, 0.04, 0.46]} />
            <meshStandardMaterial color="#c9a35c" metalness={1} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
