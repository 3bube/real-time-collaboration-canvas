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
 *         username:
 *           type: string
 *           description: Username
 *         isGuest:
 *           type: boolean
 *           description: Whether the user is a guest
 *         color:
 *           type: string
 *           description: User color preference
 *         avatarSeed:
 *           type: string
 *           description: Avatar seed for avatar generation
 *       required: [id, username, isGuest]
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
