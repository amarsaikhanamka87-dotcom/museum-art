import type { CanvasTexture } from 'three';
import { makeCanvasTexture, once, seededRandom } from '@/components/three/canvas-texture';
import { drawUlzii } from '@/components/three/mongol-patterns';
import { HALL_RADIUS } from '@/lib/exhibition/types';
import { GER_COLORS as C, spiralPath } from './ger-ornaments';
import { TOONO_RADIUS } from './ger-geometry';

const SIZE = 2048;
const MID = SIZE / 2;
const PX = MID / HALL_RADIUS;
const LAPIS = '#1d3a7a';
const RAINBOW = ['#c8202a', '#ee7a1c', '#f2c230', '#2f9a4a', '#2a66b8'];
const SWIRL_SETS = [
  ['#3aa35b', '#8fd06a'],
  ['#e0558a', '#f6a6c4'],
  ['#f0b429', '#ffe08a'],
  ['#2f7fd0', '#8cc4f4'],
];

type Context = CanvasRenderingContext2D;

const disc = (context: Context, x: number, y: number, radius: number, color: string) => {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
};

/** Polar position on the ceiling, `metres` from the centre. */
const polar = (metres: number, angle: number): [number, number] => [MID + Math.cos(angle) * metres * PX, MID + Math.sin(angle) * metres * PX];

/** Trefoil of curling clouds in two tones, as scattered between the medallions. */
function swirl(context: Context, x: number, y: number, size: number, [dark, light]: string[]) {
  for (const [dx, dy] of [[-0.5, 0.25], [0.5, 0.25], [0, -0.45]]) {
    const cx = x + dx * size;
    const cy = y + dy * size;
    disc(context, cx, cy, size * 0.52, C.white);
    disc(context, cx, cy, size * 0.46, dark);
    context.strokeStyle = light;
    context.lineWidth = size * 0.12;
    context.lineCap = 'round';
    spiralPath(context, cx, cy, size * 0.36, 1, 0);
    context.stroke();
  }
}

/** Mandala medallion: a rainbow halo, an eight-petalled lotus and a golden өлзий at its heart. */
function medallion(context: Context, x: number, y: number, radius: number, angle: number) {
  RAINBOW.forEach((color, index) => disc(context, x, y, radius * (1 - index * 0.07), color));
  disc(context, x, y, radius * 0.64, C.white);
  disc(context, x, y, radius * 0.6, C.red);
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  for (let petal = 0; petal < 8; petal += 1) {
    context.rotate(Math.PI / 4);
    context.beginPath();
    context.ellipse(0, -radius * 0.36, radius * 0.11, radius * 0.2, 0, 0, Math.PI * 2);
    context.fillStyle = petal % 2 ? C.gold : '#f6e3a8';
    context.fill();
  }
  disc(context, 0, 0, radius * 0.24, C.gold);
  disc(context, 0, 0, radius * 0.2, LAPIS);
  context.rotate(Math.PI / 4);
  drawUlzii(context, radius * 0.13);
  context.restore();
}

/** Big blue cloud scrolls on saffron, ringing the тооно as in a temple гэр. */
function cloudRing(context: Context, inner: number, outer: number) {
  disc(context, MID, MID, outer * PX, '#d9a446');
  const middle = (inner + outer) / 2;
  const count = 14;
  for (let index = 0; index < count; index += 1) {
    const [x, y] = polar(middle, (index / count) * Math.PI * 2);
    const size = (outer - inner) * PX * 0.42;
    for (const [dx, dy, scale] of [[-0.55, 0.2, 0.75], [0.55, 0.2, 0.75], [0, -0.3, 1]]) {
      disc(context, x + dx * size, y + dy * size, size * 0.62 * scale, C.white);
      disc(context, x + dx * size, y + dy * size, size * 0.55 * scale, '#2b4f9a');
      context.strokeStyle = '#8cb6ec';
      context.lineWidth = size * 0.1;
      spiralPath(context, x + dx * size, y + dy * size, size * 0.42 * scale, index % 2 ? 1 : -1, 0);
      context.stroke();
    }
  }
}

/** Ring of lotus petals in alternating colours, between two red bands. */
function lotusRing(context: Context, radius: number, petalSize: number) {
  const count = Math.round((2 * Math.PI * radius) / (petalSize * 1.1));
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2;
    const [x, y] = polar(radius, angle);
    context.save();
    context.translate(x, y);
    context.rotate(angle + Math.PI / 2);
    const half = petalSize * PX * 0.46;
    const tall = petalSize * PX * 0.62;
    const petal = (scale: number, color: string) => {
      context.beginPath();
      context.moveTo(0, tall * scale);
      context.bezierCurveTo(half * scale * 1.5, tall * scale * 0.4, half * scale, -tall * scale * 0.7, 0, -tall * scale);
      context.bezierCurveTo(-half * scale, -tall * scale * 0.7, -half * scale * 1.5, tall * scale * 0.4, 0, tall * scale);
      context.fillStyle = color;
      context.fill();
    };
    petal(1, C.white);
    petal(0.82, RAINBOW[index % RAINBOW.length]);
    petal(0.42, '#f6e3a8');
    context.restore();
  }
}

/**
 * The whole roof lining, painted as seen from below: red eave, lotus ring, a lapis field
 * of mandala medallions and coloured clouds, then blue clouds on saffron round the тооно.
 */
export const getCeilingPaintTexture = once((): CanvasTexture =>
  makeCanvasTexture(SIZE, SIZE, (context) => {
    const random = seededRandom(31);
    disc(context, MID, MID, MID, C.red);
    disc(context, MID, MID, 11.45 * PX, C.gold);
    disc(context, MID, MID, 11.38 * PX, '#2f7d5b');
    disc(context, MID, MID, 10.75 * PX, C.gold);
    disc(context, MID, MID, 10.68 * PX, LAPIS);
    lotusRing(context, 11.06, 0.5);

    const medallions = 12;
    for (let index = 0; index < medallions; index += 1) {
      const angle = (index / medallions) * Math.PI * 2;
      const [x, y] = polar(7.7, angle);
      medallion(context, x, y, 1.25 * PX, angle);
      const between = angle + Math.PI / medallions;
      const [sx, sy] = polar(8.1 + (random() - 0.5) * 1.2, between);
      swirl(context, sx, sy, 0.55 * PX, SWIRL_SETS[index % SWIRL_SETS.length]);
      const [ix, iy] = polar(5.6, between + (random() - 0.5) * 0.2);
      swirl(context, ix, iy, 0.4 * PX, SWIRL_SETS[(index + 2) % SWIRL_SETS.length]);
      const [ox, oy] = polar(9.9, angle + (random() - 0.5) * 0.3);
      swirl(context, ox, oy, 0.32 * PX, SWIRL_SETS[(index + 1) % SWIRL_SETS.length]);
    }

    disc(context, MID, MID, 4.75 * PX, C.gold);
    disc(context, MID, MID, 4.68 * PX, C.red);
    context.fillStyle = C.white;
    for (let bead = 0; bead < 96; bead += 1) {
      const [x, y] = polar(4.56, (bead / 96) * Math.PI * 2);
      context.beginPath();
      context.arc(x, y, 0.05 * PX, 0, Math.PI * 2);
      context.fill();
    }
    disc(context, MID, MID, 4.44 * PX, C.gold);
    cloudRing(context, TOONO_RADIUS, 4.38);
  }),
);
