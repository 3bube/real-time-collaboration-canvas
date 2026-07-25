import { CanvasObjectSchema } from '../canvas-object';

const baseFields = {
  id: 'obj_1',
  roomId: 'room_1',
  transform: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, width: 100, height: 100 },
  zIndex: 0,
  createdBy: 'user_1',
  updatedAt: '2026-07-25T00:00:00.000Z',
};

describe('CanvasObjectSchema', () => {
  it('accepts a valid text object', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      type: 'text',
      data: { content: 'hello', fontSize: 16, fontFamily: 'Inter', color: '#000000', align: 'left' },
    });

    expect(result.success).toBe(true);
  });

  it('accepts a valid shape object', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      type: 'shape',
      data: { kind: 'rect', fill: '#ffffff', stroke: '#000000', strokeWidth: 2 },
    });

    expect(result.success).toBe(true);
  });

  it('accepts a valid sticky object', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      type: 'sticky',
      data: { content: 'note', color: '#ffff00' },
    });

    expect(result.success).toBe(true);
  });

  it('accepts a valid image object', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      type: 'image',
      data: { assetUrl: 'https://example.com/img.png', naturalWidth: 800, naturalHeight: 600 },
    });

    expect(result.success).toBe(true);
  });

  it('accepts a valid audio object with optional waveformPeaks omitted', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      type: 'audio',
      data: { assetUrl: 'https://example.com/audio.webm', durationMs: 5000 },
    });

    expect(result.success).toBe(true);
  });

  it('rejects a malformed transform', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      transform: { x: 0, y: 0 },
      type: 'text',
      data: { content: 'hello', fontSize: 16, fontFamily: 'Inter', color: '#000000', align: 'left' },
    });

    expect(result.success).toBe(false);
  });

  it('rejects an unknown type discriminant', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      type: 'video',
      data: {},
    });

    expect(result.success).toBe(false);
  });

  it('rejects data that does not match the declared type', () => {
    const result = CanvasObjectSchema.safeParse({
      ...baseFields,
      type: 'text',
      data: { kind: 'rect', fill: '#ffffff', stroke: '#000000', strokeWidth: 2 },
    });

    expect(result.success).toBe(false);
  });
});
