import { z } from 'zod';

export const AssetSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  type: z.enum(['image', 'audio']),
  url: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().positive(),
  uploadedBy: z.string(),
  createdAt: z.string().datetime(),
});

export const PresignedUploadRequestSchema = z.object({
  roomId: z.string(),
  type: z.enum(['image', 'audio']),
  mimeType: z.string(),
  sizeBytes: z.number().positive(),
});

export const PresignedUploadResponseSchema = z.object({
  uploadUrl: z.string(),
  assetUrl: z.string(),
});

export type Asset = z.infer<typeof AssetSchema>;
export type PresignedUploadRequest = z.infer<typeof PresignedUploadRequestSchema>;
export type PresignedUploadResponse = z.infer<typeof PresignedUploadResponseSchema>;
