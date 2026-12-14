'use client';
import { useMemo } from 'react';
import { Vector2 } from 'three';

const GOLD = '#e2b866';
const BRONZE = '#5c3f26';

const toPoints = (profile: [number, number][]) => profile.map(([radius, y]) => new Vector2(radius, y));

/** Mongolian суврага: stepped square throne, bell-shaped dome, ringed spire and sun-moon finial. */
export function Stupa() {
  const dome = useMemo(
    () =>
      toPoints([
        [0.001, 0.42], [0.31, 0.42], [0.31, 0.46], [0.34, 0.5], [0.34, 0.58], [0.31, 0.7], [0.24, 0.81], [0.13, 0.9], [0.001, 0.93],
      ]),
    [],
  );
  const spire = useMemo(() => {
    const profile: [number, number][] = [[0.001, 1.04]];
    for (let ring = 0; ring < 13; ring += 1) {
      const radius = 0.095 - ring * 0.005;
      const y = 1.04 + ring * 0.033;
      profile.push([radius, y], [radius * 0.82, y + 0.017]);
    }
    profile.push([0.03, 1.48], [0.001, 1.48]);
    return toPoints(profile);
  }, []);

  return (
    <group>
      {[
        [0.86, 0.09, 0.045],
        [0.72, 0.09, 0.135],
        [0.6, 0.1, 0.23],
        [0.5, 0.12, 0.34],
      ].map(([width, height, y]) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[width, height, width]} />
          <meshStandardMaterial color={y > 0.3 ? GOLD : '#e8ddc7'} metalness={y > 0.3 ? 1 : 0.1} roughness={0.28} />
        </mesh>
      ))}
      <mesh>
        <latheGeometry args={[dome, 48]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.985, 0]}>
        <boxGeometry args={[0.24, 0.09, 0.24]} />
        <meshStandardMaterial color="#7c1f1b" roughness={0.4} />
      </mesh>
      <mesh>
        <latheGeometry args={[spire, 32]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.53, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.06, 0.014, 8, 24, Math.PI]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.035, 16, 12]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.15} />
      </mesh>
    </group>
  );
}

/** Bronze palace urn with gilt bands, lid and finial. */
export function Urn() {
  const body = useMemo(
    () =>
      toPoints([
        [0.001, 0], [0.2, 0], [0.2, 0.05], [0.11, 0.1], [0.1, 0.2], [0.22, 0.34], [0.3, 0.5], [0.29, 0.62], [0.18, 0.74], [0.15, 0.8], [0.2, 0.84], [0.001, 0.86],
      ]),
    [],
  );
  return (
    <group>
      <mesh>
        <latheGeometry args={[body, 48]} />
        <meshStandardMaterial color={BRONZE} metalness={0.85} roughness={0.38} />
      </mesh>
      {[
        [0.5, 0.3],
        [0.2, 0.105],
        [0.84, 0.2],
      ].map(([y, radius]) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius, 0.018, 8, 40]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.22} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.3, 0.64, 0]} rotation={[0, 0, side * 0.4]}>
          <torusGeometry args={[0.08, 0.016, 8, 20, Math.PI * 1.3]} />
          <meshStandardMaterial color={GOLD} metalness={1} roughness={0.22} />
        </mesh>
      ))}
      <mesh position={[0, 0.93, 0]}>
        <sphereGeometry args={[0.05, 16, 12]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}
