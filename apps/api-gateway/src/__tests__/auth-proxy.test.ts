import http from 'node:http';
import request from 'supertest';
import app from '../index';

describe('POST /auth/session proxy', () => {
  let upstream: http.Server;

  beforeAll((done) => {
    upstream = http.createServer((req, res) => {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', () => {
        if (req.method === 'POST' && req.url === '/session') {
          const parsed = JSON.parse(body);
          res.writeHead(201, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              token: 'fake.jwt.token',
              user: { id: 'guest_1', username: parsed.username, isGuest: true },
            }),
          );
        } else {
          res.writeHead(404).end();
        }
      });
    });
    upstream.listen(4999, done);
  });

  afterAll((done) => {
    upstream.close(done);
  });

  it('forwards the request body to auth-service and returns its response', async () => {
    const response = await request(app).post('/auth/session').send({ username: 'Ada' });

    expect(response.status).toBe(201);
    expect(response.body.token).toBe('fake.jwt.token');
    expect(response.body.user.username).toBe('Ada');
  });
});
