import type { CanvasTexture } from 'three';
import { makeCanvasTexture, once } from './canvas-texture';

const GOLD = '#c9a35c';
const NAVY = '#172036';
const LACQUER_RED = '#7c1f1b';
const VERDE = '#1d3129';

/** One repeat of алхан хээ (the hammer meander) on a 10 × 10 grid; it ends where the next repeat begins. */
const MEANDER: [number, number][] = [
  [0, 10], [0, 0], [8, 0], [8, 6], [4, 6], [4, 4], [6, 4], [6, 2], [2, 2], [2, 10], [10, 10],
];

function drawMeanderStrip(context: CanvasRenderingContext2D, background: string, ink: string, edge: string) {
  const { width, height } = context.canvas;
  const unit = width / 40; // four repeats across the canvas
  const top = (height - unit * 10) / 2;
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  context.fillStyle = edge;
  context.fillRect(0, top - unit * 2.4, width, unit * 0.9);
  context.fillRect(0, top + unit * 11.5, width, unit * 0.9);

  context.strokeStyle = ink;
  context.lineWidth = unit * 1.05;
  context.lineJoin = 'miter';
  context.lineCap = 'square';
  for (let repeat = 0; repeat < 4; repeat += 1) {
    context.beginPath();
    MEANDER.forEach(([x, y], index) => {
      const px = (repeat * 10 + x) * unit;
      const py = top + y * unit;
      if (index === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    });
    context.stroke();
  }
}

/** Gold meander on lapis blue, for the frieze under the cornice. */
export const getFriezeTexture = once((): CanvasTexture =>
  makeCanvasTexture(512, 192, (context) => drawMeanderStrip(context, NAVY, GOLD, GOLD)),
);

/** Verde meander inlaid in cream stone, for the floor border along the wall. */
export const getFloorBorderTexture = once((): CanvasTexture =>
  makeCanvasTexture(512, 192, (context) => drawMeanderStrip(context, '#e3d6bd', VERDE, '#a9864a')),
);

/** Өлзий хээ — the endless knot: an interlaced lattice with a loop on every side. */
export function drawUlzii(context: CanvasRenderingContext2D, half: number) {
  const lines = [-half, -half / 3, half / 3, half];
  const loop = half / 3;
  const path = () => {
    context.beginPath();
    for (const p of lines) {
      context.moveTo(-half, p);
      context.lineTo(half, p);
      context.moveTo(p, -half);
      context.lineTo(p, half);
    }
    for (const [first, second] of [[0, 1], [2, 3]]) {
      const mid = (lines[first] + lines[second]) / 2;
      context.moveTo(lines[first], -half);
      context.arc(mid, -half, loop, Math.PI, 0);
      context.moveTo(lines[second], half);
      context.arc(mid, half, loop, 0, Math.PI);
      context.moveTo(-half, lines[second]);
      context.arc(-half, mid, loop, Math.PI / 2, (Math.PI * 3) / 2);
      context.moveTo(half, lines[first]);
      context.arc(half, mid, loop, -Math.PI / 2, Math.PI / 2);
    }
  };
  context.lineCap = 'round';
  context.lineJoin = 'round';
  path();
  context.strokeStyle = '#0b0f1a';
  context.lineWidth = half * 0.3;
  context.stroke();
  path();
  context.strokeStyle = GOLD;
  context.lineWidth = half * 0.18;
  context.stroke();
}

/** Round floor inlay: gold rim, lacquer-red band, lapis field with the өлзий knot. */
export const getUlziiMedallionTexture = once((): CanvasTexture =>
  makeCanvasTexture(512, 512, (context) => {
    const ring = (radius: number, color: string) => {
      context.beginPath();
      context.arc(256, 256, radius, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    };
    ring(254, GOLD);
    ring(244, LACQUER_RED);
    for (let dot = 0; dot < 24; dot += 1) {
      const angle = (dot / 24) * Math.PI * 2;
      context.beginPath();
      context.arc(256 + Math.cos(angle) * 225, 256 + Math.sin(angle) * 225, 6, 0, Math.PI * 2);
      context.fillStyle = GOLD;
      context.fill();
    }
    ring(206, GOLD);
    ring(198, NAVY);
    context.translate(256, 256);
    context.rotate(Math.PI / 4);
    drawUlzii(context, 76);
  }),
);

/** Carved relief for gilt frames: a bead row, then repeating ugalz (horn) scrolls. Grey values double as a bump map. */
export const getCarvingTexture = once((): CanvasTexture =>
  makeCanvasTexture(256, 128, (context) => {
    context.fillStyle = '#6a6a6a';
    context.fillRect(0, 0, 256, 128);
    for (let x = 8; x < 256; x += 16) {
      context.beginPath();
      context.arc(x, 12, 6.5, 0, Math.PI * 2);
      context.fillStyle = '#f0f0f0';
      context.fill();
    }
    context.fillStyle = '#d8d8d8';
    context.fillRect(0, 108, 256, 12);
    context.fillStyle = '#3c3c3c';
    context.fillRect(0, 104, 256, 3);

    const scroll = (cx: number, direction: 1 | -1, color: string, offset: number) => {
      context.beginPath();
      for (let step = 0; step <= 60; step += 1) {
        const angle = step * 0.21 * direction;
        const radius = 26 - step * 0.38;
        const px = cx + offset + Math.cos(angle) * radius;
        const py = 60 + offset + Math.sin(angle) * radius;
        if (step === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      }
      context.strokeStyle = color;
      context.lineWidth = 9;
      context.lineCap = 'round';
      context.stroke();
    };
    for (let x = 0; x < 256; x += 128) {
      for (const [color, offset] of [['#2e2e2e', 3], ['#f2f2f2', 0]] as const) {
        scroll(x + 36, 1, color, offset);
        scroll(x + 92, -1, color, offset);
        context.beginPath();
        context.moveTo(x + 62 + offset, 60 + offset);
        context.bezierCurveTo(x + 64, 30, x + 64, 90, x + 66 + offset, 60 + offset);
        context.stroke();
      }
    }
  }, false),
);

/** Deep coffers with a gilt rosette, one per 2 m. */
export const getCofferTexture = once((): CanvasTexture =>
  makeCanvasTexture(256, 256, (context) => {
    context.fillStyle = '#3b3328';
    context.fillRect(0, 0, 256, 256);
    const steps = ['#2c261e', '#221d17', '#191510'];
    steps.forEach((color, index) => {
      const inset = 22 + index * 18;
      context.fillStyle = color;
      context.fillRect(inset, inset, 256 - inset * 2, 256 - inset * 2);
    });
    context.beginPath();
    context.arc(128, 128, 16, 0, Math.PI * 2);
    context.fillStyle = GOLD;
    context.fill();
  }),
);
