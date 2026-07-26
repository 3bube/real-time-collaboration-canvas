import { Router, type Router as RouterType } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { env } from '../lib/env';

export const authRouter: RouterType = Router();

authRouter.use(
  '/auth/session',
  createProxyMiddleware({
    target: env.AUTH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: { '^/auth/session': '/session' },
  }),
);
