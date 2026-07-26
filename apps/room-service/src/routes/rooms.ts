import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { CreateRoomInputSchema } from '@real-time-collab-canvas/shared-types';
import { prisma } from '../lib/db';
import { requireAuth } from '../middleware/auth';

export const roomsRouter: RouterType = Router();

roomsRouter.use(requireAuth);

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

  res.status(201).json({ room });
});

roomsRouter.get('/rooms', async (req, res) => {
  const user = req.user!;
  const rooms = await prisma.room.findMany({
    where: { members: { some: { userId: user.id } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ rooms });
});

roomsRouter.get('/rooms/:id', async (req, res) => {
  const room = await prisma.room.findUnique({ where: { id: req.params.id } });
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  res.json({ room });
});

const UpdateRoomInputSchema = z.object({ name: z.string().min(1) });

roomsRouter.patch('/rooms/:id', async (req, res) => {
  const { name } = UpdateRoomInputSchema.parse(req.body);
  const user = req.user!;

  const membership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!membership) {
    return res.status(404).json({ error: 'Room not found' });
  }
  if (membership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the room owner can rename this room' });
  }

  const room = await prisma.room.update({ where: { id: req.params.id }, data: { name } });
  res.json({ room });
});

roomsRouter.delete('/rooms/:id', async (req, res) => {
  const user = req.user!;

  const membership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!membership) {
    return res.status(404).json({ error: 'Room not found' });
  }
  if (membership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the room owner can delete this room' });
  }

  await prisma.room.delete({ where: { id: req.params.id } });
  res.status(204).send();
});
