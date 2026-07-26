import type { Point } from "@real-time-collab-canvas/canvas-engine";

// Steps `current` at most `maxDistance` along the straight line toward
// `target` — the constant-speed movement primitive behind the landing hero's
// scripted cursor paths (see usePhysicsPreview.ts). Snaps exactly to `target`
// once within maxDistance, so a caller never overshoots and oscillates.
export function moveToward(current: Point, target: Point, maxDistance: number): Point {
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= maxDistance || distance === 0) return { x: target.x, y: target.y };

  const scale = maxDistance / distance;
  return { x: current.x + dx * scale, y: current.y + dy * scale };
}

// True once `point` is within `epsilon` of `target` — pairs with moveToward
// to detect when a scripted cursor has "arrived," including for callers that
// track a live-moving target rather than one moveToward itself snapped to.
export function hasArrived(point: Point, target: Point, epsilon: number): boolean {
  return Math.hypot(target.x - point.x, target.y - point.y) <= epsilon;
}
