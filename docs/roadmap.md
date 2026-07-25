# Build Roadmap

A file-by-file guide to implementing this project yourself. Read `docs/project-plan.md` first for the *why* (architecture, data model); this doc is the *what to build, in what order, and where it goes*.

## How to use this

Build in the order below — each phase produces something runnable/testable before you move on. Within a phase, build **bottom-up**: `shared-types` → `canvas-engine` → `apps/web` → `apps/collab-server`. Never build a consumer before the thing it depends on; you'll end up guessing at shapes instead of importing real types.

When you do ask an AI for help on a specific piece, paste just the relevant file(s) and the type it depends on — not the whole repo. That's cheaper and gets better answers, because the AI isn't guessing at context it doesn't need.

## The one rule that keeps this architecture sane

**Dependencies only point one way:**

```
shared-types  <—  canvas-engine  <—  apps/web
     ^                                  |
     └──────────────────────  apps/collab-server
```

`shared-types` imports nothing from this repo. `canvas-engine` imports only `shared-types`. `apps/web` and `apps/collab-server` import both, but never import from each other. If you ever find yourself importing something from `apps/web` into `packages/canvas-engine`, stop — that logic belongs in `canvas-engine`, not `web`.

Why this matters practically: it's what makes `canvas-engine`'s viewport-culling math testable with plain Jest (no browser, no Konva Stage needed), and it's what lets `collab-server` validate the exact same object shape the client sends, with zero drift, because both import the same zod schema from `shared-types`.

---

## Phase 0 — `packages/shared-types`

**Goal:** one place that defines what a "canvas object" *is*. Everything else in the repo treats this as ground truth.

| File | Contents |
|---|---|
| `src/canvas-object.ts` | Discriminated union + zod schema: `TextObject \| ShapeObject \| ImageObject \| StickyObject \| AudioObject`, each with a shared `base` (`id`, `roomId`, `transform`, `zIndex`, `createdBy`, `updatedAt`) and a `type`-specific `data` field. Export both the zod schema (`CanvasObjectSchema`) and the inferred TS type (`z.infer<typeof CanvasObjectSchema>`) — **derive the type from the schema, don't hand-write both**, or they will drift. |
| `src/room.ts` | `Room`, `RoomMember` types + zod schemas for the REST payloads (`CreateRoomInput`, etc.). |
| `src/user.ts` | `User` (guest/authenticated), session shape used by both NextAuth (web) and the collab-server's auth hook. |
| `src/asset.ts` | `Asset` type (image/audio), plus the presigned-upload request/response schemas. |
| `src/index.ts` | Barrel file — re-export everything. This is the only import path other packages should use: `import { CanvasObjectSchema } from '@real-time-collab-canvas/shared-types'`. |
| `src/__tests__/canvas-object.test.ts` | Unit tests: valid object passes, malformed `transform` fails, wrong `type` discriminant fails, etc. |

**Principles for this package specifically:**
- No side effects, no I/O, no framework imports (no `react`, no `konva`, no `next`). If you're tempted to import something framework-specific here, the code belongs elsewhere.
- zod schemas are your runtime validation *and* your compile-time types. Use `.parse()`/`.safeParse()` at every trust boundary (API route input, WebSocket message in, data loaded from Postgres) — never trust a payload's shape just because TypeScript compiled.

**Done when:** `npm run test -w packages/shared-types` passes, and you can `import` a `CanvasObject` type into another package without pulling in anything else.

---

## Phase 1 — `packages/canvas-engine`

**Goal:** all the *pure* logic a canvas needs, decoupled from React and from Yjs. This is what makes 100+ objects performant, and it's the part you can actually unit-test without spinning up a browser.

| File | Contents |
|---|---|
| `src/viewport.ts` | `Viewport` type (`{ x, y, scale, width, height }`), `getVisibleBounds(viewport, margin)`, `isInView(objectBounds, visibleBounds)`. Pure math — screen↔world coordinate conversion for pan/zoom. |
| `src/culling.ts` | `cullObjects(objects: CanvasObject[], viewport: Viewport): CanvasObject[]` — filters to what should actually be mounted as Konva nodes. This is the function your "100+ objects stay smooth" requirement hinges on; test it with a synthetic list of 500+ objects and assert the culled count. |
| `src/spatial-index.ts` | A simple uniform grid: `insert(object)`, `remove(id)`, `query(bounds)`. Used for hit-testing/selection once object count grows. Start simple (a `Map<cellKey, Set<objectId>>`); don't reach for a quadtree until you've measured you need it. |
| `src/object-factory.ts` | `toKonvaConfig(object: CanvasObject): Konva.NodeConfig` — one function per type (`textConfig`, `shapeConfig`, `stickyConfig`, `imageConfig`, `audioConfig`), dispatched from a `switch` on `object.type`. This is the *only* place that translates your domain model into Konva's prop shape — keeps Konva-specific knowledge out of your React components' render logic.
| `src/__tests__/culling.test.ts`, `viewport.test.ts` | Unit tests with synthetic object arrays — no DOM needed. |

