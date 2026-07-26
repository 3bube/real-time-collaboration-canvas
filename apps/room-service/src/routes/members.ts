import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/db';
import { requireAuth } from '../middleware/auth';

export const membersRouter: RouterType = Router();

membersRouter.use(requireAuth);

membersRouter.get('/rooms/:id/members', async (req, res) => {
  const user = req.user!;

  const requesterMembership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!requesterMembership) {
    return res.status(404).json({ error: 'Room not found' });
  }

  const members = await prisma.roomMember.findMany({ where: { roomId: req.params.id } });
  res.json({ members });
});

const AddMemberInputSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['owner', 'member']),
});

membersRouter.post('/rooms/:id/members', async (req, res) => {
  const { userId, role } = AddMemberInputSchema.parse(req.body);
  const user = req.user!;

  const requesterMembership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!requesterMembership) {
    return res.status(404).json({ error: 'Room not found' });
  }
  if (requesterMembership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the room owner can add members' });
  }

  const member = await prisma.roomMember.create({
    data: { roomId: req.params.id, userId, role },
  });
  res.status(201).json({ member });
});

membersRouter.delete('/rooms/:id/members/:userId', async (req, res) => {
  const user = req.user!;
  const { id: roomId, userId: targetUserId } = req.params;

  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  if (room.createdBy === targetUserId) {
    return res.status(400).json({ error: "Cannot remove the room's owner" });
  }

  const requesterMembership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId, userId: user.id } },
  });
  if (!requesterMembership) {
    return res.status(404).json({ error: 'Room not found' });
  }

  const isSelfRemoval = targetUserId === user.id;
  if (!isSelfRemoval && requesterMembership.role !== 'owner') {
    return res.status(403).json({ error: 'Only the room owner can remove other members' });
  }

  await prisma.roomMember.delete({ where: { roomId_userId: { roomId, userId: targetUserId } } });
  res.status(204).send();
});
