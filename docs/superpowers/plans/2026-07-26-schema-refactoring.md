# Schema Refactoring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor auth-service, room-service, and api-gateway to separate business logic from Zod schemas by creating a dedicated `src/schemas` folder in each service, organized by feature/domain.

**Architecture:** Each service will have a `src/schemas` folder containing feature-specific schema files. Each file exports both the Zod schema (for runtime validation) and a TypeScript type derived from it (for compile-time type safety). Route files import from these schema files instead of defining schemas inline, eliminating mixing of business logic with validation logic.

**Tech Stack:** 
- Zod (^3.23.8) - runtime schema validation
- TypeScript - static type derivation from schemas via `z.infer<typeof>`

## Global Constraints

- Follow CLAUDE.md naming conventions (full names, no abbreviations)
- Each schema file exports: Zod schema + TypeScript type derived via `z.infer`
- Schema files are purely declarative (no side effects, no dependencies on routes)
- Commit after each service refactoring is complete
- No changes to validation logic; only reorganization

---

## File Structure

### auth-service
- **Create:** `apps/auth-service/src/schemas/session.ts` — Session-related schemas
- **Modify:** `apps/auth-service/src/routes/session.ts` — Import from schemas folder

### room-service
- **Create:** `apps/room-service/src/schemas/room.ts` — Room CRUD schemas
- **Create:** `apps/room-service/src/schemas/invite.ts` — Invite token schemas
- **Create:** `apps/room-service/src/schemas/member.ts` — Member management schemas
- **Modify:** `apps/room-service/src/routes/rooms.ts` — Import from schemas
- **Modify:** `apps/room-service/src/routes/invite.ts` — Import from schemas
- **Modify:** `apps/room-service/src/routes/members.ts` — Import from schemas

### api-gateway
- **Create:** `apps/api-gateway/src/schemas/.gitkeep` — Schemas folder (placeholder if no schemas yet)

---

## Task 1: Refactor auth-service Schemas

**Files:**
- Create: `apps/auth-service/src/schemas/session.ts`
- Modify: `apps/auth-service/src/routes/session.ts`

**Interfaces:**
- Produces: `CreateSessionSchema` (Zod schema), `CreateSession` (TypeScript type)

- [ ] **Step 1: Read current session.ts to identify schemas**

File: `apps/auth-service/src/routes/session.ts`

Find the schema definition (currently inline in the file).

- [ ] **Step 2: Create schemas/session.ts**

Create `apps/auth-service/src/schemas/session.ts`:

```typescript
import { z } from 'zod';

export const CreateSessionSchema = z.object({
  username: z.string().min(1).max(64).trim(),
  color: z.string().optional(),
  avatarSeed: z.string().optional(),
});

export type CreateSession = z.infer<typeof CreateSessionSchema>;
```

- [ ] **Step 3: Update routes/session.ts to import from schemas**

In `apps/auth-service/src/routes/session.ts`, replace the inline schema definition with:

```typescript
import { CreateSessionSchema } from '../schemas/session';
```

Remove the old `CreateSessionSchema` definition from the route file (the `z.object({...})` part).

- [ ] **Step 4: Verify route still works**

Visually inspect the route file to ensure:
- Import from `../schemas/session` is present
- Route handlers still reference `CreateSessionSchema` correctly
- No duplicate schema definitions remain

- [ ] **Step 5: Commit**

```bash
git add apps/auth-service/src/schemas/session.ts apps/auth-service/src/routes/session.ts
git commit -m "refactor(auth-service): move schemas to dedicated schemas folder"
```

---

## Task 2: Refactor room-service Schemas

**Files:**
- Create: `apps/room-service/src/schemas/room.ts`
- Create: `apps/room-service/src/schemas/invite.ts`
- Create: `apps/room-service/src/schemas/member.ts`
- Modify: `apps/room-service/src/routes/rooms.ts`
- Modify: `apps/room-service/src/routes/invite.ts`
- Modify: `apps/room-service/src/routes/members.ts`

**Interfaces:**
- Produces: 
  - `CreateRoomSchema`, `CreateRoom` type
  - `UpdateRoomSchema`, `UpdateRoom` type
  - `JoinRoomSchema`, `JoinRoom` type
  - `AddMemberSchema`, `AddMember` type

- [ ] **Step 1: Create schemas/room.ts**

Create `apps/room-service/src/schemas/room.ts`:

```typescript
import { z } from 'zod';
import { CreateRoomInputSchema } from '@real-time-collab-canvas/shared-types';

export const CreateRoomSchema = CreateRoomInputSchema;
export type CreateRoom = z.infer<typeof CreateRoomSchema>;

export const UpdateRoomSchema = z.object({ name: z.string().min(1) });
export type UpdateRoom = z.infer<typeof UpdateRoomSchema>;
```

- [ ] **Step 2: Update routes/rooms.ts to import room schemas**

In `apps/room-service/src/routes/rooms.ts`:
1. Add import: `import { CreateRoomSchema, UpdateRoomSchema } from '../schemas/room';`
2. Remove the inline `CreateRoomInputSchema` import and any duplicate definitions
3. Remove the inline `UpdateRoomInputSchema = z.object({...})` definition

