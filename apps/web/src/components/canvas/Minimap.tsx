'use client';

import type { CanvasObject } from '@real-time-collab-canvas/shared-types';
import type { Viewport } from '@real-time-collab-canvas/canvas-engine';
import { getObjectBounds } from '@real-time-collab-canvas/canvas-engine';
import type { UserPresence } from '@/hooks/usePresence';
import {
  MINIMAP_WIDTH,
  MINIMAP_HEIGHT,
  MINIMAP_PADDING,
  OBJECT_MIN_SIZE,
  CURSOR_RADIUS,
  MINIMAP_BORDER_RADIUS,
  OBJECT_RECT_RADIUS,
  VIEWPORT_STROKE_COLOR,
  VIEWPORT_STROKE_WIDTH,
  VIEWPORT_RECT_RADIUS,
  CURSOR_STROKE_COLOR,
  CURSOR_STROKE_WIDTH,
  OBJECT_OPACITY,
  MINIMAP_TRANSITION_DURATION,
  MINIMAP_CURSOR_TRANSITION_CLASS,
  MINIMAP_TITLE,
  ONLINE_SUFFIX,
  OBJECT_COLOR_BY_TYPE,
} from './constants';

interface MinimapProps {
  objects: CanvasObject[];
  viewport: Viewport;
  users: UserPresence[];
}

const DRAW_WIDTH = MINIMAP_WIDTH - MINIMAP_PADDING * 2;
const DRAW_HEIGHT = MINIMAP_HEIGHT - MINIMAP_PADDING * 2;

// Bottom-right, out of the way of the toolbar (bottom-center) and the
// property panel (top-right) — the two other fixed overlays that would
// otherwise fight it for screen space.
export function Minimap({ objects, viewport, users }: MinimapProps) {
  // World bounds that contain the current viewport and every object, so
  // nothing on the board ever renders off the edge of the minimap.
  let worldMinX = viewport.x;
  let worldMinY = viewport.y;
  let worldMaxX = viewport.x + viewport.width / viewport.scale;
  let worldMaxY = viewport.y + viewport.height / viewport.scale;

  for (const object of objects) {
    const bounds = getObjectBounds(object.transform);
    worldMinX = Math.min(worldMinX, bounds.minX);
    worldMinY = Math.min(worldMinY, bounds.minY);
    worldMaxX = Math.max(worldMaxX, bounds.maxX);
    worldMaxY = Math.max(worldMaxY, bounds.maxY);
  }

  const worldWidth = Math.max(1, worldMaxX - worldMinX);
  const worldHeight = Math.max(1, worldMaxY - worldMinY);
  const scale = Math.min(DRAW_WIDTH / worldWidth, DRAW_HEIGHT / worldHeight);

  // Centers the content within the draw area on whichever axis has slack,
  // rather than always hugging the top-left corner.
  const offsetX = MINIMAP_PADDING + (DRAW_WIDTH - worldWidth * scale) / 2;
  const offsetY = MINIMAP_PADDING + (DRAW_HEIGHT - worldHeight * scale) / 2;

  const screenX = (worldX: number) => offsetX + (worldX - worldMinX) * scale;
  const screenY = (worldY: number) => offsetY + (worldY - worldMinY) * scale;

  const viewportRect = {
    x: screenX(viewport.x),
    y: screenY(viewport.y),
    width: (viewport.width / viewport.scale) * scale,
    height: (viewport.height / viewport.scale) * scale,
  };

  return (
    <div className="fixed bottom-24 sm:bottom-12 right-4 z-30 bg-surface-container-lowest shadow-floating rounded-xl border border-surface-variant overflow-hidden w-fit transition-all duration-200">
      <div className="px-3 py-2 border-b border-surface-variant flex items-center justify-between bg-surface-container-low">
        <span className="font-mono-label text-mono-label text-on-surface-variant uppercase tracking-wider">
          {MINIMAP_TITLE}
        </span>
        {users.length > 0 && (
          <span className="font-mono-value text-mono-value text-outline">
            {users.length}{ONLINE_SUFFIX}
          </span>
        )}
      </div>

      <svg width={MINIMAP_WIDTH} height={MINIMAP_HEIGHT} className="block bg-surface">
        <defs>
          <clipPath id="minimap-draw-area">
            <rect
              x={MINIMAP_PADDING}
              y={MINIMAP_PADDING}
              width={DRAW_WIDTH}
              height={DRAW_HEIGHT}
              rx={MINIMAP_BORDER_RADIUS}
            />
          </clipPath>
        </defs>

        <rect
          x={MINIMAP_PADDING}
          y={MINIMAP_PADDING}
          width={DRAW_WIDTH}
          height={DRAW_HEIGHT}
          rx={MINIMAP_BORDER_RADIUS}
          className="fill-surface-container-low"
        />

        <g clipPath="url(#minimap-draw-area)">
          {objects.map((object) => {
            const bounds = getObjectBounds(object.transform);
            const x = screenX(bounds.minX);
            const y = screenY(bounds.minY);
            const width = Math.max(OBJECT_MIN_SIZE, (bounds.maxX - bounds.minX) * scale);
            const height = Math.max(OBJECT_MIN_SIZE, (bounds.maxY - bounds.minY) * scale);

            return (
              <rect
                key={object.id}
                x={x}
                y={y}
                width={width}
                height={height}
                fill={OBJECT_COLOR_BY_TYPE[object.type]}
                opacity={OBJECT_OPACITY}
                rx={OBJECT_RECT_RADIUS}
              />
            );
          })}

          {/* Current viewport, clamped so a far-off pan still reads as "the
              edge of the view" rather than an oversized or negative box. */}
          <rect
            x={Math.max(MINIMAP_PADDING, viewportRect.x)}
            y={Math.max(MINIMAP_PADDING, viewportRect.y)}
            width={Math.min(viewportRect.width, MINIMAP_WIDTH - MINIMAP_PADDING)}
            height={Math.min(viewportRect.height, MINIMAP_HEIGHT - MINIMAP_PADDING)}
            fill="none"
            stroke={VIEWPORT_STROKE_COLOR}
            strokeWidth={VIEWPORT_STROKE_WIDTH}
            rx={VIEWPORT_RECT_RADIUS}
          />

          {users.map((user) => (
            <circle
              key={user.id}
              cx={screenX(user.cursorX)}
              cy={screenY(user.cursorY)}
              r={CURSOR_RADIUS}
              fill={user.color}
              stroke={CURSOR_STROKE_COLOR}
              strokeWidth={CURSOR_STROKE_WIDTH}
              className={MINIMAP_CURSOR_TRANSITION_CLASS}
            />
          ))}
        </g>
      </svg>

      {users.length > 0 && (
        <div className="px-3 py-2 border-t border-surface-variant flex flex-wrap gap-x-3 gap-y-1">
          {users.map((user) => (
            <div key={user.id} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: user.color }}
              />
              <span className="font-body-sm text-body-sm text-on-surface-variant">{user.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
