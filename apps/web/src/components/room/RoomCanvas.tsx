"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { CanvasObject, ShapeKind, Transform } from "@real-time-collab-canvas/shared-types";
import { screenToWorld, type Point } from "@real-time-collab-canvas/canvas-engine";
import TopBar from "./TopBar";
import LayersPanel from "./LayersPanel";
import PropertyPanel from "./PropertyPanel";
import ShareDialog from "./ShareDialog";
import { SmoothCursor } from "../ui/smooth-cursor";
import BoxLoader from "../ui/box-loader";
// TEMPORARY — see DevStressTestPanel.tsx's own doc comment. Delete these
// imports, the isStressTestMode/stressTestCursors state, and the two mount
// points below (DevStressTestPanel + CanvasStage's presenceCursors prop)
// once load testing is done.
import DevStressTestPanel from "./DevStressTestPanel";
import type { StressTestCursor } from "../canvas/CanvasStage";
import Hud from "./Hud";
import RecordingIndicator from "./RecordingIndicator";
import Toolbar, { type ToolId } from "../toolbar/Toolbar";
import { Minimap } from "../canvas/Minimap";
import { BUTTON_ZOOM_STEP } from "../canvas/constants";
import type { StickyNoteColor } from "../canvas/StickyNote";
import { useViewport } from "@/hooks/useViewport";
import { useCanvasObjects } from "@/hooks/useCanvasObjects";
import { useDeleteObjectShortcut } from "@/hooks/useDeleteObjectShortcut";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { usePhysicsMode } from "@/hooks/usePhysicsMode";
import { useMockUserPresence } from "@/hooks/useMockUserPresence";
import { createCanvasObject, createImageObject, createAudioObject, type PlaceableObjectType } from "@/lib/create-canvas-object";
import { getFilenameFromUrl } from "@/lib/get-filename-from-url";
import { formatDuration } from "@/lib/format-duration";
import { getStickyColorBackground, getStickyColorName, STICKY_NOTE_COLORS } from "@/lib/sticky-colors";

// react-konva touches window/canvas APIs that don't exist during SSR, so the
// Stage-owning component must never render on the server. Shows the box
// loader while that client-only bundle downloads/hydrates, instead of a
// blank canvas area.
const CanvasStage = dynamic(() => import("../canvas/CanvasStage"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 pt-16 flex items-center justify-center bg-canvas bg-canvas-grid">
      <BoxLoader />
    </div>
  ),
});

interface RoomCanvasProps {
  roomId: string;
}

// No real auth yet (see docs/roadmap.md Phase 5) — every locally-created
// object is stamped with this placeholder until guest sessions exist.
const LOCAL_USER_ID = "local-user";

const MOCK_COLLABORATORS = [
  {
    id: "user-1",
    name: "Jordan Diaz",
    avatarUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuASbm3cjtMxVHkvQOa7eqBvL1GiwLhbYgN7YIGlPGll_e_UddV1N_n3BnAA7SGqqMsUVsj4rOaGKojBgq-F93qbqXg7ujJI5VWUNERVFKOSLnI-BH8yzQXv2Ht4LiwWVFS38Vb5mTVFm_6iAz2dw84DH5_lFjuGtKGThLwsWjnx47vJnCjQGzOgojAUtc9hV2rU70HNSq2NpueGQ8bFk2HUoTWYmshTzq2Q2RovcYdzqQ0GdlbTrcDJNLUSImwNVoKqNM4stZhEPeOD",
    alt: "Coral user avatar",
  },
  { id: "user-2", name: "Maria Jones", initials: "MJ", color: "teal" as const },
  { id: "user-3", name: "Alex Kim", initials: "AK", color: "sky" as const },
];

// The signed-in user's own identity — reused everywhere "you" show up
// (top bar account avatar, layers panel header, share dialog's access
// list) so they all stay in sync. Placeholder avatar/name until Phase 5
// auth exists (see LOCAL_USER_ID above).
const LOCAL_USER = {
  id: LOCAL_USER_ID,
  name: "3bube",
  avatarUrl:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCC5x7ObK7NkiWwHGBWlvzWVUC6ozkdHmFnjIe4WdxRZ8Jx0kKLvZPGIHfcv3ZTSrYWCH81z74x6-WLsrs62WAIoIe5Q5OphP09QMVisvMi1b2HXvoeDzUbfA3_IZgBpC57C7YqDDvFEmXwDSnhjZBuVvad5k41v5oaEXSbwCyfqOzvVAl6_ziPiHJ8L_HudRodBnZ53aV7BpAcGZljPyUtAvjdWBW99wH0AYKdpSWzE_ZhRfkILUEL7wZDNJdYNRJSDP2dfSToX7Ii",
  alt: "Your avatar",
};

