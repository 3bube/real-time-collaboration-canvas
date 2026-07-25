import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  username: z.string(),
  isGuest: z.boolean(),
  createdAt: z.string().datetime(),
});

export const SessionSchema = z.object({
  id: z.string(),
  username: z.string(),
  isGuest: z.boolean(),
});

export type User = z.infer<typeof UserSchema>;
export type Session = z.infer<typeof SessionSchema>;