**Principles:**
- Every exported function here should be a pure function: same input → same output, no hidden state, no mutation of arguments. That's what makes it trivial to test and safe to call from both a render loop and a test file.
- Resist importing `react-konva` here — import plain `konva` types only if needed for the `NodeConfig` return type. This package should be usable even if you swapped React for something else later.

**Done when:** `npm run test -w packages/canvas-engine` passes, covering at least: culling correctness at viewport edges, and object-factory output shape per type.

---

## Phase 2 — `apps/web`: canvas core (single-user, no realtime yet)

**Goal:** a working infinite canvas with local state only. Prove pan/zoom/CRUD feels good and stays smooth *before* adding the complexity of realtime sync.

Suggested structure inside `apps/web/src/`:

```
app/
  page.tsx                 # landing (create/join room) — stub for now
  room/[roomId]/page.tsx    # the canvas page
components/
  canvas/
    CanvasStage.tsx         # <Stage>/<Layer> wrapper; owns viewport state, pan/zoom handlers
    ObjectRenderer.tsx      # switch on object.type -> renders the right leaf component
    TextObject.tsx
    ShapeObject.tsx
    StickyNote.tsx
    ImageObject.tsx
    AudioObject.tsx         # placeholder until Phase 4
  toolbar/
    Toolbar.tsx              # add text/shape/sticky buttons
hooks/
  useViewport.ts             # pan/zoom state + wraps canvas-engine's viewport math
  useCanvasObjects.ts        # local state store for now (swapped for Yjs in Phase 3)
lib/
  konva-helpers.ts           # thin glue only if truly needed — most logic should already be in canvas-engine
```

**Principles:**
- `CanvasStage.tsx` orchestrates; it should not contain per-object-type rendering logic — that's `ObjectRenderer.tsx`'s job, which just dispatches. Keeps `CanvasStage` readable as the app grows.
- Leaf components (`TextObject`, `ShapeObject`, ...) are **presentational**: they receive a `CanvasObject` and callbacks (`onChange`, `onSelect`) as props, and don't reach into global state themselves. This is what lets you unit-test/Storybook them in isolation and swap the state layer (local → Yjs) in Phase 3 without touching these files.
- Call `cullObjects` from `canvas-engine` inside `useCanvasObjects` (or a `useVisibleObjects` hook) — don't re-implement culling in the component.
- `useCanvasObjects` should expose the same shape (`objects`, `addObject`, `updateObject`, `removeObject`) that the Phase-3 Yjs-backed version will expose. Design the interface now so swapping the implementation later doesn't ripple through every component.

**Done when:** you can create 100+ text/shape/sticky objects, pan/zoom stays smooth, and it's all local (refresh = gone, that's expected and fine for this phase).

---

## Phase 3 — Realtime (`apps/collab-server` + wiring it into `apps/web`)

**Goal:** replace local state with Yjs-backed state; multiple browser tabs see each other's edits.

`apps/collab-server/src/`:

| File | Contents |
|---|---|
| `index.ts` | Boots the Hocuspocus server, registers extensions/hooks below. |
| `auth.ts` | `onAuthenticate` hook — verifies the NextAuth JWT passed as a WS connection param, attaches `{ userId, username }` to the connection context. Reject the connection if invalid. |
| `persistence.ts` | `onStoreDocument` / `onLoadDocument` hooks — serialize the Yjs doc's canvas-objects map to/from your Postgres `CanvasObject` table (validate with `CanvasObjectSchema` from `shared-types` on the way in). |
| `redis.ts` | Optional Redis pub/sub extension for horizontal scaling — stub this until you actually need more than one collab-server instance. |
| `__tests__/persistence.test.ts` | Test the serialize/deserialize round-trip against a mock/in-memory Yjs doc — you don't need a live WebSocket for this. |

`apps/web` additions:

| File | Contents |
|---|---|
| `lib/yjs-provider.ts` | Creates the `Y.Doc` + `HocuspocusProvider` for a given room, exposes the shared `Y.Map<CanvasObject>` and the `Awareness` instance. |
| `hooks/useCanvasObjects.ts` | **Replace** the Phase-2 local-state version, same external interface (`objects`, `addObject`, `updateObject`, `removeObject`), now backed by the Yjs map. Because you kept the interface stable in Phase 2, `CanvasStage`/`ObjectRenderer` don't need to change. |
| `hooks/usePresence.ts` | Wraps Yjs Awareness — other users' cursors/selection. |

