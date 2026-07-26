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
