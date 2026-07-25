import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { cullObjects } from '../culling';
import type { Viewport } from '../viewport';

function makeSticky(id: string, x: number, y: number, width = 100, height = 100): CanvasObject {
  return {
    id,
    roomId: 'room_1',
    type: 'sticky',
    transform: { x, y, rotation: 0, scaleX: 1, scaleY: 1, width, height },
    zIndex: 0,
    createdBy: 'user_1',
    updatedAt: '2026-07-25T00:00:00.000Z',
    data: { content: 'note', color: '#ffff00' },
  };
}

describe('cullObjects', () => {
  const viewport: Viewport = { x: 0, y: 0, scale: 1, width: 100, height: 100 };

  it('keeps objects overlapping the viewport', () => {
    const inView = makeSticky('in', 10, 10);
    const result = cullObjects([inView], viewport);

    expect(result.map((o) => o.id)).toEqual(['in']);
  });

  it('drops objects entirely outside the viewport', () => {
    const outOfView = makeSticky('out', 500, 500);
    const result = cullObjects([outOfView], viewport);

    expect(result).toEqual([]);
  });

  it('keeps an object just outside the viewport when margin covers it', () => {
    const justOutside = makeSticky('near', 150, 10, 10, 10);

    expect(cullObjects([justOutside], viewport)).toEqual([]);
    expect(cullObjects([justOutside], viewport, 100).map((o) => o.id)).toEqual(['near']);
  });

  it('keeps objects touching the viewport edge', () => {
    const onEdge = makeSticky('edge', 100, 0, 50, 50);
    const result = cullObjects([onEdge], viewport);

    expect(result.map((o) => o.id)).toEqual(['edge']);
  });

  it('culls a large synthetic set down to only the objects in view', () => {
    const objects: CanvasObject[] = [];
    for (let i = 0; i < 600; i++) {
      // Spread objects across a 6000x1 world strip, one every 10 units,
      // so exactly the ones with x in [0, 100) land inside the viewport.
      objects.push(makeSticky(`obj_${i}`, i * 10, 0, 5, 5));
    }

    const result = cullObjects(objects, viewport);

    // x = 0, 10, ..., 100 all have bounds overlapping [0, 100] (edge-inclusive),
    // giving 11 matches (i = 0..10) out of 600.
    expect(objects.length).toBe(600);
    expect(result.length).toBe(11);
    expect(result.map((o) => o.id)).toEqual(
      Array.from({ length: 11 }, (_, i) => `obj_${i}`)
    );
  });
});
