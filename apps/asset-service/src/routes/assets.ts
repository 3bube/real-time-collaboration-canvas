import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { prisma } from '../lib/db';
import { requireAuth } from '../middleware/auth';
import { createPresignedUpload } from '../lib/s3';

export const assetsRouter: RouterType = Router();

assetsRouter.use(requireAuth);

const PresignInputSchema = z.object({
  type: z.enum(['image', 'audio']),
  mimeType: z.string().min(1),
  sizeBytes: z.number().positive(),
});

assetsRouter.post('/rooms/:id/assets/presign', async (req, res) => {
  const { type, mimeType, sizeBytes } = PresignInputSchema.parse(req.body);
  const user = req.user!;
  const roomId = req.params.id;

  const assetId = nanoid();
  const extension = mimeType.split('/')[1] ?? 'bin';
  const key = `${roomId}/${assetId}.${extension}`;

  const { uploadUrl, assetUrl } = await createPresignedUpload(key, mimeType);

  await prisma.asset.create({
    data: {
      id: assetId,
      roomId,
      type,
      url: assetUrl,
      mimeType,
      sizeBytes,
      uploadedBy: user.id,
    },
  });

  res.status(201).json({ uploadUrl, assetUrl });
});

assetsRouter.get('/rooms/:id/assets', async (req, res) => {
  const assets = await prisma.asset.findMany({
    where: { roomId: req.params.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ assets });
});
