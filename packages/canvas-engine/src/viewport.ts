import type { Transform } from '@real-time-collab-canvas/shared-types';

export type Viewport = {
  x: number;
  y: number;
  scale: number;
  width: number;
  height: number;
};

export type Bounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

// Converts a screen-space viewport into world-space bounds, accounting for zoom.
// Margin expands the bounds for prefetching (e.g., objects just outside view).
export function getVisibleBounds(viewport: Viewport, margin = 0): Bounds {
  const worldWidth = viewport.width / viewport.scale;
  const worldHeight = viewport.height / viewport.scale;

  return {
    minX: viewport.x - margin,
    minY: viewport.y - margin,
    maxX: viewport.x + worldWidth + margin,
    maxY: viewport.y + worldHeight + margin,
  };
}

// Axis-aligned bounding box overlap test: returns true if object bounds intersect visible area.
// Edge-inclusive (touching counts as visible) to avoid gaps during pan/zoom.
export function isInView(objectBounds: Bounds, visibleBounds: Bounds): boolean {
  return (
    objectBounds.maxX >= visibleBounds.minX &&
    objectBounds.minX <= visibleBounds.maxX &&
    objectBounds.maxY >= visibleBounds.minY &&
    objectBounds.minY <= visibleBounds.maxY
  );
}

// Derives world-space axis-aligned bounding box from transform.
// Ignores rotation: AABB is loose approximation for culling/hit-testing, not rendering.
export function getObjectBounds(transform: Transform): Bounds {
  const width = transform.width * transform.scaleX;
  const height = transform.height * transform.scaleY;

  return {
    minX: transform.x,
    minY: transform.y,
    maxX: transform.x + width,
    maxY: transform.y + height,
  };
}
