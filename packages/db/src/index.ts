import { PrismaClient } from '@prisma/client';

// Re-export PrismaClient so services don't need to import @prisma/client directly.
// In dev, reuse a global singleton to avoid exhausting connection pool on hot reloads.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'warn', 'error']
        : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export { PrismaClient, Prisma } from '@prisma/client';
