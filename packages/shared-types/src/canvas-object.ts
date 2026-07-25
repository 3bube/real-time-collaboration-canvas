import { z } from 'zod';

export const TransformSchema = z.object({
  x: z.number(),
  y: z.number(),
  rotation: z.number(),
  scaleX: z.number(),
  scaleY: z.number(),
  width: z.number(),
  height: z.number(),
});

const BaseCanvasObjectSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  transform: TransformSchema,
  zIndex: z.number(),
  createdBy: z.string(),
  updatedAt: z.string().datetime(),
});

export const TextDataSchema = z.object({
  content: z.string(),
  fontSize: z.number(),
  fontFamily: z.string(),
  color: z.string(),
  align: z.enum(['left', 'center', 'right']),
});

export const ShapeDataSchema = z.object({
  kind: z.enum(['rect', 'ellipse', 'line', 'arrow']),
  fill: z.string(),
  stroke: z.string(),
  strokeWidth: z.number(),
});

export const ImageDataSchema = z.object({
  assetUrl: z.string(),
  naturalWidth: z.number(),
  naturalHeight: z.number(),
});

export const StickyDataSchema = z.object({
  content: z.string(),
  color: z.string(),
});

export const AudioDataSchema = z.object({
  assetUrl: z.string(),
  durationMs: z.number(),
  waveformPeaks: z.array(z.number()).optional(),
});

export const TextObjectSchema = BaseCanvasObjectSchema.extend({
  type: z.literal('text'),
  data: TextDataSchema,
});

export const ShapeObjectSchema = BaseCanvasObjectSchema.extend({
  type: z.literal('shape'),
  data: ShapeDataSchema,
});

export const ImageObjectSchema = BaseCanvasObjectSchema.extend({
  type: z.literal('image'),
  data: ImageDataSchema,
});

export const StickyObjectSchema = BaseCanvasObjectSchema.extend({
  type: z.literal('sticky'),
  data: StickyDataSchema,
});

export const AudioObjectSchema = BaseCanvasObjectSchema.extend({
  type: z.literal('audio'),
  data: AudioDataSchema,
});

export const CanvasObjectSchema = z.discriminatedUnion('type', [
  TextObjectSchema,
  ShapeObjectSchema,
  ImageObjectSchema,
  StickyObjectSchema,
  AudioObjectSchema,
]);

export type Transform = z.infer<typeof TransformSchema>;
export type TextObject = z.infer<typeof TextObjectSchema>;
export type ShapeObject = z.infer<typeof ShapeObjectSchema>;
export type ImageObject = z.infer<typeof ImageObjectSchema>;
export type StickyObject = z.infer<typeof StickyObjectSchema>;
export type AudioObject = z.infer<typeof AudioObjectSchema>;
export type CanvasObject = z.infer<typeof CanvasObjectSchema>;
