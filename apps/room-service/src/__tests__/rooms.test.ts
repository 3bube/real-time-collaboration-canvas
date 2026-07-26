import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';
import { prismaMock } from '../lib/prisma-mock';

function tokenFor(overrides: Partial<{ sub: string; username: string; isGuest: boolean }> = {}) {
  return jwt.sign(
    { sub: 'guest_1', username: 'Ada', isGuest: true, ...overrides },
    process.env.JWT_SECRET as string,
  );
}

describe('POST /rooms', () => {
  it('upserts the creator and creates a room with them as owner', async () => {
    prismaMock.user.upsert.mockResolvedValue({
      id: 'guest_1',
      username: 'Ada',
      isGuest: true,
      color: null,
      avatarSeed: null,
      createdAt: new Date(),
    });
    prismaMock.room.create.mockResolvedValue({
      id: 'room_abc',
      name: 'My Room',
      createdBy: 'guest_1',
      createdAt: new Date('2026-07-26T00:00:00.000Z'),
    });

    const response = await request(app)
      .post('/rooms')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ name: 'My Room' });

    expect(response.status).toBe(201);
    expect(response.body.room.id).toBe('room_abc');
    expect(prismaMock.user.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'guest_1' } }),
    );
    expect(prismaMock.room.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'My Room',
          createdBy: 'guest_1',
          members: { create: [{ userId: 'guest_1', role: 'owner' }] },
        }),
      }),
    );
  });

  it('rejects an empty name', async () => {
    const response = await request(app)
      .post('/rooms')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ name: '' });

    expect(response.status).toBe(400);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).post('/rooms').send({ name: 'My Room' });
    expect(response.status).toBe(401);
  });
});

describe('GET /rooms', () => {
  it("returns only the requester's rooms", async () => {
    prismaMock.room.findMany.mockResolvedValue([
      { id: 'room_abc', name: 'My Room', createdBy: 'guest_1', createdAt: new Date() },
    ]);

    const response = await request(app).get('/rooms').set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(200);
    expect(response.body.rooms).toHaveLength(1);
    expect(prismaMock.room.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { members: { some: { userId: 'guest_1' } } } }),
    );
  });
});

describe('GET /rooms/:id', () => {
  it('returns 404 for a room that does not exist', async () => {
    prismaMock.room.findUnique.mockResolvedValue(null);

    const response = await request(app)
      .get('/rooms/does-not-exist')
      .set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(404);
  });
});

describe('PATCH /rooms/:id', () => {
  it('renames the room when the requester is the owner', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'owner',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });
    prismaMock.room.update.mockResolvedValue({
      id: 'room_abc',
      name: 'Renamed',
      createdBy: 'guest_1',
      createdAt: new Date(),
    });

    const response = await request(app)
      .patch('/rooms/room_abc')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ name: 'Renamed' });

    expect(response.status).toBe(200);
    expect(response.body.room.name).toBe('Renamed');
  });

  it('returns 403 when the requester is not the owner', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'member',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });

    const response = await request(app)
      .patch('/rooms/room_abc')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ name: 'Renamed' });

    expect(response.status).toBe(403);
  });
});

describe('DELETE /rooms/:id', () => {
  it('deletes the room when the requester is the owner', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'owner',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });
    prismaMock.room.delete.mockResolvedValue({
      id: 'room_abc',
      name: 'My Room',
      createdBy: 'guest_1',
      createdAt: new Date(),
    });

    const response = await request(app)
      .delete('/rooms/room_abc')
      .set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(204);
  });
});
