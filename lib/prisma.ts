// lib/prisma.ts
import { PrismaClient } from '@prisma/client';

/**
 * In dev, Next.js HMR can re-import files on save.
 * We attach PrismaClient to globalThis to avoid creating
 * multiple instances (which would cause connection issues).
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['warn', 'error'], // keep logs concise; you can add 'query' for debugging
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
