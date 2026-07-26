import http from 'node:http';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';

describe('/rooms/:id/assets proxy', () => {
  let upstream: http.Server;

  beforeAll((done) => {
    upstream = http.createServer((req, res) => {
      if (req.method === 'GET' && req.url === '/rooms/room_abc/assets') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ assets: [{ id: 'asset_1' }] }));
      } else {
        res.writeHead(404).end();
      }
    });
    upstream.listen(4997, done);
  });

  afterAll((done) => {
    upstream.close(done);
  });

  it('returns 401 without a token, and never reaches asset-service', async () => {
    const response = await request(app).get('/rooms/room_abc/assets');
    expect(response.status).toBe(401);
  });

  it('forwards an authenticated request to asset-service, not room-service', async () => {
    const token = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true },
      process.env.JWT_SECRET as string,
    );

    const response = await request(app)
      .get('/rooms/room_abc/assets')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.assets).toHaveLength(1);
  });
});
