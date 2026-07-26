import { Router, type Router as RouterType } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { requireAuth } from '../middleware/auth';
import { env } from '../lib/env';

export const assetsProxyRouter: RouterType = Router();

// Mounted before roomsProxyRouter (which matches the broader /rooms prefix)
// so /rooms/:id/assets* reaches asset-service instead of falling into
// room-service's proxy.
assetsProxyRouter.use(
  '/rooms/:id/assets',
  requireAuth,
  createProxyMiddleware({
    target: env.ASSET_SERVICE_URL,
    changeOrigin: true,
  }),
);
