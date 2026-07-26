import type { onAuthenticatePayload } from '@hocuspocus/server';
import { verifyBearerToken, type AuthenticatedUser } from '../lib/jwt';

export async function onAuthenticate(data: onAuthenticatePayload): Promise<AuthenticatedUser> {
  return verifyBearerToken(data.token);
}
