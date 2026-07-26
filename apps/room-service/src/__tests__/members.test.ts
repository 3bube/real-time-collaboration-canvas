import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';
import { prismaMock } from '../lib/prisma-mock';

function tokenFor(sub = 'guest_1') {
  return jwt.sign({ sub, username: 'Ada', isGuest: true }, process.env.JWT_SECRET as string);
}

describe('GET /rooms/:id/members', () => {
  it('lists members when the requester is a member', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'owner',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });
    prismaMock.roomMember.findMany.mockResolvedValue([
      {
        roomId: 'room_abc',
        userId: 'guest_1',
        role: 'owner',
        joinedAt: new Date(),
        lastSeenAt: new Date(),
      },
    ]);

    const response = await request(app)
      .get('/rooms/room_abc/members')
      .set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(200);
    expect(response.body.members).toHaveLength(1);
  });

  it('returns 404 when the requester is not a member', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue(null);

    const response = await request(app)
      .get('/rooms/room_abc/members')
      .set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(404);
  });
});

describe('POST /rooms/:id/members', () => {
  it('adds a member when the requester is the owner', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'owner',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });
    prismaMock.roomMember.create.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_2',
      role: 'member',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });

    const response = await request(app)
      .post('/rooms/room_abc/members')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ userId: 'guest_2', role: 'member' });

    expect(response.status).toBe(201);
    expect(response.body.member.userId).toBe('guest_2');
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
      .post('/rooms/room_abc/members')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ userId: 'guest_2', role: 'member' });

    expect(response.status).toBe(403);
  });
});

describe('DELETE /rooms/:id/members/:userId', () => {
  it('lets a member remove themselves', async () => {
    prismaMock.room.findUnique.mockResolvedValue({
      id: 'room_abc',
      name: 'My Room',
      createdBy: 'guest_owner',
      createdAt: new Date(),
    });
    prismaMock.roomMember.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'member',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });
    prismaMock.roomMember.delete.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'member',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });

    const response = await request(app)
      .delete('/rooms/room_abc/members/guest_1')
      .set('Authorization', `Bearer ${tokenFor('guest_1')}`);

    expect(response.status).toBe(204);
  });

  it("rejects removing the room's owner", async () => {
    prismaMock.room.findUnique.mockResolvedValue({
      id: 'room_abc',
      name: 'My Room',
      createdBy: 'guest_owner',
      createdAt: new Date(),
    });

    const response = await request(app)
      .delete('/rooms/room_abc/members/guest_owner')
      .set('Authorization', `Bearer ${tokenFor('guest_owner')}`);

    expect(response.status).toBe(400);
  });
});
