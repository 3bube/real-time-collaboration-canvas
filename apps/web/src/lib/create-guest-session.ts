const API_GATEWAY_URL = process.env.API_GATEWAY_URL ?? 'http://localhost:3001';

export interface CreateGuestSessionInput {
  username: string;
  color?: string;
  avatarSeed?: string;
}

export interface GuestSession {
  id: string;
  username: string;
  isGuest: boolean;
  color?: string;
  avatarSeed?: string;
  backendToken: string;
}

interface CreateSessionResponse {
  token: string;
  user: {
    id: string;
    username: string;
    isGuest: boolean;
    color?: string;
    avatarSeed?: string;
  };
}

export async function createGuestSession(input: CreateGuestSessionInput): Promise<GuestSession> {
  const response = await fetch(`${API_GATEWAY_URL}/auth/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to create guest session: ${response.status}`);
  }

  const body = (await response.json()) as CreateSessionResponse;

  return { ...body.user, backendToken: body.token };
}
