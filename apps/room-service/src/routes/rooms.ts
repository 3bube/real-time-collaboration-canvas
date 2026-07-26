import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { CreateRoomInputSchema } from '@real-time-collab-canvas/shared-types';
import { ApiResponse } from '@real-time-collab-canvas/api-response';
import { prisma } from '../lib/db';
import { requireAuth } from '../middleware/auth';

export const roomsRouter: RouterType = Router();

roomsRouter.use(requireAuth);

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
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     room:
 *                       $ref: '#/components/schemas/Room'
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
roomsRouter.post('/rooms', async (req, res) => {
  const { name } = CreateRoomInputSchema.parse(req.body);
  const user = req.user!;

  await prisma.user.upsert({
    where: { id: user.id },
    create: {
      id: user.id,
      username: user.username,
      isGuest: user.isGuest,
      color: user.color,
      avatarSeed: user.avatarSeed,
    },
    update: { username: user.username, color: user.color, avatarSeed: user.avatarSeed },
  });

  const room = await prisma.room.create({
    data: {
      id: nanoid(),
      name,
      createdBy: user.id,
      members: { create: [{ userId: user.id, role: 'owner' }] },
    },
  });

  ApiResponse.success(res, { statusCode: 201, message: 'Room created', data: { room } });
});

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
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     rooms:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Room'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
roomsRouter.get('/rooms', async (req, res) => {
  const user = req.user!;
  const rooms = await prisma.room.findMany({
    where: { members: { some: { userId: user.id } } },
    orderBy: { createdAt: 'desc' },
  });
  ApiResponse.success(res, { data: { rooms } });
});

/**
 * @swagger
 * /rooms/{id}:
 *   get:
 *     summary: Get room details
 *     description: Retrieves details about a specific room
 *     tags: [Rooms]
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
 *         description: Room found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     room:
 *                       $ref: '#/components/schemas/Room'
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
roomsRouter.get('/rooms/:id', async (req, res) => {
  const room = await prisma.room.findUnique({ where: { id: req.params.id } });
  if (!room) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }
  ApiResponse.success(res, { data: { room } });
});

const UpdateRoomInputSchema = z.object({ name: z.string().min(1) });

/**
 * @swagger
 * /rooms/{id}:
 *   patch:
 *     summary: Update room
 *     description: Updates room name (owner only)
 *     tags: [Rooms]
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
 *               type: object
 *               properties:
 *                 data:
 *                   type: object
 *                   properties:
 *                     room:
 *                       $ref: '#/components/schemas/Room'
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
roomsRouter.patch('/rooms/:id', async (req, res) => {
  const { name } = UpdateRoomInputSchema.parse(req.body);
  const user = req.user!;

  const membership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!membership) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }
  if (membership.role !== 'owner') {
    return ApiResponse.error(res, { statusCode: 403, message: 'Only the room owner can rename this room' });
  }

  const room = await prisma.room.update({ where: { id: req.params.id }, data: { name } });
  ApiResponse.success(res, { message: 'Room updated', data: { room } });
});

/**
 * @swagger
 * /rooms/{id}:
 *   delete:
 *     summary: Delete room
 *     description: Deletes a room (owner only)
 *     tags: [Rooms]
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
 *       204:
 *         description: Room deleted successfully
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
roomsRouter.delete('/rooms/:id', async (req, res) => {
  const user = req.user!;

  const membership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!membership) {
    return ApiResponse.error(res, { statusCode: 404, message: 'Room not found' });
  }
  if (membership.role !== 'owner') {
    return ApiResponse.error(res, { statusCode: 403, message: 'Only the room owner can delete this room' });
  }

  await prisma.room.delete({ where: { id: req.params.id } });
  // 204 No Content must have an empty body -- the success/error envelope
  // doesn't apply here, same as every other DELETE in this service.
  res.status(204).send();
});
