import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { prisma } from '../lib/db';
import { requireAuth } from '../middleware/auth';
import { env } from '../lib/env';

export const inviteRouter: RouterType = Router();

inviteRouter.use(requireAuth);

const INVITE_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

inviteRouter.post('/rooms/:id/invite', async (req, res) => {
  const user = req.user!;

  const membership = await prisma.roomMember.findUnique({
    where: { roomId_userId: { roomId: req.params.id, userId: user.id } },
  });
  if (!membership) {
    return res.status(404).json({ error: 'Room not found' });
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
  res.status(201).json({ inviteLink });
});

const JoinRoomInputSchema = z.object({ inviteToken: z.string().min(1) });

inviteRouter.post('/rooms/join', async (req, res) => {
  const { inviteToken } = JoinRoomInputSchema.parse(req.body);
  const user = req.user!;

  const invite = await prisma.inviteToken.findUnique({ where: { token: inviteToken } });
  if (!invite || invite.expiresAt < new Date()) {
    return res.status(404).json({ error: 'Invite link is invalid or has expired' });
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

  res.status(200).json({ member });
});
