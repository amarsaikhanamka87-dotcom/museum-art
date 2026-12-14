'use client';
import type { CanvasTexture } from 'three';
import { makeCanvasTexture, once } from '@/components/three/canvas-texture';
import { drawUlzii } from '@/components/three/mongol-patterns';
import { HALL_RADIUS } from '@/lib/exhibition/types';
import { GER_COLORS as C, runningScroll } from './ger-ornaments';

const WIDTH = 2.4;
const HEIGHT = 3.6;
const GILT = '#d2aa58';

/** Painted double door: orange frame with угалз, lapis panels, an өлзий on each leaf. */
const getDoorTexture = once((): CanvasTexture =>
  makeCanvasTexture(512, 768, (context) => {
    context.fillStyle = C.orange;
    context.fillRect(0, 0, 512, 768);
    runningScroll(context, (along, across) => [along, 34 + across], { length: 512, amplitude: 14, wavelength: 128, lineWidth: 8 });
    context.fillStyle = C.brown;
    context.fillRect(254, 64, 4, 704);
    for (const left of [28, 278]) {
      context.fillStyle = C.brown;
      context.fillRect(left - 4, 76, 214, 664);
      context.fillStyle = '#1f3c78';
      context.fillRect(left, 80, 206, 656);
      runningScroll(context, (along, across) => [left + 103 + across, 96 + along], {
        length: 624,
        amplitude: 40,
        wavelength: 208,
        lineWidth: 10,
        colors: { outline: '#0d1d40', line: C.gold },
      });
      context.save();
      context.translate(left + 103, 408);
      context.rotate(Math.PI / 4);
      context.fillStyle = C.red;
      context.fillRect(-46, -46, 92, 92);
      drawUlzii(context, 34);
      context.restore();
    }
  }),
);

/** The гэр door in the south wall, behind the visitor on arrival, in a gilt surround. */
export function GerDoor() {
  const z = HALL_RADIUS - 0.12;
  return (
    <group position={[0, 0, z]} rotation={[0, Math.PI, 0]}>
      <mesh position={[0, HEIGHT / 2, 0]}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshStandardMaterial map={getDoorTexture()} roughness={0.5} emissiveMap={getDoorTexture()} emissive="#ffffff" emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[0, HEIGHT + 0.12, 0.04]}>
        <boxGeometry args={[WIDTH + 0.5, 0.24, 0.12]} />
        <meshStandardMaterial color={GILT} metalness={1} roughness={0.25} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (WIDTH / 2 + 0.1), HEIGHT / 2, 0.04]}>
          <boxGeometry args={[0.2, HEIGHT, 0.12]} />
          <meshStandardMaterial color={GILT} metalness={1} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}
