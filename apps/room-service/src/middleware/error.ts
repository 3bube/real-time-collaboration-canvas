import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { Prisma } from '@real-time-collab-canvas/db';
import { logger } from '../lib/logger';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Validation error', details: err.flatten() });
  }
  if (err instanceof TokenExpiredError) {
    return res.status(401).json({ error: 'Token expired' });
  }
  if (err instanceof JsonWebTokenError) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Not found' });
    if (err.code === 'P2002') return res.status(409).json({ error: 'Already exists' });
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Referenced record does not exist' });
    }
  }

  logger.error(err, 'Unhandled error');
  return res.status(500).json({ error: 'Internal server error' });
}
