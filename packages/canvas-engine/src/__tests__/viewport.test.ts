import { getVisibleBounds, isInView, getObjectBounds } from '../viewport';

describe('getVisibleBounds', () => {
  it('converts a viewport to world-space bounds using scale', () => {
    const bounds = getVisibleBounds({ x: 100, y: 200, scale: 2, width: 800, height: 600 });

    expect(bounds).toEqual({ minX: 100, minY: 200, maxX: 500, maxY: 500 });
  });

  it('expands bounds by the given margin', () => {
    const bounds = getVisibleBounds({ x: 0, y: 0, scale: 1, width: 800, height: 600 }, 50);

    expect(bounds).toEqual({ minX: -50, minY: -50, maxX: 850, maxY: 650 });
  });

  it('defaults margin to 0 when omitted', () => {
    const bounds = getVisibleBounds({ x: 0, y: 0, scale: 1, width: 100, height: 100 });

    expect(bounds).toEqual({ minX: 0, minY: 0, maxX: 100, maxY: 100 });
  });
});

describe('isInView', () => {
  const visibleBounds = { minX: 0, minY: 0, maxX: 100, maxY: 100 };

  it('returns true when object bounds overlap visible bounds', () => {
    expect(isInView({ minX: 50, minY: 50, maxX: 150, maxY: 150 }, visibleBounds)).toBe(true);
  });

  it('returns true when object bounds are fully contained', () => {
    expect(isInView({ minX: 10, minY: 10, maxX: 20, maxY: 20 }, visibleBounds)).toBe(true);
  });

  it('returns true when object bounds only touch the edge', () => {
    expect(isInView({ minX: 100, minY: 0, maxX: 150, maxY: 50 }, visibleBounds)).toBe(true);
  });

  it('returns false when object bounds are entirely outside', () => {
    expect(isInView({ minX: 200, minY: 200, maxX: 300, maxY: 300 }, visibleBounds)).toBe(false);
  });
});

describe('getObjectBounds', () => {
  it('derives bounds from a transform', () => {
    const bounds = getObjectBounds({ x: 10, y: 20, rotation: 0, scaleX: 1, scaleY: 1, width: 30, height: 40 });

    expect(bounds).toEqual({ minX: 10, minY: 20, maxX: 40, maxY: 60 });
  });

  it('accounts for scaleX and scaleY when computing extent', () => {
    const bounds = getObjectBounds({ x: 0, y: 0, rotation: 0, scaleX: 2, scaleY: 0.5, width: 10, height: 10 });

    expect(bounds).toEqual({ minX: 0, minY: 0, maxX: 20, maxY: 5 });
  });
});
