import { UserSchema, SessionSchema } from '../user';

describe('UserSchema', () => {
  it('accepts a valid guest user', () => {
    const result = UserSchema.safeParse({
      id: 'user_1',
      username: 'guest-123',
      isGuest: true,
      createdAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(true);
  });

  it('rejects a missing username', () => {
    const result = UserSchema.safeParse({
      id: 'user_1',
      isGuest: true,
      createdAt: '2026-07-25T00:00:00.000Z',
    });

    expect(result.success).toBe(false);
  });
});

describe('SessionSchema', () => {
  it('accepts a valid session', () => {
    const result = SessionSchema.safeParse({
      id: 'user_1',
      username: 'guest-123',
      isGuest: true,
    });

    expect(result.success).toBe(true);
  });

  it('rejects a session with a non-boolean isGuest', () => {
    const result = SessionSchema.safeParse({
      id: 'user_1',
      username: 'guest-123',
      isGuest: 'yes',
    });

    expect(result.success).toBe(false);
  });
});
