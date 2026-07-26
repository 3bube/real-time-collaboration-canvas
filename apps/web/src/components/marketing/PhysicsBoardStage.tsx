"use client";

import { useCallback, useEffect, useState } from "react";
import { Layer, Stage } from "react-konva";
import type { CanvasObject, Transform } from "@real-time-collab-canvas/shared-types";
import type { Point } from "@real-time-collab-canvas/canvas-engine";
import ObjectRenderer from "../canvas/ObjectRenderer";
import { usePhysicsMode } from "@/hooks/usePhysicsMode";
import { createPreviewObjects, PREVIEW_LOGICAL_HEIGHT, PREVIEW_LOGICAL_WIDTH } from "@/lib/create-preview-objects";

type TransformPatch = Pick<Transform, "x" | "y" | "rotation">;

interface PhysicsBoardStageProps {
  containerSize: { width: number; height: number };
  // Logical-space (PREVIEW_LOGICAL_WIDTH x PREVIEW_LOGICAL_HEIGHT) attract
  // origin — LiveBoardPreview drives this from Sarah's looping cursor path.
  fieldOrigin: Point;
}

// The Konva stage behind the landing hero's live preview: a fixed set of
// real canvas objects (see createPreviewObjects), rendered through the same
// ObjectRenderer the real room uses, driven by the real physics engine's
// attract field force. Wrapped in a pointer-events-none container — this is
// ambient decoration, never a click/drag target.
export default function PhysicsBoardStage({ containerSize, fieldOrigin }: PhysicsBoardStageProps) {
  const [objects, setObjects] = useState<CanvasObject[]>(createPreviewObjects);

  const updateObject = useCallback((id: string, updater: (object: CanvasObject) => CanvasObject) => {
    setObjects((current) => current.map((object) => (object.id === id ? updater(object) : object)));
  }, []);

  // CanvasStage bypasses React here (mutating Konva nodes directly) because
  // it needs to stay smooth under many objects plus live drag input. This
  // preview only ever has 3 static, non-draggable objects, so a plain
  // setState → re-render is simpler and still smooth at 60fps.
  const onLiveTransform = useCallback((patches: Map<string, TransformPatch>) => {
    setObjects((current) =>
      current.map((object) => {
        const patch = patches.get(object.id);
        return patch ? { ...object, transform: { ...object.transform, ...patch } } : object;
      })
    );
  }, []);

  const physics = usePhysicsMode(objects, updateObject, { onLiveTransform });
  const { startFieldMode, updateFieldOrigin } = physics;

  // Starts once and never stops — this preview's motion is meant to run
  // forever as ambient decoration, not settle into stillness.
  useEffect(() => {
    startFieldMode("attract");
  }, [startFieldMode]);

  useEffect(() => {
    updateFieldOrigin(fieldOrigin);
  }, [fieldOrigin, updateFieldOrigin]);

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
              // Always-on, purely decorative — shows the real Transformer
              // selection handles (matching the original mockup's dashed
              // selection box) without any actual selection state to manage.
              isSelected={object.type === "shape"}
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
