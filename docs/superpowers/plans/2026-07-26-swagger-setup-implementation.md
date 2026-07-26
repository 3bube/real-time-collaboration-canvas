# Swagger/OpenAPI Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add interactive Swagger UI documentation at `/docs` endpoint for auth-service, room-service, and api-gateway services using auto-generated OpenAPI specs from JSDoc comments.

**Architecture:** Each service independently registers swagger-jsdoc and swagger-ui-express middleware. JSDoc comments above route handlers define OpenAPI specs. On startup, swagger-jsdoc parses comments into an OpenAPI 3.0 spec, then swagger-ui-express serves it as interactive UI at `/docs`.

**Tech Stack:** 
- swagger-jsdoc (^6.2.0) - Parse JSDoc to OpenAPI
- swagger-ui-express (^5.0.0) - Serve interactive UI
- TypeScript with Express.js

## Global Constraints

- Follow CLAUDE.md naming conventions (full names, no abbreviations)
- Commit after each service is complete and testable
- JSDoc comments follow OpenAPI 3.0 spec format
- No changes to existing route logic; docs only
- All three services use the same setup pattern

---

## File Structure

### auth-service
- **Create:** `apps/auth-service/src/swagger.ts` — Service metadata and config
- **Create:** `apps/auth-service/src/swagger-schemas.ts` — Reusable response schemas
- **Modify:** `apps/auth-service/src/index.ts` — Register swagger middleware
- **Modify:** `apps/auth-service/src/routes/session.ts` — Add JSDoc comments

### room-service
- **Create:** `apps/room-service/src/swagger.ts` — Service metadata and config
- **Create:** `apps/room-service/src/swagger-schemas.ts` — Reusable response schemas
- **Modify:** `apps/room-service/src/index.ts` — Register swagger middleware
- **Modify:** `apps/room-service/src/routes/rooms.ts` — Add JSDoc comments
- **Modify:** `apps/room-service/src/routes/invite.ts` — Add JSDoc comments
- **Modify:** `apps/room-service/src/routes/members.ts` — Add JSDoc comments

### api-gateway
- **Create:** `apps/api-gateway/src/swagger.ts` — Service metadata and config
- **Create:** `apps/api-gateway/src/swagger-schemas.ts` — Reusable response schemas
- **Modify:** `apps/api-gateway/src/index.ts` — Register swagger middleware
- **Modify:** `apps/api-gateway/src/routes/users.ts` — Add JSDoc comments

---

## Task 1: Install Dependencies

**Files:**
- Modify: `apps/auth-service/package.json`
- Modify: `apps/room-service/package.json`
- Modify: `apps/api-gateway/package.json`

**Interfaces:**
- Produces: swagger-jsdoc and swagger-ui-express available for import in all services

- [ ] **Step 1: Add dependencies to auth-service**

In `apps/auth-service/package.json`, add to `dependencies`:
```json
"swagger-jsdoc": "^6.2.0",
"swagger-ui-express": "^5.0.0"
```

And to `devDependencies`:
```json
"@types/swagger-ui-express": "^4.1.6",
"@types/swagger-jsdoc": "^6.0.3"
```

- [ ] **Step 2: Add dependencies to room-service**

In `apps/room-service/package.json`, add the same to `dependencies` and `devDependencies`.

- [ ] **Step 3: Add dependencies to api-gateway**

In `apps/api-gateway/package.json`, add the same to `dependencies` and `devDependencies`.

- [ ] **Step 4: Run npm install in each service**

```bash
cd apps/auth-service && npm install
cd ../room-service && npm install
cd ../api-gateway && npm install
```

- [ ] **Step 5: Verify packages installed**

```bash
cd apps/auth-service && npm ls swagger-jsdoc swagger-ui-express
# Repeat for room-service and api-gateway
```

Expected: Both packages listed with version numbers.

- [ ] **Step 6: Commit**

```bash
git add apps/auth-service/package.json apps/auth-service/package-lock.json
git add apps/room-service/package.json apps/room-service/package-lock.json
git add apps/api-gateway/package.json apps/api-gateway/package-lock.json
git commit -m "chore: add swagger-jsdoc and swagger-ui-express dependencies"
```

