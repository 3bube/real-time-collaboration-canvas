import jwt from 'jsonwebtoken';
import { signToken, verifyToken } from '../lib/jwt';

describe('signToken / verifyToken', () => {
  it('round-trips a payload through sign and verify', () => {
    const token = signToken({
      sub: 'guest_1',
      username: 'Ada',
      isGuest: true,
      color: 'blue',
      avatarSeed: 'seed-1',
    });

    const payload = verifyToken(token);

    expect(payload.sub).toBe('guest_1');
    expect(payload.username).toBe('Ada');
    expect(payload.isGuest).toBe(true);
    expect(payload.color).toBe('blue');
    expect(payload.avatarSeed).toBe('seed-1');
  });

  it('throws when verifying a token signed with a different secret', () => {
    const foreignToken = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true },
      'a-completely-different-secret-value',
    );

    expect(() => verifyToken(foreignToken)).toThrow();
  });

  it('throws when verifying a malformed token', () => {
    expect(() => verifyToken('not-a-real-token')).toThrow();
  });
});
