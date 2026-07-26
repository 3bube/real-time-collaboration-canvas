import { hasArrived, moveToward } from "../move-toward";

describe("moveToward", () => {
  it("steps toward the target by exactly maxDistance when farther away", () => {
    expect(moveToward({ x: 0, y: 0 }, { x: 100, y: 0 }, 10)).toEqual({ x: 10, y: 0 });
  });

  it("snaps exactly to the target when within maxDistance", () => {
    expect(moveToward({ x: 0, y: 0 }, { x: 5, y: 0 }, 10)).toEqual({ x: 5, y: 0 });
  });

  it("moves diagonally at the correct speed", () => {
    expect(moveToward({ x: 0, y: 0 }, { x: 3, y: 4 }, 5)).toEqual({ x: 3, y: 4 });
  });

  it("returns the current point unchanged when already at the target", () => {
    expect(moveToward({ x: 10, y: 10 }, { x: 10, y: 10 }, 5)).toEqual({ x: 10, y: 10 });
  });
});

describe("hasArrived", () => {
  it("is true when the point is within epsilon of the target", () => {
    expect(hasArrived({ x: 10, y: 10 }, { x: 12, y: 10 }, 3)).toBe(true);
  });

  it("is false when the point is farther than epsilon from the target", () => {
    expect(hasArrived({ x: 10, y: 10 }, { x: 20, y: 10 }, 3)).toBe(false);
  });
});