---

## Task 2: Set Up auth-service Swagger Documentation

**Files:**
- Create: `apps/auth-service/src/swagger.ts`
- Create: `apps/auth-service/src/swagger-schemas.ts`
- Modify: `apps/auth-service/src/index.ts`
- Modify: `apps/auth-service/src/routes/session.ts`

**Interfaces:**
- Consumes: Express app instance, route handlers in session.ts
- Produces: `/docs` endpoint serving Swagger UI with auth-service API spec

- [ ] **Step 1: Create swagger.ts config file**

Create `apps/auth-service/src/swagger.ts`:

```typescript
export const swaggerConfig = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Auth Service API',
      version: '1.0.0',
      description: 'Authentication and session management for the collaborative canvas'
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Local development'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'JWT token in Authorization header'
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/swagger-schemas.ts']
}
```

- [ ] **Step 2: Create swagger-schemas.ts file**

Create `apps/auth-service/src/swagger-schemas.ts`:

```typescript
/**
 * @swagger
 * components:
 *   schemas:
 *     Session:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Session ID
 *         userId:
 *           type: string
 *           description: User ID
 *         token:
 *           type: string
 *           description: JWT token
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           description: Token expiration timestamp
 *       required: [id, userId, token, expiresAt]
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Error message
 *         code:
 *           type: string
 *           description: Error code
 *       required: [error]
 */
```

- [ ] **Step 3: Add JSDoc to POST /session endpoint**

In `apps/auth-service/src/routes/session.ts`, add this comment above the route handler:

```typescript
/**
 * @swagger
 * /session:
 *   post:
 *     summary: Create a new session
 *     description: Authenticates a user and creates a session token
 *     tags: [Sessions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email
 *               password:
 *                 type: string
 *                 format: password
 *                 description: User password
 *     responses:
 *       200:
 *         description: Session created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Session'
 *       400:
 *         description: Missing or invalid request body
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Invalid email or password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/session', createSession)
```

- [ ] **Step 4: Add JSDoc to DELETE /session endpoint**

Add this comment above the delete route handler:

```typescript
/**
 * @swagger
 * /session:
 *   delete:
 *     summary: Delete a session
 *     description: Logs out the current user by invalidating their session
 *     tags: [Sessions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Session deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/session', deleteSession)
```

- [ ] **Step 5: Add JSDoc to GET /session/:id endpoint**

Add this comment above the get route handler:

```typescript
/**
 * @swagger
 * /session/{id}:
 *   get:
 *     summary: Get session details
 *     description: Retrieves information about a specific session (token verification)
 *     tags: [Sessions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Session ID
 *     responses:
 *       200:
 *         description: Session found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Session'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Session not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/session/:id', getSession)
```

- [ ] **Step 6: Register swagger middleware in index.ts**

At the top of `apps/auth-service/src/index.ts`, add imports:

```typescript
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import { swaggerConfig } from './swagger'
```

After creating the Express app (but before mounting routes), add:

```typescript
const app = express()

// Generate OpenAPI spec
const swaggerSpec = swaggerJsdoc(swaggerConfig)

// Mount Swagger UI
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// ... rest of middleware and routes
```

- [ ] **Step 7: Start auth-service and verify docs**

```bash
cd apps/auth-service
npm run dev
```

In a browser, visit `http://localhost:3001/docs`. Verify:
- Swagger UI loads
- All three endpoints visible (POST, DELETE, GET /session)
- Schemas display correctly
- Can expand endpoint details

- [ ] **Step 8: Commit**

```bash
git add apps/auth-service/src/swagger.ts
git add apps/auth-service/src/swagger-schemas.ts
git add apps/auth-service/src/index.ts
git add apps/auth-service/src/routes/session.ts
git commit -m "docs(auth-service): add Swagger documentation with JSDoc comments"
```

---

## Task 3: Set Up room-service Swagger Documentation

**Files:**
- Create: `apps/room-service/src/swagger.ts`
- Create: `apps/room-service/src/swagger-schemas.ts`
- Modify: `apps/room-service/src/index.ts`
- Modify: `apps/room-service/src/routes/rooms.ts`
- Modify: `apps/room-service/src/routes/invite.ts`
- Modify: `apps/room-service/src/routes/members.ts`

