import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from './env';

export interface JwtPayload {
  sub: string;      // userId
  username: string;
  isGuest: boolean;
  color?: string;
  avatarSeed?: string;
}

export function signToken(payload: JwtPayload): string {

  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}
