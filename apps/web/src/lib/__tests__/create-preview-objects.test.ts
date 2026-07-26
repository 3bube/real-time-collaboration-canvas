import { createPreviewObjects, PREVIEW_LOGICAL_WIDTH, PREVIEW_LOGICAL_HEIGHT } from "../create-preview-objects";
import { STICKY_NOTE_COLORS } from "../sticky-colors";

describe("createPreviewObjects", () => {
  it("returns exactly one shape and two sticky notes", () => {
    const objects = createPreviewObjects();

    expect(objects.filter((object) => object.type === "shape")).toHaveLength(1);
    expect(objects.filter((object) => object.type === "sticky")).toHaveLength(2);
  });

  it("gives every object a unique id", () => {
    const objects = createPreviewObjects();
    const ids = new Set(objects.map((object) => object.id));

    expect(ids.size).toBe(objects.length);
  });

  it("uses real sticky-note palette colors, not placeholder hex values", () => {
    const objects = createPreviewObjects();
    const stickyColors = objects.filter((object) => object.type === "sticky").map((object) => (object.type === "sticky" ? object.data.color : ""));
    const realPalette = STICKY_NOTE_COLORS.map((color) => color.background);

    for (const color of stickyColors) {
      expect(realPalette).toContain(color);
    }
  });

  it("positions every object within the logical preview box", () => {
    const objects = createPreviewObjects();

    for (const object of objects) {
      const { x, y, width, height } = object.transform;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(PREVIEW_LOGICAL_WIDTH);
      expect(y + height).toBeLessThanOrEqual(PREVIEW_LOGICAL_HEIGHT);
    }
  });
});
