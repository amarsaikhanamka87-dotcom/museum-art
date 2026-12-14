import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/** Deterministic pseudo-random numbers, so every texture draws the same each time. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Draws once on a canvas and wraps it as a repeating sRGB texture. */
export function makeCanvasTexture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void, isColor = true): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D unavailable');
  draw(context);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  if (isColor) texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Memoises a texture factory so each texture is built once per page. */
export function once<T>(factory: () => T): () => T {
  let value: T | null = null;
  return () => {
    if (value === null) value = factory();
    return value;
  };
}
