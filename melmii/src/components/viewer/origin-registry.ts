import type { Rect } from './stage-geometry';

// Shared between the 3D hall, DOM thumbnails and the viewer so transitions start
// and end exactly where the artwork is on screen.

let sceneIsDriving = false;

/** The 3D hall sets this while mounted: it flies the camera itself, the viewer only cross-fades. */
export function setSceneDriving(isDriving: boolean) {
  sceneIsDriving = isDriving;
}

export function isSceneDriving(): boolean {
  return sceneIsDriving;
}

/** Visible DOM thumbnail of a lot, tagged with `data-art-anchor`. */
export function findAnchorRect(lotId: string): Rect | null {
  if (typeof document === 'undefined') return null;
  const element = document.querySelector<HTMLElement>(`[data-art-anchor="${lotId}"]`);
  if (!element) return null;
  const box = element.getBoundingClientRect();
  const isVisible = box.width > 0 && box.bottom > 0 && box.top < window.innerHeight && box.right > 0 && box.left < window.innerWidth;
  return isVisible ? { x: box.left, y: box.top, width: box.width, height: box.height } : null;
}
