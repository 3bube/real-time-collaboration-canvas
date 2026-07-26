import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { ApiResponse } from '@real-time-collab-canvas/api-response';
import { prisma } from '../lib/db';
import { requireAuth } from '../middleware/auth';
import { env } from '../lib/env';

export const inviteRouter: RouterType = Router();

inviteRouter.use(requireAuth);

const INVITE_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * @swagger
 * /rooms/{id}/invite:
 *   post:
 *     summary: Create an invite link
 *     description: Creates a shareable invite link for a room
 *     tags: [Invites]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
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
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     inviteLink:
 *                       type: string
 *                       description: Shareable invite link URL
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
inviteRouter.post('/rooms/:id/invite', async (req, res) => {
  const user = req.user!;

  const membership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!membership) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }

  const token = nanoid();
  await prisma.inviteToken.create({
    data: {
      token,
      roomId: req.params.id,
      createdBy: user.id,
      expiresAt: new Date(Date.now() + INVITE_TOKEN_TTL_MS),
    },
  });

  const inviteLink = `${env.WEB_APP_URL}/room/${req.params.id}/join?invite=${token}`;
  ApiResponse.success(res, { statusCode: 201, message: 'Invite link created', data: { inviteLink } });
});

const JoinRoomInputSchema = z.object({ inviteToken: z.string().min(1) });

/**
 * @swagger
 * /rooms/join:
 *   post:
 *     summary: Join room via invite link
 *     description: Joins a room using an invite token
 *     tags: [Invites]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [inviteToken]
 *             properties:
 *               inviteToken:
 *                 type: string
 *                 description: Invite token from invite link
 *     responses:
 *       200:
 *         description: Successfully joined room
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     member:
 *                       $ref: '#/components/schemas/Member'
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
 *       404:
 *         description: Invite link invalid or expired
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
inviteRouter.post('/rooms/join', async (req, res) => {
  const { inviteToken } = JoinRoomInputSchema.parse(req.body);
  const user = req.user!;

  const invite = await prisma.inviteToken.findUnique({ where: { token: inviteToken } });
  if (!invite || invite.expiresAt < new Date()) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Invite link is invalid or has expired' });
  }

  if (!invite.usedAt) {
    await prisma.inviteToken.update({
      where: { token: inviteToken },
      data: { usedAt: new Date() },
    });
  }

  const member = await prisma.roomMember.upsert({
    where: { roomId_userId: { roomId: invite.roomId, userId: user.id } },
    create: { roomId: invite.roomId, userId: user.id, role: 'member' },
    update: {},
  });

  ApiResponse.success(res, { message: 'Joined room', data: { member } });
});
