# Real-Time Collaborative Infinite Canvas — Project Plan

## 1. Feasibility verdict: Next.js + matter.js only

**Not sufficient as the core stack.** Two specific gaps:

- **Realtime sync.** Next.js Route Handlers cannot upgrade an HTTP connection to a WebSocket, and on Vercel there is no persistent process to hold one open. A custom Next.js server (`server.js` + `ws`) works, but you lose serverless deployment and several Next.js optimizations. Either way, Next.js was never designed to be a stateful realtime server — you need a dedicated process for that.
- **Canvas engine.** matter.js is a 2D **physics** engine (gravity, collisions, rigid bodies). It has no concept of an infinite pannable/zoomable viewport, text editing, image layers, or hit-testing thousands of arbitrary shapes — because that isn't its job. Using it as the canvas renderer would mean building a scene graph, camera/viewport system, and object-manipulation layer from scratch on top of it, which is what dedicated canvas libraries already solve.

**What to keep from your original idea:** Next.js stays as the app shell (UI, routing, auth, REST APIs, room creation). matter.js isn't wasted either — it's a legitimate *creative-tool* ingredient (see §9), just not the foundation.

**What to add:**

| Concern | Library/Service | Why |
|---|---|---|
| Canvas rendering (shapes, text, images, pan/zoom) | **Konva.js** (`react-konva`) | Canvas2D-based, purpose-built for exactly this — layers, caching, hit-testing, handles thousands of objects well. Fabric.js is more design-editor-oriented; PixiJS (WebGL) is overkill unless you need game-level FPS. |
| Realtime sync + conflict resolution | **Yjs** (CRDT) | Merges concurrent edits automatically, no central "who wins" logic to write yourself. Industry standard for this exact problem (used by tldraw, Figma-likes, collaborative editors). |
| WebSocket transport for Yjs | **Hocuspocus** (self-hosted Node server) | Yjs-native WS server with hooks for auth and persistence. Runs as its own Docker service — satisfies your Docker requirement and avoids vendor lock-in (vs. Liveblocks/PartyKit, which push you toward their hosting). |
| Persistence | **PostgreSQL** (via Prisma) | Room/user/object metadata + periodic Yjs doc snapshots. |
| Media storage | **MinIO** (S3-compatible, Docker) | Image uploads and audio recordings. |
| Auth | **NextAuth.js**, Credentials-less guest flow | Guest = generate id + username, signed cookie/JWT. Easy to extend with real OAuth later. |

This is a standard "Next.js frontend + small realtime microservice" split — it's how most production collaborative-canvas apps (tldraw, Figma-style clones) are actually built, not a detour from your plan.

## 2. Architecture

```mermaid
graph TB
    subgraph Client["Browser (Next.js React app)"]
        UI[Canvas UI - react-konva]
        YDoc[Yjs Doc - local CRDT state]
        Rec[MediaRecorder - audio capture]
    end

    subgraph Web["Next.js App (apps/web)"]
        Pages[Pages/Routes: rooms, auth]
        API[Route Handlers: REST - rooms, uploads, presign URLs]
    end

    subgraph Collab["Collab Server (apps/collab-server, Node + Hocuspocus)"]
        WS[WebSocket endpoint per room]
        Awareness[Presence/cursors - Yjs Awareness]
        Persist[Persistence hook]
    end

    DB[(PostgreSQL - rooms, users, object metadata, snapshots)]
    Store[(MinIO - images, audio files)]
    Redis[(Redis - pub/sub, scale collab-server horizontally)]

    UI <--> YDoc
    YDoc <-- WebSocket --> WS
    Rec -- upload via presigned URL --> Store
    UI -- fetch/create room, auth --> Pages
    Pages --> API
    API --> DB
    API -- presign --> Store
    WS --> Awareness
    WS --> Persist
    Persist --> DB
    Collab <--> Redis
```

**Flow summary**

1. User opens `/`, picks "Create room" or enters as guest → `NextAuth` issues a session (guest id + username stored in JWT cookie).
2. Room created via REST (`POST /api/rooms`) → row in Postgres, shareable link `/room/[roomId]`.
3. Client connects to the collab server over WebSocket, scoped to that room, using the session token for auth.
4. All canvas objects (text, shapes, images, sticky notes, audio nodes) live in a **Yjs `Y.Map`**; every client mutation is a CRDT op broadcast to peers and merged automatically — no manual "last write wins" logic.
5. Cursors/selection are Yjs **Awareness** state (ephemeral, not persisted).
6. Hocuspocus periodically snapshots the Yjs doc to Postgres (`onStoreDocument` hook) so rooms survive server restarts.
7. Image/audio uploads go straight from the browser to MinIO via a presigned URL issued by a Next.js Route Handler; only the resulting URL is stored in the canvas object's data.
8. Redis pub/sub lets multiple collab-server instances stay in sync if you scale horizontally later (not needed for MVP with a single instance, but keep the seam).

## 3. Data model

```
User
  id, username, isGuest, createdAt

Room
  id, slug (shareable token), name, createdBy, createdAt

RoomMember
  roomId, userId, role, joinedAt, lastSeenAt

CanvasObject   -- mirrored live in Yjs, snapshotted to Postgres
  id, roomId, type: 'text' | 'shape' | 'image' | 'sticky' | 'audio'
  transform: { x, y, rotation, scaleX, scaleY, width, height }
  zIndex, data: jsonb (type-specific payload), createdBy, updatedAt

Asset
  id, roomId, type: 'image' | 'audio', url, mimeType, sizeBytes, uploadedBy, createdAt
```

