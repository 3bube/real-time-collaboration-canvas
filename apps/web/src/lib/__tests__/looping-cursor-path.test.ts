import { getLoopingCursorPoint } from "../looping-cursor-path";

const BOUNDS = { width: 480, height: 340 };
// GCD(0.6, 0.4) = 0.2 — the exact period (seconds) at which both sine terms
// return to their starting values simultaneously (see the module's own
// ANGULAR_FREQUENCY doc comment for why 0.6/0.4 is a deliberate 3:2 ratio).
const PERIOD_MS = ((2 * Math.PI) / 0.2) * 1000;

describe("getLoopingCursorPoint", () => {
  it("stays within the given bounds across a full period", () => {
    for (let t = 0; t < PERIOD_MS; t += PERIOD_MS / 100) {
      const point = getLoopingCursorPoint(t, BOUNDS, 0);
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(BOUNDS.width);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(BOUNDS.height);
    }
  });

  it("returns to the same point after one full period", () => {
    const start = getLoopingCursorPoint(0, BOUNDS, 0);
    const afterOnePeriod = getLoopingCursorPoint(PERIOD_MS, BOUNDS, 0);

    expect(afterOnePeriod.x).toBeCloseTo(start.x, 5);
    expect(afterOnePeriod.y).toBeCloseTo(start.y, 5);
  });

  it("gives two different phases different points at the same elapsed time", () => {
    const pointA = getLoopingCursorPoint(1000, BOUNDS, 0);
    const pointB = getLoopingCursorPoint(1000, BOUNDS, Math.PI / 2);

    expect(pointA).not.toEqual(pointB);
  });
});
