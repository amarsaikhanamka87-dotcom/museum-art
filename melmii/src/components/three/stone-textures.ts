import type { CanvasTexture } from 'three';
import { makeCanvasTexture, once, seededRandom } from './canvas-texture';

export interface StonePalette {
  base: string;
  cloud: string;
  vein: string;
}

export const CREAM: StonePalette = { base: '#e6dcc8', cloud: 'rgba(196, 176, 146, 0.16)', vein: 'rgba(120, 104, 84, 0.22)' };
export const CREAM_WARM: StonePalette = { base: '#dfd0b4', cloud: 'rgba(190, 160, 120, 0.16)', vein: 'rgba(112, 92, 70, 0.22)' };
const VERDE: StonePalette = { base: '#1b2621', cloud: 'rgba(70, 96, 82, 0.22)', vein: 'rgba(214, 206, 180, 0.2)' };
export const ROSSO: StonePalette = { base: '#6e2a22', cloud: 'rgba(150, 72, 54, 0.28)', vein: 'rgba(236, 206, 186, 0.22)' };

/** One slab of marble: soft clouds, then branching veins, clipped to the slab. */
export function drawSlab(context: CanvasRenderingContext2D, x: number, y: number, size: number, palette: StonePalette, random: () => number, slabHeight = size) {
  context.save();
  context.beginPath();
  context.rect(x, y, size, slabHeight);
  context.clip();
  context.fillStyle = palette.base;
  context.fillRect(x, y, size, slabHeight);

  for (let cloud = 0; cloud < 18; cloud += 1) {
    const cx = x + random() * size;
    const cy = y + random() * slabHeight;
    const radius = size * (0.12 + random() * 0.3);
    const gradient = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, palette.cloud);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.fillStyle = gradient;
    context.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  context.strokeStyle = palette.vein;
  context.lineCap = 'round';
  for (let vein = 0; vein < 7; vein += 1) {
    let px = x + random() * size;
    let py = y;
    const drift = (random() - 0.5) * 2.4;
    context.lineWidth = 0.6 + random() * 2.2;
    context.beginPath();
    context.moveTo(px, py);
    while (py < y + slabHeight) {
      const nx = px + (random() - 0.5) * 60 + drift * 18;
      const ny = py + 20 + random() * 40;
      context.quadraticCurveTo(px + (random() - 0.5) * 40, (py + ny) / 2, nx, ny);
      px = nx;
      py = ny;
    }
    context.stroke();
  }
  context.restore();
}

/** Polished cream marble, 2 × 2 slabs per repeat, with verde diamonds inlaid at the joints. */
export const getMarbleFloorTexture = once((): CanvasTexture =>
  makeCanvasTexture(1024, 1024, (context) => {
    const random = seededRandom(11);
    const slab = 512;
    for (let row = 0; row < 2; row += 1) {
      for (let column = 0; column < 2; column += 1) {
        drawSlab(context, column * slab, row * slab, slab, (row + column) % 2 ? CREAM_WARM : CREAM, random);
      }
    }
    context.fillStyle = 'rgba(92, 78, 58, 0.55)';
    for (const line of [0, slab, 1024 - 2]) {
      context.fillRect(line, 0, 2, 1024);
      context.fillRect(0, line, 1024, 2);
    }
    for (const cx of [0, slab, 1024]) {
      for (const cy of [0, slab, 1024]) {
        context.save();
        context.translate(cx, cy);
        context.rotate(Math.PI / 4);
        context.fillStyle = '#c9a35c';
        context.fillRect(-46, -46, 92, 92);
        context.fillStyle = '#1d3129';
        context.fillRect(-40, -40, 80, 80);
        context.fillStyle = '#7c1f1b';
        context.fillRect(-14, -14, 28, 28);
        context.restore();
      }
    }
  }),
);

/** Dark verde antico for the dado, skirting and column plinths. */
export const getVerdeTexture = once((): CanvasTexture =>
  makeCanvasTexture(512, 512, (context) => drawSlab(context, 0, 0, 512, VERDE, seededRandom(29))),
);

/** Fine cream marble for column shafts. */
export const getColumnMarbleTexture = once((): CanvasTexture =>
  makeCanvasTexture(512, 512, (context) => drawSlab(context, 0, 0, 512, CREAM, seededRandom(47))),
);
