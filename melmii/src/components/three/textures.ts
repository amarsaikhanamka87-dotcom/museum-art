import type { CanvasTexture } from 'three';
import { makeCanvasTexture, once } from './canvas-texture';

/** Soft scallop of light that a ceiling spot throws onto the wall. */
export const getWashTexture = once((): CanvasTexture =>
  makeCanvasTexture(256, 512, (context) => {
    // Elliptical falloff that reaches zero well inside the canvas, so no edges show.
    context.scale(1, 2);
    const gradient = context.createRadialGradient(128, 90, 4, 128, 110, 124);
    gradient.addColorStop(0, 'rgba(255, 226, 180, 0.95)');
    gradient.addColorStop(0.4, 'rgba(255, 212, 155, 0.45)');
    gradient.addColorStop(1, 'rgba(255, 200, 140, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }),
);
