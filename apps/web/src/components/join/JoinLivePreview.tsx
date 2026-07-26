"use client";

import { useEffect, useState } from "react";
import type { Point } from "@real-time-collab-canvas/canvas-engine";
import type { PresenceColorName } from "@/lib/types";
import { ACCENT_COLOR } from "@/lib/constants";
import { getOpenPeepsAvatarUrl } from "@/lib/open-peeps";
import { LiveWaveform } from "../ui/live-waveform";
import Avatar from "../room/Avatar";
import PresenceCursor from "../room/PresenceCursor";

interface JoinLivePreviewProps {
  displayName: string;
  color: PresenceColorName;
  avatarSeed: string;
}

// Fixed, deliberately-still board objects — just enough variety (a sticky
// note of each color, a shape, an audio card) to echo the landing hero's
// living-board motif (see LiveBoardPreview.tsx) without building a second
// physics-driven mini-canvas for what's a small supporting preview, not the
// page's main event.
const AMBIENT_STICKIES = [
  { colorClassName: "sticky-butter", className: "top-6 left-8 w-16 h-16 -rotate-6" },
  { colorClassName: "sticky-mint", className: "bottom-24 left-10 w-14 h-14 rotate-3" },
] as const;

const CENTER_POINT: Point = { x: 220, y: 170 };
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
  // While hovering, the real mouse drives the cursor instead of the ambient
  // drift below — same "your cursor, live" moment as the landing hero
  // preview (see LiveBoardPreview.tsx's onMouseMove), just without a
  // physics field to drive: this is a preview of your own cursor, not
  // something that pushes other objects around.
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (isHovering) return;

    const interval = setInterval(() => {
      setCursorPoint({
        x: CENTER_POINT.x + (Math.random() - 0.5) * DRIFT_RANGE_PX,
        y: CENTER_POINT.y + (Math.random() - 0.5) * DRIFT_RANGE_PX,
      });
    }, DRIFT_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isHovering]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setCursorPoint({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  const name = displayName.trim() || "Guest";

  return (
    <div
      onMouseEnter={() => setIsHovering(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setIsHovering(false)}
      className="relative w-full h-full min-h-96 rounded-xl overflow-hidden border border-outline-variant/30 bg-surface-container-low cursor-none"
    >
      <div className="absolute inset-0 grid-bg-dotted opacity-40" />

      {AMBIENT_STICKIES.map((sticky) => (
        <div key={sticky.className} className={`absolute rounded-sm shadow-md ${sticky.colorClassName} ${sticky.className}`} />
      ))}

      {/* A shape object, mid-draw — same treatment as the landing hero's
          dimension box (see LiveBoardPreview.tsx). */}
      <div className="absolute top-8 right-10 w-24 h-16 rotate-2 rounded-lg border-2 border-primary-container bg-primary-container/10" />

      {/* An audio-recording card — LiveWaveform in `processing` mode fakes
          activity without ever requesting microphone access. */}
      <div className="absolute bottom-6 right-8 w-36 h-10 rounded-full bg-white shadow-md flex items-center gap-2 px-2.5">
        <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: ACCENT_COLOR }}>
          <span aria-hidden="true" className="material-symbols-outlined text-white text-[14px]">
            play_arrow
          </span>
        </div>
        <LiveWaveform processing barWidth={2} barGap={1.5} barHeight={3} barColor={ACCENT_COLOR} height={20} className="flex-1" />
      </div>

      <PresenceCursor name={name} color={color} x={cursorPoint.x} y={cursorPoint.y} />
      <div className="absolute bottom-4 left-4">
        <Avatar avatarUrl={getOpenPeepsAvatarUrl(avatarSeed, color)} initials={initialsOf(name)} alt={`${name}'s avatar`} sizeClassName="w-14 h-14" />
      </div>
    </div>
  );
}
