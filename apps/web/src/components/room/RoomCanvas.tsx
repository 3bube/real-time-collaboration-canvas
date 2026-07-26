'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { z } from 'zod';
import { CanvasObjectSchema, type CanvasObject, type ShapeKind, type Transform } from '@real-time-collab-canvas/shared-types';
import { screenToWorld, type Point } from '@real-time-collab-canvas/canvas-engine';
import TopBar, { type Collaborator } from './TopBar';
import LayersPanel from './LayersPanel';
import PropertyPanel from './PropertyPanel';
import MobilePropertyPanel from './MobilePropertyPanel';
import ShareDialog from './ShareDialog';
import { SmoothCursor } from '../ui/smooth-cursor';
import { motion } from 'motion/react';
import RoomLoadingOverlay from './RoomLoadingOverlay';
// TEMPORARY — see DevStressTestPanel.tsx's own doc comment. Delete these
// imports, the isStressTestMode/stressTestCursors state, and the two mount
// points below (DevStressTestPanel + CanvasStage's presenceCursors prop)
// once load testing is done.
import DevStressTestPanel from './DevStressTestPanel';
import type { StressTestCursor } from '../canvas/CanvasStage';
import Hud from './Hud';
import RecordingIndicator from './RecordingIndicator';
import Toolbar, { type ToolId } from '../toolbar/Toolbar';
import MobileToolbar from '../toolbar/MobileToolbar';
import { Minimap } from '../canvas/Minimap';
import { BUTTON_ZOOM_STEP } from '../canvas/constants';
import type { StickyNoteColor } from '../canvas/StickyNote';
import {
  MOCK_COLLABORATORS,
  DEFAULT_BOARD_NAME,
  LAYERS_PANEL_PROJECT_NAME,
  LAYERS_PANEL_PROJECT_SUBTITLE,
  CANVAS_READY_MIN_DELAY_MS,
  STRESS_TEST_QUERY_PARAM,
  STRESS_TEST_QUERY_VALUE,
} from './constants';
import { useViewport } from '@/hooks/useViewport';
import { useCanvasObjects } from '@/hooks/useCanvasObjects';
import { useYjsSession } from '@/hooks/useYjsSession';
import { usePresence } from '@/hooks/usePresence';
import { useSessionHistory } from '@/hooks/useSessionHistory';
import { useDeleteObjectShortcut } from '@/hooks/useDeleteObjectShortcut';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { usePhysicsMode } from '@/hooks/usePhysicsMode';
import TimeTravelOverlay from './TimeTravelOverlay';
import {
  createCanvasObject,
  createImageObject,
  createAudioObject,
  type PlaceableObjectType,
} from '@/lib/create-canvas-object';
import { getFilenameFromUrl } from '@/lib/get-filename-from-url';
import { formatDuration } from '@/lib/format-duration';
import {
  getStickyColorBackground,
  getStickyColorName,
  STICKY_NOTE_COLORS,
} from '@/lib/sticky-colors';
import { LOCAL_USER_AVATAR_URL } from '@/lib/constants';
import type { PresenceColorName } from '@/lib/types';
import type { YjsRoomSession } from '@/lib/yjs-provider';

// react-konva touches window/canvas APIs that don't exist during SSR, so the
// Stage-owning component must never render on the server. Loading and fade-in
// is now handled by RoomLoadingOverlay (in the page body) and the route-level
// loading.tsx, not by a dynamic import fallback.
const CanvasStage = dynamic(() => import('../canvas/CanvasStage'), {
  ssr: false,
});

const OpenHandSVG = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    style={{ transform: 'translate(-12px, -12px)' }}
  >
    <g filter="url(#cursor-shadow)">
      <path
        d="M19 13.5v-7c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v6h-1v-9c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v9h-1v-10c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v10h-1V5.5c0-.83-.67-1.5-1.5-1.5S5 4.67 5 5.5v11.5c0 4.42 3.58 8 8 8s8-3.58 8-8v-3.5z"
        fill="white"
        stroke="#141519"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <filter id="cursor-shadow" x="-4" y="-4" width="32" height="32">
        <feDropShadow dx="1" dy="1" stdDeviation="1.5" floodColor="#000" floodOpacity="0.2" />
      </filter>
    </defs>
  </svg>
);