**Interfaces:**
- Consumes: Express app instance, route handlers in rooms.ts, invite.ts, members.ts
- Produces: `/docs` endpoint serving Swagger UI with room-service API spec

- [ ] **Step 1: Create swagger.ts config file**

Create `apps/room-service/src/swagger.ts`:

```typescript
export const swaggerConfig = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Room Service API',
      version: '1.0.0',
      description: 'Room management, membership, and invite functionality for the collaborative canvas'
    },
    servers: [
      {
        url: 'http://localhost:3002',
        description: 'Local development'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'JWT token in Authorization header'
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/swagger-schemas.ts']
}
```

- [ ] **Step 2: Create swagger-schemas.ts file**

Create `apps/room-service/src/swagger-schemas.ts`:

```typescript
/**
 * @swagger
 * components:
 *   schemas:
 *     Room:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Room ID
 *         name:
 *           type: string
 *           description: Room name
 *         ownerId:
 *           type: string
 *           description: User ID of room owner
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Room creation timestamp
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 *       required: [id, name, ownerId, createdAt, updatedAt]
 *
 *     InviteLink:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Invite link ID
 *         roomId:
 *           type: string
 *           description: Room ID
 *         token:
 *           type: string
 *           description: Unique invite token
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Invite creation timestamp
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           description: Token expiration (optional)
 *       required: [id, roomId, token, createdAt]
 *
 *     Member:
 *       type: object
 *       properties:
 *         userId:
 *           type: string
 *           description: User ID
 *         roomId:
 *           type: string
 *           description: Room ID
 *         joinedAt:
 *           type: string
 *           format: date-time
 *           description: Join timestamp
 *       required: [userId, roomId, joinedAt]
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Error message
 *         code:
 *           type: string
 *           description: Error code
 *       required: [error]
 */
```

- [ ] **Step 3: Add JSDoc to rooms.ts endpoints**

In `apps/room-service/src/routes/rooms.ts`, add JSDoc comments:

**POST /rooms:**
```typescript
/**
 * @swagger
 * /rooms:
 *   post:
 *     summary: Create a new room
 *     description: Creates a new room with the authenticated user as owner
 *     tags: [Rooms]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 description: Room name
 *     responses:
 *       201:
 *         description: Room created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *       400:
 *         description: Missing or invalid request body
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/rooms', createRoom)
```

**GET /rooms:**
```typescript
/**
 * @swagger
 * /rooms:
 *   get:
 *     summary: List rooms
 *     description: Lists all rooms the authenticated user is a member of
 *     tags: [Rooms]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of rooms
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Room'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/rooms', listRooms)
```

**GET /rooms/:roomId:**
```typescript
/**
 * @swagger
 * /rooms/{roomId}:
 *   get:
 *     summary: Get room details
 *     description: Retrieves details about a specific room
 *     tags: [Rooms]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Room ID
 *     responses:
 *       200:
 *         description: Room found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/rooms/:roomId', getRoom)
```

**PUT /rooms/:roomId:**
```typescript
/**
 * @swagger
 * /rooms/{roomId}:
 *   put:
 *     summary: Update room
 *     description: Updates room name (owner only)
 *     tags: [Rooms]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Room ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 description: New room name
 *     responses:
 *       200:
 *         description: Room updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden (not room owner)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put('/rooms/:roomId', updateRoom)
```

**DELETE /rooms/:roomId:**
```typescript
/**
 * @swagger
 * /rooms/{roomId}:
 *   delete:
 *     summary: Delete room
 *     description: Deletes a room (owner only)
 *     tags: [Rooms]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Room ID
 *     responses:
 *       200:
 *         description: Room deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden (not room owner)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/rooms/:roomId', deleteRoom)
```

- [ ] **Step 4: Add JSDoc to invite.ts endpoints**

In `apps/room-service/src/routes/invite.ts`, add JSDoc comments:

