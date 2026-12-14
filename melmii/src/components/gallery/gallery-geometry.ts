import { giltOuterMargin } from '@/components/three/gilt-frame';
import { HALL_RADIUS, sculptureSpot, type Exhibit, type PaintingExhibit } from '@/lib/exhibition/types';

export type Vec3 = [number, number, number];

export interface CameraPose {
  position: Vec3;
  target: Vec3;
}

export const EYE_HEIGHT = 1.7;
/** Height of the built-in plinth that sculptures stand on. */
export const PLINTH_HEIGHT = 1.0;
export const LOW_PLINTH_HEIGHT = 0.32;
/** How close to the хана the visitor may walk. */
export const WALK_RADIUS = HALL_RADIUS - 1.6;
/** The four red багана round the тооно, as floor points. */
export const PILLAR_RADIUS = 0.22;
export const PILLAR_SPOTS: { x: number; z: number }[] = [45, 135, 225, 315].map((degrees) => {
  const angle = (degrees * Math.PI) / 180;
  return { x: Math.sin(angle) * 2.3, z: Math.cos(angle) * 2.3 };
});

/** Benches facing the хана on either side, between the urns and the stupas. */
export const BENCH_SPOTS: { x: number; z: number }[] = [
  { x: -5.7, z: 0.3 },
  { x: 5.7, z: 0.3 },
];

export function pictureWidth(exhibit: PaintingExhibit): number {
  return exhibit.size * (exhibit.image.width / exhibit.image.height);
}

/** Half the width of the picture with its frame (and mat, for photographs). */
export function framedHalfWidth(exhibit: PaintingExhibit): number {
  const margin = exhibit.isPhoto ? 0.16 + 0.06 : giltOuterMargin(exhibit.size) + 0.03;
  return pictureWidth(exhibit) / 2 + margin;
}

/** Where a picture hangs: on the round хана, turned to face the centre of the hall. */
function wallPlacement(exhibit: PaintingExhibit) {
  const half = framedHalfWidth(exhibit);
  // A flat frame on a curved wall: bring it in so its ends don't sink into the хана.
  const radius = HALL_RADIUS - 0.08 - (half * half) / (2 * HALL_RADIUS);
  const turn = exhibit.along / HALL_RADIUS;
  const side = exhibit.wall === 'left' ? -1 : 1;
  const x = side * Math.sin(turn) * radius;
  const z = Math.cos(turn) * radius;
  return { x, z, inward: { x: -x / radius, z: -z / radius } };
}

export function paintingTransform(exhibit: PaintingExhibit): { position: Vec3; rotationY: number } {
  const { x, z, inward } = wallPlacement(exhibit);
  return { position: [x, exhibit.elevation, z], rotationY: Math.atan2(inward.x, inward.z) };
}

/** Rough height of a sculpture above the floor, for framing the camera on it. */
export function sculptureHeight(exhibit: Exhibit): number {
  if (exhibit.kind !== 'sculpture') return 0;
  const plinth = exhibit.form === 'stupa' || exhibit.form === 'urn' ? PLINTH_HEIGHT : LOW_PLINTH_HEIGHT;
  const body = exhibit.form === 'stupa' ? 1.55 : exhibit.form === 'urn' ? 0.95 : 1.8;
  return plinth + body * exhibit.scale;
}

/**
 * Where to "sit" in front of an exhibit: square-on, at the picture's centre height,
 * just far enough back that it fills most of the view with its frame.
 */
export function seatPose(exhibit: Exhibit, fovDegrees: number, aspect: number): CameraPose {
  const tanHalf = Math.tan((fovDegrees * Math.PI) / 360);

  if (exhibit.kind === 'painting') {
    const { x, z, inward } = wallPlacement(exhibit);
    const fitHeight = (exhibit.size * 1.32) / (2 * tanHalf * 0.78);
    const fitWidth = ((pictureWidth(exhibit) + 0.5) * 1.1) / (2 * tanHalf * aspect * 0.78);
    const distance = Math.min(HALL_RADIUS * 1.4, Math.max(1.4, fitHeight, fitWidth));
    const eye = Math.max(1.15, exhibit.elevation - 0.08);
    return { position: [x + inward.x * distance, eye, z + inward.z * distance], target: [x, exhibit.elevation, z] };
  }

  const { x, z } = sculptureSpot(exhibit);
  const height = sculptureHeight(exhibit);
  const centre = height * 0.62;
  const distance = Math.max(2.4, (height * 1.25) / (2 * tanHalf));
  // Look from the middle of the hall outwards; for a central piece, from the door side.
  const fromCentre = Math.hypot(x, z);
  const towards = fromCentre < 1.5 ? { x: 0, z: 1 } : { x: -x / fromCentre, z: -z / fromCentre };
  return {
    position: [x + towards.x * distance, Math.max(1.3, centre), z + towards.z * distance],
    target: [x, centre, z],
  };
}

/** Something on the floor the visitor walks round instead of through. */
export interface Obstacle {
  x: number;
  z: number;
  radius: number;
}

export function obstaclesFor(exhibits: Exhibit[]): Obstacle[] {
  const pillars = PILLAR_SPOTS.map((spot) => ({ ...spot, radius: PILLAR_RADIUS + 0.5 }));
  const benches = BENCH_SPOTS.map((spot) => ({ ...spot, radius: 1.1 }));
  const sculptures = exhibits.flatMap((exhibit) =>
    exhibit.kind === 'sculpture' ? [{ ...sculptureSpot(exhibit), radius: 0.9 + 0.35 * exhibit.scale }] : [],
  );
  return [...pillars, ...benches, ...sculptures];
}

/** Keeps a floor point inside the хана and outside every obstacle. */
export function settle(x: number, z: number, obstacles: Obstacle[]): { x: number; z: number } {
  let point = { x, z };
  for (const obstacle of obstacles) {
    const dx = point.x - obstacle.x;
    const dz = point.z - obstacle.z;
    const distance = Math.hypot(dx, dz);
    if (distance >= obstacle.radius) continue;
    const away = distance > 1e-4 ? { x: dx / distance, z: dz / distance } : { x: 0, z: 1 };
    point = { x: obstacle.x + away.x * obstacle.radius, z: obstacle.z + away.z * obstacle.radius };
  }
  const fromCentre = Math.hypot(point.x, point.z);
  if (fromCentre <= WALK_RADIUS) return point;
  return { x: (point.x / fromCentre) * WALK_RADIUS, z: (point.z / fromCentre) * WALK_RADIUS };
}

/** Standing at (x, z) and looking along yaw (0 = north, positive turns right) and pitch. */
export function walkPose(x: number, z: number, yaw: number, pitch: number): CameraPose {
  return {
    position: [x, EYE_HEIGHT, z],
    target: [
      x + Math.sin(yaw) * Math.cos(pitch) * 10,
      EYE_HEIGHT - 0.05 + Math.sin(pitch) * 10,
      z - Math.cos(yaw) * Math.cos(pitch) * 10,
    ],
  };
}
