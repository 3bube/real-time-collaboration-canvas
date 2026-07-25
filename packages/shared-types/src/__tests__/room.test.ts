import { RoomSchema, RoomMemberSchema, CreateRoomInputSchema } from '../room';

describe('RoomSchema', () => {
  it('accepts a valid room', () => {
    const result = RoomSchema.safeParse({
      id: 'room_1',
      slug: 'abc123',
      name: 'My Room',
      createdBy: 'user_1',
      createdAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(true);
  });

  it('rejects a room missing a slug', () => {
    const result = RoomSchema.safeParse({
      id: 'room_1',
      name: 'My Room',
      createdBy: 'user_1',
      createdAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(false);
  });
});

describe('RoomMemberSchema', () => {
  it('accepts a valid room member', () => {
    const result = RoomMemberSchema.safeParse({
      roomId: 'room_1',
      userId: 'user_1',
      role: 'owner',
      joinedAt: '2026-07-25T00:00:00.000Z',
      lastSeenAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(true);
  });

  it('rejects an invalid role', () => {
    const result = RoomMemberSchema.safeParse({
      roomId: 'room_1',
      userId: 'user_1',
      role: 'superadmin',
      joinedAt: '2026-07-25T00:00:00.000Z',
      lastSeenAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(false);
  });
});

describe('CreateRoomInputSchema', () => {
  it('accepts a valid create-room payload', () => {
    const result = CreateRoomInputSchema.safeParse({ name: 'My Room' });

    expect(result.success).toBe(true);
  });

  it('rejects an empty name', () => {
    const result = CreateRoomInputSchema.safeParse({ name: '' });

    expect(result.success).toBe(false);
  });
});
