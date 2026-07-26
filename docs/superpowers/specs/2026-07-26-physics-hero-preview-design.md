# Landing hero: real object UI + real physics preview

**Date:** 2026-07-26
**Status:** Approved, ready for implementation plan

## Context

The landing page hero (`apps/web/src/components/marketing/LiveBoardPreview.tsx`) currently mocks up "an actual board" with hand-rolled `<div>`s styled as sticky notes, a hand-drawn dashed selection box, and two SVG cursors animated via CSS keyframes (`animate-sticky-float`, `animate-cursor-drift-{1,2}` in `globals.css`). It looks reasonable but is entirely fake — none of it uses the app's real canvas-object rendering or physics engine.

This spec replaces that mockup with the real thing: the actual `StickyNote`/`ShapeObject` Konva components (via `ObjectRenderer`), the actual `PresenceCursor` component, and the actual physics engine (`usePhysicsMode` / `createPhysicsSimulation` from `@real-time-collab-canvas/canvas-engine`), so the hero is a genuine (if miniature, read-only) instance of the product rather than a lookalike.

## Goals

- Reuse real object-rendering components (`ObjectRenderer`, `StickyNote`, `ShapeObject`) instead of decorative divs.
- Reuse the real `PresenceCursor` component instead of hand-rolled SVG cursors.
- Reuse the real physics engine (attract field force) to drive ambient motion, instead of CSS keyframe animations.
- Keep it fully autonomous (no visitor interaction required) and read-only (no click/edit/drag).
- Keep it decoupled from the panel's responsive size — physics and object positions never need to be recomputed on resize.

## Non-goals

