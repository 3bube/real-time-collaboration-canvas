import { Router, type Router as RouterType } from 'express';
import { ApiResponse } from '@real-time-collab-canvas/api-response';
import { requireAuth } from '../middleware/auth';

export const usersRouter: RouterType = Router();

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
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
usersRouter.get('/users/me', requireAuth, (req, res) => {
  ApiResponse.success(res, { data: { user: req.user } });
});