- [ ] **Step 3: Create schemas/invite.ts**

Create `apps/room-service/src/schemas/invite.ts`:

```typescript
import { z } from 'zod';

export const JoinRoomSchema = z.object({ inviteToken: z.string().min(1) });
export type JoinRoom = z.infer<typeof JoinRoomSchema>;
```

- [ ] **Step 4: Update routes/invite.ts to import invite schemas**

In `apps/room-service/src/routes/invite.ts`:
1. Add import: `import { JoinRoomSchema } from '../schemas/invite';`
2. Remove the inline `JoinRoomInputSchema = z.object({...})` definition

- [ ] **Step 5: Create schemas/member.ts**

Create `apps/room-service/src/schemas/member.ts`:

```typescript
import { z } from 'zod';

export const AddMemberSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['owner', 'member']),
});

export type AddMember = z.infer<typeof AddMemberSchema>;
```

- [ ] **Step 6: Update routes/members.ts to import member schemas**

In `apps/room-service/src/routes/members.ts`:
1. Add import: `import { AddMemberSchema } from '../schemas/member';`
2. Remove the inline `AddMemberInputSchema = z.object({...})` definition

- [ ] **Step 7: Verify all routes still reference correct schema names**

Check each route file:
- `rooms.ts` uses `CreateRoomSchema` and `UpdateRoomSchema`
- `invite.ts` uses `JoinRoomSchema`
- `members.ts` uses `AddMemberSchema`

No duplicate definitions should remain.

- [ ] **Step 8: Commit**

```bash
git add apps/room-service/src/schemas/
git add apps/room-service/src/routes/rooms.ts apps/room-service/src/routes/invite.ts apps/room-service/src/routes/members.ts
git commit -m "refactor(room-service): move schemas to dedicated schemas folder"
```

---

## Task 3: Refactor api-gateway Schemas

**Files:**
- Create: `apps/api-gateway/src/schemas/.gitkeep` (placeholder)
- Inspect: `apps/api-gateway/src/routes/users.ts` (verify no inline schemas)

**Interfaces:**
- Produces: Schemas folder structure (no schemas currently; reserved for future use)

- [ ] **Step 1: Check if api-gateway has any schemas**

Read `apps/api-gateway/src/routes/users.ts` and `apps/api-gateway/src/routes/auth.ts`.

If no Zod schema definitions exist (only route handlers), skip steps 2-4.

- [ ] **Step 2: If no schemas exist, create placeholder folder**

Create `apps/api-gateway/src/schemas/.gitkeep`:

```
(empty file to establish the directory in git)
```

This reserves the folder for future schemas while keeping the folder in version control.

- [ ] **Step 3: Commit**

```bash
git add apps/api-gateway/src/schemas/.gitkeep
git commit -m "chore(api-gateway): create schemas folder structure"
```

---

## Task 4: Verify Refactoring Completeness

**Files:**
- Inspect: All route files in all three services

**Interfaces:**
- Consumes: Completed refactoring from Tasks 1-3

- [ ] **Step 1: Check for remaining inline schema definitions**

Run this command to verify no `z.object({` definitions remain in route files:

```bash
grep -r "z\.object({" apps/auth-service/src/routes apps/room-service/src/routes apps/api-gateway/src/routes || echo "✓ No inline schemas found"
```

Expected output: "✓ No inline schemas found" (or similar success message)

- [ ] **Step 2: Verify all schema files export both Zod schema and TypeScript type**

Check each schema file:
- `apps/auth-service/src/schemas/session.ts` exports `CreateSessionSchema` and `CreateSession`
- `apps/room-service/src/schemas/room.ts` exports `CreateRoomSchema`, `CreateRoom`, `UpdateRoomSchema`, `UpdateRoom`
- `apps/room-service/src/schemas/invite.ts` exports `JoinRoomSchema`, `JoinRoom`
- `apps/room-service/src/schemas/member.ts` exports `AddMemberSchema`, `AddMember`

- [ ] **Step 3: Verify all imports in route files reference schema folder**

Check that all route files import from `../schemas/` (not from inline definitions):

```bash
grep -r "import.*Schema.*from.*schemas" apps/auth-service/src/routes apps/room-service/src/routes || echo "Checking imports..."
```

All routes should have at least one import from `../schemas/`.

- [ ] **Step 4: Final verification commit (if any cleanup needed)**

If Step 1-3 pass with no issues, no additional commit needed. If any cleanup was required, commit with:

```bash
git add apps/*/src/schemas apps/*/src/routes
git commit -m "refactor: finalize schema separation across all services"
```

---

## Spec Coverage Checklist

- ✅ Dedicated `src/schemas` folder created in each service
- ✅ Schemas organized by feature/domain (room.ts, invite.ts, member.ts, session.ts)
- ✅ Each schema file exports Zod schema + TypeScript type
- ✅ All route files import from schemas folder (not inline definitions)
- ✅ No business logic mixed with schema definitions
- ✅ Commit after each service refactoring