`data` payload per type (kept in the Yjs map, typed with a discriminated union in TS):

- `text`: `{ content, fontSize, fontFamily, color, align }`
- `shape`: `{ kind: 'rect'|'ellipse'|'line'|'arrow', fill, stroke, strokeWidth }`
- `image`: `{ assetUrl, naturalWidth, naturalHeight }`
- `sticky`: `{ content, color }`
- `audio`: `{ assetUrl, durationMs, waveformPeaks?: number[] }`

## 4. Performance strategy (100+ objects, smooth zoom/pan)

- **Viewport culling**: only mount/render Konva nodes whose bounding box intersects the visible viewport + a margin; everything else stays in the Yjs doc but off-canvas.
- **Layer separation**: static/background layer, content layer, and an "active drag" layer cached separately so Konva doesn't repaint the whole scene on every drag frame.
- **Transform via stage, not re-render**: pan/zoom updates the Konva `Stage`'s `x/y/scale`, never re-computes individual object positions.
- **`Shape.cache()`** for complex/vector shapes so they rasterize once instead of redrawing paths every frame.
- **Throttled broadcast**: drag/resize events are throttled locally (e.g. `requestAnimationFrame`-batched) before writing to the Yjs doc, so 60fps local dragging doesn't mean 60 network messages/sec.
- **Spatial index** (simple grid or quadtree) for hit-testing/selection once object counts grow well past the 100+ target.
- **Lazy image loading**: images decode/load only when first scrolled into view.

## 5. Auth: guest + username

- Landing flow: prompt for a display name (no password) → `NextAuth` Credentials provider (or a lightweight custom JWT) issues a session cookie with `{ id, username, isGuest: true }`.
- Session id doubles as the Yjs Awareness client identity (for cursor labels/colors) and the `createdBy` field on canvas objects.
- Room links are shareable (`/room/abc123`); anyone with the link can join as a guest. Leave a seam for real accounts later (email/OAuth) without changing the room/object schema.

## 6. Testing & quality

- **Unit tests**: Jest + React Testing Library for UI components (toolbar, sticky note editor, auth flow); plain Jest for pure logic (CRDT-to-canvas-object mapping, viewport culling math, data model validators via `zod`).
- **Collab-server tests**: unit tests around the Hocuspocus persistence hook and any custom auth middleware (mock Yjs docs, no real WS needed for most cases).
- **Integration tests**: spin up collab-server + an in-memory/dockerized Postgres in CI, verify a room round-trips (create → mutate → snapshot → reload).
- **E2E (stretch goal)**: Playwright — two browser contexts join the same room, one creates a sticky note, assert the other sees it within N ms.
- Code should be well-commented, especially: the Yjs↔Konva sync layer (non-obvious), viewport culling logic, and the auth/session flow.

## 7. Docker setup

`docker-compose.yml` services:

```
web            → apps/web (Next.js, port 3000)
collab-server  → apps/collab-server (Hocuspocus/Node, port 1234)
postgres       → postgres:16, volume-backed
minio          → minio/minio, volume-backed, console on 9001
redis          → redis:7 (pub/sub for collab-server scaling)
```

Each app gets a multi-stage `Dockerfile` (deps → build → slim runtime). `.env` holds `DATABASE_URL`, `S3_*`, `NEXTAUTH_SECRET`, `COLLAB_WS_URL`. `docker-compose up` should give a fully working local stack with zero external dependencies.

## 8. Repo layout (monorepo, npm workspaces)

```
apps/
  web/                 # Next.js app — UI, auth, REST routes
  collab-server/        # Hocuspocus + Yjs WS server
packages/
  shared-types/         # zod schemas + TS types shared by web & collab-server
  canvas-engine/         # Konva scene helpers, object factories, culling logic (unit-tested in isolation)
infra/
  docker/                # Dockerfiles, docker-compose.yml (not yet created)
docs/
  project-plan.md        # this document
```

> Note: implemented with **npm workspaces** rather than pnpm/Turborepo — functionally equivalent for this project size, and avoided an extra global tool install.

## 9. Where matter.js legitimately fits (creative differentiator)

Not as the renderer — as an **opt-in interaction mode** layered on top of the Konva scene, e.g.: shake/gravity mode where sticky notes tumble and collide, a "toss to reorganize" gesture, or physics-based connectors. Run a matter.js simulation step that writes resulting positions back into the same Konva objects/Yjs doc. This is the kind of "beyond Figma" interaction the brief asks for, without making physics the foundation of the whole app.

## 10. MVP milestones

1. **Scaffold** *(done — this repo)*: monorepo, Next.js shell, guest-auth-ready dependencies installed.
2. **Canvas core**: Konva stage with pan/zoom, object CRUD (text, shape, sticky) — no realtime yet, single user, verify performance with 100+ synthetic objects.
3. **Realtime**: wire Yjs + Hocuspocus, replace local state with CRDT-backed state, presence/cursors.
4. **Rich objects**: image upload (MinIO + presigned URLs), audio recording/playback.
5. **Rooms & sharing**: create/join via link, room list, guest username flow polish.
6. **Polish**: responsive layout/mobile touch pan-zoom, matter.js interaction mode, tests, docs, Docker compose.