**POST /rooms/:roomId/invite-link:**
```typescript
/**
 * @swagger
 * /rooms/{roomId}/invite-link:
 *   post:
 *     summary: Create an invite link
 *     description: Creates a shareable invite link for a room
 *     tags: [Invites]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Room ID
 *     responses:
 *       201:
 *         description: Invite link created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/InviteLink'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden (not room owner)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/rooms/:roomId/invite-link', createInviteLink)
```

**POST /rooms/join/:token:**
```typescript
/**
 * @swagger
 * /rooms/join/{token}:
 *   post:
 *     summary: Join room via invite link
 *     description: Joins a room using an invite token (no authentication required)
 *     tags: [Invites]
 *     parameters:
 *       - name: token
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Invite token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId]
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID joining the room
 *     responses:
 *       200:
 *         description: Successfully joined room
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *       400:
 *         description: Invalid or expired invite token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/rooms/join/:token', joinRoomByToken)
```

- [ ] **Step 5: Add JSDoc to members.ts endpoints**

In `apps/room-service/src/routes/members.ts`, add JSDoc comments:

**GET /rooms/:roomId/members:**
```typescript
/**
 * @swagger
 * /rooms/{roomId}/members:
 *   get:
 *     summary: List room members
 *     description: Lists all members of a room
 *     tags: [Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Room ID
 *     responses:
 *       200:
 *         description: List of room members
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Member'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/rooms/:roomId/members', listRoomMembers)
```

**POST /rooms/:roomId/members:**
```typescript
/**
 * @swagger
 * /rooms/{roomId}/members:
 *   post:
 *     summary: Add member to room
 *     description: Adds a user to a room (owner only)
 *     tags: [Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Room ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId]
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID to add
 *     responses:
 *       201:
 *         description: Member added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Member'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden (not room owner)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/rooms/:roomId/members', addRoomMember)
```

**DELETE /rooms/:roomId/members/:userId:**
```typescript
/**
 * @swagger
 * /rooms/{roomId}/members/{userId}:
 *   delete:
 *     summary: Remove member from room
 *     description: Removes a user from a room (owner only)
 *     tags: [Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: roomId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Room ID
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID to remove
 *     responses:
 *       200:
 *         description: Member removed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden (not room owner)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Room or member not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/rooms/:roomId/members/:userId', removeRoomMember)
```

- [ ] **Step 6: Register swagger middleware in index.ts**

At the top of `apps/room-service/src/index.ts`, add imports:

```typescript
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import { swaggerConfig } from './swagger'
```

After creating the Express app (but before mounting routes), add:

```typescript
const app = express()

// Generate OpenAPI spec
const swaggerSpec = swaggerJsdoc(swaggerConfig)

// Mount Swagger UI
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// ... rest of middleware and routes
```

- [ ] **Step 7: Start room-service and verify docs**

```bash
cd apps/room-service
npm run dev
```

In a browser, visit `http://localhost:3002/docs`. Verify:
- Swagger UI loads
- All 10 endpoints visible (rooms CRUD, invite links, members CRUD)
- All schemas display (Room, InviteLink, Member)
- Security markers show on protected endpoints

- [ ] **Step 8: Commit**

```bash
git add apps/room-service/src/swagger.ts
git add apps/room-service/src/swagger-schemas.ts
git add apps/room-service/src/index.ts
git add apps/room-service/src/routes/rooms.ts
git add apps/room-service/src/routes/invite.ts
git add apps/room-service/src/routes/members.ts
git commit -m "docs(room-service): add Swagger documentation with JSDoc comments"
```

---

## Task 4: Set Up api-gateway Swagger Documentation

**Files:**
- Create: `apps/api-gateway/src/swagger.ts`
- Create: `apps/api-gateway/src/swagger-schemas.ts`
- Modify: `apps/api-gateway/src/index.ts`
- Modify: `apps/api-gateway/src/routes/users.ts`

**Interfaces:**
- Consumes: Express app instance, route handlers in users.ts
- Produces: `/docs` endpoint serving Swagger UI with api-gateway API spec

- [ ] **Step 1: Create swagger.ts config file**

Create `apps/api-gateway/src/swagger.ts`:

