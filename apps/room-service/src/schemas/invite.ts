import { z } from 'zod';

export const JoinRoomSchema = z.object({ inviteToken: z.string().min(1) });
export type JoinRoom = z.infer<typeof JoinRoomSchema>;