const ClosedHandSVG = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    style={{ transform: 'translate(-12px, -12px)' }}
  >
    <g filter="url(#cursor-shadow-closed)">
      <path
        d="M17.5 11.5v-1.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v1.5h-1v-1.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v1.5h-1v-1.5c0-.83-.67-1.5-1.5-1.5S8 9.67 8 10.5v2.5h-1V9.5c0-.83-.67-1.5-1.5-1.5S4 8.67 4 9.5v8c0 4.42 3.58 8 8 8s8-3.58 8-8v-6c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v1.5z"
        fill="white"
        stroke="#141519"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <filter id="cursor-shadow-closed" x="-4" y="-4" width="32" height="32">
        <feDropShadow dx="1" dy="1" stdDeviation="1.5" floodColor="#000" floodOpacity="0.2" />
      </filter>
    </defs>
  </svg>
);

interface RoomCanvasProps {
  roomId: string;
  currentUserId: string;
  currentUsername: string;
  currentUserColor: string;
  backendToken: string;
}

type TransformPatch = Pick<Transform, 'x' | 'y' | 'rotation'>;

function layerLabel(object: CanvasObject): string {
  switch (object.type) {
    case 'text':
      return object.data.content || 'Text';
    case 'sticky':
      return object.data.title;
    case 'shape':
      return `${object.data.kind[0].toUpperCase()}${object.data.kind.slice(1)} shape`;
    case 'image':
      return getFilenameFromUrl(object.data.assetUrl);
    case 'audio':
      return `Audio · ${formatDuration(object.data.durationMs)}`;
  }
}

// Composes the room screen from its pieces and owns the interactive state
// Phase 2 needs: viewport (pan/zoom), the object list (local CRUD), the
// active tool, and the live pointer position for the HUD. Marked "use client"
// for that state — the route's page.tsx stays a Server Component that just
// resolves roomId and hands it down.
export default function RoomCanvas({
  roomId,
  currentUserId,
  currentUsername,
  currentUserColor,
  backendToken,
}: RoomCanvasProps) {
  const yjsSession = useYjsSession(roomId, backendToken);

  if (!yjsSession) {
    return null;
  }

  return (
    <RoomCanvasContent
      roomId={roomId}
      currentUserId={currentUserId}
      currentUsername={currentUsername}
      currentUserColor={currentUserColor}
      yjsSession={yjsSession}
    />
  );
}

interface RoomCanvasContentProps {
  roomId: string;
  currentUserId: string;
  currentUsername: string;
  currentUserColor: string;
  yjsSession: YjsRoomSession;
}