```typescript
export const swaggerConfig = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Gateway',
      version: '1.0.0',
      description: 'Main entry point for the collaborative canvas application'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          description: 'JWT token in Authorization header'
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/swagger-schemas.ts']
}
```

- [ ] **Step 2: Create swagger-schemas.ts file**

Create `apps/api-gateway/src/swagger-schemas.ts`:

```typescript
/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: User ID
 *         email:
 *           type: string
 *           format: email
 *           description: User email
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Account creation timestamp
 *       required: [id, email, createdAt]
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Error message
 *         code:
 *           type: string
 *           description: Error code
 *       required: [error]
 */
```

- [ ] **Step 3: Add JSDoc to GET /users/me endpoint**

In `apps/api-gateway/src/routes/users.ts`, add this comment above the route handler:

```typescript
/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get current user
 *     description: Retrieves the authenticated user's profile information
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/users/me', getCurrentUser)
```

- [ ] **Step 4: Register swagger middleware in index.ts**

At the top of `apps/api-gateway/src/index.ts`, add imports:

```typescript
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import { swaggerConfig } from './swagger'
```

After creating the Express app (but before mounting routes), add:

```typescript
const app = express()

// Generate OpenAPI spec
const swaggerSpec = swaggerJsdoc(swaggerConfig)

// Mount Swagger UI
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// ... rest of middleware and routes
```

- [ ] **Step 5: Start api-gateway and verify docs**

```bash
cd apps/api-gateway
npm run dev
```

In a browser, visit `http://localhost:3000/docs`. Verify:
- Swagger UI loads
- GET /users/me endpoint is visible
- User schema displays correctly
- Security marker shows on endpoint

- [ ] **Step 6: Commit**

```bash
git add apps/api-gateway/src/swagger.ts
git add apps/api-gateway/src/swagger-schemas.ts
git add apps/api-gateway/src/index.ts
git add apps/api-gateway/src/routes/users.ts
git commit -m "docs(api-gateway): add Swagger documentation with JSDoc comments"
```

---

## Task 5: Final Verification

**Files:**
- Verify: All three services' swagger.ts and index.ts
- Verify: All routes have JSDoc comments

**Interfaces:**
- Consumes: All completed services
- Produces: Verification checklist passed, all docs live and testable

- [ ] **Step 1: Verify auth-service docs endpoint**

```bash
curl http://localhost:3001/docs
```

Expected: HTML response (Swagger UI page).

Visit in browser: `http://localhost:3001/docs`
- All 3 endpoints listed
- Click "POST /session" and verify request/response schemas

- [ ] **Step 2: Verify room-service docs endpoint**

```bash
curl http://localhost:3002/docs
```

Expected: HTML response (Swagger UI page).

Visit in browser: `http://localhost:3002/docs`
- All 10 endpoints listed under appropriate tags (Rooms, Invites, Members)
- Click a few endpoints (POST /rooms, DELETE /rooms/:roomId/members/:userId) and verify schemas

- [ ] **Step 3: Verify api-gateway docs endpoint**

```bash
curl http://localhost:3000/docs
```

Expected: HTML response (Swagger UI page).

Visit in browser: `http://localhost:3000/docs`
- GET /users/me endpoint visible
- Verify User schema displays

- [ ] **Step 4: Test interactive endpoint in Swagger UI (optional)**

In any service's Swagger UI:
- Click "Try it out" on any endpoint
- Verify the request form appears with input fields
- This confirms Swagger UI is fully functional

- [ ] **Step 5: Final commit (verification complete)**

```bash
git log --oneline | head -5
```

Verify three service commits are visible. No additional commit needed if all three service commits succeeded.

---

## Spec Coverage Checklist

- ✅ Auto-generated from JSDoc (swagger-jsdoc)
- ✅ Per-service /docs endpoints (auth, room, api-gateway)
- ✅ Interactive Swagger UI (swagger-ui-express)
- ✅ Endpoint documentation (all routes from spec)
- ✅ Request/response schemas
- ✅ Error responses (400, 401, 403, 404, 500)
- ✅ Auth/security documentation (BearerAuth)
- ✅ No changes to route logic
