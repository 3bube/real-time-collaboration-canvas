import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';
import { prismaMock } from '../lib/prisma-mock';

function tokenFor(sub = 'guest_1') {
  return jwt.sign({ sub, username: 'Ada', isGuest: true }, process.env.JWT_SECRET as string);
}

describe('POST /rooms/:id/assets/presign', () => {
  it('returns a signed upload URL and records the asset', async () => {
    prismaMock.asset.create.mockResolvedValue({
      id: 'asset_1',
      roomId: 'room_abc',
      type: 'image',
      url: 'http://localhost:9000/collab-canvas-assets-test/room_abc/asset_1.png',
      mimeType: 'image/png',
      sizeBytes: 1024,
      uploadedBy: 'guest_1',
      createdAt: new Date(),
    });

    const response = await request(app)
      .post('/rooms/room_abc/assets/presign')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ type: 'image', mimeType: 'image/png', sizeBytes: 1024 });

    expect(response.status).toBe(201);
    expect(response.body.uploadUrl).toContain('http://localhost:9000/collab-canvas-assets-test/room_abc/');
    expect(response.body.uploadUrl).toContain('X-Amz-Signature=');
    expect(response.body.assetUrl).toContain('room_abc/');
    expect(prismaMock.asset.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ roomId: 'room_abc', type: 'image', uploadedBy: 'guest_1' }),
      }),
    );
  });

  it('rejects an invalid type', async () => {
    const response = await request(app)
      .post('/rooms/room_abc/assets/presign')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ type: 'video', mimeType: 'video/mp4', sizeBytes: 1024 });

    expect(response.status).toBe(400);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app)
      .post('/rooms/room_abc/assets/presign')
      .send({ type: 'image', mimeType: 'image/png', sizeBytes: 1024 });

    expect(response.status).toBe(401);
  });
});

describe('GET /rooms/:id/assets', () => {
  it("lists a room's assets", async () => {
    prismaMock.asset.findMany.mockResolvedValue([
      {
        id: 'asset_1',
        roomId: 'room_abc',
        type: 'image',
        url: 'http://localhost:9000/collab-canvas-assets-test/room_abc/asset_1.png',
        mimeType: 'image/png',
        sizeBytes: 1024,
        uploadedBy: 'guest_1',
        createdAt: new Date(),
      },
    ]);

    const response = await request(app)
      .get('/rooms/room_abc/assets')
      .set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(200);
    expect(response.body.assets).toHaveLength(1);
    expect(prismaMock.asset.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { roomId: 'room_abc' } }),
    );
  });
});
