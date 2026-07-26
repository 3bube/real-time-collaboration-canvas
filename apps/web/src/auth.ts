import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { createGuestSession } from '@/lib/create-guest-session';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Guest',
      credentials: {
        username: { label: 'Username', type: 'text' },
        color: { label: 'Color', type: 'text' },
        avatarSeed: { label: 'Avatar Seed', type: 'text' },
      },
      async authorize(credentials) {
        const username =
          typeof credentials?.username === 'string' && credentials.username.trim()
            ? credentials.username.trim()
            : 'Anonymous Guest';

        const color = typeof credentials?.color === 'string' ? credentials.color : undefined;
        const avatarSeed =
          typeof credentials?.avatarSeed === 'string' ? credentials.avatarSeed : undefined;

        try {
          const guestSession = await createGuestSession({ username, color, avatarSeed });

          return {
            id: guestSession.id,
            name: guestSession.username,
            username: guestSession.username,
            isGuest: guestSession.isGuest,
            color: guestSession.color,
            avatarSeed: guestSession.avatarSeed,
            backendToken: guestSession.backendToken,
          };
        } catch (error) {
          console.error('Failed to create guest session', error);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.username = user.username || user.name || 'Anonymous Guest';
        token.isGuest = user.isGuest ?? true;
        token.color = user.color;
        token.avatarSeed = user.avatarSeed;
        token.backendToken = user.backendToken;
      }

      if (trigger === 'update' && session?.user) {
        token.username = session.user.username || token.username;
        token.color = session.user.color || token.color;
        token.avatarSeed = session.user.avatarSeed || token.avatarSeed;
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = (token.id as string) || (token.sub as string);
        session.user.username =
          (token.username as string) || session.user.name || 'Anonymous Guest';
        session.user.isGuest = (token.isGuest as boolean) ?? true;
        session.user.color = token.color as string | undefined;
        session.user.avatarSeed = token.avatarSeed as string | undefined;
        session.backendToken = token.backendToken as string | undefined;
      }
      return session;
    },
  },
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/join',
  },
});
