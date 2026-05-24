/**
 * ProteinFirst India — Prisma Database Client
 * Singleton pattern to prevent connection pool exhaustion during hot-reload
 */

import { PrismaClient } from '@prisma/client';
import { env } from './env';

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

const prismaOptions = {
  log: env.NODE_ENV === 'development'
    ? ['query' as const, 'error' as const, 'warn' as const]
    : ['error' as const],
};

export const db: PrismaClient = globalThis.__prisma || new PrismaClient(prismaOptions);

if (env.NODE_ENV !== 'production') {
  globalThis.__prisma = db;
}

export default db;
