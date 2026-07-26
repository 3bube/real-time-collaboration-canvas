import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { ApiResponse } from '@real-time-collab-canvas/api-response';
import { signToken, verifyToken } from '../lib/jwt';

export const sessionRouter: RouterType = Router();

const CreateSessionSchema = z.object({
  username:   z.string().min(1).max(64).trim(),
  color:      z.string().optional(),
  avatarSeed: z.string().optional(),
});

/**
 * @swagger
 * /session:
 *   post:
 *     summary: Create a guest session
 *     description: Creates a guest session and returns a signed JWT token
 *     tags: [Sessions]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username]
 *             properties:
 *               username:
 *                 type: string
 *                 description: Username for the guest session
 *                 minLength: 1
 *                 maxLength: 64
 *               color:
 *                 type: string
 *                 description: Optional user color preference
 *               avatarSeed:
 *                 type: string
 *                 description: Optional avatar seed for avatar generation
 *     responses:
 *       201:
 *         description: Session created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       description: JWT token
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           description: Guest user ID
 *                         username:
 *                           type: string
 *                         isGuest:
 *                           type: boolean
 *                         color:
 *                           type: string
 *                         avatarSeed:
 *                           type: string
 *       400:
 *         description: Missing or invalid request body
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
sessionRouter.post('/session', async (req, res) => {
  const body = CreateSessionSchema.parse(req.body);

  const userId = `guest_${nanoid()}`;

  const token = signToken({
    sub: userId,
    username: body.username,
    isGuest:  true,
    color:    body.color,
    avatarSeed: body.avatarSeed,
  });

  ApiResponse.success(res, {
    statusCode: 201,
    message: 'Session created',
    data: {
      token,
      user: {
        id:        userId,
        username:  body.username,
        isGuest:   true,
        color:     body.color,
        avatarSeed: body.avatarSeed,
      },
    },
  });
});

/**
 * @swagger
 * /session/verify:
 *   get:
 *     summary: Verify a session token
 *     description: Validates a Bearer JWT and returns the decoded user payload
 *     tags: [Sessions]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Token is valid
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           description: User ID
 *                         username:
 *                           type: string
 *                         isGuest:
 *                           type: boolean
 *                         color:
 *                           type: string
 *                         avatarSeed:
 *                           type: string
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
sessionRouter.get('/session/verify', (req, res) => {
  const authHeader = req.headers.authorization ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '');

  if (!token) {
    return ApiResponse.error(res, { statusCode: 401, message: 'Missing token' });
  }

  const payload = verifyToken(token); // throws if invalid — caught by error handler
  return ApiResponse.success(res, {
    data: {
      user: {
        id:        payload.sub,
        username:  payload.username,
        isGuest:   payload.isGuest,
        color:     payload.color,
        avatarSeed: payload.avatarSeed,
      },
    },
  });
});
