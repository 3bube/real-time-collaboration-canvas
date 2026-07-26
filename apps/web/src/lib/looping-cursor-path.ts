import type { Point } from "@real-time-collab-canvas/canvas-engine";

export interface LoopBounds {
  width: number;
  height: number;
}

// How far in from each edge the path stays, as a fraction of the bounds —
// keeps the looping point (and whatever it's driving, e.g. a physics field
// origin) from ever reaching the very edge of the panel.
const PATH_MARGIN_RATIO = 0.15;

// Angular frequencies (radians/sec) for the two axes. A 3:2 ratio traces a
// Lissajous curve that reads as organic drifting rather than a simple
// circle, and — being a clean rational ratio — repeats exactly every
// 2*PI / GCD(frequencyX, frequencyY) seconds, which the tests rely on.
const ANGULAR_FREQUENCY_X = 0.6;
const ANGULAR_FREQUENCY_Y = 0.4;

// A point drifting along a fixed Lissajous curve within `bounds`, offset by
// `phase` (radians) so two callers sharing the same elapsedMs clock trace
// different paths instead of moving in lockstep.
export function getLoopingCursorPoint(elapsedMs: number, bounds: LoopBounds, phase: number): Point {
  const elapsedSeconds = elapsedMs / 1000;
  const radiusX = (bounds.width / 2) * (1 - PATH_MARGIN_RATIO);
  const radiusY = (bounds.height / 2) * (1 - PATH_MARGIN_RATIO);

  return {
    x: bounds.width / 2 + radiusX * Math.sin(elapsedSeconds * ANGULAR_FREQUENCY_X + phase),
    y: bounds.height / 2 + radiusY * Math.sin(elapsedSeconds * ANGULAR_FREQUENCY_Y + phase),
  };
}
