import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { signToken, verifyToken } from '../lib/jwt';

export const sessionRouter: RouterType = Router();

const CreateSessionSchema = z.object({
  username:   z.string().min(1).max(64).trim(),
  color:      z.string().optional(),
  avatarSeed: z.string().optional(),
});

/**
 * POST /session
 * Creates a guest session and returns a signed JWT.
 * Mirrors the existing NextAuth CredentialsProvider.authorize() logic
 * so the frontend can switch over without a UX change.
 */
sessionRouter.post('/session', async (req, res) => {
  const body = CreateSessionSchema.parse(req.body);

  const userId = `guest_${nanoid()}`;

  const token = signToken({
    sub: userId,
    username: body.username,
    isGuest:  true,
    color:    body.color,
    avatarSeed: body.avatarSeed,
  });

  res.status(201).json({
    token,
    user: {
      id:        userId,
      username:  body.username,
      isGuest:   true,
      color:     body.color,
      avatarSeed: body.avatarSeed,
    },
  });
});

/**
 * GET /session/verify
 * Validates a Bearer JWT and returns the decoded user payload.
 * Used by other services (api-gateway, collab-server) to verify tokens.
 */
sessionRouter.get('/session/verify', (req, res) => {
  const authHeader = req.headers.authorization ?? '';
  const token = authHeader.replace(/^Bearer\s+/i, '');

  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }

  const payload = verifyToken(token); // throws if invalid — caught by error handler
  return res.json({
    user: {
      id:        payload.sub,
      username:  payload.username,
      isGuest:   payload.isGuest,
      color:     payload.color,
      avatarSeed: payload.avatarSeed,
    },
  });
});
