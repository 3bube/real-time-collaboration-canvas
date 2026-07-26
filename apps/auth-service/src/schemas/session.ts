import { z } from 'zod';

export const CreateSessionSchema = z.object({
  username: z.string().min(1).max(64).trim(),
  color: z.string().optional(),
  avatarSeed: z.string().optional(),
});

export type CreateSession = z.infer<typeof CreateSessionSchema>;
