# Room loading screen + ease-in transition

**Date:** 2026-07-26
**Status:** Approved, ready for implementation plan

## Context

Navigating into a room (`/room/[roomId]`, from the landing page, boards dashboard, or join screen) has no dedicated loading state today. `CanvasStage` (the Konva canvas) is dynamically imported with `ssr: false` since react-konva touches `window`/canvas APIs unavailable during SSR (`RoomCanvas.tsx`). It currently has a `loading:` fallback showing `BoxLoader` — but that only covers the moment the CanvasStage JS chunk is downloading, not the route navigation itself, and the swap from "loading" to "canvas" is an instant cut with no transition.

The user wants a Figma-style experience: show the box loader immediately on navigating to a room, then smoothly ease into the canvas UI once it's ready, rather than an abrupt appearance.

## Goals

- Show a full-screen loading state (reusing the existing `BoxLoader` component) the instant a user navigates toward a room.
- Once the canvas is actually ready, cross-fade from the loading state into the real canvas UI rather than cutting instantly.
- Avoid a jarring flash-then-gone if the load happens to be very fast (e.g. warm cache).
- Reuse the app's own dotted canvas-grid visual language for the loading backdrop (already used on the landing hero, join preview, and the room itself) rather than a generic spinner screen — on-brand, not just "a Figma clone."

## Non-goals

- Next.js 16's `unstable_instant`/Cache Components — requires `cacheComponents: true`, not enabled in this project, and enabling it is a large, unrelated architectural change. This route has no data fetching, so plain `loading.tsx` is sufficient without it.
- Animating the floating chrome (`TopBar`, `Toolbar`, `Hud`, etc.) in alongside the canvas. See "Why only the canvas surface animates" below.
- Any change to `CanvasStage`'s own internals beyond one new optional prop.

## Architecture

### New: `components/room/RoomLoadingOverlay.tsx`

A small, purely presentational component: full-screen (`fixed inset-0`, above all room chrome — a higher z-index than the toolbar), the same `bg-canvas bg-canvas-grid` dotted texture already used by the room's own canvas, with a centered `BoxLoader`. Props:

```ts
interface RoomLoadingOverlayProps {
  isVisible: boolean;
  onExited?: () => void; // fires once its own fade-out transition finishes
}
```

Fades its own `opacity` via a CSS transition keyed off `isVisible` (`opacity-100` → `opacity-0`, `duration-500`), and sets `pointer-events-none` once not visible so it can't block clicks while fading out. Calls `onExited` from its `onTransitionEnd` handler when transitioning from visible to not-visible, so a parent can stop mounting it entirely once the fade completes (no dangling full-screen fixed div sitting invisible-but-present).

### New: `app/room/[roomId]/loading.tsx`

Next.js's route-loading convention — automatically wraps `page.tsx` in a Suspense boundary and shows immediately on navigation (before the route's own JS is ready), covering the (currently very short, since there's no data fetching) gap between navigation start and `RoomCanvas` mounting. Renders `<RoomLoadingOverlay isVisible />` (no `onExited` needed here — Next.js itself handles unmounting this boundary once the real page is ready, no custom fade orchestration required at this layer).

### Modified: `components/canvas/CanvasStage.tsx`

One new optional prop:

```ts
onReady?: () => void;
```

Called once from a `useEffect(() => { onReady?.(); }, [])` — fires after the component's first commit. Backward-compatible: every existing caller that doesn't pass it is unaffected.

### Modified: `components/room/RoomCanvas.tsx`

- Removes the `loading:` fallback from the `CanvasStage` dynamic() call (superseded by the new overlay, which covers the same gap more comprehensively — having both would show two overlapping loaders).
- Adds two pieces of state: `isCanvasStageMounted` (flipped by `CanvasStage`'s new `onReady` callback) and `isMinimumTimeElapsed` (flipped by a `setTimeout(..., 500)` started once on mount). `isCanvasReady = isCanvasStageMounted && isMinimumTimeElapsed` — the 500ms floor exists so a fast/cached load doesn't flash the loader for one frame and vanish.
- Renders `<RoomLoadingOverlay isVisible={!isCanvasReady} onExited={...} />` as a sibling on top of everything, tracking a further `isOverlayMounted` state so the overlay's DOM is removed entirely once its own fade-out finishes.
- Wraps just the canvas surface's own container (the div CanvasStage renders into) in a fade/scale-in transition keyed off `isCanvasReady` (`opacity-0 scale-95` → `opacity-100 scale-100`, `duration-500`).

### Why only the canvas surface animates, not the floating chrome

Animating a shared wrapper around `TopBar`/`Toolbar`/`Hud` (all `position: fixed`) together with the canvas was considered and rejected: applying a CSS `transform` (needed for the scale-in) to an ancestor of `position: fixed` elements changes their *containing block* to that ancestor for as long as the transform is present — they'd stop being positioned relative to the viewport during the ~500ms transition, a real (if brief) layout bug, not just a style nit. Scoping the animation to just the canvas container (which has no `position: fixed` descendants) avoids this entirely. The floating chrome simply appears normally once the overlay clears — acceptable, since "ease into the canvas ui" is naturally read as being about the canvas surface itself.

## Data flow (on navigating to a room)

1. Navigation starts → Next.js shows `app/room/[roomId]/loading.tsx` (`RoomLoadingOverlay isVisible`) immediately.
2. The route's own JS/RSC payload resolves → `RoomCanvas` mounts, replacing the `loading.tsx` boundary. At this instant `isCanvasReady` is `false` (both `isCanvasStageMounted` and `isMinimumTimeElapsed` start `false`), so `RoomCanvas` renders its own `RoomLoadingOverlay` — visually seamless with the one `loading.tsx` just showed, since both render the identical component.
3. The `setTimeout(500ms)` starts. `CanvasStage`'s dynamic import resolves, it mounts, its `onReady` fires → `isCanvasStageMounted = true`.
4. Once both flags are true, `isCanvasReady` flips. The overlay fades out (`opacity-100` → `opacity-0`) while the canvas container fades/scales in, simultaneously — a real cross-fade, not a sequential swap.
5. 500ms later, the overlay's `onTransitionEnd` fires `onExited`, and `RoomCanvas` stops rendering it.

## Testing

- No new pure functions are introduced (the 500ms floor is a plain `setTimeout`, not extracted logic worth unit-testing in isolation).
- No test coverage for `RoomLoadingOverlay`'s transition timing or `RoomCanvas`'s new state wiring — consistent with `CanvasStage` itself having no test coverage today (react-konva + timing-based UI isn't practical to unit test in this codebase's existing jsdom setup, and this isn't a new gap this feature introduces).
- Verified instead via `tsc`, `eslint`, and a manual dev-server check (confirm the overlay appears on navigation, confirm it disappears and the canvas cross-fades in, confirm no console errors).
