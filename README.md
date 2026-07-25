# Real-Time Collaborative Infinite Canvas

Monorepo scaffold for a real-time, multi-user infinite canvas (see [`docs/project-plan.md`](./docs/project-plan.md) for the full architecture, data model, and milestones).

## Structure

```
apps/
  web/                 Next.js app (UI, guest auth, REST routes)
  collab-server/       Node + Hocuspocus/Yjs WebSocket server (placeholder entry point)
packages/
  shared-types/         Shared zod schemas + TS types (placeholder)
  canvas-engine/         Konva scene helpers, viewport culling (placeholder)
```

No feature code has been written yet — this is dependency/config scaffolding only, ready for implementation.

## Stack installed

- **apps/web**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, `react-konva`/`konva`, `yjs`/`y-protocols`, `zod`, `next-auth`, `@prisma/client` (+`prisma` dev dep), Jest + React Testing Library.
- **apps/collab-server**: `@hocuspocus/server`, `yjs`, `ws`, `ioredis`, `zod`, TypeScript, `tsx` (dev runner), Jest.
- **packages/shared-types**, **packages/canvas-engine**: TypeScript workspace packages, linked into `apps/web` via `npm` workspaces.
- Root: TypeScript, Prettier.

This uses **npm workspaces** (not pnpm) — the sandbox this was built in couldn't install pnpm globally (no write access to global npm paths), and npm workspaces do the same job with zero extra tooling.

## Before you run anything: reinstall locally

This repo was scaffolded and dependency-resolved inside a Linux sandbox, but you're on macOS. Several packages here (`esbuild`, `sharp`, `lightningcss`, Tailwind's `oxide` engine, etc.) ship OS/architecture-specific native binaries — the Linux binaries in this `node_modules` won't run on your Mac. `package-lock.json` is fully resolved and committed, so a fresh local install is quick:

```bash
rm -rf node_modules apps/*/node_modules packages/*/node_modules
npm install
```

(The sandbox's connected-folder filesystem also has a quirk where files can't be deleted once written, which left a few stray/incomplete entries in this `node_modules` from repeated install attempts — another reason to do one clean `npm install` locally before starting work.)

## Git

The repo is `git init`'d with everything staged, but not committed — the sandbox's delete-restricted filesystem left a stale `.git/index.lock` that blocks `git commit` here. On your Mac this isn't an issue; if you hit a "index.lock exists" error, just run:

```bash
rm .git/index.lock
git commit -m "chore: scaffold monorepo"
```

## Commands

```bash
npm run dev:web       # apps/web dev server
npm run dev:collab    # apps/collab-server dev (tsx watch)
npm run build          # build all workspaces
npm run lint            # lint all workspaces
npm run test             # test all workspaces
npm run format            # prettier --write
```

## Next steps

Docker Compose (web / collab-server / Postgres / MinIO / Redis), Prisma schema, and actual feature code are not part of this scaffold — see the milestones section of the project plan for the build order.
