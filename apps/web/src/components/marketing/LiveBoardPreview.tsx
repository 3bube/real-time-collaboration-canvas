"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Point } from "@real-time-collab-canvas/canvas-engine";
import { usePhysicsPreview } from "@/hooks/usePhysicsPreview";
import { PREVIEW_LOGICAL_HEIGHT, PREVIEW_LOGICAL_WIDTH } from "@/lib/create-preview-objects";
import PresenceCursor from "../room/PresenceCursor";

// react-konva touches window/canvas APIs that don't exist during SSR, so the
// Stage-owning piece must never render on the server — same reasoning as
// RoomCanvas's CanvasStage import.
const PhysicsBoardStage = dynamic(() => import("./PhysicsBoardStage"), { ssr: false });

function toScreenPoint(logical: Point, containerSize: { width: number; height: number }): Point {
  return {
    x: (logical.x / PREVIEW_LOGICAL_WIDTH) * containerSize.width,
    y: (logical.y / PREVIEW_LOGICAL_HEIGHT) * containerSize.height,
  };
}

function toLogicalPoint(screen: Point, containerSize: { width: number; height: number }): Point {
  return {
    x: (screen.x / containerSize.width) * PREVIEW_LOGICAL_WIDTH,
    y: (screen.y / containerSize.height) * PREVIEW_LOGICAL_HEIGHT,
  };
}

// Proof-of-life fragment of an actual board (docs/ui-brief.md Block 2): real
// sticky notes and a real shape (see PhysicsBoardStage), picked up and
// carried around by Sarah's presence cursor via the real drag-collision
// physics engine — see usePhysicsPreview.ts for the scripted visit -> grab ->
// carry -> release loop. Alex's cursor walks its own independent path and
// never touches an object. Hovering swaps the visitor's own cursor for a
// third presence cursor ("User") and turns it into a live attract-force
// origin — the same "magnet" mechanism the in-app field tool uses.
export default function LiveBoardPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: PREVIEW_LOGICAL_WIDTH, height: PREVIEW_LOGICAL_HEIGHT });
  const [userPoint, setUserPoint] = useState<Point | null>(null);
  const { objects, draggingObjectId, sarahPoint, alexPoint, startUserField, updateUserFieldOrigin, stopUserField } = usePhysicsPreview();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setContainerSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleMouseEnter = () => {
    startUserField();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const logicalPoint = toLogicalPoint({ x: e.clientX - rect.left, y: e.clientY - rect.top }, containerSize);
    setUserPoint(logicalPoint);
    updateUserFieldOrigin(logicalPoint);
  };

  const handleMouseLeave = () => {
    setUserPoint(null);
    stopUserField();
  };

  const sarahScreenPoint = toScreenPoint(sarahPoint, containerSize);
  const alexScreenPoint = toScreenPoint(alexPoint, containerSize);
  const userScreenPoint = userPoint ? toScreenPoint(userPoint, containerSize) : null;

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="flex-1 relative min-h-100 md:min-h-125 w-full rounded-2xl overflow-hidden border border-outline-variant/30 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.08)] bg-surface-container-low isolate cursor-none"
    >
      <div className="absolute inset-0 grid-bg-dotted opacity-40" />
      <PhysicsBoardStage containerSize={containerSize} objects={objects} draggingObjectId={draggingObjectId} />
      <PresenceCursor name="Sarah" color="coral" x={sarahScreenPoint.x} y={sarahScreenPoint.y} />
      <PresenceCursor name="Alex" color="sky" x={alexScreenPoint.x} y={alexScreenPoint.y} />
      {userScreenPoint && <PresenceCursor name="User" color="teal" x={userScreenPoint.x} y={userScreenPoint.y} />}
    </div>
  );
}