function RoomCanvasContent({
  roomId,
  currentUserId,
  currentUsername,
  currentUserColor,
  yjsSession,
}: RoomCanvasContentProps) {
  const currentUser = {
    id: currentUserId,
    name: currentUsername,
    avatarUrl: LOCAL_USER_AVATAR_URL,
    alt: 'Your avatar',
  };
  const [activeTool, setActiveTool] = useState<ToolId>('select');
  const [isMouseDown, setIsMouseDown] = useState(false);

  useEffect(() => {
    const handlePointerDown = () => setIsMouseDown(true);
    const handlePointerUp = () => setIsMouseDown(false);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const getCustomCursor = () => {
    if (activeTool === 'hand') {
      return isMouseDown ? <ClosedHandSVG /> : <OpenHandSVG />;
    }
    return undefined;
  };

  const [isExporting, setIsExporting] = useState(false);
  const stageRef = useRef<any>(null); // use any or Konva.Stage since Konva is dynamically loaded/imported or typed via window/react-konva

  const [pointerWorldPos, setPointerWorldPos] = useState<Point>({ x: 0, y: 0 });
  const [boardName, setBoardName] = useState(DEFAULT_BOARD_NAME);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  // Loading state: canvas is ready once both the CanvasStage component has
  // mounted (via onReady) AND at least 500ms has elapsed (to avoid a flash
  // if the load is very fast — e.g., warm cache). The 500ms floor ensures
  // the loader shows long enough to not feel jarring.
  const [isCanvasStageMounted, setIsCanvasStageMounted] = useState(false);
  const [isMinimumTimeElapsed, setIsMinimumTimeElapsed] = useState(false);
  const [isOverlayMounted, setIsOverlayMounted] = useState(true);
  // TEMPORARY — see DevStressTestPanel.tsx. Only reads window on the client,
  // after mount, to avoid an SSR/hydration mismatch.
  const [isStressTestMode, setIsStressTestMode] = useState(false);
  const [stressTestCursors, setStressTestCursors] = useState<StressTestCursor[]>([]);
  useEffect(() => {
    setIsStressTestMode(new URLSearchParams(window.location.search).get(STRESS_TEST_QUERY_PARAM) === STRESS_TEST_QUERY_VALUE);
  }, []);

  // 500ms minimum before allowing the overlay to fade out — prevents jarring
  // flash if the load happens to be very fast (e.g., warm cache).
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMinimumTimeElapsed(true);
    }, CANVAS_READY_MIN_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);
  const isCanvasReady = isCanvasStageMounted && isMinimumTimeElapsed;

  const { viewport, setSize, pan, zoomAt } = useViewport();
  const {
    objects,
    selectedId,
    selectedObject,
    addObject,
    updateObject,
    removeObject,
    selectObject,
    importObjects,
  } = useCanvasObjects(yjsSession);

  // ── Session history (Time Travel) ─────────────────────────────────────────
  const { historyRef, recordAdd, recordUpdate, recordRemove, recordLiveFrame, clearHistory } = useSessionHistory();

  /** Instrumented wrappers — these are what handlers/CanvasStage should call */
  const trackedAdd = useCallback(
    (object: Parameters<typeof addObject>[0]) => {
      recordAdd(object);
      addObject(object);
    },
    [addObject, recordAdd],
  );

  const trackedUpdate = useCallback(
    (id: string, updater: Parameters<typeof updateObject>[1]) => {
      recordUpdate(id, updater, objects);
      updateObject(id, updater);
    },
    [updateObject, recordUpdate, objects],
  );

  const trackedRemove = useCallback(
    (id: string) => {
      recordRemove(id);
      removeObject(id);
    },
    [removeObject, recordRemove],
  );

  const trackedPhysicsUpdate = useCallback(
    (id: string, updater: Parameters<typeof updateObject>[1]) => {
      // Physics commit — record this as a normal update event so seek/restart
      // lands on the final settled position correctly.
      recordUpdate(id, updater, objects);
      updateObject(id, updater);
    },
    [updateObject, recordUpdate, objects],
  );

  // Time Travel state
  const [isTimeTravelling, setIsTimeTravelling] = useState(false);
  const [replayObjects, setReplayObjects] = useState<CanvasObject[]>([]);

  const startTimeTravel = useCallback(() => {
    setReplayObjects([]);
    setIsTimeTravelling(true);
  }, []);

  const stopTimeTravel = useCallback(() => {
    setIsTimeTravelling(false);
  }, []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const recorder = useAudioRecorder();

  const { presentUsers, updateLocalCursor } = usePresence(yjsSession, {
    id: currentUserId,
    username: currentUsername,
    color: currentUserColor as PresenceColorName,
  });

  const presenceCollaborators: Collaborator[] = presentUsers.map((user) => ({
    id: user.id,
    name: user.name,
    initials: user.name.slice(0, 2).toUpperCase(),
    color: user.colorName,
  }));

  const realPresenceCursors: StressTestCursor[] = presentUsers.map((user) => ({
    id: user.id,
    name: user.name,
    color: user.colorName,
    worldPoint: { x: user.cursorX, y: user.cursorY },
    draggedObjectId: null,
  }));

  // CanvasStage owns the actual Konva nodes, so it's the one that registers
  // the function that mutates them directly each physics frame (bypassing
  // React — see docs/physics-mode-plan.md v4). usePhysicsMode is created
  // here, above CanvasStage, so the bridge is captured in a ref rather than
  // read directly: CanvasStage registers it once, on mount, well before any
  // drag (which requires the canvas to already be rendered) could invoke it.
  const applyLiveTransformRef = useRef<((patches: Map<string, TransformPatch>) => void) | null>(
    null,
  );
  const handlePhysicsRendererReady = useCallback(
    (applyLiveTransforms: (patches: Map<string, TransformPatch>) => void) => {
      applyLiveTransformRef.current = applyLiveTransforms;
    },
    [],
  );
  const handleLiveTransform = useCallback((patches: Map<string, TransformPatch>) => {
    // Record the physics frame for smooth Time Travel playback
    recordLiveFrame(patches);
    applyLiveTransformRef.current?.(patches);
  }, [recordLiveFrame]);
  const physics = usePhysicsMode(objects, trackedPhysicsUpdate, { onLiveTransform: handleLiveTransform });

  const handleCanvasReady = useCallback(() => {
    setIsCanvasStageMounted(true);
  }, []);

  useDeleteObjectShortcut(selectedId, removeObject);

  // Attract/repel are "cursor magnet" tools (see docs/physics-mode-plan.md):
  // selecting one turns the field on for as long as it stays active, and
  // switching away turns it back off — the field itself coasts to a stop
  // under friction rather than snapping, same as every other physics trigger.
  useEffect(() => {
    if (activeTool !== 'attract' && activeTool !== 'repel') return;
    physics.startFieldMode(activeTool);
    return () => physics.stopFieldMode();
  }, [activeTool, physics.startFieldMode, physics.stopFieldMode]);

  // Re-aims the field at the live cursor position every time it moves,
  // reusing the same world-space pointer tracking the HUD already relies on.
  useEffect(() => {
    if (activeTool !== 'attract' && activeTool !== 'repel') return;
    physics.updateFieldOrigin(pointerWorldPos);
  }, [activeTool, pointerWorldPos, physics.updateFieldOrigin]);

  const handlePlaceObject = (
    worldPoint: Point,
    type: PlaceableObjectType,
    size?: { width: number; height: number },
    shapeKind?: ShapeKind,
  ) => {
    const title =
      type === 'sticky'
        ? `Note ${objects.filter((o) => o.type === 'sticky').length + 1}`
        : undefined;
    const object = createCanvasObject({
      type,
      position: worldPoint,
      roomId,
      createdBy: currentUserId,
      size,
      title,
      shapeKind,
    });
    trackedAdd(object);
    selectObject(object.id);
  };

  // Same "no real upload pipeline yet" reasoning as images: the recorded
  // clip becomes a local blob URL, not a persisted/shared asset.
  const handleStopRecording = async () => {
    const result = await recorder.stop();
    if (!result) return;

    const assetUrl = URL.createObjectURL(result.blob);
    const center = screenToWorld({ x: viewport.width / 2, y: viewport.height / 2 }, viewport);
    const object = createAudioObject({
      assetUrl,
      durationMs: result.durationMs,
      center,
      roomId,
      createdBy: currentUserId,
    });
    trackedAdd(object);
    selectObject(object.id);
  };

  // No real upload pipeline yet (Phase 4 — MinIO/presigned URLs). A picked
  // file becomes a local blob URL instead: works today, doesn't persist
  // across reload or reach other collaborators, which matches every other
  // object type's current "local state only" status at this phase.
  const handleSelectTool = async (tool: ToolId) => {
    if (tool === 'image') {
      fileInputRef.current?.click();
      return;
    }
    if (tool === 'audio') {
      if (recorder.isRecording) {
        await handleStopRecording();
      } else {
        const started = await recorder.start();
        if (started) setActiveTool('audio');
      }
      return;
    }
    setActiveTool(tool);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;

    const assetUrl = URL.createObjectURL(file);
    const probe = new window.Image();
    probe.onload = () => {
      const center = screenToWorld({ x: viewport.width / 2, y: viewport.height / 2 }, viewport);
      const object = createImageObject({
        assetUrl,
        naturalWidth: probe.naturalWidth,
        naturalHeight: probe.naturalHeight,
        center,
        roomId,
        createdBy: currentUserId,
      });
      trackedAdd(object);
      selectObject(object.id);
    };
    probe.src = assetUrl;
  };

  const [importError, setImportError] = useState<string | null>(null);

  const handleImportClick = () => {
    jsonFileInputRef.current?.click();
  };

  const handleJsonFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        if (!Array.isArray(parsed)) {
          setImportError("Imported file must contain an array of canvas objects");
          setTimeout(() => setImportError(null), 4000);
          return;
        }

        const validatedObjects: CanvasObject[] = [];
        for (const item of parsed) {
          const check = CanvasObjectSchema.safeParse(item);
          if (!check.success) {
            console.error("Zod Schema Validation Failure on item:", item, check.error);
            setImportError("Invalid canvas backup schema format");
            setTimeout(() => setImportError(null), 4000);
            return;
          }
          validatedObjects.push(check.data as CanvasObject);
        }

        importObjects(validatedObjects);
        setImportError(null);
      } catch (err) {
        console.error("JSON Parse Failure:", err);
        setImportError("Malformed JSON file");
        setTimeout(() => setImportError(null), 4000);
      }
    };
    reader.readAsText(file);
  };

  const handleSelectStickyColor = (color: StickyNoteColor) => {
    if (!selectedObject || selectedObject.type !== 'sticky') return;
    const hex = getStickyColorBackground(color);
    updateObject(selectedObject.id, (object) =>
      object.type === 'sticky' ? { ...object, data: { ...object.data, color: hex } } : object,
    );
  };

  const generateSvgContent = () => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    if (objects.length === 0) {
      minX = 0;
      minY = 0;
      maxX = 800;
      maxY = 600;
    } else {
      for (const obj of objects) {
        const { x, y, width, height } = obj.transform;
        const left = x;
        const top = y;
        const right = x + Math.abs(width);
        const bottom = y + Math.abs(height);
        if (left < minX) minX = left;
        if (top < minY) minY = top;
        if (right > maxX) maxX = right;
        if (bottom > maxY) maxY = bottom;
      }
      minX -= 40;
      minY -= 40;
      maxX += 40;
      maxY += 40;
    }

    const svgWidth = maxX - minX;
    const svgHeight = maxY - minY;
    const elements: string[] = [];
    const markers = new Set<string>();

    for (const obj of objects) {
      const { x, y, width, height, rotation } = obj.transform;
      const cx = x + width / 2;
      const cy = y + height / 2;
      const rotAttr = rotation ? ` transform="rotate(${rotation}, ${cx}, ${cy})"` : '';

      if (obj.type === 'shape') {
        const { fill, stroke, strokeWidth, kind, text, textColor, fontFamily, fontSize } = obj.data;
        if (kind === 'rect') {
          elements.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" rx="4"${rotAttr}/>`);
        } else if (kind === 'ellipse') {
          elements.push(`<ellipse cx="${cx}" cy="${cy}" rx="${width / 2}" ry="${height / 2}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${rotAttr}/>`);
        } else if (kind === 'trapezium') {
          const p1 = `${x + width * 0.25},${y}`;
          const p2 = `${x + width * 0.75},${y}`;
          const p3 = `${x + width},${y + height}`;
          const p4 = `${x},${y + height}`;
          elements.push(`<polygon points="${p1} ${p2} ${p3} ${p4}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${rotAttr}/>`);
        } else if (kind === 'star') {
          const numPoints = 5;
          const outerR = Math.min(width, height) / 2;
          const innerR = Math.min(width, height) / 4;
          const pts = [];
          for (let i = 0; i < 2 * numPoints; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (i * Math.PI) / numPoints - Math.PI / 2;
            pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
          }
          elements.push(`<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"${rotAttr}/>`);
        } else if (kind === 'line' || kind === 'arrow') {
          const angleRad = (rotation * Math.PI) / 180;
          const endX = x + width * Math.cos(angleRad) - height * Math.sin(angleRad);
          const endY = y + width * Math.sin(angleRad) + height * Math.cos(angleRad);
          if (kind === 'line') {
            elements.push(`<line x1="${x}" y1="${y}" x2="${endX}" y2="${endY}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round"/>`);
          } else {
            const arrowId = `arrowhead-${obj.id}`;
            markers.add(`<marker id="${arrowId}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${stroke}" /></marker>`);
            elements.push(`<line x1="${x}" y1="${y}" x2="${endX}" y2="${endY}" stroke="${stroke}" stroke-width="${strokeWidth}" marker-end="url(#${arrowId})" stroke-linecap="round"/>`);
          }
        }

        if (text && ['rect', 'ellipse', 'trapezium', 'star'].includes(kind)) {
          const textFill = textColor || '#1a1c20';
          const textFont = fontFamily || 'Hanken Grotesk';
          const textSize = fontSize || 15;
          elements.push(`<text x="${cx}" y="${cy}" font-family="${textFont}" font-size="${textSize}" fill="${textFill}" text-anchor="middle" dominant-baseline="central"${rotAttr}>${escapeXml(text)}</text>`);
        }
      } else if (obj.type === 'text') {
        const { content, color, fontFamily, fontSize, align, backgroundColor } = obj.data;
        if (backgroundColor && backgroundColor !== 'transparent') {
          elements.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${backgroundColor}" rx="4"${rotAttr}/>`);
        }
        const textAnchor = align === 'center' ? 'middle' : align === 'right' ? 'end' : 'start';
        const textX = align === 'center' ? cx : align === 'right' ? x + width - 8 : x + 8;
        elements.push(`<text x="${textX}" y="${cy}" font-family="${fontFamily}" font-size="${fontSize}" fill="${color}" text-anchor="${textAnchor}" dominant-baseline="central"${rotAttr}>${escapeXml(content)}</text>`);
      } else if (obj.type === 'sticky') {
        const { title, content, color, stroke } = obj.data;
        const stickyStroke = stroke ? ` stroke="${stroke}" stroke-width="2.5"` : '';
        elements.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}" rx="8"${stickyStroke}${rotAttr}/>`);
        elements.push(`<text x="${x + 16}" y="${y + 24}" font-family="Hanken Grotesk" font-size="14" font-weight="700" fill="#1a1c20" text-anchor="start" dominant-baseline="central"${rotAttr}>${escapeXml(title)}</text>`);
        const lines = content.split('\n');
        const tspanLines = lines.map((line, idx) => `<tspan x="${x + 16}" dy="${idx === 0 ? 0 : 20}">${escapeXml(line)}</tspan>`).join('');
        elements.push(`<text x="${x + 16}" y="${y + 54}" font-family="Hanken Grotesk" font-size="14" fill="#1a1c20" text-anchor="start" dominant-baseline="text-before-edge"${rotAttr}>${tspanLines}</text>`);
      } else if (obj.type === 'image') {
        elements.push(`<image href="${obj.data.assetUrl}" x="${x}" y="${y}" width="${width}" height="${height}" rx="8"${rotAttr}/>`);
      } else if (obj.type === 'audio') {
        elements.push(`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#2e313a" rx="8" stroke="#8a8d98" stroke-width="1.5"${rotAttr}/>`);
        elements.push(`<text x="${x + 48}" y="${cy}" font-family="Hanken Grotesk" font-size="14" fill="#f2f3f5" text-anchor="start" dominant-baseline="central"${rotAttr}>Audio recording · ${formatDuration(obj.data.durationMs)}</text>`);
      }
    }

    const markerDefs = markers.size > 0 ? `<defs>${Array.from(markers).join('\n')}</defs>\n  ` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${svgWidth} ${svgHeight}" width="${svgWidth}" height="${svgHeight}">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;700&amp;display=swap');
    text {
      font-family: 'Hanken Grotesk', sans-serif;
    }
  </style>
  ${markerDefs}${elements.join('\n  ')}
