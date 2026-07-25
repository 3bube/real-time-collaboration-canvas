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

export function isInView(objectBounds: Bounds, visibleBounds: Bounds): boolean {
  return (
    objectBounds.maxX >= visibleBounds.minX &&
    objectBounds.minX <= visibleBounds.maxX &&
    objectBounds.maxY >= visibleBounds.minY &&
    objectBounds.minY <= visibleBounds.maxY
  );
}

// Rotation is ignored: this is an axis-aligned bounding box used for
// culling/hit-testing, not for rendering, so it only needs to over-approximate.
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
