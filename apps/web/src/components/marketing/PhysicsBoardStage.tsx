"use client";

import { Layer, Stage } from "react-konva";
import type { CanvasObject } from "@real-time-collab-canvas/shared-types";
import ObjectRenderer from "../canvas/ObjectRenderer";
import { PREVIEW_LOGICAL_HEIGHT, PREVIEW_LOGICAL_WIDTH } from "@/lib/create-preview-objects";

interface PhysicsBoardStageProps {
  containerSize: { width: number; height: number };
  objects: CanvasObject[];
  // The object currently being carried by Sarah's cursor (see
  // usePhysicsPreview.ts) — shown with real Transformer selection handles,
  // matching how a real drag looks in the actual room.
  draggingObjectId: string | null;
}

// The Konva stage behind the landing hero's live preview: renders whatever
// objects/dragging state usePhysicsPreview computes, through the same
// ObjectRenderer the real room uses. Purely presentational — no physics or
// scripting logic lives here. Wrapped in a pointer-events-none container:
// this is ambient decoration, never a click/drag target.
export default function PhysicsBoardStage({ containerSize, objects, draggingObjectId }: PhysicsBoardStageProps) {
  const scaleX = containerSize.width / PREVIEW_LOGICAL_WIDTH;
  const scaleY = containerSize.height / PREVIEW_LOGICAL_HEIGHT;

  return (
    <div className="absolute inset-0 pointer-events-none">
      <Stage width={containerSize.width} height={containerSize.height} scaleX={scaleX} scaleY={scaleY}>
        <Layer>
          {objects.map((object) => (
            <ObjectRenderer
              key={object.id}
              object={object}
              isSelected={object.id === draggingObjectId}
              editingField={null}
              viewportScale={scaleX}
              onSelect={() => {}}
              onChange={() => {}}
              onDelete={() => {}}
              onStartEditTitle={() => {}}
              onStartEditContent={() => {}}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
