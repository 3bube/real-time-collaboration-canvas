import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { toKonvaConfig } from '../object-factory';

const baseFields = {
  id: 'obj_1',
  roomId: 'room_1',
  transform: { x: 10, y: 20, rotation: 5, scaleX: 1, scaleY: 1, width: 100, height: 50 },
  zIndex: 0,
  createdBy: 'user_1',
  updatedAt: '2026-07-25T00:00:00.000Z',
};

describe('toKonvaConfig', () => {
  it('maps a text object to a Konva text config', () => {
    const object: CanvasObject = {
      ...baseFields,
      type: 'text',
      data: { content: 'hello', fontSize: 16, fontFamily: 'Inter', color: '#000000', align: 'left' },
    };

    expect(toKonvaConfig(object)).toEqual({
      id: 'obj_1',
      x: 10,
      y: 20,
      rotation: 5,
      scaleX: 1,
      scaleY: 1,
      width: 100,
      height: 50,
      text: 'hello',
      fontSize: 16,
      fontFamily: 'Inter',
      fill: '#000000',
      align: 'left',
    });
  });

  it('maps a shape object to a Konva shape config, carrying the shape kind', () => {
    const object: CanvasObject = {
      ...baseFields,
      type: 'shape',
      data: { kind: 'rect', fill: '#ffffff', stroke: '#000000', strokeWidth: 2 },
    };

    expect(toKonvaConfig(object)).toEqual({
      id: 'obj_1',
      x: 10,
      y: 20,
      rotation: 5,
      scaleX: 1,
      scaleY: 1,
      width: 100,
      height: 50,
      kind: 'rect',
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 2,
    });
  });

  it('maps a sticky object to a Konva config', () => {
    const object: CanvasObject = {
      ...baseFields,
      type: 'sticky',
      data: { content: 'note', color: '#ffff00' },
    };

    expect(toKonvaConfig(object)).toEqual({
      id: 'obj_1',
      x: 10,
      y: 20,
      rotation: 5,
      scaleX: 1,
      scaleY: 1,
      width: 100,
      height: 50,
      text: 'note',
      fill: '#ffff00',
    });
  });

  it('maps an image object to a Konva config, passing through the asset URL', () => {
    const object: CanvasObject = {
      ...baseFields,
      type: 'image',
      data: { assetUrl: 'https://example.com/img.png', naturalWidth: 800, naturalHeight: 600 },
    };

    expect(toKonvaConfig(object)).toEqual({
      id: 'obj_1',
      x: 10,
      y: 20,
      rotation: 5,
      scaleX: 1,
      scaleY: 1,
      width: 100,
      height: 50,
      assetUrl: 'https://example.com/img.png',
    });
  });

  it('maps an audio object to a Konva config, passing through playback data', () => {
    const object: CanvasObject = {
      ...baseFields,
      type: 'audio',
      data: { assetUrl: 'https://example.com/audio.webm', durationMs: 5000, waveformPeaks: [0.1, 0.5] },
    };

    expect(toKonvaConfig(object)).toEqual({
      id: 'obj_1',
      x: 10,
      y: 20,
      rotation: 5,
      scaleX: 1,
      scaleY: 1,
      width: 100,
      height: 50,
      assetUrl: 'https://example.com/audio.webm',
      durationMs: 5000,
      waveformPeaks: [0.1, 0.5],
    });
  });
});
