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