**Principles:**
- Throttle local drag/resize writes into the Yjs doc (batch via `requestAnimationFrame`, see `project-plan.md` §4) — write it once, in the hook, not scattered across components.
- Validate at the boundary: anything coming off the wire (WebSocket message, Postgres row) gets `CanvasObjectSchema.safeParse()`'d before you trust it as a `CanvasObject`.

**Done when:** two browser tabs on the same room see each other's object edits and cursors in near-real-time; killing and restarting `collab-server` doesn't lose data (persistence works).

---

## Phase 4 — Rich objects: images & audio

| File | Contents |
|---|---|
| `apps/web/app/api/uploads/route.ts` | Issues a presigned MinIO/S3 URL for a given `roomId` + file type. Validates input with the `Asset` schema from `shared-types`. |
| `apps/web/hooks/useAudioRecorder.ts` | Wraps `MediaRecorder` — start/stop/blob output. |
| `apps/web/components/canvas/AudioObject.tsx` | Playback UI (build out the Phase-2 placeholder) — waveform is a nice-to-have, not required for MVP. |
| `apps/web/components/canvas/ImageObject.tsx` | Loads from the asset URL; lazy-load only when in view (pair with `canvas-engine`'s culling — don't fetch images for culled objects). |

**Done when:** you can record audio or upload an image, and it appears as a synced object for everyone in the room.

---

## Phase 5 — Rooms, sharing, guest auth

| File | Contents |
|---|---|
| `apps/web/app/api/rooms/route.ts` | `POST` create room, `GET` list (if you want a room list at all for MVP — optional). |
| `apps/web/lib/auth.ts` | NextAuth config — Credentials provider that just takes a username and mints a guest session, no password. |
| `apps/web/middleware.ts` | Redirect unauthenticated users to a "pick a username" screen before entering a room. |
| `apps/web/app/page.tsx` | Real landing page: create room / paste invite link. |

**Done when:** you can create a room, copy the link, open it in an incognito tab, pick a guest username, and land in the same room as the first tab.

---

## Phase 6 — Polish

- Responsive/touch: pinch-zoom and touch-pan handling in `useViewport.ts`; toolbar collapses on small screens.
- matter.js interaction mode (see `project-plan.md` §9) — an *optional* module, e.g. `apps/web/lib/physics-mode.ts`, that runs a matter.js step and writes results back through the same `updateObject` call everything else uses. Don't let it become a second source of truth for object position.
- `infra/docker/`: Dockerfiles for `web` and `collab-server`, `docker-compose.yml` wiring in Postgres/MinIO/Redis (see `project-plan.md` §7 for the exact service list).
- Fill out E2E tests (Playwright) for the critical path: create room → add object → second tab sees it.

---

## Software engineering principles to hold onto throughout

**Single source of truth for data shape.** The `CanvasObject` zod schema in `shared-types` is it. Don't let the Postgres schema, the Yjs map shape, and the React component props drift into three slightly-different versions of "what a shape is" — derive from one definition everywhere.

**Validate at boundaries, trust internally.** Any time data crosses a process boundary (HTTP request, WebSocket message, DB row, file upload), `.parse()`/`.safeParse()` it against the shared schema. Inside a single function/component, trust the types — don't re-validate everything everywhere, that's noise.

**Pure logic vs. effectful code, kept apart.** `canvas-engine` is pure functions (input → output, no I/O). Effects (network, WebSocket, DOM, MediaRecorder) live in `apps/web`'s `hooks/` and `lib/`, or `apps/collab-server`'s hook files. This split is *why* culling/viewport math is unit-testable in milliseconds while the parts that need a real browser or server stay isolated to integration tests.

**Composition over a class hierarchy for object types.** The five canvas object types are a discriminated union + a `switch`, not a `TextObject extends CanvasObject extends ...` class tree. Adding a sixth object type later means adding one case to the union and one case to each `switch` (factory, renderer) — not touching an inheritance chain.

**Stable interfaces across implementation swaps.** `useCanvasObjects` has the same shape whether it's backed by local state (Phase 2) or Yjs (Phase 3). Design the hook's return type once, up front, and the components that consume it never need to change when the implementation underneath does.

**Keep components presentational where possible.** Leaf canvas components take props + callbacks, not global state access. Makes them testable/storyboard-able in isolation and keeps "who owns state" answerable by looking at one file (the relevant hook), not by grepping the whole tree.

**Small, reviewable commits per phase.** Each phase above is a coherent unit — commit (or at least PR) at phase boundaries, not at the end of a multi-day session. Makes it much easier to bisect when something breaks, and easier to review your own diff.

**Comment the *why*, not the *what*.** The code should already say what it does. Comments earn their place explaining non-obvious decisions — e.g. *why* drag events are throttled before hitting the Yjs doc, *why* culling uses a margin instead of exact viewport bounds, *why* `canvas-engine` avoids importing `react-konva`.
