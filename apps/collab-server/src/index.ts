/**
 * Entry point for the realtime collaboration server.
 *
 * This is a placeholder — repo scaffolding only, no server logic yet.
 * Planned implementation (see /docs and project-plan.md):
 *   - @hocuspocus/server instance exposing a WebSocket endpoint per room
 *   - auth hook validating the NextAuth session/JWT passed by the client
 *   - persistence hook snapshotting each room's Yjs doc to Postgres
 *   - Redis pub/sub adapter for horizontal scaling across instances
 */

export {};
