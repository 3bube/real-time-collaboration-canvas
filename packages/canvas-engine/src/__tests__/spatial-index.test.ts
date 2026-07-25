import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import { SpatialGrid } from '../spatial-index';

function makeSticky(id: string, x: number, y: number, width = 10, height = 10): CanvasObject {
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

describe('SpatialGrid', () => {
  it('returns objects whose bounds overlap the query region', () => {
    const grid = new SpatialGrid(50);
    grid.insertObject(makeSticky('a', 0, 0));
    grid.insertObject(makeSticky('b', 1000, 1000));

    const result = grid.queryObjectsInBounds({ minX: -10, minY: -10, maxX: 20, maxY: 20 });

    expect(result).toEqual(['a']);
  });

  it('returns nothing for a region with no objects', () => {
    const grid = new SpatialGrid(50);
    grid.insertObject(makeSticky('a', 0, 0));

    expect(grid.queryObjectsInBounds({ minX: 500, minY: 500, maxX: 600, maxY: 600 })).toEqual([]);
  });

  it('does not return an object after it has been removed', () => {
    const grid = new SpatialGrid(50);
    grid.insertObject(makeSticky('a', 0, 0));
    grid.removeObject('a');

    expect(grid.queryObjectsInBounds({ minX: -10, minY: -10, maxX: 20, maxY: 20 })).toEqual([]);
  });

  it('finds an object that spans multiple grid cells', () => {
    const grid = new SpatialGrid(10);
    grid.insertObject(makeSticky('big', 5, 5, 40, 40));

    expect(grid.queryObjectsInBounds({ minX: 35, minY: 35, maxX: 36, maxY: 36 })).toEqual(['big']);
  });

  it('does not return duplicate ids for objects spanning multiple cells', () => {
    const grid = new SpatialGrid(10);
    grid.insertObject(makeSticky('big', 5, 5, 40, 40));

    expect(grid.queryObjectsInBounds({ minX: 0, minY: 0, maxX: 45, maxY: 45 })).toEqual(['big']);
  });
});
