import type { Request, Response, NextFunction } from 'express';
import { verifyBearerToken, type AuthenticatedUser } from '../lib/jwt';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '');

  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }

  req.user = verifyBearerToken(token); // throws on invalid/expired -- caught by error handler
  return next();
}
