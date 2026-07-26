"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CanvasObject, Transform } from "@real-time-collab-canvas/shared-types";
import type { Point } from "@real-time-collab-canvas/canvas-engine";
import { usePhysicsMode } from "@/hooks/usePhysicsMode";
import { createPreviewObjects } from "@/lib/create-preview-objects";
import { hasArrived, moveToward } from "@/lib/move-toward";

type TransformPatch = Pick<Transform, "x" | "y" | "rotation">;

interface ScriptStep {
  objectId: string;
  dropPoint: Point;
}

// The order Sarah visits/carries objects in, forever. Drop points are fixed
// spots inside the logical preview box (see create-preview-objects.ts) —
// deliberately not random, so the demo replays identically every time (no
// Math.random() on a render-affecting path — see useMockUserPresence.ts's
// hydration-mismatch history for why that matters here).
const SARAH_SCRIPT: ScriptStep[] = [
  { objectId: "preview-shape", dropPoint: { x: 300, y: 40 } },
  { objectId: "preview-sticky-butter", dropPoint: { x: 60, y: 40 } },
  { objectId: "preview-sticky-mint", dropPoint: { x: 300, y: 220 } },
];

// Alex never touches an object — a purely decorative loop around a few
// fixed points, independent of Sarah's script.
const ALEX_WAYPOINTS: Point[] = [
  { x: 420, y: 60 },
  { x: 60, y: 280 },
  { x: 380, y: 300 },
  { x: 100, y: 60 },
];

// Sarah starts away from every object, so there's an observable "traveling"
// phase before her first grab.
const SARAH_START_POINT: Point = { x: 10, y: 10 };

const SARAH_SPEED = 90; // logical units/sec
const ALEX_SPEED = 70; // logical units/sec
const ARRIVAL_EPSILON = 4; // logical units

type SarahPhase = "traveling" | "carrying";

interface UsePhysicsPreviewResult {
  objects: CanvasObject[];
  draggingObjectId: string | null;
  sarahPoint: Point;
  alexPoint: Point;
  // The visitor's own cursor as a live attract-force origin — the "magnet"
  // tool's mechanism, unused elsewhere in this preview (Sarah drives objects
  // via drag constraints, not a field), so there's nothing for this to
  // conflict with. Call startUserField once on hover-enter, updateUserFieldOrigin
  // on every mouse move while hovering, stopUserField on hover-leave.
  startUserField: () => void;
  updateUserFieldOrigin: (origin: Point) => void;
  stopUserField: () => void;
}

function centerOf(object: CanvasObject): Point {
  return { x: object.transform.x + object.transform.width / 2, y: object.transform.y + object.transform.height / 2 };
}

function topLeftFromCenter(center: Point, object: CanvasObject): Point {
  return { x: center.x - object.transform.width / 2, y: center.y - object.transform.height / 2 };
}

