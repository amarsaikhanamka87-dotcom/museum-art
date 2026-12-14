import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

let wood: CanvasTexture | null = null;
let wash: CanvasTexture | null = null;

/** Warm oak planks, drawn once on a canvas (no network textures). */
export function getWoodTexture(): CanvasTexture {
  if (wood) return wood;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D unavailable');

  const plankHeight = 64;
  for (let row = 0; row < canvas.height / plankHeight; row += 1) {
    let x = -((row * 197) % 400);
    while (x < canvas.width) {
      const length = 260 + ((row * 131 + x) % 220);
      const tone = 118 + ((row * 37 + Math.abs(x) * 7) % 34);
      context.fillStyle = `rgb(${tone + 38}, ${tone - 2}, ${tone - 46})`;
      context.fillRect(x, row * plankHeight, length, plankHeight);
      for (let grain = 0; grain < 14; grain += 1) {
        context.strokeStyle = `rgba(70, 40, 18, ${0.05 + (grain % 4) * 0.025})`;
        context.lineWidth = 1 + (grain % 3);
        const y = row * plankHeight + 4 + grain * 4.3;
        context.beginPath();
        context.moveTo(x, y);
        context.bezierCurveTo(x + length * 0.3, y + 3, x + length * 0.6, y - 3, x + length, y + 1);
        context.stroke();
      }
      context.fillStyle = 'rgba(40, 24, 12, 0.55)';
      context.fillRect(x, row * plankHeight, 2, plankHeight);
      x += length;
    }
    context.fillStyle = 'rgba(35, 20, 10, 0.6)';
    context.fillRect(0, row * plankHeight, canvas.width, 2);
  }

  wood = new CanvasTexture(canvas);
  wood.wrapS = RepeatWrapping;
  wood.wrapT = RepeatWrapping;
  wood.colorSpace = SRGBColorSpace;
  wood.anisotropy = 8;
  return wood;
}

/** Soft scallop of light that a ceiling spot throws onto the wall. */
export function getWashTexture(): CanvasTexture {
  if (wash) return wash;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D unavailable');
  // Elliptical falloff that reaches zero well inside the canvas, so no edges show.
  context.scale(1, 2);
  const gradient = context.createRadialGradient(128, 90, 4, 128, 110, 124);
  gradient.addColorStop(0, 'rgba(255, 226, 180, 0.95)');
  gradient.addColorStop(0.4, 'rgba(255, 212, 155, 0.45)');
  gradient.addColorStop(1, 'rgba(255, 200, 140, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  wash = new CanvasTexture(canvas);
  wash.colorSpace = SRGBColorSpace;
  return wash;
}
