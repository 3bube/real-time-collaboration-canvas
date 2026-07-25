import { z } from 'zod';

export const RoomSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  createdBy: z.string(),
  createdAt: z.string().datetime(),
});

export const RoomMemberSchema = z.object({
  roomId: z.string(),
  userId: z.string(),
  role: z.enum(['owner', 'member']),
  joinedAt: z.string().datetime(),
  lastSeenAt: z.string().datetime(),
});

export const CreateRoomInputSchema = z.object({
  name: z.string().min(1),
});

export type Room = z.infer<typeof RoomSchema>;
export type RoomMember = z.infer<typeof RoomMemberSchema>;
export type CreateRoomInput = z.infer<typeof CreateRoomInputSchema>;
