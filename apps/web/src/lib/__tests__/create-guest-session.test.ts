import { createGuestSession } from '../create-guest-session';

describe('createGuestSession', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('returns the session and token from a successful gateway response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        token: 'signed.jwt.token',
        user: { id: 'guest_abc', username: 'Ada', isGuest: true, color: 'blue', avatarSeed: 'seed-1' },
      }),
    }) as unknown as typeof fetch;

    const session = await createGuestSession({ username: 'Ada', color: 'blue', avatarSeed: 'seed-1' });

    expect(session).toEqual({
      id: 'guest_abc',
      username: 'Ada',
      isGuest: true,
      color: 'blue',
      avatarSeed: 'seed-1',
      backendToken: 'signed.jwt.token',
    });
  });

  it('posts the given credentials to /auth/session', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: 't', user: { id: 'guest_1', username: 'Bo', isGuest: true } }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await createGuestSession({ username: 'Bo' });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/auth/session'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ username: 'Bo' }),
      }),
    );
  });

  it('throws when the gateway responds with a non-OK status', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch;

    await expect(createGuestSession({ username: 'Ada' })).rejects.toThrow();
  });
});
