import { PrismaClient } from "@prisma/client";

const processCache = globalThis as typeof globalThis & { safarPrisma?: PrismaClient };
export const prisma = processCache.safarPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") processCache.safarPrisma = prisma;
