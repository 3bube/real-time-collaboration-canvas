import { z } from 'zod';
import { CreateRoomInputSchema } from '@real-time-collab-canvas/shared-types';

export const CreateRoomSchema = CreateRoomInputSchema;
export type CreateRoom = z.infer<typeof CreateRoomSchema>;

export const UpdateRoomSchema = z.object({ name: z.string().min(1) });
export type UpdateRoom = z.infer<typeof UpdateRoomSchema>;
