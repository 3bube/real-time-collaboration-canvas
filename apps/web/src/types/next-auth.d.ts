import type { DefaultSession } from 'next-auth';
import type { JWT as DefaultJWT } from 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    backendToken?: string;
    user: {
      id: string;
      username: string;
      isGuest: boolean;
      color?: string;
      avatarSeed?: string;
    } & DefaultSession['user'];
  }

  interface User {
    id?: string;
    username?: string;
    isGuest?: boolean;
    color?: string;
    avatarSeed?: string;
    backendToken?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id?: string;
    username?: string;
    isGuest?: boolean;
    color?: string;
    avatarSeed?: string;
    backendToken?: string;
  }
}
