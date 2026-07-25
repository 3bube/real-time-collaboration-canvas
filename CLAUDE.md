# Real-Time Collaborative Canvas — Claude Code Guidelines

This document captures the engineering standards, naming conventions, and organizational principles for this project. Think of it as guidelines from a 10-year veteran engineer: clarity over brevity, anticipate future readers, organize for scalability.

## Core Philosophy

**Clarity is non-negotiable.** Code is read far more often than it's written. A 5-character variable name saves 5 keystrokes but costs 50 milliseconds every time someone reads it to understand what it holds. Optimize for the reader, not the typist.

**Explicit > Implicit.** Type names, function names, and variable names should tell the full story. A future reader (including future you) should never need to hunt through 3 files to understand what a function does.

## Naming Conventions

### Variables & Parameters

- **No abbreviations unless globally standardized.** ❌ `ts`, `obj`, `idx`. ✅ `timestamp`, `object`, `index`.
- **Booleans start with verb or adjective.** `isVisible`, `hasChildren`, `canEdit`, `shouldRender`, `isLoading`.
- **Collections are plural.** `objects`, `cells`, `transforms`, `visibleBounds`.
- **Single items are singular.** `object`, `cell`, `transform`, `visibleBound`.
- **Private fields in classes use `#` prefix + full name.** `#cellSize`, `#objectCells`, not `#sz` or `#objs`.
- **Loop counters in nested loops should be explicit.** Instead of:
  ```typescript
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) { /* unclear */ }
  }
  ```
  Write:
  ```typescript
  for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
    for (let cellColumnIndex = 0; cellColumnIndex < cols; cellColumnIndex++) { /* clear */ }
  }
  ```

### Functions & Methods

- **Function names are verbs or verb phrases.** `getObjectBounds()`, `cullObjects()`, `insertObject()`, `queryObjectsInBounds()`.
- **Class methods follow the same rule.** A method called `add()` is ambiguous — is it adding to a list? Setting a value? Combining numbers? `insertObject()`, `addToCollection()`, or `accumulate()` are clear.
- **Query/fetch methods use `get` or `query`.** `getVisibleBounds()`, `queryObjectsInBounds()`, `getObjectBounds()`.
- **Mutating methods use active verbs.** `insert`, `remove`, `update`, `clear`.
- **Predicates (boolean-returning) start with `is`, `has`, or `can`.** `isInView()`, `hasChildren()`, `canUpdate()`.
- **No generic names like `process()`, `handle()`, `do()`.** These force the reader to dive into the implementation. Use `transformCanvasObjectToKonvaConfig()`, `cullInvisibleObjects()`, `validateUserPermissions()`.

### Types & Interfaces

- **Use full names for clarity, especially for discriminated unions.** ✅ `TextObject | ShapeObject | ImageObject`. ❌ `TObj | SObj | IObj`.
- **Schema types are suffixed with `Schema`.** `CanvasObjectSchema`, `RoomSchema`.
- **Inferred TS types derived from schemas are not suffixed.** `CanvasObject`, `Room` (derived from the schemas above).
- **Input/output types are explicitly named.** `CreateRoomInput`, `PresignedUploadResponse`, not `CreateRoomReq` or `SignResp`.

### Constants

- **Uppercase with underscores for runtime constants.** `DEFAULT_CELL_SIZE`, `MAX_OBJECT_COUNT`, `VIEWPORT_MARGIN_PIXELS`.
- **Place in a dedicated `constants.ts` file per module if there are 3+.** Avoids polluting the main module file.

## File & Folder Organization

### Structure

```
packages/canvas-engine/
  src/
    constants.ts          # Runtime constants (DEFAULT_CELL_SIZE, etc.)
    types.ts              # Type definitions shared within the package (if >5 types)
    viewport.ts           # Viewport math (getVisibleBounds, isInView, getObjectBounds)
    culling.ts            # Culling logic (cullObjects)
    spatial-index.ts      # Spatial grid for hit-testing (SpatialGrid class)
    object-factory.ts     # CanvasObject → Konva.NodeConfig translation
    index.ts              # Barrel export
    __tests__/
      viewport.test.ts
      culling.test.ts
      spatial-index.test.ts
      object-factory.test.ts
  jest.config.js
  tsconfig.json
```

### Principles

- **One logical concern per file.** `spatial-index.ts` does spatial queries, not object transformation. `object-factory.ts` does type→config mapping, not viewport math.
- **Extract helpers/constants when they're 10+ lines or shared by 2+ functions.** A helper in the same file is fine; a constant used in 3 places should go to `constants.ts`.
- **`__tests__/` collocates with source.** `src/__tests__/viewport.test.ts` sits next to `src/viewport.ts`. This keeps tests close and makes them hard to miss.
- **Barrel exports in `index.ts`.** Only this file re-exports public API. Consumers import from the package, not deep paths: `import { cullObjects } from '@real-time-collab-canvas/canvas-engine'`.

