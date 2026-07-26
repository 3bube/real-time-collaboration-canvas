import { z } from 'zod';

export const AddMemberSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['owner', 'member']),
});

export type AddMember = z.infer<typeof AddMemberSchema>;
