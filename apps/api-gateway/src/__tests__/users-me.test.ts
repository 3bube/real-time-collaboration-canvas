import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';

describe('GET /users/me', () => {
  it('returns the authenticated user for a valid token', async () => {
    const token = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true },
      process.env.JWT_SECRET as string,
    );

    const response = await request(app).get('/users/me').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({
      id: 'guest_1',
      username: 'Ada',
      isGuest: true,
      color: undefined,
      avatarSeed: undefined,
    });
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).get('/users/me');
    expect(response.status).toBe(401);
  });
});