## Code Style

### Comments

- **Default to no comments.** Well-named functions with clear signatures don't need explanation.
- **Comment the *why*, not the *what*.** The code shows the *what*.
  ```typescript
  // ❌ Bad: Explains what the code does
  // Ignore rotation: calculate the bounding box
  
  // ✅ Good: Explains why we ignore rotation
  // Ignores rotation: AABB is a loose approximation for culling/hit-testing, not rendering.
  ```
- **Comment hidden constraints or non-obvious decisions.** Example: "Edge-inclusive (touching counts as visible) to avoid gaps during pan/zoom."
- **No multi-paragraph docstrings.** One line max. If it needs more, the function is probably doing too much.

### Formatting

- **2-space indentation** (configured in `.editorrc` and `.prettierrc.json`).
- **Run `npm run format` before committing** to ensure consistency.
- **Import order:** node stdlib, npm packages, internal imports. Sorted alphabetically within each group.

## Testing & Validation

### TDD (Test-Driven Development)

- **Write the test first, watch it fail, then implement.** Always.
- **Each test covers one behavior.** Split "and" tests into separate cases.
- **Use real data, not mocks, unless coupling forces a mock.** A `SpatialGrid` test inserts real `CanvasObject` instances; a database test might mock the connection.

### Naming Tests

- **Test names describe the behavior, not the implementation.** ✅ `it('returns true when object bounds overlap visible bounds')`. ❌ `it('isInView works')`.

## Imports & Dependencies

- **Never import from sibling apps.** `apps/web` and `apps/collab-server` can both use `packages/shared-types` and `packages/canvas-engine`, but never `apps/web` → `apps/collab-server`.
- **Minimize npm dependencies.** Each dependency is a maintenance burden and a supply-chain risk. Justify before adding.
- **Type-only imports use TypeScript's `import type`.** `import type { CanvasObject } from '...'` to avoid runtime circular dependencies.

## Git & Commits

### Commit Messages

- **Use conventional commits.** `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`.
- **Subject is imperative mood, lowercase except proper nouns.** "add viewport math" not "Added viewport math" or "Adding viewport math".
- **Subject is under 60 chars.** Details go in the body.
- **Body explains *why*, not *what*.** The diff shows what changed; the body should explain the architectural decision or trade-off.

### Branch Workflow

- **Phase-based work.** Each phase (Phase 0: shared-types, Phase 1: canvas-engine, etc.) is one coherent commit or PR. Don't split phases across multiple PRs.
- **Small, reviewable units within a phase if needed,** but keep the phase boundary in mind.

## Architecture Guardrails

### Dependency Direction (from `docs/roadmap.md` §1)

```
shared-types  <—  canvas-engine  <—  apps/web
     ^                                  |
     └──────────────────────  apps/collab-server
```

- `shared-types` imports nothing from this repo.
- `canvas-engine` imports only `shared-types`.
- `apps/web` and `apps/collab-server` import both, but never each other.
- **Violating this breaks testability and introduces circular dependencies.** If you feel the urge to import across this boundary, stop and refactor.

### Type Safety

- **Use `zod` for runtime validation at trust boundaries.** HTTP requests, WebSocket messages, database rows.
- **Inside a module, trust the types.** No re-validation everywhere; that's noise.
- **Derive TS types from `zod` schemas, never hand-write both.** They will drift.

## When to Reach Out / Make a Decision

- **Adding a new npm dependency?** Reach out. Justify.
- **Creating a new file that doesn't fit the current structure?** Refactor structure first, then create.
- **Changing a public API (exports from `index.ts`)?** Document it in the commit message; consider backwards compatibility.
- **Unsure if a comment is needed?** Err on the side of clarity for subtle logic; omit for obvious code.

## Quick Reference

| Do | Don't |
|---|---|
| `isVisible`, `canEdit` | `vis`, `canEdt` |
| `cellSize`, `objectCells` | `sz`, `objs` |
| `getVisibleBounds()`, `cullObjects()` | `get()`, `filter()` |
| `shouldRender: boolean` | `render: boolean` (ambiguous) |
| One file per concern | Helper functions in 5 different files |
| `import type { Foo }` | `import { type Foo }` (when possible) |
| Comment the why | Comment the what |
| TDD: test → fail → implement | Implement → test after |
| 60-char commit subjects | 100-char subjects |
| `objects` (collection) | `object` (single) |
| Early return to flatten nesting | Deep nesting for all cases |

---

*Last updated: Phase 1 complete (canvas-engine). This doc will evolve as we build Phases 2–6.*
