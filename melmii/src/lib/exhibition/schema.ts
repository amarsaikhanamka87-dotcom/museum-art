import { z } from 'zod';
import { FLOOR_REACH, HALF_ARC, HALL_RADIUS, WALL_HEIGHT } from './types';

const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value === '' ? null : value))
    .nullable();


/** Fields shared by every exhibit the admin can write. */
export const ExhibitInfo = z.object({
  title: text(120),
  artist: text(120),
  year: optionalText(40),
  description: optionalText(2000),
});

export const PaintingPlacement = z.object({
  wall: z.enum(['left', 'right']),
  along: z.number().min(1.5).max(HALF_ARC),
  elevation: z.number().min(0.8).max(WALL_HEIGHT - 0.6),
  size: z.number().min(0.3).max(4),
});

export const SculpturePlacement = z.object({
  x: z.number().min(-FLOOR_REACH).max(FLOOR_REACH),
  along: z.number().min(HALL_RADIUS - FLOOR_REACH).max(HALL_RADIUS + FLOOR_REACH),
  rotation: z.number().min(-360).max(360),
  scale: z.number().min(0.3).max(3),
});

export const Dimensions = z.object({
  width: z.number().int().min(1).max(20000),
  height: z.number().int().min(1).max(20000),
});

/** New painting: info + placement + the uploaded image's pixel size (measured in the browser). */
export const NewPainting = ExhibitInfo.extend(PaintingPlacement.shape).extend(Dimensions.shape).extend({
  isPhoto: z.boolean(),
});

/** New sculpture: built-in forms need no file; `model` and `cutout` come with an upload. */
export const NewSculpture = ExhibitInfo.extend(SculpturePlacement.shape).extend({
  form: z.enum(['stupa', 'urn', 'model', 'cutout']),
  width: z.number().int().min(1).max(20000).optional(),
  height: z.number().int().min(1).max(20000).optional(),
});

/** Partial edit of an existing exhibit (info, placement, visibility). */
export const ExhibitPatch = z
  .object({
    title: text(120),
    artist: text(120),
    year: optionalText(40),
    description: optionalText(2000),
    isHidden: z.boolean(),
  })
  .extend(PaintingPlacement.shape)
  .extend(SculpturePlacement.shape)
  .partial();

export type ExhibitPatchInput = z.infer<typeof ExhibitPatch>;
