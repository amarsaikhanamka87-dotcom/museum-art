/**
 * The gallery is one round гэр-shaped hall centred on the origin. The door is in the
 * south wall (+z); the visitor enters looking north (−z) towards the altar.
 */
export const HALL_RADIUS = 12;
export const WALL_HEIGHT = 6;
/** Length of each half of the хана, from the door round to the back. */
export const HALF_ARC = Math.PI * HALL_RADIUS;
/** Sculptures stand at most this far from the centre, clear of the хана. */
export const FLOOR_REACH = HALL_RADIUS - 1.2;

export type Wall = 'left' | 'right';
/** Built-in forms are drawn in 3D; `model` is an uploaded .glb, `cutout` a transparent PNG. */
export type SculptureForm = 'stupa' | 'urn' | 'model' | 'cutout';

export interface ExhibitAsset {
  src: string;
  width: number;
  height: number;
}

interface ExhibitBase {
  id: string;
  title: string;
  artist: string;
  year: string | null;
  description: string | null;
  /** Auction lot this exhibit belongs to, if any. */
  lotId: string | null;
  /** Shipped with the site: may be hidden, not deleted. */
  isBuiltIn: boolean;
  isHidden: boolean;
}

export interface PaintingExhibit extends ExhibitBase {
  kind: 'painting';
  image: ExhibitAsset;
  /** Photographs get an ebony frame and mat instead of carved gilt. */
  isPhoto: boolean;
  /** Which half of the round хана: left (west) or right (east) of the door. */
  wall: Wall;
  /** Metres round the хана from the door, 0 … HALF_ARC (the back). */
  along: number;
  /** Height of the picture centre above the floor, metres. */
  elevation: number;
  /** Picture height, metres. */
  size: number;
}

export interface SculptureExhibit extends ExhibitBase {
  kind: 'sculpture';
  form: SculptureForm;
  asset: ExhibitAsset | null;
  /** Metres west (−) or east (+) of the hall's centre line. */
  x: number;
  /** Metres from the door towards the back; HALL_RADIUS is the centre of the hall. */
  along: number;
  /** Degrees around the vertical axis. */
  rotation: number;
  scale: number;
}

export type Exhibit = PaintingExhibit | SculptureExhibit;

export interface ExhibitionLayout {
  exhibits: Exhibit[];
  updatedAt: string;
}

/** Floor position of a sculpture, kept inside the хана. */
export function sculptureSpot(exhibit: SculptureExhibit): { x: number; z: number } {
  const x = exhibit.x;
  const z = HALL_RADIUS - exhibit.along;
  const distance = Math.hypot(x, z);
  if (distance <= FLOOR_REACH) return { x, z };
  return { x: (x / distance) * FLOOR_REACH, z: (z / distance) * FLOOR_REACH };
}

/** Angle round the hall from the door, going left (west) first: 0 … 2π. */
export function angleFromDoor(exhibit: Exhibit): number {
  if (exhibit.kind === 'painting') {
    const turn = exhibit.along / HALL_RADIUS;
    return exhibit.wall === 'left' ? turn : Math.PI * 2 - turn;
  }
  const { x, z } = sculptureSpot(exhibit);
  const angle = Math.atan2(-x, z);
  return angle < 0 ? angle + Math.PI * 2 : angle;
}

/** Visible exhibits in walking order: round the hall from the door, left wall first. */
export function walkingOrder(exhibits: Exhibit[]): Exhibit[] {
  return exhibits.filter((exhibit) => !exhibit.isHidden).sort((first, second) => angleFromDoor(first) - angleFromDoor(second));
}
