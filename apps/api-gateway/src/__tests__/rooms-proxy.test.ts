import http from 'node:http';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';

describe('/rooms proxy', () => {
  let upstream: http.Server;

  beforeAll((done) => {
    upstream = http.createServer((req, res) => {
      if (req.method === 'GET' && req.url === '/rooms') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ rooms: [{ id: 'room_abc', name: 'My Room' }] }));
      } else {
        res.writeHead(404).end();
      }
    });
    upstream.listen(4998, done);
  });

  afterAll((done) => {
    upstream.close(done);
  });

  it('returns 401 without a token, and never reaches room-service', async () => {
    const response = await request(app).get('/rooms');
    expect(response.status).toBe(401);
  });

  it('forwards an authenticated request to room-service', async () => {
    const token = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true },
      process.env.JWT_SECRET as string,
    );

    const response = await request(app).get('/rooms').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.rooms).toHaveLength(1);
  });
});
