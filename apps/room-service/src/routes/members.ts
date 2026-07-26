import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { ApiResponse } from '@real-time-collab-canvas/api-response';
import { prisma } from '../lib/db';
import { requireAuth } from '../middleware/auth';

export const membersRouter: RouterType = Router();

membersRouter.use(requireAuth);

/**
 * @swagger
 * /rooms/{id}/members:
 *   get:
 *     summary: List room members
 *     description: Lists all members of a room
 *     tags: [Members]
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
 *       200:
 *         description: List of room members
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     members:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Member'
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
membersRouter.get('/rooms/:id/members', async (req, res) => {
  const user = req.user!;

  const requesterMembership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!requesterMembership) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }

  const members = await prisma.roomMember.findMany({ where: { roomId: req.params.id } });
  ApiResponse.success(res, { data: { members } });
});

const AddMemberInputSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['owner', 'member']),
});

/**
 * @swagger
 * /rooms/{id}/members:
 *   post:
 *     summary: Add member to room
 *     description: Adds a user to a room (owner only)
 *     tags: [Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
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
 *             required: [userId, role]
 *             properties:
 *               userId:
 *                 type: string
 *                 description: User ID to add
 *               role:
 *                 type: string
 *                 enum: [owner, member]
 *                 description: Role for the member
 *     responses:
 *       201:
 *         description: Member added successfully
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
membersRouter.post('/rooms/:id/members', async (req, res) => {
  const { userId, role } = AddMemberInputSchema.parse(req.body);
  const user = req.user!;

  const requesterMembership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!requesterMembership) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }
  if (requesterMembership.role !== 'owner') {
    return ApiResponse.error(res, { statusCode: 403, message: 'Only the room owner can add members' });
  }

  const member = await prisma.roomMember.create({
    data: { roomId: req.params.id, userId, role },
  });
  ApiResponse.success(res, { statusCode: 201, message: 'Member added', data: { member } });
});

/**
 * @swagger
 * /rooms/{id}/members/{userId}:
 *   delete:
 *     summary: Remove member from room
 *     description: Removes a user from a room (owner or self removal)
 *     tags: [Members]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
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
 *       204:
 *         description: Member removed successfully
 *       400:
 *         description: Cannot remove room owner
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
 *       403:
 *         description: Forbidden (not room owner or not self removal)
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
membersRouter.delete('/rooms/:id/members/:userId', async (req, res) => {
  const user = req.user!;
  const { id: roomId, userId: targetUserId } = req.params;

  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }
  if (room.createdBy === targetUserId) {
    return ApiResponse.error(res, { statusCode: 400, message: "Cannot remove the room's owner" });
  }

  const requesterMembership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId, userId: user.id } },
  });
  if (!requesterMembership) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }

  const isSelfRemoval = targetUserId === user.id;
  if (!isSelfRemoval && requesterMembership.role !== 'owner') {
    return ApiResponse.error(res, { statusCode: 403, message: 'Only the room owner can remove other members' });
  }

  await prisma.roomMember.delete({ where: { roomId_userId: { roomId, userId: targetUserId } } });
  // 204 No Content must have an empty body -- envelope doesn't apply here.
  res.status(204).send();
});
