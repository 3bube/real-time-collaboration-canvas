import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../index';
import { prismaMock } from '../lib/prisma-mock';

function tokenFor(sub = 'guest_1') {
  return jwt.sign({ sub, username: 'Ada', isGuest: true }, process.env.JWT_SECRET as string);
}

describe('POST /rooms/:id/invite', () => {
  it('creates an invite token and returns a link when the requester is a member', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'member',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });
    prismaMock.inviteToken.create.mockResolvedValue({
      token: 'invite_token_1',
      roomId: 'room_abc',
      createdBy: 'guest_1',
      expiresAt: new Date(Date.now() + 1000),
      usedAt: null,
    });

    const response = await request(app)
      .post('/rooms/room_abc/invite')
      .set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(201);
    expect(response.body.inviteLink).toContain('/room/room_abc/join?invite=');
  });

  it('returns 404 when the requester is not a member', async () => {
    prismaMock.roomMember.findUnique.mockResolvedValue(null);

    const response = await request(app)
      .post('/rooms/room_abc/invite')
      .set('Authorization', `Bearer ${tokenFor()}`);

    expect(response.status).toBe(404);
  });
});

describe('POST /rooms/join', () => {
  it('adds the requester as a member for a valid, unexpired token', async () => {
    prismaMock.inviteToken.findUnique.mockResolvedValue({
      token: 'invite_token_1',
      roomId: 'room_abc',
      createdBy: 'guest_owner',
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      usedAt: null,
    });
    prismaMock.inviteToken.update.mockResolvedValue({
      token: 'invite_token_1',
      roomId: 'room_abc',
      createdBy: 'guest_owner',
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
      usedAt: new Date(),
    });
    prismaMock.roomMember.upsert.mockResolvedValue({
      roomId: 'room_abc',
      userId: 'guest_1',
      role: 'member',
      joinedAt: new Date(),
      lastSeenAt: new Date(),
    });

    const response = await request(app)
      .post('/rooms/join')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ inviteToken: 'invite_token_1' });

    expect(response.status).toBe(200);
    expect(response.body.member.roomId).toBe('room_abc');
  });

  it('returns 404 for an expired token', async () => {
    prismaMock.inviteToken.findUnique.mockResolvedValue({
      token: 'expired_token',
      roomId: 'room_abc',
      createdBy: 'guest_owner',
      expiresAt: new Date(Date.now() - 1000),
      usedAt: null,
    });

    const response = await request(app)
      .post('/rooms/join')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ inviteToken: 'expired_token' });

    expect(response.status).toBe(404);
  });

  it('returns 404 for a token that does not exist', async () => {
    prismaMock.inviteToken.findUnique.mockResolvedValue(null);

    const response = await request(app)
      .post('/rooms/join')
      .set('Authorization', `Bearer ${tokenFor()}`)
      .send({ inviteToken: 'not-a-real-token' });

    expect(response.status).toBe(404);
  });
});
