import jwt from 'jsonwebtoken';
import { verifyBearerToken } from '../lib/jwt';

describe('verifyBearerToken', () => {
  it('returns the session for a validly signed token', () => {
    const token = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true, color: 'blue', avatarSeed: 'seed-1' },
      process.env.JWT_SECRET as string,
    );

    const user = verifyBearerToken(token);

    expect(user).toEqual({
      id: 'guest_1',
      username: 'Ada',
      isGuest: true,
      color: 'blue',
      avatarSeed: 'seed-1',
    });
  });

  it('omits color/avatarSeed when the token payload does not include them', () => {
    const token = jwt.sign(
      { sub: 'guest_2', username: 'Bo', isGuest: true },
      process.env.JWT_SECRET as string,
    );

    const user = verifyBearerToken(token);

    expect(user).toEqual({
      id: 'guest_2',
      username: 'Bo',
      isGuest: true,
      color: undefined,
      avatarSeed: undefined,
    });
  });

  it('throws when the token is signed with a different secret', () => {
    const token = jwt.sign(
      { sub: 'guest_1', username: 'Ada', isGuest: true },
      'a-different-secret-value-entirely',
    );

    expect(() => verifyBearerToken(token)).toThrow();
  });

  it('throws when the payload is missing required session fields', () => {
    const token = jwt.sign({ sub: 'guest_1' }, process.env.JWT_SECRET as string);

    expect(() => verifyBearerToken(token)).toThrow();
  });
});