// Drives the landing hero's preview: seeds the fixed preview objects, runs
// the real physics engine (usePhysicsMode), and scripts Sarah's cursor
// through SARAH_SCRIPT — walk to an object, grab it (real drag-collision
// physics), carry it to a fixed drop point, release, move to the next one,
// loop forever. Alex just walks ALEX_WAYPOINTS independently. See
// PhysicsBoardStage.tsx for the (purely presentational) Konva rendering.
export function usePhysicsPreview(): UsePhysicsPreviewResult {
  const [objects, setObjects] = useState<CanvasObject[]>(createPreviewObjects);
  const objectsRef = useRef(objects);
  objectsRef.current = objects;

  const [draggingObjectId, setDraggingObjectId] = useState<string | null>(null);
  const [sarahPoint, setSarahPoint] = useState<Point>(SARAH_START_POINT);
  const [alexPoint, setAlexPoint] = useState<Point>(ALEX_WAYPOINTS[0]);

  // Mutable across frames without re-subscribing the rAF effect below — the
  // effect's own tick() closure runs many times per render, so these can't
  // just be local variables or state (which would be stale/trigger re-runs).
  const sarahPointRef = useRef(SARAH_START_POINT);
  const alexPointRef = useRef(ALEX_WAYPOINTS[0]);
  const scriptIndexRef = useRef(0);
  const phaseRef = useRef<SarahPhase>("traveling");
  const alexWaypointIndexRef = useRef(0);

  const updateObject = useCallback((id: string, updater: (object: CanvasObject) => CanvasObject) => {
    setObjects((current) => current.map((object) => (object.id === id ? updater(object) : object)));
  }, []);

  const onLiveTransform = useCallback((patches: Map<string, TransformPatch>) => {
    setObjects((current) =>
      current.map((object) => {
        const patch = patches.get(object.id);
        return patch ? { ...object, transform: { ...object.transform, ...patch } } : object;
      })
    );
  }, []);

  const physics = usePhysicsMode(objects, updateObject, { onLiveTransform });
  const { beginDrag, updateDragPosition, endDrag, startFieldMode, updateFieldOrigin, stopFieldMode } = physics;

  const startUserField = useCallback(() => startFieldMode("attract"), [startFieldMode]);
  // Re-asserts field mode on every call, not just once on hover-enter: the
  // shared simulation can be torn down between Sarah's own script actions
  // (usePhysicsMode destroys it after MAX_SIMULATION_DURATION_MS of no
  // drag/field activity — Sarah's "traveling" phases can hit that idle
  // window), which wipes the field state a single startUserField call set
  // up. updateFieldOrigin alone is a no-op once that's happened; re-calling
  // startFieldMode first (safe/idempotent per its own doc comment) makes
  // this self-healing instead of depending on exact hover-enter timing.
  const updateUserFieldOrigin = useCallback(
    (origin: Point) => {
      startFieldMode("attract");
      updateFieldOrigin(origin);
    },
    [startFieldMode, updateFieldOrigin]
  );
  const stopUserField = useCallback(() => stopFieldMode(), [stopFieldMode]);

  useEffect(() => {
    let frameId: number;
    let lastTime: number | null = null;

    function tick(time: number) {
      const deltaSeconds = lastTime === null ? 0 : (time - lastTime) / 1000;
      lastTime = time;

      // Alex: independent waypoint loop, never touches an object.
      const alexTarget = ALEX_WAYPOINTS[alexWaypointIndexRef.current];
      const nextAlex = moveToward(alexPointRef.current, alexTarget, ALEX_SPEED * deltaSeconds);
      if (hasArrived(nextAlex, alexTarget, ARRIVAL_EPSILON)) {
        alexWaypointIndexRef.current = (alexWaypointIndexRef.current + 1) % ALEX_WAYPOINTS.length;
      }
      alexPointRef.current = nextAlex;
      setAlexPoint(nextAlex);

      // Sarah: scripted visit -> grab -> carry -> release -> next.
      const step = SARAH_SCRIPT[scriptIndexRef.current];
      const targetObject = objectsRef.current.find((object) => object.id === step.objectId);

      if (targetObject) {
        const target = phaseRef.current === "traveling" ? centerOf(targetObject) : step.dropPoint;
        const nextSarah = moveToward(sarahPointRef.current, target, SARAH_SPEED * deltaSeconds);
        sarahPointRef.current = nextSarah;

        if (hasArrived(nextSarah, target, ARRIVAL_EPSILON)) {
          if (phaseRef.current === "traveling") {
            beginDrag(step.objectId, topLeftFromCenter(nextSarah, targetObject));
            setDraggingObjectId(step.objectId);
            phaseRef.current = "carrying";
          } else {
            endDrag(step.objectId, topLeftFromCenter(nextSarah, targetObject));
            setDraggingObjectId(null);
            phaseRef.current = "traveling";
            scriptIndexRef.current = (scriptIndexRef.current + 1) % SARAH_SCRIPT.length;
          }
        } else if (phaseRef.current === "carrying") {
          updateDragPosition(step.objectId, topLeftFromCenter(nextSarah, targetObject));
        }

        // usePhysicsMode deliberately excludes the actively-dragged object
        // from onLiveTransform — in the real app a live drag already gets
        // its on-screen position from Konva's own native pointer-drag, so
        // physics doesn't need to also push one. This preview has no real
        // pointer drag, so nothing else updates the object's rendered
        // position while Sarah carries it; this hook has to own that "live
        // visual position while dragging" job itself, every frame, or the
        // object just sits frozen until release.
        if (phaseRef.current === "carrying") {
          const topLeft = topLeftFromCenter(nextSarah, targetObject);
          updateObject(step.objectId, (object) => ({ ...object, transform: { ...object.transform, x: topLeft.x, y: topLeft.y } }));
        }

        setSarahPoint(nextSarah);
      }

      frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [beginDrag, updateDragPosition, endDrag, updateObject]);

  return { objects, draggingObjectId, sarahPoint, alexPoint, startUserField, updateUserFieldOrigin, stopUserField };
}
