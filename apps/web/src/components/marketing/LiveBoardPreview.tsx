"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Point } from "@real-time-collab-canvas/canvas-engine";
import { getLoopingCursorPoint, type LoopBounds } from "@/lib/looping-cursor-path";
import { PREVIEW_LOGICAL_HEIGHT, PREVIEW_LOGICAL_WIDTH } from "@/lib/create-preview-objects";
import PresenceCursor from "../room/PresenceCursor";

// react-konva touches window/canvas APIs that don't exist during SSR, so the
// Stage-owning piece must never render on the server — same reasoning as
// RoomCanvas's CanvasStage import.
const PhysicsBoardStage = dynamic(() => import("./PhysicsBoardStage"), { ssr: false });

const LOGICAL_BOUNDS: LoopBounds = { width: PREVIEW_LOGICAL_WIDTH, height: PREVIEW_LOGICAL_HEIGHT };
// Alex's path is offset from Sarah's by this phase (radians) so the two
// cursors never move in lockstep — see getLoopingCursorPoint's doc comment.
const ALEX_PHASE_OFFSET = Math.PI / 2;

function toScreenPoint(logical: Point, containerSize: { width: number; height: number }): Point {
  return {
    x: (logical.x / PREVIEW_LOGICAL_WIDTH) * containerSize.width,
    y: (logical.y / PREVIEW_LOGICAL_HEIGHT) * containerSize.height,
  };
}

// Proof-of-life fragment of an actual board (docs/ui-brief.md Block 2): real
// sticky notes and a real selected shape (see PhysicsBoardStage), pushed
// around by the real physics engine's attract force, driven by Sarah's
// presence cursor as it loops around the panel. Alex's cursor loops
// independently and is purely decorative (doesn't drive physics) — matches
// the brief's "two labeled presence cursors mid-motion."
export default function LiveBoardPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: PREVIEW_LOGICAL_WIDTH, height: PREVIEW_LOGICAL_HEIGHT });
  const [sarahPoint, setSarahPoint] = useState<Point>(() => getLoopingCursorPoint(0, LOGICAL_BOUNDS, 0));
  const [alexPoint, setAlexPoint] = useState<Point>(() => getLoopingCursorPoint(0, LOGICAL_BOUNDS, ALEX_PHASE_OFFSET));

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

  useEffect(() => {
    let frameId: number;
    const startTime = performance.now();

    function tick(time: number) {
      const elapsedMs = time - startTime;
      setSarahPoint(getLoopingCursorPoint(elapsedMs, LOGICAL_BOUNDS, 0));
      setAlexPoint(getLoopingCursorPoint(elapsedMs, LOGICAL_BOUNDS, ALEX_PHASE_OFFSET));
      frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const sarahScreenPoint = toScreenPoint(sarahPoint, containerSize);
  const alexScreenPoint = toScreenPoint(alexPoint, containerSize);

  return (
    <div
      ref={containerRef}
      className="flex-1 relative min-h-100 md:min-h-125 w-full rounded-2xl overflow-hidden border border-outline-variant/30 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.08)] bg-surface-container-low isolate"
    >
      <div className="absolute inset-0 grid-bg-dotted opacity-40" />
      <PhysicsBoardStage containerSize={containerSize} fieldOrigin={sarahPoint} />
      <PresenceCursor name="Sarah" color="coral" x={sarahScreenPoint.x} y={sarahScreenPoint.y} />
      <PresenceCursor name="Alex" color="sky" x={alexScreenPoint.x} y={alexScreenPoint.y} />
    </div>
  );
}