type TransformPatch = Pick<Transform, "x" | "y" | "rotation">;

function layerLabel(object: CanvasObject): string {
  switch (object.type) {
    case "text":
      return object.data.content || "Text";
    case "sticky":
      return object.data.title;
    case "shape":
      return `${object.data.kind[0].toUpperCase()}${object.data.kind.slice(1)} shape`;
    case "image":
      return getFilenameFromUrl(object.data.assetUrl);
    case "audio":
      return `Audio · ${formatDuration(object.data.durationMs)}`;
  }
}

// Composes the room screen from its pieces and owns the interactive state
// Phase 2 needs: viewport (pan/zoom), the object list (local CRUD), the
// active tool, and the live pointer position for the HUD. Marked "use client"
// for that state — the route's page.tsx stays a Server Component that just
// resolves roomId and hands it down.
export default function RoomCanvas({ roomId }: RoomCanvasProps) {
  const [activeTool, setActiveTool] = useState<ToolId>("select");
  const [pointerWorldPos, setPointerWorldPos] = useState<Point>({ x: 0, y: 0 });
  const [boardName, setBoardName] = useState("Project Title");
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  // TEMPORARY — see DevStressTestPanel.tsx. Only reads window on the client,
  // after mount, to avoid an SSR/hydration mismatch.
  const [isStressTestMode, setIsStressTestMode] = useState(false);
  const [stressTestCursors, setStressTestCursors] = useState<StressTestCursor[]>([]);
  useEffect(() => {
    setIsStressTestMode(new URLSearchParams(window.location.search).get("stress") === "1");
  }, []);
  const { viewport, setSize, pan, zoomAt } = useViewport();
  const { objects, selectedId, selectedObject, addObject, updateObject, removeObject, selectObject } = useCanvasObjects();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recorder = useAudioRecorder();

  const userPresence = useMockUserPresence(MOCK_COLLABORATORS);

  // CanvasStage owns the actual Konva nodes, so it's the one that registers
  // the function that mutates them directly each physics frame (bypassing
  // React — see docs/physics-mode-plan.md v4). usePhysicsMode is created
  // here, above CanvasStage, so the bridge is captured in a ref rather than
  // read directly: CanvasStage registers it once, on mount, well before any
  // drag (which requires the canvas to already be rendered) could invoke it.
  const applyLiveTransformRef = useRef<((patches: Map<string, TransformPatch>) => void) | null>(null);
  const handlePhysicsRendererReady = useCallback((applyLiveTransforms: (patches: Map<string, TransformPatch>) => void) => {
    applyLiveTransformRef.current = applyLiveTransforms;
  }, []);
  const handleLiveTransform = useCallback((patches: Map<string, TransformPatch>) => {
    applyLiveTransformRef.current?.(patches);
  }, []);
  const physics = usePhysicsMode(objects, updateObject, { onLiveTransform: handleLiveTransform });

  useDeleteObjectShortcut(selectedId, removeObject);

  // Attract/repel are "cursor magnet" tools (see docs/physics-mode-plan.md):
  // selecting one turns the field on for as long as it stays active, and
  // switching away turns it back off — the field itself coasts to a stop
  // under friction rather than snapping, same as every other physics trigger.
  useEffect(() => {
    if (activeTool !== "attract" && activeTool !== "repel") return;
    physics.startFieldMode(activeTool);
    return () => physics.stopFieldMode();
  }, [activeTool, physics.startFieldMode, physics.stopFieldMode]);

  // Re-aims the field at the live cursor position every time it moves,
  // reusing the same world-space pointer tracking the HUD already relies on.
  useEffect(() => {
    if (activeTool !== "attract" && activeTool !== "repel") return;
    physics.updateFieldOrigin(pointerWorldPos);
  }, [activeTool, pointerWorldPos, physics.updateFieldOrigin]);

  const handlePlaceObject = (worldPoint: Point, type: PlaceableObjectType, size?: { width: number; height: number }, shapeKind?: ShapeKind) => {
    const title = type === "sticky" ? `Note ${objects.filter((o) => o.type === "sticky").length + 1}` : undefined;
    const object = createCanvasObject({ type, position: worldPoint, roomId, createdBy: LOCAL_USER_ID, size, title, shapeKind });
    addObject(object);
    selectObject(object.id);
  };

  // Same "no real upload pipeline yet" reasoning as images: the recorded
  // clip becomes a local blob URL, not a persisted/shared asset.
  const handleStopRecording = async () => {
    const result = await recorder.stop();
    if (!result) return;

    const assetUrl = URL.createObjectURL(result.blob);
    const center = screenToWorld({ x: viewport.width / 2, y: viewport.height / 2 }, viewport);
    const object = createAudioObject({ assetUrl, durationMs: result.durationMs, center, roomId, createdBy: LOCAL_USER_ID });
    addObject(object);
    selectObject(object.id);
  };

  // No real upload pipeline yet (Phase 4 — MinIO/presigned URLs). A picked
  // file becomes a local blob URL instead: works today, doesn't persist
  // across reload or reach other collaborators, which matches every other
  // object type's current "local state only" status at this phase.
  const handleSelectTool = async (tool: ToolId) => {
    if (tool === "image") {
      fileInputRef.current?.click();
      return;
    }
    if (tool === "audio") {
      if (recorder.isRecording) {
        await handleStopRecording();
      } else {
        const started = await recorder.start();
        if (started) setActiveTool("audio");
      }
      return;
    }
    setActiveTool(tool);
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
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
        createdBy: LOCAL_USER_ID,
      });
      addObject(object);
      selectObject(object.id);
    };
    probe.src = assetUrl;
  };

  const handleSelectStickyColor = (color: StickyNoteColor) => {
    if (!selectedObject || selectedObject.type !== "sticky") return;
    const hex = getStickyColorBackground(color);
    updateObject(selectedObject.id, (object) => (object.type === "sticky" ? { ...object, data: { ...object.data, color: hex } } : object));
  };

  const selectedStickyColor = selectedObject?.type === "sticky" ? getStickyColorName(selectedObject.data.color) : undefined;

  return (
    <>
      <SmoothCursor />
      <TopBar
        boardName={boardName}
        tagline={roomId}
        zoomPercent={Math.round(viewport.scale * 100)}
        collaborators={MOCK_COLLABORATORS}
        currentUser={LOCAL_USER}
        onShare={() => setIsShareDialogOpen(true)}
        onRenameBoard={setBoardName}
        onZoomIn={() => zoomAt({ x: viewport.width / 2, y: viewport.height / 2 }, BUTTON_ZOOM_STEP)}
      />
      <ShareDialog
        open={isShareDialogOpen}
        onOpenChange={setIsShareDialogOpen}
        boardName={boardName}
        collaborators={MOCK_COLLABORATORS}
        currentUser={LOCAL_USER}
      />
      <LayersPanel
        projectName="Project Workspace"
        projectSubtitle="Collaborative Space"
        ownerAvatarUrl={LOCAL_USER.avatarUrl}
        layers={objects.map((object) => ({ id: object.id, label: layerLabel(object), active: object.id === selectedId }))}
        assets={objects
          .filter((object): object is Extract<CanvasObject, { type: "image" | "audio" }> => object.type === "image" || object.type === "audio")
          .map((object) => ({ id: object.id, label: layerLabel(object), assetType: object.type, active: object.id === selectedId }))}
        onSelectLayer={selectObject}
        onSelectAsset={selectObject}
      />
      {selectedObject && (
        <PropertyPanel
          x={Math.round(selectedObject.transform.x)}
          y={Math.round(selectedObject.transform.y)}
          width={Math.round(selectedObject.transform.width)}
          height={Math.round(selectedObject.transform.height)}
          object={selectedObject}
          colorOptions={selectedObject.type === "sticky" ? STICKY_NOTE_COLORS.map((color) => color.name) : undefined}
          selectedColor={selectedStickyColor}
          onSelectColor={handleSelectStickyColor}
          onObjectChange={(updater) => updateObject(selectedObject.id, updater)}
        />
      )}
      <CanvasStage
        objects={objects}
        viewport={viewport}
        activeTool={activeTool}
        selectedId={selectedId}
        onSelect={selectObject}
        onChangeObject={updateObject}
        onDeleteObject={removeObject}
        onPlaceObject={handlePlaceObject}
        onPan={pan}
        onZoom={zoomAt}
        onResize={setSize}
        onPointerMove={setPointerWorldPos}
        onBeginDragObject={physics.beginDrag}
        onDragObjectPositionChange={physics.updateDragPosition}
        onEndDragObject={physics.endDrag}
        onPhysicsRendererReady={handlePhysicsRendererReady}
        presenceCursors={stressTestCursors}
      />
      <Toolbar activeTool={activeTool} onSelectTool={handleSelectTool} />
      <Hud x={Math.round(pointerWorldPos.x)} y={Math.round(pointerWorldPos.y)} />
      <Minimap objects={objects} viewport={viewport} users={userPresence} />
      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelected} className="hidden" />
      {recorder.isRecording && <RecordingIndicator elapsedMs={recorder.elapsedMs} onStop={handleStopRecording} />}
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
          createdBy={LOCAL_USER_ID}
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
