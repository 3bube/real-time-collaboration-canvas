import { Router, type Router as RouterType } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { requireAuth } from '../middleware/auth';
import { env } from '../lib/env';

export const roomsProxyRouter: RouterType = Router();

roomsProxyRouter.use(
  '/rooms',
  requireAuth,
  createProxyMiddleware({
    target: env.ROOM_SERVICE_URL,
    changeOrigin: true,
  }),
);
