import request from 'supertest';
import app from '../index';
import { verifyToken } from '../lib/jwt';

describe('POST /session', () => {
  it('creates a guest session and returns a signed token', async () => {
    const response = await request(app)
      .post('/session')
      .send({ username: 'Ada', color: 'blue', avatarSeed: 'seed-1' });

    expect(response.status).toBe(201);
    expect(response.body.user.username).toBe('Ada');
    expect(response.body.user.isGuest).toBe(true);
    expect(response.body.user.id).toMatch(/^guest_/);

    const payload = verifyToken(response.body.token);
    expect(payload.sub).toBe(response.body.user.id);
  });

  it('rejects an empty username', async () => {
    const response = await request(app).post('/session').send({ username: '' });

    expect(response.status).toBe(400);
  });
});

describe('GET /session/verify', () => {
  it('returns the user for a valid bearer token', async () => {
    const createResponse = await request(app).post('/session').send({ username: 'Bo' });
    const token = createResponse.body.token;

    const verifyResponse = await request(app)
      .get('/session/verify')
      .set('Authorization', `Bearer ${token}`);

    expect(verifyResponse.status).toBe(200);
    expect(verifyResponse.body.user.username).toBe('Bo');
  });

  it('returns 401 when the Authorization header is missing', async () => {
    const response = await request(app).get('/session/verify');
    expect(response.status).toBe(401);
  });

  it('returns 401 for an invalid token', async () => {
    const response = await request(app)
      .get('/session/verify')
      .set('Authorization', 'Bearer not-a-real-token');
    expect(response.status).toBe(401);
  });
});
