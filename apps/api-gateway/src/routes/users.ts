import { Router, type Router as RouterType } from 'express';
import { requireAuth } from '../middleware/auth';

export const usersRouter: RouterType = Router();

usersRouter.get('/users/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});
