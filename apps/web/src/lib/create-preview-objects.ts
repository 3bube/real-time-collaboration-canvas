import { CanvasObjectSchema, type CanvasObject } from "@real-time-collab-canvas/shared-types";
import { STICKY_NOTE_COLORS } from "@/lib/sticky-colors";

// The fixed coordinate space every preview object (and the physics/cursor
// math driving them — see PhysicsBoardStage.tsx and LiveBoardPreview.tsx)
// lives in, independent of the hero panel's actual responsive pixel size.
export const PREVIEW_LOGICAL_WIDTH = 480;
export const PREVIEW_LOGICAL_HEIGHT = 340;

// These objects never touch a real room or persist anywhere — they exist
// only to drive the landing page's live physics preview.
const PREVIEW_ROOM_ID = "landing-preview";
const PREVIEW_CREATED_BY = "landing-preview";
const PREVIEW_UPDATED_AT = "2026-01-01T00:00:00.000Z";

function stickyColorHex(name: "butter" | "mint" | "sky"): string {
  return STICKY_NOTE_COLORS.find((color) => color.name === name)!.background;
}

// The fixed set of objects behind the landing hero's live physics preview:
// two sticky notes and one rect, laid out within PREVIEW_LOGICAL_WIDTH x
// PREVIEW_LOGICAL_HEIGHT. Validated through CanvasObjectSchema.parse, same
// as every other object this app constructs (see create-canvas-object.ts).
export function createPreviewObjects(): CanvasObject[] {
  const shape = CanvasObjectSchema.parse({
    id: "preview-shape",
    roomId: PREVIEW_ROOM_ID,
    type: "shape",
    transform: { x: 40, y: 170, rotation: -2, scaleX: 1, scaleY: 1, width: 170, height: 110 },
    zIndex: 0,
    createdBy: PREVIEW_CREATED_BY,
    updatedAt: PREVIEW_UPDATED_AT,
    data: { kind: "rect", fill: "#EFE8FF", stroke: "#6E56CF", strokeWidth: 2 },
  });

  const stickyButter = CanvasObjectSchema.parse({
    id: "preview-sticky-butter",
    roomId: PREVIEW_ROOM_ID,
    type: "sticky",
    transform: { x: 260, y: 40, rotation: 4, scaleX: 1, scaleY: 1, width: 140, height: 140 },
    zIndex: 1,
    createdBy: PREVIEW_CREATED_BY,
    updatedAt: PREVIEW_UPDATED_AT,
    data: { title: "Note", content: "", color: stickyColorHex("butter"), mode: "type", strokes: [] },
  });

  const stickyMint = CanvasObjectSchema.parse({
    id: "preview-sticky-mint",
    roomId: PREVIEW_ROOM_ID,
    type: "sticky",
    transform: { x: 250, y: 190, rotation: -6, scaleX: 1, scaleY: 1, width: 150, height: 120 },
    zIndex: 2,
    createdBy: PREVIEW_CREATED_BY,
    updatedAt: PREVIEW_UPDATED_AT,
    data: { title: "Note", content: "", color: stickyColorHex("mint"), mode: "type", strokes: [] },
  });

  return [shape, stickyButter, stickyMint];
}
