import type { CanvasTexture } from 'three';
import { makeCanvasTexture, once, seededRandom } from '@/components/three/canvas-texture';
import { drawUlzii, getFloorBorderTexture } from '@/components/three/mongol-patterns';
import { CREAM, CREAM_WARM, ROSSO, drawSlab } from '@/components/three/stone-textures';
import { HALL_RADIUS } from '@/lib/exhibition/types';

const SIZE = 2048;
const MID = SIZE / 2;
const PX = MID / HALL_RADIUS;
const GOLD = '#c9a35c';
const NAVY = '#172036';
const IVORY = '#e9dfc9';

type Context = CanvasRenderingContext2D;

const ring = (context: Context, metres: number, color: string) => {
  context.beginPath();
  context.arc(MID, MID, metres * PX, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
};

/** Fills a ring (between two radii) with a pattern drawn by `paint`, clipped to that ring. */
function inRing(context: Context, inner: number, outer: number, paint: () => void) {
  context.save();
  context.beginPath();
  context.arc(MID, MID, outer * PX, 0, Math.PI * 2);
  context.arc(MID, MID, inner * PX, 0, Math.PI * 2, true);
  context.clip();
  paint();
  context.restore();
}

/** Meander border laid tile by tile round a circle. */
function meanderRing(context: Context, radius: number, width: number) {
  const tile = getFloorBorderTexture().image as HTMLCanvasElement;
  const tileLength = (tile.width / tile.height) * width * PX;
  const count = Math.round((2 * Math.PI * radius * PX) / tileLength);
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    context.save();
    context.translate(MID + Math.cos(angle) * radius * PX, MID + Math.sin(angle) * radius * PX);
    context.rotate(angle + Math.PI / 2);
    context.drawImage(tile, -tileLength / 2 - 1, (-width * PX) / 2, tileLength + 2, width * PX);
    context.restore();
  }
}

/**
 * The round marble floor seen from above: cream slabs, a meander ring by the хана, a rosso
 * ring with gold lozenges, and an өлзий medallion under the тооно.
 */
export const getGerFloorTexture = once((): CanvasTexture =>
  makeCanvasTexture(SIZE, SIZE, (context) => {
    const random = seededRandom(9);
    const slab = SIZE / 16;
    for (let row = 0; row < 16; row += 1) {
      for (let column = 0; column < 16; column += 1) {
        drawSlab(context, column * slab, row * slab, slab, (row + column) % 2 ? CREAM_WARM : CREAM, random);
      }
    }
    context.fillStyle = 'rgba(92, 78, 58, 0.5)';
    for (let line = 0; line <= 16; line += 1) {
      context.fillRect(line * slab - 1, 0, 2, SIZE);
      context.fillRect(0, line * slab - 1, SIZE, 2);
    }
    meanderRing(context, 11.2, 0.55);

    ring(context, 5.7, GOLD);
    inRing(context, 4.5, 5.64, () => {
      for (let row = 0; row < 16; row += 1) {
        for (let column = 0; column < 16; column += 1) drawSlab(context, column * slab, row * slab, slab, ROSSO, random);
      }
    });
    ring(context, 4.5, GOLD);
    inRing(context, 0, 4.44, () => {
      for (let row = 0; row < 16; row += 1) {
        for (let column = 0; column < 16; column += 1) drawSlab(context, column * slab, row * slab, slab, (row + column) % 2 ? CREAM : CREAM_WARM, random);
      }
    });
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2 + Math.PI / 8;
      context.save();
      context.translate(MID + Math.cos(angle) * 5.07 * PX, MID + Math.sin(angle) * 5.07 * PX);
      context.rotate(angle + Math.PI / 4);
      context.fillStyle = GOLD;
      context.fillRect(-0.42 * PX, -0.42 * PX, 0.84 * PX, 0.84 * PX);
      context.fillStyle = IVORY;
      context.fillRect(-0.36 * PX, -0.36 * PX, 0.72 * PX, 0.72 * PX);
      context.restore();
    }

    ring(context, 1.95, GOLD);
    ring(context, 1.88, IVORY);
    ring(context, 1.62, GOLD);
    ring(context, 1.57, NAVY);
    context.save();
    context.translate(MID, MID);
    context.rotate(Math.PI / 4);
    drawUlzii(context, 0.66 * PX);
    context.restore();
  }),
);
