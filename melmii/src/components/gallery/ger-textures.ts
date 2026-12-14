import type { CanvasTexture } from 'three';
import { makeCanvasTexture, once, seededRandom } from '@/components/three/canvas-texture';
import { GER_COLORS as C, runningScroll } from './ger-ornaments';

const band = (context: CanvasRenderingContext2D, y: number, height: number, color: string) => {
  context.fillStyle = color;
  context.fillRect(0, y, context.canvas.width, height);
};

/** Faint lengthwise grain, so the lacquer reads as painted wood. */
function woodGrain(context: CanvasRenderingContext2D, seed: number) {
  const random = seededRandom(seed);
  const { width, height } = context.canvas;
  for (let line = 0; line < 60; line += 1) {
    context.fillStyle = random() > 0.5 ? 'rgba(120, 50, 10, 0.08)' : 'rgba(255, 220, 160, 0.08)';
    context.fillRect(random() * width, 0, 1 + random() * 2, height);
  }
}

/**
 * Унь: orange lacquer pole with угалз winding its whole length, red and gold caps at
 * each end. Canvas x runs round the pole, y along it (top = тооно end).
 */
const UNI_W = 128;
const UNI_H = 2048;
export const getUniTexture = once((): CanvasTexture =>
  makeCanvasTexture(UNI_W, UNI_H, (context) => {
    band(context, 0, UNI_H, C.orange);
    woodGrain(context, 21);
    const start = 70;
    const length = UNI_H - start - 90;
    const options = { length, amplitude: 26, wavelength: length / 10, lineWidth: 12 };
    // A second, mirrored scroll on the back of the pole (drawn at both edges so it wraps).
    runningScroll(context, (along, across) => [UNI_W / 2 + across, start + along], options);
    for (const edge of [0, UNI_W]) runningScroll(context, (along, across) => [edge - across, start + along], options);
    band(context, 0, 34, C.red);
    band(context, 34, 6, C.gold);
    band(context, 44, 3, C.brown);
    band(context, UNI_H - 70, 3, C.brown);
    band(context, UNI_H - 62, 6, C.gold);
    band(context, UNI_H - 56, 56, C.red);
  }),
);

/** Тооно seen from below: drawn as a disc so the ring's planar UVs map straight onto it. */
export const TOONO_INNER_RATIO = 0.68;
export const getToonoTexture = once((): CanvasTexture =>
  makeCanvasTexture(1024, 1024, (context) => {
    const ring = (radius: number, color: string) => {
      context.beginPath();
      context.arc(512, 512, radius, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    };
    ring(512, C.brown);
    ring(502, C.gold);
    ring(494, C.orange);
    woodGrain(context, 33);
    ring(372, C.gold);
    ring(366, C.brown);
    ring(358, C.red);

    const middle = 433;
    const length = 2 * Math.PI * middle;
    runningScroll(
      context,
      (along, across) => {
        const angle = along / middle;
        return [512 + Math.cos(angle) * (middle + across), 512 + Math.sin(angle) * (middle + across)];
      },
      { length, amplitude: 42, wavelength: length / 14, lineWidth: 15 },
    );
  }),
);

/** Strip for the тооно's rims and bows: the running угалз between brown and gold edges. */
export const getToonoSideTexture = once((): CanvasTexture =>
  makeCanvasTexture(512, 96, (context) => {
    band(context, 0, 96, C.orange);
    woodGrain(context, 45);
    runningScroll(context, (along, across) => [along, 48 + across], { length: 512, amplitude: 20, wavelength: 128, lineWidth: 10 });
    for (const y of [0, 88]) {
      band(context, y, 8, C.brown);
      band(context, y === 0 ? 8 : 84, 4, C.gold);
    }
  }),
);

/** Open sky over the roof: deep blue with drifting fair-weather clouds. Tiles seamlessly. */
const SKY = 1024;
export const getSkyTexture = once((): CanvasTexture =>
  makeCanvasTexture(SKY, SKY, (context) => {
    const random = seededRandom(77);
    band(context, 0, SKY, '#2f78cc');
    const puff = (x: number, y: number, radius: number, alpha: number) => {
      for (const dx of [-SKY, 0, SKY]) {
        for (const dy of [-SKY, 0, SKY]) {
          const gradient = context.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, radius);
          gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          gradient.addColorStop(0.55, `rgba(246, 250, 255, ${alpha * 0.6})`);
          gradient.addColorStop(1, 'rgba(240, 246, 255, 0)');
          context.fillStyle = gradient;
          context.fillRect(x + dx - radius, y + dy - radius, radius * 2, radius * 2);
        }
      }
    };
    for (let cloud = 0; cloud < 11; cloud += 1) {
      const x = random() * SKY;
      const y = random() * SKY;
      const size = 60 + random() * 90;
      for (let part = 0; part < 14; part += 1) {
        puff(x + (random() - 0.5) * size * 2.4, y + (random() - 0.5) * size * 0.9, size * (0.4 + random() * 0.6), 0.55);
      }
    }
    for (let wisp = 0; wisp < 18; wisp += 1) puff(random() * SKY, random() * SKY, 30 + random() * 50, 0.25);
  }),
);

/** Багана: red lacquer with a gold угалз climbing it, and painted bands at foot and head. */
export const getBaganaTexture = once((): CanvasTexture =>
  makeCanvasTexture(128, 1024, (context) => {
    band(context, 0, 1024, '#a3161a');
    woodGrain(context, 57);
    const scroll = { length: 860, amplitude: 24, wavelength: 860 / 6, lineWidth: 11, colors: { outline: '#4a0808', line: C.gold } };
    runningScroll(context, (along, across) => [64 + across, 82 + along], scroll);
    for (const edge of [0, 128]) runningScroll(context, (along, across) => [edge - across, 82 + along], scroll);
    for (const [y, flip] of [[0, false], [966, true]] as const) {
      band(context, y, 58, '#1f3c78');
      band(context, flip ? y : y + 52, 6, C.gold);
      context.fillStyle = C.white;
      for (let x = 8; x < 128; x += 16) {
        context.beginPath();
        context.arc(x, y + 29, 5, 0, Math.PI * 2);
        context.fill();
      }
    }
    band(context, 58, 10, '#2f7d5b');
    band(context, 956, 10, '#2f7d5b');
  }),
);

/** Olive wall silk: a faint gold lattice with a small blossom at every crossing. */
export const getWallSilkTexture = once((): CanvasTexture =>
  makeCanvasTexture(256, 256, (context) => {
    band(context, 0, 256, '#4a4631');
    context.strokeStyle = 'rgba(214, 178, 106, 0.22)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, 128);
    context.lineTo(128, 0);
    context.lineTo(256, 128);
    context.lineTo(128, 256);
    context.closePath();
    context.stroke();
    for (const [x, y] of [[128, 128], [0, 0], [256, 0], [0, 256], [256, 256]]) {
      context.fillStyle = 'rgba(214, 178, 106, 0.3)';
      for (let petal = 0; petal < 4; petal += 1) {
        const angle = (petal / 4) * Math.PI * 2;
        context.beginPath();
        context.ellipse(x + Math.cos(angle) * 12, y + Math.sin(angle) * 12, 9, 5, angle, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = 'rgba(165, 42, 31, 0.45)';
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fill();
    }
  }),
);
