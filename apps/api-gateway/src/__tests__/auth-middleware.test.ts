import express, { type Request, type Response, type NextFunction } from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { requireAuth } from '../middleware/auth';

function buildTestApp() {
  const app = express();
  app.get('/protected', requireAuth, (req, res) => {
    res.json({ user: req.user });
  });
  app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(401).json({ error: 'Invalid token' });
  });
  return app;
}

describe('requireAuth', () => {
  const app = buildTestApp();

  it('attaches the decoded user and calls next for a valid token', async () => {
    const token = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true },
      process.env.JWT_SECRET as string,
    );

    const response = await request(app).get('/protected').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.id).toBe('guest_1');
  });

  it('returns 401 when the Authorization header is missing', async () => {
    const response = await request(app).get('/protected');
    expect(response.status).toBe(401);
  });

  it('returns 401 for an invalid token', async () => {
    const response = await request(app).get('/protected').set('Authorization', 'Bearer garbage');
    expect(response.status).toBe(401);
  });
});
