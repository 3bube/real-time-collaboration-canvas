import jwt from 'jsonwebtoken';
import { SessionSchema, type Session } from '@real-time-collab-canvas/shared-types';
import { env } from './env';

export interface AuthenticatedUser extends Session {
  color?: string;
  avatarSeed?: string;
}

export function verifyBearerToken(token: string): AuthenticatedUser {
  const decoded = jwt.verify(token, env.JWT_SECRET) as Record<string, unknown>;

  const session = SessionSchema.parse({
    id: decoded.sub,
    username: decoded.username,
    isGuest: decoded.isGuest,
  });

  return {
    ...session,
    color: typeof decoded.color === 'string' ? decoded.color : undefined,
    avatarSeed: typeof decoded.avatarSeed === 'string' ? decoded.avatarSeed : undefined,
  };
}
