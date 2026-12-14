/**
 * Drawing helpers for the painted ornament of a Mongolian ger: the running угалз
 * scroll that winds along унь and round the тооно, and small blossoms between its curls.
 */

export const GER_COLORS = {
  orange: '#d46a1e',
  orangeDeep: '#a8461a',
  brown: '#5a1a0a',
  cream: '#f3d79a',
  red: '#b3141c',
  gold: '#e3b65a',
  white: '#f7f0e0',
};

/** Path of a spiral curling inwards from `radius` (call stroke() after). */
export function spiralPath(context: CanvasRenderingContext2D, cx: number, cy: number, radius: number, direction: 1 | -1, startAngle: number) {
  context.beginPath();
  for (let step = 0; step <= 40; step += 1) {
    const angle = startAngle + step * 0.26 * direction;
    const r = radius * (1 - step / 48);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (step === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
}

/** Maps a point on a strip (`along` its length, `across` from its centre line) to canvas pixels. */
export type StripMap = (along: number, across: number) => [number, number];

function tracePoints(context: CanvasRenderingContext2D, map: StripMap, points: [number, number][]) {
  context.beginPath();
  points.forEach(([along, across], index) => {
    const [x, y] = map(along, across);
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.stroke();
}

/** A curl leaving the stem near a crest and winding inwards into the hollow beside it. */
function curlPoints(crest: number, side: number, amplitude: number, wavelength: number): [number, number][] {
  const centreAlong = crest + wavelength / 4;
  const centreAcross = side * amplitude * 0.68;
  const radius = amplitude * 0.62;
  const startAngle = Math.atan2(side * amplitude - centreAcross, crest - centreAlong);
  return Array.from({ length: 44 }, (_, step) => {
    const angle = startAngle - side * step * 0.21;
    const r = radius * (1 - step / 52);
    return [centreAlong + Math.cos(angle) * r, centreAcross + Math.sin(angle) * r];
  });
}

/** Five-petalled blossom, cream with a red heart. */
export function blossom(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  context.fillStyle = GER_COLORS.brown;
  context.beginPath();
  context.arc(x, y, size * 1.05, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = GER_COLORS.white;
  for (let petal = 0; petal < 5; petal += 1) {
    const angle = (petal / 5) * Math.PI * 2;
    context.beginPath();
    context.arc(x + Math.cos(angle) * size * 0.5, y + Math.sin(angle) * size * 0.5, size * 0.42, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = GER_COLORS.red;
  context.beginPath();
  context.arc(x, y, size * 0.25, 0, Math.PI * 2);
  context.fill();
}

interface ScrollOptions {
  length: number;
  amplitude: number;
  /** Must divide `length` evenly so the scroll joins up where the texture repeats. */
  wavelength: number;
  lineWidth: number;
  /** Outline and inner line; brown and cream unless given. */
  colors?: { outline: string; line: string };
}

/**
 * Угалз running scroll: a wavy stem with a curl in every hollow and a blossom opposite,
 * painted as a dark outline with a cream line inside, like the тооно and унь of a painted ger.
 */
export function runningScroll(context: CanvasRenderingContext2D, map: StripMap, { length, amplitude, wavelength, lineWidth, colors }: ScrollOptions) {
  const { outline, line } = colors ?? { outline: GER_COLORS.brown, line: GER_COLORS.cream };
  const stem: [number, number][] = [];
  for (let along = 0; along <= length + 0.5; along += wavelength / 48) {
    stem.push([along, amplitude * Math.sin((2 * Math.PI * along) / wavelength)]);
  }
  const curls: [number, number][][] = [];
  const blossoms: [number, number][] = [];
  for (let crest = wavelength / 4; crest < length; crest += wavelength / 2) {
    const side = Math.sin((2 * Math.PI * crest) / wavelength) > 0 ? 1 : -1;
    curls.push(curlPoints(crest, side, amplitude, wavelength));
    blossoms.push([crest + wavelength / 4, -side * amplitude * 0.62]);
  }

  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const [color, width] of [[outline, lineWidth], [line, lineWidth * 0.36]] as const) {
    context.strokeStyle = color;
    context.lineWidth = width;
    tracePoints(context, map, stem);
    context.lineWidth = width * 0.85;
    curls.forEach((curl) => tracePoints(context, map, curl));
  }
  blossoms.forEach(([along, across]) => {
    const [x, y] = map(along, across);
    blossom(context, x, y, amplitude * 0.34);
  });
}
