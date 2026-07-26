# Swagger/OpenAPI Documentation Setup — Design Spec

**Date:** 2026-07-26  
**Services:** auth-service, room-service, api-gateway  
**Goal:** Set up interactive Swagger UI documentation for hackathon judging to demonstrate professional API documentation.

---

## Context

This project is a real-time collaborative canvas application with three backend services. For hackathon judging, each service should expose auto-generated, interactive API documentation that judges can use to understand and test endpoints.

**Why auto-generated?** Docs live in code comments, stay in sync as endpoints evolve, and require no separate maintenance burden during development.

---

## Architecture

### Stack
- **swagger-jsdoc**: Parses JSDoc `@swagger` comments from route files into OpenAPI 3.0 specification
- **swagger-ui-express**: Serves interactive Swagger UI at `/docs` endpoint per service
- **Pattern**: JSDoc comments → OpenAPI spec → Swagger UI

### Flow
1. Developer writes JSDoc `@swagger` comments above route handlers
2. On app startup, swagger-jsdoc parses comments and generates OpenAPI spec in memory
3. swagger-ui-express serves the spec and renders interactive UI at `/docs`
4. Judges (or developers) visit `http://localhost:PORT/docs` to explore and test endpoints

### Per-Service Documentation
Each service gets its own Swagger UI at `/docs`:
- **auth-service**: `http://localhost:3001/docs`
- **room-service**: `http://localhost:3002/docs`
- **api-gateway**: `http://localhost:3000/docs`

---

## Implementation Pattern

### 1. swagger.ts Configuration

Each service has a `src/swagger.ts` file defining OpenAPI metadata:

```typescript
// apps/auth-service/src/swagger.ts
export const swaggerConfig = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Auth Service API',
      version: '1.0.0',
      description: 'Authentication and session management for the collaborative canvas'
    },
    servers: [
      { url: 'http://localhost:3001', description: 'Local development' },
      { url: 'https://api.canvas.dev', description: 'Staging (if deployed)' }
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

### 2. JSDoc Comment Pattern

JSDoc comments above route handlers follow OpenAPI 3.0 structure:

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
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Session created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Session'
 *       401:
 *         description: Invalid email or password
 *       400:
 *         description: Missing or invalid request body
 */
router.post('/session', createSession)
```

### 3. Reusable Schemas

Common response schemas are defined once in a dedicated file and referenced via `$ref`:

```typescript
// apps/auth-service/src/swagger-schemas.ts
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
 *       required: [id, userId, token, expiresAt]
 *
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *         createdAt:
 *           type: string
 *           format: date-time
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

### 4. Middleware Registration

In `src/index.ts`, register swagger UI after creating the Express app:

```typescript
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import { swaggerConfig } from './swagger'
import routes from './routes'

const app = express()

// Generate OpenAPI spec from JSDoc comments
const swaggerSpec = swaggerJsdoc(swaggerConfig)

// Mount Swagger UI at /docs
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Mount routes
app.use(routes)

app.listen(3001, () => {
  console.log('Auth service running on http://localhost:3001')
  console.log('Swagger UI available at http://localhost:3001/docs')
})
```

---

## Documentation Scope

### auth-service

**Endpoints to document:**
- `POST /session` — Create a session (login)
- `DELETE /session` — Delete a session (logout)
- `GET /session/:id` — Get session details (verify token)

**Schemas:** Session, User, ErrorResponse

**Security:** All endpoints use Bearer token authentication (except POST /session, which uses email/password)

### room-service

**Endpoints to document:**
- `POST /rooms` — Create a new room
- `GET /rooms` — List rooms (paginated)
- `GET /rooms/:roomId` — Get room details
- `PUT /rooms/:roomId` — Update room (rename)
- `DELETE /rooms/:roomId` — Delete room
- `POST /rooms/:roomId/invite-link` — Create an invite link
- `POST /rooms/join/:token` — Join room via invite token
- `GET /rooms/:roomId/members` — List room members
- `POST /rooms/:roomId/members` — Add member to room
- `DELETE /rooms/:roomId/members/:userId` — Remove member from room

**Schemas:** Room, InviteLink, Member, ErrorResponse

**Security:** Endpoints protected with Bearer token (except POST /rooms/join/:token)

### api-gateway

**Endpoints to document:**
- `GET /users/me` — Get current authenticated user
- All proxied room-service routes (inherited from room-service, served through gateway)

**Schemas:** User, ErrorResponse

**Security:** All endpoints require Bearer token

---

## Error Response Documentation

All services document common error responses:

```typescript
/**
 * @swagger
 * /example:
 *   get:
 *     responses:
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       404:
 *         description: Resource not found
 *       500:
 *         description: Internal server error
 */
```

---

## Setup Steps (Per Service)

1. **Install dependencies:**
   ```bash
   npm install swagger-jsdoc swagger-ui-express
   npm install --save-dev @types/swagger-ui-express @types/swagger-jsdoc
   ```

2. **Create swagger.ts** in `src/swagger.ts` with service-specific metadata

3. **Create swagger-schemas.ts** in `src/swagger-schemas.ts` for reusable schemas

4. **Add JSDoc comments** to existing route files (e.g., `src/routes/session.ts`)

5. **Register middleware** in `src/index.ts` (before mounting routes)

6. **Test locally:**
   ```bash
   npm run dev
   # Visit http://localhost:PORT/docs
   ```

7. **Validate spec** using Swagger Editor (optional, for complex specs)

---

## Benefits for Hackathon Judging

- **Professional appearance:** Interactive UI shows care and completeness
- **Easy exploration:** Judges can browse endpoints without reading code
- **Test endpoints:** Swagger UI lets judges make real requests and see responses
- **Clear contracts:** Request/response schemas document what data flows through APIs
- **Accessible:** No external tools needed—just a browser

---

## Notes & Assumptions

- All three services use Express.js with TypeScript
- Routes are organized in `src/routes/*.ts` files
- Schemas can be derived from existing Zod validators (optional, documented separately if needed)
- JWT token auth is standard across all services
- No version management needed for this hackathon (single version per service)

---

## Next Steps

1. ✅ Design approved
2. → Write implementation plan
3. → Install dependencies and create swagger.ts per service
4. → Add JSDoc comments to all route files
5. → Test Swagger UI locally
6. → Verify all endpoints are documented