- Real interactivity (click-to-select, drag, edit sticky text) — explicitly out of scope; this is a decorative marketing element, not a mini product demo.
- Mouse-driven physics (a real visitor's cursor as the field origin) — may be a fast-follow later, not part of this pass.
- Any change to the physics engine itself (`packages/canvas-engine`) — this consumes the existing public API as-is.

## Architecture

### File changes

- **`apps/web/src/components/marketing/LiveBoardPreview.tsx`** (rewritten) — the outer panel. Keeps its existing responsibilities (dotted-grid background via `.grid-bg-dotted`, rounded border/shadow/overflow wrapper) and adds:
  - A `requestAnimationFrame` loop computing two independent looping cursor positions in **logical coordinate space** (see below).
  - Renders two real `PresenceCursor` components (Sarah = coral, Alex = sky) positioned via those looping coordinates, scaled to the panel's measured pixel size.
  - Dynamically imports (`next/dynamic`, `{ ssr: false }` — same reason `RoomCanvas` dynamic-imports `CanvasStage`: react-konva touches `window`/canvas APIs that don't exist during SSR) the new `PhysicsBoardStage`, passing Sarah's live logical position down as the attract-field origin.

- **`apps/web/src/components/marketing/PhysicsBoardStage.tsx`** (new) — owns the Konva `<Stage>`/`<Layer>` and the physics wiring:
  - Seeds a local `CanvasObject[]` once via a `useState` initializer calling a new pure helper, `createPreviewObjects()`.
  - Renders each object via the real `ObjectRenderer` (`isSelected: false` for both sticky notes, `true` for the shape so it shows the real Transformer selection handles; `editingField: null`; `onSelect`/`onChange`/`onDelete`/`onStartEditTitle`/`onStartEditContent` are all no-ops; no drag callbacks are wired since nothing here is user-draggable).
  - Owns a minimal local `updateObject: (id, updater) => void` — required by `usePhysicsMode`'s signature, even though this preview never reads the committed result (the field session never "ends").
  - Calls `usePhysicsMode(objects, updateObject, { onLiveTransform })` where `onLiveTransform` merges patches into local React state (declarative re-render — see "Why not the direct-Konva-mutation bypass" below).
  - Calls `physics.startFieldMode('attract')` once on mount and `physics.updateFieldOrigin(origin)` every time its `fieldOrigin` prop changes.
  - Measures its container via `ResizeObserver` (same pattern as `CanvasStage`) and sets the Konva `Stage`'s `scaleX`/`scaleY` from `measuredSize / LOGICAL_SIZE`.

- **`apps/web/src/lib/create-preview-objects.ts`** (new) — pure function `createPreviewObjects(): CanvasObject[]` returning the 2 sticky notes + 1 shape literal data, using real sticky colors from `lib/sticky-colors.ts` (`STICKY_NOTE_COLORS`) instead of Stitch's mismatched butter/mint/peach hexes.

- **`apps/web/src/lib/looping-cursor-path.ts`** (new) — pure function `getLoopingCursorPoint(elapsedMs: number, bounds: {width: number; height: number}, phase: number): Point`, a Lissajous-style curve (different sine/cosine frequency per axis) so the two cursors trace visually distinct, non-repeating-looking paths within the panel's logical bounds. `phase` offsets the second cursor's path so they don't move in lockstep.

- **Deletions from `apps/web/src/app/globals.css`**: `.animate-sticky-float`, `.animate-cursor-drift-1`, `.animate-cursor-drift-2` and their `@keyframes` — no longer used once `LiveBoardPreview` drives motion via physics/JS instead of CSS. `.grid-bg-dotted` stays (still used for the background).

### Coordinate space

Object positions, the physics simulation, and the attract-field origin all live in one fixed **logical box** (480×340 — matching the original mockup's proportions within its `min-h-[400px] md:min-h-[500px]` panel). This is completely decoupled from the panel's actual responsive pixel size:

- The Konva `Stage` gets `scaleX`/`scaleY` = `measuredContainerSize / LOGICAL_SIZE`, computed from a `ResizeObserver` on the wrapping div — so it visually fills the responsive panel without ever repositioning objects or restarting the simulation on resize.
- The DOM `PresenceCursor` overlays are siblings of the Konva `Stage` (not inside its transform), so `LiveBoardPreview` applies that same scale factor to the logical cursor coordinates before passing them as the `x`/`y` props, keeping the visible cursor aligned with where the physics engine thinks the attract origin actually is.
- `PhysicsBoardStage` receives the **unscaled logical** origin (not screen pixels) — physics must operate in the same unit space the objects were created in.

### Data flow (per animation frame)

1. `LiveBoardPreview`'s rAF loop computes `elapsedMs` and calls `getLoopingCursorPoint` twice (once per cursor, different phase) → two logical `Point`s.
2. Sarah's logical point is passed to `PhysicsBoardStage` as `fieldOrigin`; both points (scaled to screen space) are passed to their respective `PresenceCursor`s as `x`/`y`.
3. Inside `PhysicsBoardStage`, a `useEffect` on `fieldOrigin` calls `physics.updateFieldOrigin(fieldOrigin)`.
4. `usePhysicsMode`'s own internal rAF loop (already running since `startFieldMode` was called on mount) applies the attract force every physics tick, steps the simulation, and calls `onLiveTransform` with the resulting patches.
5. `onLiveTransform` merges those patches into the local objects array's transforms via `setState`, triggering a normal React re-render of the 3 `ObjectRenderer`s with their new positions.

This never "settles" or stops — the field is always on, so `usePhysicsMode`'s idle/settle-timeout logic never fires. That's intentional: this is ambient motion, not a one-shot simulation.

### Why not the direct-Konva-mutation bypass?

The real `CanvasStage` bypasses React on the physics hot path (mutating Konva nodes directly via `stage.findOne('#id')`) because it needs to stay smooth under many objects and live drag input. This preview has exactly 3 static (non-draggable) objects — a plain `setState` → re-render per `onLiveTransform` call is more than fast enough and meaningfully simpler to write and maintain. This is a deliberate, scoped simplification, not an oversight.

## Testing

- `createPreviewObjects()` — pure, unit-testable like the existing `create-canvas-object.ts` helpers (asserts on the returned objects' types/colors/count).
- `getLoopingCursorPoint()` — pure math, unit-testable (e.g. "stays within `bounds` for a full period," "returns arbitrarily close to its start point after one full period," "two different `phase` values produce different points at the same `elapsedMs`").
- No test coverage for the Konva rendering or the rAF/physics loop itself — consistent with `CanvasStage` having none today; react-konva + rAF integration isn't practical to unit test in this codebase's existing jsdom setup, and this isn't a new gap this feature introduces.

## Open questions / follow-ups (explicitly deferred)

- Real mouse-driven attract (visitor's cursor takes over as field origin on hover) — not part of this pass, could be a fast follow.
- Whether the shape's Transformer handles look right at small/mobile panel sizes (scaled logical space) — will validate visually during implementation, no design decision needed upfront.