</svg>`;
  };

  const handleExport = (format: 'png' | 'svg' | 'json') => {
    if (format === 'json') {
      const dataStr = JSON.stringify(objects, null, 2);
      downloadFile(dataStr, `${boardName.toLowerCase().replace(/\s+/g, '-')}-board.json`, 'application/json');
      return;
    }

    if (format === 'svg') {
      const svgContent = generateSvgContent();
      downloadFile(svgContent, `${boardName.toLowerCase().replace(/\s+/g, '-')}-board.svg`, 'image/svg+xml');
      return;
    }

    if (format === 'png') {
      if (!stageRef.current) return;
      setIsExporting(true);
      setTimeout(() => {
        try {
          const stage = stageRef.current;
          if (!stage) return;

          let minX = Infinity;
          let minY = Infinity;
          let maxX = -Infinity;
          let maxY = -Infinity;

          if (objects.length === 0) {
            minX = 0;
            minY = 0;
            maxX = viewport.width;
            maxY = viewport.height;
          } else {
            for (const obj of objects) {
              const { x, y, width, height } = obj.transform;
              const left = x;
              const top = y;
              const right = x + Math.abs(width);
              const bottom = y + Math.abs(height);
              if (left < minX) minX = left;
              if (top < minY) minY = top;
              if (right > maxX) maxX = right;
              if (bottom > maxY) maxY = bottom;
            }
            minX -= 20;
            minY -= 20;
            maxX += 20;
            maxY += 20;
          }

          const screenTopLeft = {
            x: (minX - viewport.x) * viewport.scale,
            y: (minY - viewport.y) * viewport.scale,
          };
          const screenWidth = (maxX - minX) * viewport.scale;
          const screenHeight = (maxY - minY) * viewport.scale;

          const dataUrl = stage.toDataURL({
            x: screenTopLeft.x,
            y: screenTopLeft.y,
            width: screenWidth,
            height: screenHeight,
            pixelRatio: 2 / viewport.scale,
          });

          const a = document.createElement('a');
          a.href = dataUrl;
          a.download = `${boardName.toLowerCase().replace(/\s+/g, '-')}-board.png`;
          a.click();
        } catch (err) {
          console.error('Failed to export PNG:', err);
        } finally {
          setIsExporting(false);
        }
      }, 100);
    }
  };

  const selectedStickyColor =
    selectedObject?.type === 'sticky' ? getStickyColorName(selectedObject.data.color) : undefined;

  return (
    <>
      <SmoothCursor cursor={getCustomCursor()} />
      <TopBar
        boardName={boardName}
        tagline={roomId}
        zoomPercent={Math.round(viewport.scale * 100)}
        collaborators={presenceCollaborators}
        currentUser={currentUser}
        onShare={() => setIsShareDialogOpen(true)}
        onRenameBoard={setBoardName}
        onExport={handleExport}
        onImportClick={handleImportClick}
        onTimeTravel={historyRef.current.length > 0 ? startTimeTravel : undefined}
      />
      <ShareDialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
        boardName={boardName}
        collaborators={MOCK_COLLABORATORS}
        currentUser={currentUser}
      />
      <LayersPanel
        projectName={LAYERS_PANEL_PROJECT_NAME}
        projectSubtitle={LAYERS_PANEL_PROJECT_SUBTITLE}
        ownerAvatarUrl={currentUser.avatarUrl}
        layers={objects.map((object) => ({
          id: object.id,
          label: layerLabel(object),
          active: object.id === selectedId,
        }))}
        assets={objects
          .filter(
            (object): object is Extract<CanvasObject, { type: 'image' | 'audio' }> =>
              object.type === 'image' || object.type === 'audio',
          )
          .map((object) => ({
            id: object.id,
            label: layerLabel(object),
            assetType: object.type,
            active: object.id === selectedId,
          }))}
        onSelectLayer={selectObject}
        onSelectAsset={selectObject}
      />
      {selectedObject && (
        <>
          <PropertyPanel
            x={Math.round(selectedObject.transform.x)}
            y={Math.round(selectedObject.transform.y)}
            width={Math.round(selectedObject.transform.width)}
            height={Math.round(selectedObject.transform.height)}
            object={selectedObject}
            colorOptions={
              selectedObject.type === 'sticky'
                ? STICKY_NOTE_COLORS.map((color) => color.name)
                : undefined
            }
            selectedColor={selectedStickyColor}
            onSelectColor={handleSelectStickyColor}
            onObjectChange={(updater) => updateObject(selectedObject.id, updater)}
          />
          <MobilePropertyPanel
            object={selectedObject}
            colorOptions={
              selectedObject.type === 'sticky'
                ? STICKY_NOTE_COLORS.map((color) => color.name)
                : undefined
            }
            selectedColor={selectedStickyColor}
            onSelectColor={handleSelectStickyColor}
            onObjectChange={(updater) => updateObject(selectedObject.id, updater)}
            onDelete={() => removeObject(selectedObject.id)}
          />
        </>
      )}
      <RoomLoadingOverlay isVisible={!isCanvasReady} onExited={() => setIsOverlayMounted(false)} />
      <motion.div
        className={`absolute inset-0 ${!isCanvasReady ? 'pointer-events-none' : ''}`}
        style={{ visibility: isCanvasReady ? 'visible' : 'hidden' }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={isCanvasReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <CanvasStage
          objects={isTimeTravelling ? replayObjects : objects}
          viewport={viewport}
          activeTool={activeTool}
          selectedId={isTimeTravelling ? null : selectedId}
          onSelect={isTimeTravelling ? () => {} : selectObject}
          onChangeObject={isTimeTravelling ? () => {} : trackedUpdate}
          onDeleteObject={isTimeTravelling ? () => {} : trackedRemove}
          onPlaceObject={isTimeTravelling ? () => {} : handlePlaceObject}
          onPan={pan}
          onZoom={zoomAt}
          onResize={setSize}
          onPointerMove={(point) => {
            setPointerWorldPos(point);
            updateLocalCursor(point);
          }}
          onBeginDragObject={physics.beginDrag}
          onDragObjectPositionChange={physics.updateDragPosition}
          onEndDragObject={physics.endDrag}
          onPhysicsRendererReady={handlePhysicsRendererReady}
          onReady={handleCanvasReady}
          presenceCursors={isStressTestMode ? stressTestCursors : realPresenceCursors}
          isExporting={isExporting}
          onStageReady={(stage) => {
            stageRef.current = stage;
          }}
        />
      </motion.div>
      {/* Block all canvas interaction during Time Travel */}
      {isTimeTravelling && (
        <div
          className="fixed inset-0 z-40"
          style={{ cursor: 'not-allowed' }}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          aria-hidden
        />
      )}
      {!isTimeTravelling && <Toolbar activeTool={activeTool} onSelectTool={handleSelectTool} />}
      {!isTimeTravelling && <MobileToolbar activeTool={activeTool} onSelectTool={handleSelectTool} />}
      <Hud x={Math.round(pointerWorldPos.x)} y={Math.round(pointerWorldPos.y)} />
      <Minimap objects={isTimeTravelling ? replayObjects : objects} viewport={viewport} users={presentUsers} />
      {isTimeTravelling && (
        <TimeTravelOverlay
          history={historyRef.current}
          onFrame={setReplayObjects}
          onApplyLivePatch={(patches) => applyLiveTransformRef.current?.(patches)}
          onClose={stopTimeTravel}
        />
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />
      <input
        ref={jsonFileInputRef}
        type="file"
        accept=".json"
        onChange={handleJsonFileSelected}
        className="hidden"
      />
      {importError && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-error text-on-error px-4 py-2 rounded-full text-body-sm font-body-sm shadow-floating animate-bounce">
          {importError}
        </div>
      )}
      {recorder.isRecording && (
        <RecordingIndicator elapsedMs={recorder.elapsedMs} onStop={handleStopRecording} />
      )}
      {recorder.error && !recorder.isRecording && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-error text-on-error px-4 py-2 rounded-full text-body-sm font-body-sm shadow-floating">
          {recorder.error}
        </div>
      )}
      {/* TEMPORARY — see DevStressTestPanel.tsx. Delete this block + the
          isStressTestMode state + the import above once load testing is
          done. Visit /room/<id>?stress=1 to show it. */}
      {isStressTestMode && (
        <DevStressTestPanel
          roomId={roomId}
          createdBy={currentUserId}
          objects={objects}
          addObject={addObject}
          beginDrag={physics.beginDrag}
          updateDragPosition={physics.updateDragPosition}
          endDrag={physics.endDrag}
          onCursorsChange={setStressTestCursors}
        />
      )}
    </>
  );
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

function downloadFile(content: string, filename: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
