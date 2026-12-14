import { Matrix4, Quaternion, RingGeometry, Vector3, type BufferGeometry } from 'three';
import { HALL_RADIUS, WALL_HEIGHT } from '@/lib/exhibition/types';

/** Тооно: outer radius and height of its rim above the floor. */
export const TOONO_RADIUS = 2.6;
export const TOONO_Y = WALL_HEIGHT + 4.2;
/** The roof lining starts on top of the хана. */
const EAVE_Y = WALL_HEIGHT + 0.08;

/** Height of the roof lining at `radius` from the centre: a straight cone up to the тооно. */
export function roofHeightAt(radius: number): number {
  const t = (HALL_RADIUS - radius) / (HALL_RADIUS - TOONO_RADIUS);
  return EAVE_Y + (TOONO_Y - EAVE_Y) * t;
}

/**
 * The cone of roof lining between the хана and the тооно. Built from a flat ring so its
 * UVs stay planar: a disc texture painted "as seen from below" maps straight onto it.
 */
export function liningGeometry(): BufferGeometry {
  const ring = new RingGeometry(TOONO_RADIUS * 0.98, HALL_RADIUS, 192, 16);
  const positions = ring.getAttribute('position');
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    // Flat ring lies in XY; lift it into a cone in XZ (north = −z, matching the floor).
    positions.setXYZ(index, x, roofHeightAt(Math.hypot(x, y)) + 0.07, -y);
  }
  positions.needsUpdate = true;
  ring.computeVertexNormals();
  return ring;
}

/** One matrix per унь: a unit cylinder stretched from the хана up into the тооно rim. */
export function uniMatrices(count: number): Matrix4[] {
  const up = new Vector3(0, 1, 0);
  const point = (angle: number, radius: number) => new Vector3(Math.cos(angle) * radius, roofHeightAt(radius) - 0.02, Math.sin(angle) * radius);
  return Array.from({ length: count }, (_, index) => {
    const angle = ((index + 0.5) / count) * Math.PI * 2;
    const start = point(angle, HALL_RADIUS - 0.18);
    const end = point(angle, TOONO_RADIUS + 0.02);
    const direction = end.clone().sub(start);
    const length = direction.length();
    const rotation = new Quaternion().setFromUnitVectors(up, direction.normalize());
    const middle = start.clone().add(end).multiplyScalar(0.5);
    return new Matrix4().compose(middle, rotation, new Vector3(1, length, 1));
  });
}
