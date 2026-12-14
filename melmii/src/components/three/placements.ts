import type { Artwork } from '@/content/types';

export interface Placement {
  artwork: Artwork;
  /** Centre of the visible artwork (picture plane, or sculpture) in world space. */
  position: [number, number, number];
  rotationY: number;
  /** World height of the artwork image; width follows its aspect ratio. */
  displayHeight: number;
}

export const HALL_SPACING = 4.6;
export const EYE_HEIGHT = 1.62;

export function displayHeightFor(artwork: Artwork): number {
  const aspect = artwork.image.width / artwork.image.height;
  if (artwork.kind !== 'painting') return 1.55;
  if (aspect > 1.4) return 1.45;
  if (aspect > 1.05) return 1.55;
  return aspect > 0.95 ? 1.65 : 1.9;
}

/** One long lit wall. */
export function hallPlacements(works: Artwork[]): Placement[] {
  return works.map((artwork, index) => ({
    artwork,
    displayHeight: displayHeightFor(artwork),
    rotationY: 0,
    position: [index * HALL_SPACING, 1.75, 0.06],
  }));
}
