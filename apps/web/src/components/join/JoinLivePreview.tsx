"use client";

import { useEffect, useState } from "react";
import type { Point } from "@real-time-collab-canvas/canvas-engine";
import type { PresenceColorName } from "@/lib/types";
import { getOpenPeepsAvatarUrl } from "@/lib/open-peeps";
import Avatar from "../room/Avatar";
import PresenceCursor from "../room/PresenceCursor";

interface JoinLivePreviewProps {
  displayName: string;
  color: PresenceColorName;
  avatarSeed: string;
}

// Two fixed, deliberately-still sticky notes — just enough to echo the
// landing hero's living-board motif (see LiveBoardPreview.tsx) without
// building a second physics-driven mini-canvas for what's a small supporting
// preview, not the page's main event.
const AMBIENT_STICKIES = [
  { colorClassName: "sticky-butter", className: "top-5 left-6 w-16 h-16 -rotate-6" },
  { colorClassName: "sticky-mint", className: "bottom-6 left-1/3 w-14 h-14 rotate-3" },
] as const;

const CENTER_POINT: Point = { x: 130, y: 110 };
// Small, slow drift so the preview reads as "alive" without being distracting.
const DRIFT_RANGE_PX = 14;
const DRIFT_INTERVAL_MS = 2200;

function initialsOf(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed[0]!.toUpperCase() : "G";
}

// Live preview of how this guest will appear to collaborators once they
// join — reuses the exact PresenceCursor/Avatar components the room itself
// renders, so the preview can never visually drift from the real thing.
export default function JoinLivePreview({ displayName, color, avatarSeed }: JoinLivePreviewProps) {
  const [cursorPoint, setCursorPoint] = useState<Point>(CENTER_POINT);

  useEffect(() => {
    const interval = setInterval(() => {
      setCursorPoint({
        x: CENTER_POINT.x + (Math.random() - 0.5) * DRIFT_RANGE_PX,
        y: CENTER_POINT.y + (Math.random() - 0.5) * DRIFT_RANGE_PX,
      });
    }, DRIFT_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  const name = displayName.trim() || "Guest";

  return (
    <div className="relative w-full h-full min-h-96 rounded-xl overflow-hidden border border-outline-variant/30 bg-surface-container-low">
      <div className="absolute inset-0 grid-bg-dotted opacity-40" />
      {AMBIENT_STICKIES.map((sticky) => (
        <div key={sticky.className} className={`absolute rounded-sm shadow-md ${sticky.colorClassName} ${sticky.className}`} />
      ))}
      <PresenceCursor name={name} color={color} x={cursorPoint.x} y={cursorPoint.y} />
      <div className="absolute bottom-4 right-4">
        <Avatar avatarUrl={getOpenPeepsAvatarUrl(avatarSeed, color)} initials={initialsOf(name)} alt={`${name}'s avatar`} sizeClassName="w-14 h-14" />
      </div>
    </div>
  );
}
